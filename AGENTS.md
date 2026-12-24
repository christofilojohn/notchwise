# Instructions for AI agents

This file is for agents helping someone install or fix Notchwise on their own Mac. For changing the code, read [CONTRIBUTING.md](CONTRIBUTING.md) as well. [README.md](README.md) lists every command.

## Ground rules

- Install only the parts the user wants. The KWin script, notch strip, top bar and dock are separate choices.
- Ask before running `panel` or `dock`: they rearrange the user's real panels.
- `show`, `hide`, `toggle`, `persist` and `unpersist` can open a system password prompt (usually not on Aurora). Tell the user to expect it. Never ask for, type or store their password. If no prompt can open, give the user the command to run themselves.
- Use `bin/notchwise` rather than editing Plasma's config files, and don't run it with `sudo`.
- Don't change kernel arguments without the user's agreement.
- Say what you checked and what you didn't. You usually can't see the screen, so ask the user how it looks.

## 1. Check the system

These only read:

```bash
echo "$XDG_CURRENT_DESKTOP $XDG_SESSION_TYPE"
plasmashell --version
tr -d '\0' < /proc/device-tree/model; echo
bin/notchwise status
command -v kpackagetool6 kwriteconfig6 busctl kscreen-doctor python3 pkexec
command -v qdbus-qt6 qdbus6 qdbus
```

Continue only with KDE, `wayland` and Plasma 6. One of the three `qdbus` names is enough. On GNOME, stop: Notchwise doesn't support it.

If `status` reports:

- `hidden` or `shown`: the kernel is supported.
- "this kernel sets the notch at boot": the strip needs the kernel argument it names. The script, top bar and dock still work.
- "no notch control found": the Mac may have no notch, or the kernel may not support it. Stop and tell the user.

## 2. Install, in this order

| Step | Command | Check |
|---|---|---|
| Fullscreen handling | `bin/notchwise install` | `busctl --user call org.kde.KWin /Scripting org.kde.kwin.Scripting isScriptLoaded s notchwise` prints `b true` |
| Show the strip | `bin/notchwise show` | `bin/notchwise status` says `shown` |
| Top bar | `bin/notchwise panel` | It prints the new panel's number |
| Dock | `bin/notchwise dock` | It prints `Dock ready` |
| Show the strip at every boot (not needed on Aurora, where `show` is saved) | `bin/notchwise persist` | After a reboot, `status` says `shown` |

Let the user look at the strip before you run `persist`. `panel` refuses if there is already a panel at the top; don't delete that panel to get past it. `dock` needs one panel at the top and one at the bottom.

Keep the cloned folder: the `notchwise` command runs from it.

## 3. Common problems

- **A fullscreen app is still covered:** check that the strip is `shown`, the script is loaded and the app isn't in the exempt list. The script only acts on displays whose name matches `^eDP`.
- **An app misbehaves in fullscreen:** add it to the exempt list in System Settings > Window Management > KWin Scripts > Notchwise.
- **Maximized windows go under the notch:** they need a top panel.
- **Two clocks or trays:** expected with the top bar but no dock, or after `dock-remove`. Run `dock`, or `panel-remove`.
- **The strip is hidden after a reboot:** on Aurora, run `show` and check that `status` says `At boot: shown`. Aurora hides the strip before the login screen unless `aurora-control` has saved it, so a udev rule doesn't work there. Elsewhere, check that `/etc/udev/rules.d/99-notchwise.rules` exists, then report it as a bug.

## 4. Undo

Follow "Undo everything" in the README, in that order. `dock-remove` puts widgets back with default settings. Copies of the earlier panel settings are in `~/.local/state/notchwise/backup`; ask before restoring one, because it also reverts later panel changes.

## Privacy

Before the user posts a bug report, remove usernames, computer names, home paths, serial numbers and calendar details from logs and screenshots. Don't post anything on their behalf without asking.
