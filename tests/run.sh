#!/usr/bin/env bash
# Runs Notchwise in a throwaway virtual KWin with its own config, runtime
# directory and no message bus, so the real desktop is never touched.
# Usage: tests/run.sh WIDTH HEIGHT SCALE ["Key=Value" ...]   (size in physical pixels)
# Environment: APP=command to run, XAPP=X11 command to run instead,
# MAXIMIZE=true to maximize the window first.
set -u
root=$(cd "$(dirname "$0")/.." && pwd)
width=$1 height=$2 scale=$3; shift 3

tmp=$(mktemp -d)
pids=()
cleanup() { kill "${pids[@]}" 2>/dev/null; wait 2>/dev/null; rm -rf "$tmp"; }
trap cleanup EXIT

export XDG_CONFIG_HOME=$tmp/config XDG_DATA_HOME=$tmp/data XDG_CACHE_HOME=$tmp/cache XDG_RUNTIME_DIR=$tmp/run
mkdir -p "$XDG_CONFIG_HOME" "$XDG_DATA_HOME" "$XDG_CACHE_HOME"; mkdir -m 700 "$XDG_RUNTIME_DIR"
export DBUS_SESSION_BUS_ADDRESS=unix:path=$tmp/run/no-bus
export QT_FORCE_STDERR_LOGGING=1
unset DISPLAY WAYLAND_DISPLAY

kpackagetool6 -t KWin/Script -i "$root/package" >/dev/null || exit 1
kpackagetool6 -t KWin/Script -i "$root/tests/probe" >/dev/null || exit 1
{ printf '[Plugins]\nnotchwiseEnabled=true\nnotchwise-probeEnabled=true\n\n[Script-notchwise]\nOutputPattern=^Virtual\n'; printf '%s\n' "$@"; printf '\n[Script-notchwise-probe]\nMaximize=%s\n' "${MAXIMIZE:-false}"; } > "$XDG_CONFIG_HOME/kwinrc"

# The virtual backend ignores --scale for scripts, so set it in KWin's display config.
cat > "$XDG_CONFIG_HOME/kwinoutputconfig.json" <<JSON
[{"name":"outputs","data":[{"connectorName":"Virtual-0","scale":$scale,"mode":{"basic":{"width":$width,"height":$height,"refreshRate":60000},"flags":1}}]},
 {"name":"setups","data":[{"lidClosed":false,"outputs":[{"enabled":true,"outputIndex":0,"position":{"x":0,"y":0},"priority":0,"replicationSource":""}]}]}]
JSON

kwin_wayland --virtual --width "$width" --height "$height" --socket nw-test --no-lockscreen ${XAPP:+--xwayland "$XAPP"} >"$tmp/kwin.log" 2>&1 &
pids+=($!); sleep 2
[ -n "${XAPP:-}" ] || QT_QPA_PLATFORM=wayland WAYLAND_DISPLAY=nw-test ${APP:-kdialog --msgbox Notchwise} >/dev/null 2>&1 &
pids+=($!)
for _ in {1..30}; do grep -q 'PROBE restored' "$tmp/kwin.log" && break; sleep 0.5; done

grep -E 'PROBE|main\.js' "$tmp/kwin.log" || { echo "No probe output. Logs:"; tail -n 40 "$tmp/kwin.log"; exit 1; }
