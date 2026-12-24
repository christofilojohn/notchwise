"use strict";

// KWin gives up on a client that keeps refusing our size after this many tries.
const MAX_ATTEMPTS = 5;

let ignoredApps, keepPanels, notchOverride, outputPattern;

function loadSettings() {
    ignoredApps = String(readConfig("IgnoredApps", ""))
        .split(",")
        .map(name => name.trim().toLowerCase())
        .filter(name => name.length > 0)
        .map(name => new RegExp("^" + name.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*") + "$"));
    keepPanels = String(readConfig("KeepPanels", false)) === "true";
    notchOverride = Number(readConfig("NotchPixels", 0));
    try {
        outputPattern = new RegExp(String(readConfig("OutputPattern", "^eDP")));
    } catch (error) {
        console.warn("Notchwise: invalid display name pattern, using ^eDP");
        outputPattern = /^eDP/;
    }
}

const attempts = new Map();
// Last geometry outside fullscreen. Resizing a fullscreen window makes KWin
// forget it, so the script has to put the window back itself.
const normalGeometry = new Map();
// Windows this script resized during the current fullscreen stint.
const adjusted = new Set();

// Notch height in logical pixels, or 0 when the output has no visible notch.
//
// Every notched MacBook panel is a 16:10 screen plus the rows beside the
// notch. With the notch hidden the driver exposes only the 16:10 part, so
// this is 0 and the script does nothing.
function notchHeight(output) {
    if (!output || !outputPattern.test(output.name)) {
        return 0;
    }
    const scale = output.devicePixelRatio;
    const rows = Math.round((output.geometry.height - output.geometry.width * 10 / 16) * scale);
    if (rows < 40 || rows > 100) {
        return 0;
    }
    return Math.ceil((notchOverride || rows) / scale);
}

function isIgnored(window) {
    const names = [window.resourceClass, window.resourceName, window.desktopFileName];
    return names.some(name => {
        const lower = String(name || "").toLowerCase();
        return ignoredApps.some(pattern => pattern.test(lower));
    });
}

function targetGeometry(window) {
    const notch = notchHeight(window.output);
    if (notch === 0) {
        return null;
    }
    const screen = window.output.geometry;
    const free = workspace.clientArea(KWin.MaximizeArea, window);
    if (keepPanels) {
        const top = Math.max(free.y, screen.y + notch);
        return { x: free.x, y: top, width: free.width, height: free.y + free.height - top };
    }
    // A top panel can be a little taller than the notch: leave all of it visible.
    const inset = Math.max(notch, free.y - screen.y);
    return { x: screen.x, y: screen.y + inset, width: screen.width, height: screen.height - inset };
}

function sameGeometry(a, b) {
    return ["x", "y", "width", "height"].every(key => Math.abs(a[key] - b[key]) < 1);
}

function apply(window) {
    if (!window.fullScreen || !window.managed || window.specialWindow || isIgnored(window)) {
        return;
    }
    const target = targetGeometry(window);
    if (!target || sameGeometry(window.frameGeometry, target)) {
        return;
    }
    const count = attempts.get(window.internalId) || 0;
    if (count >= MAX_ATTEMPTS) {
        return;
    }
    attempts.set(window.internalId, count + 1);
    adjusted.add(window.internalId);
    window.frameGeometry = target;
}

function copyGeometry(g) {
    return { x: g.x, y: g.y, width: g.width, height: g.height };
}

function remember(window) {
    // KWin resizes a window before marking it fullscreen, so skip that size.
    if (!window.fullScreen && !adjusted.has(window.internalId)
        && !sameGeometry(window.frameGeometry, window.output.geometry)) {
        normalGeometry.set(window.internalId, copyGeometry(window.frameGeometry));
    }
}

function restore(window) {
    if (!adjusted.has(window.internalId)) {
        return;
    }
    const area = workspace.clientArea(KWin.MaximizeArea, window);
    // Apps that started in fullscreen have no earlier size: centre them.
    const maximized = window.maximizeMode === 3;
    const saved = maximized ? copyGeometry(area) : normalGeometry.get(window.internalId) || {
        x: Math.round(area.x + area.width / 8),
        y: Math.round(area.y + area.height / 8),
        width: Math.round(area.width * 3 / 4),
        height: Math.round(area.height * 3 / 4)
    };
    window.frameGeometry = saved;
    adjusted.delete(window.internalId);
}

function forget(window) {
    attempts.delete(window.internalId);
    normalGeometry.delete(window.internalId);
    adjusted.delete(window.internalId);
}

function reapply(window) {
    attempts.delete(window.internalId);
    apply(window);
}

function watch(window) {
    window.fullScreenChanged.connect(() => {
        if (window.fullScreen) {
            reapply(window);
        } else {
            restore(window);
        }
    });
    window.outputChanged.connect(() => reapply(window));
    window.frameGeometryChanged.connect(() => {
        remember(window);
        apply(window);
    });
    remember(window);
    apply(window);
}

function reapplyAll() {
    workspace.windowList().forEach(reapply);
}

loadSettings();
options.configChanged.connect(() => {
    loadSettings();
    reapplyAll();
});
workspace.windowAdded.connect(watch);
workspace.windowRemoved.connect(forget);
workspace.screensChanged.connect(reapplyAll);
workspace.virtualScreenGeometryChanged.connect(reapplyAll);
workspace.windowList().forEach(watch);
