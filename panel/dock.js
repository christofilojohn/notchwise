// Turns the bottom panel into a centred dock, run by "notchwise dock".
(function () {
    const top = panels().find(p => p.location === "top");
    const bottom = panels().find(p => p.location === "bottom");
    if (!top || !bottom) {
        print("this needs a panel at the top and one at the bottom");
        return;
    }
    // Drop what the top bar already has, plus two that only suit a full-width panel.
    const redundant = top.widgets().map(w => w.type)
        .concat("org.kde.plasma.marginsseparator", "org.kde.plasma.showdesktop");
    const removed = bottom.widgets().filter(w => redundant.includes(w.type));
    const types = removed.map(w => w.type);
    removed.forEach(w => w.remove());
    const hiding = bottom.hiding;
    // Stay visible until a window needs the space.
    bottom.hiding = "dodgewindows";
    bottom.alignment = "center";
    bottom.lengthMode = "fit";
    bottom.floating = true;
    print("dock " + bottom.id + " " + hiding + " " + (types.join(",") || "-"));
})();
