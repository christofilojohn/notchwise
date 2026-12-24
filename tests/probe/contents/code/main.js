// Every 1.5 s: print each window's geometry, then toggle fullscreen.
let step = 0;
let prepared = String(readConfig("Maximize", false)) !== "true";
const names = ["normal", "fullscreen", "restored"];
const timer = new QTimer();
timer.interval = 1500;
timer.timeout.connect(() => {
    const windows = workspace.windowList().filter(w => w.normalWindow || w.dialog);
    if (windows.length === 0 || step >= names.length) {
        return;
    }
    if (!prepared) {
        windows.forEach(w => w.setMaximize(true, true));
        prepared = true;
        return;
    }
    windows.forEach(w => {
        const g = w.frameGeometry;
        const s = w.output.geometry;
        console.warn(`PROBE ${names[step]}: fullScreen=${w.fullScreen} window=${[g.x, g.y, g.width, g.height].map(n => Math.round(n * 100) / 100).join(",")} screen=${s.width}x${s.height} scale=${w.output.devicePixelRatio} max=${w.maximizeMode} app=${w.resourceClass}`);
        w.fullScreen = !w.fullScreen;
    });
    step++;
});
timer.start();
