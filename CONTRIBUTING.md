# Contributing

Run `tests/all.sh` before sending a change. It takes about ten seconds and uses virtual KWin sessions with temporary settings, so your desktop isn't touched. It needs `kwin_wayland`, `kdialog`, `konsole` and `glxgears`.

Add a case to `tests/all.sh` when you fix a window-handling bug.

`bin/notchwise panel` and `dock` change your real panels, and have no automated tests. Try them, and their `-remove` commands, by hand.

## Reporting a problem

Please include your Mac model, `plasmashell --version`, `uname -r`, your display scale, the app, and the output of `bin/notchwise status`. Check logs and screenshots for personal details before posting them.
