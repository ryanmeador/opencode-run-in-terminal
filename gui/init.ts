import plugin from "@opencode/plugin"

export default plugin.defineWindow((ctx) => {
  const Terminal = ctx.GetService("Terminal")
  const Sessions = ctx.GetService("Sessions")
  const Layout = ctx.GetService("Layout")
  const Toast = ctx.GetService("Toast")
  const opening = new Set<string>()
  const title = "Run in terminal"

  ctx.AddCodeBlockAction({
    id: "run",
    languages: ["sh", "bash", "shell", "zsh", "fish", "shellscript"],
    icon: "terminal",
    title,
    run: ({ code, sessionId, streaming }) => {
      if (streaming) return

      // Rune 2.6.7 supplies only code and language here. Its action is on the
      // routed timeline's closed fences; defer even those while a turn runs.
      const session = Sessions.Routed()
      if (!session || (sessionId && session.id !== sessionId)) return
      if (session.busy) {
        Toast.Info(title, "Wait for the current turn to finish.")
        return
      }
      if (opening.has(session.id)) return

      // Use the same PTY Enter character for each line break and the final submit.
      const command = code.replace(/[\r\n]+$/, "").replace(/\r\n|\n/g, "\r")
      if (!command.trim()) return
      if (command.length > 1024 || /[\x00-\x0c\x0e-\x1f\x7f-\x9f\u2028\u2029]/.test(command)) {
        Toast.Info(title, "Use Copy for long input or input with tabs or other control characters.")
        return
      }

      opening.add(session.id)
      task.spawn(async () => {
        const stillCurrent = () => {
          const current = Sessions.Routed()
          return current?.id === session.id && current.serverId === session.serverId && !current.busy
        }

        try {
          if (!Terminal.Available()) {
            Toast.Error(title, "Terminal input is unavailable in this window.")
            return
          }
          let { id } = await Terminal.OpenAsync(session.id)
          // 2.6.7 can return before it has listed or started the terminal.
          // Let that open finish; don't issue another open into an empty list.
          if (!id) {
            for (let attempt = 0; attempt < 50; attempt++) {
              if (!stillCurrent()) return
              if (Terminal.List(session.id).some((terminal) => !terminal.hidden)) {
                id = (await Terminal.OpenAsync(session.id)).id
                break
              }
              await task.wait(0.1)
            }
          }
          // Attach binds to the current route. Never attach after switching.
          if (!stillCurrent()) return

          const pty = id ? Terminal.Attach(id) : null
          if (!id || !pty || !pty.Running()) {
            Toast.Error(title, "The session's terminal is unavailable.")
            return
          }

          Terminal.Select(session.id, id, true)
          pty.Write(command + "\r")
          if (Layout.Narrow()) {
            // Selecting a PTY doesn't switch the narrow layout out of the chat view.
            Layout.OpenPanel("terminal:main", { sessionId: session.id, instance: id, mode: "select" })
          }
        } catch {
          Toast.Error(title, "Couldn't send input to the session's terminal.")
        } finally {
          opening.delete(session.id)
        }
      })
    },
  })
})
