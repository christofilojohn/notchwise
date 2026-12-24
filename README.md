<p align="center">
  <img src="assets/icon.svg" width="160" alt="Notchwise icon: an owl under a screen notch">
</p>

<h1 align="center">Notchwise</h1>

Smart notch handling for MacBooks running Asahi Linux or Aurora with KDE Plasma 6 on Wayland.

- **Fullscreen apps** start below the notch, so nothing is covered and a top panel stays visible. External screens are left alone, and so is the built-in one while the notch strip is hidden.
- **Optional top bar** in macOS style: launcher, app menu, network and battery icons, then a clock whose month calendar shows week numbers, holidays and events.
- **`notchwise` command** to show or hide the notch strip.

Notchwise makes no network connections and collects nothing.

## Requirements

- A MacBook with a notch, running Asahi Linux or Aurora
- KDE Plasma 6 on Wayland (developed on 6.8)
- For `show`, `hide` and `persist`: a kernel with the `/sys/class/drm/card*-eDP-*/notch` control. On older kernels, use the `appledrm.show_notch=1` kernel argument instead.

Developed on a 14-inch MacBook Pro. Other screen sizes are only tested in virtual sessions, so reports are welcome.

## Use

| Command | What it does |
|---|---|
| `bin/notchwise install` | Installs and enables the KWin script |
| `bin/notchwise panel` | Adds the top bar (`panel-remove` undoes it) |
| `bin/notchwise dock` | Centres the bottom panel as a dock that hides when a window needs the space, and drops what the top bar already has (`dock-remove` undoes it, with default widget settings) |
| `bin/notchwise show` / `hide` / `toggle` | Switches the strip. On Aurora the choice is kept after a restart; elsewhere it lasts until reboot and asks for your password |
| `bin/notchwise persist` / `unpersist` | For systems other than Aurora: shows the strip at every boot, through a udev rule. Not yet confirmed across a restart |
| `bin/notchwise uninstall` | Removes the KWin script |

Settings are in System Settings > Window Management > KWin Scripts > Notchwise: apps that may use the whole screen, and whether to keep every panel visible in fullscreen. Changes apply straight away.

Using an AI agent to install it? Point it at [AGENTS.md](AGENTS.md).

## Undo everything

```bash
bin/notchwise dock-remove
bin/notchwise panel-remove
bin/notchwise uninstall
bin/notchwise unpersist
bin/notchwise hide
```

Each `dock` run first saves your panel settings in `~/.local/state/notchwise/backup`.

## Aurora's own notch setting

Aurora hides the strip just before the login screen unless its own setting, `aurora-control notch on`, is saved. That undoes a udev rule or kernel default, so Notchwise uses `aurora-control` whenever it is installed.

## Limits

- Maximized and tiled windows need a top panel to stay below the notch.
- Without a top panel, the strip above a fullscreen app shows whatever is behind it.
- An app that refuses to be resized in fullscreen is left alone after five tries.

## Layout

- `package/`: the KWin script and its settings page
- `panel/`: the top bar and dock layouts
- `bin/notchwise`: the command
- `tests/all.sh`: runs the script in virtual KWin sessions, away from your desktop

## Credits and licence

MIT, see [LICENSE](LICENSE). The idea of keeping fullscreen windows below the notch was also explored for Plasma 5 by [kwin-notch-avoider](https://github.com/fenhl/kwin-notch-avoider); Notchwise is a separate implementation. It was written with help from Claude, an AI assistant.

Not affiliated with Apple, KDE, Asahi Linux or Aurora.
