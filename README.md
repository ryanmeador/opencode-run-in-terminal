# Run in Terminal — a plugin for [OpenCode](https://opencode.ai/)

When OpenCode suggests a shell command, running it usually means copying it,
switching to a terminal, pasting it, and pressing Enter. **Run in Terminal**
adds a button beside **Copy** so you can run shell commands directly from
OpenCode chat in one click.

The plugin runs the command in the session's selected integrated terminal,
keeping its current directory, shell, and environment. It opens a terminal
if you don't have one yet. On mobile and other narrow layouts, it switches
to the Terminal view so you can see the output right away.

## Quick start

Works with OpenCode 2.6.7 or later in Rune Desktop and Web.

1. On the machine running your OpenCode server, install the plugin:

   ```sh
   opencode plugin add opencode-run-in-terminal
   ```

2. Enable **Run in Terminal** when OpenCode asks to approve the `terminal`
   capability. You can also find it under **Settings → Extensions → Plugins**.

For a local checkout instead, add its absolute path to the existing `plugins`
array in `~/.config/opencode/opencode.jsonc` on the server.

### Example: try it out

In an OpenCode conversation, ask: “Show `echo run-in-terminal OK` in a shell
code block.” Once the reply finishes, click **Run in terminal** beside
**Copy**. The terminal should print `run-in-terminal OK` without another
keypress.

## How commands run

The button appears on blocks labeled `sh`, `bash`, `shell`, `zsh`, `fish`, or
`shellscript`. The label doesn't choose an interpreter: the shell already
running in your terminal handles the command. Use the button at an empty,
idle shell prompt.

Multiline blocks follow the usual shell rules, as if you typed each line and
pressed Enter.

**Two commands:**

```sh
printf '%s\n' 'first line'
printf '%s\n' 'second line'
```

**One command continued across two lines:**

```sh
printf '%s %s\n' \
  'one' 'command'
```

If a line starts an interactive program, that program may receive the later
lines as input.

The plugin sends keystrokes directly to the terminal. Tabs can trigger shell
completion, and other control characters can edit or interrupt input, so the
plugin rejects them. It caps blocks at 1,024 UTF-16 code units to reduce the
chance that a shell or terminal input buffer truncates a command. Use
**Copy** for those blocks.

## License

[MIT](LICENSE)
