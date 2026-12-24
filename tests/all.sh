#!/usr/bin/env bash
# Runs every case at once. Checks where the fullscreen window starts and that
# the window gets its original position back afterwards.
cd "$(dirname "$0")" || exit 1
out=$(mktemp -d); trap 'rm -rf "$out"' EXIT

# name | expected fullscreen top edge | physical width, height, scale, settings | environment
# (the app that starts in fullscreen is windowed at the second step)
cases=(
    "14-inch, notch shown, 175%|43|3024 1964 1.75"
    "14-inch, notch shown, 200%|37|3024 1964 2"
    "14-inch, notch hidden|0|3024 1890 1.75"
    "16-inch, notch shown|37|3456 2234 2"
    "15-inch Air, notch shown|32|2880 1864 2"
    "13-inch Air, notch shown|32|2560 1664 2"
    "ordinary 1080p screen|0|1920 1080 1"
    "ignored app|0|3024 1964 1.75 IgnoredApps=*kdialog"
    "KeepPanels on|43|3024 1964 1.75 KeepPanels=true"
    "maximized window|43|3024 1964 1.75|MAXIMIZE=true APP=konsole"
    "app that starts in fullscreen|140|3024 1964 1.75|APP=konsole --fullscreen"
    "X11 app|42.86|3024 1964 1.75|XAPP=glxgears"
)
for i in "${!cases[@]}"; do
    IFS='|' read -r _ _ args vars <<<"${cases[i]}"
    env=()
    case $vars in
        MAXIMIZE=true\ *) env=(MAXIMIZE=true "${vars#* }") ;;
        ?*) env=("$vars") ;;
    esac
    env "${env[@]}" ./run.sh $args >"$out/$i" 2>&1 &
done
wait

failed=0
for i in "${!cases[@]}"; do
    IFS='|' read -r name want _ _ <<<"${cases[i]}"
    field() { sed -n "s/.*PROBE $1: .*window=\([^ ]*\).*/\1/p" "$out/$i"; }
    normal=$(field normal) full=$(field fullscreen) restored=$(field restored)
    top=$(cut -d, -f2 <<<"$full")
    if [ -n "$normal" ] && [ "$top" = "$want" ] && [ "${normal%,*,*}" = "${restored%,*,*}" ]; then
        echo "ok    $name ($full)"
    else
        echo "FAIL  $name: expected top $want"; cat "$out/$i"; failed=1
    fi
done
exit $failed
