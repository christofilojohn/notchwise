// macOS-style top bar, run inside plasmashell by "notchwise panel".
(function () {
    if (panels().some(p => p.location === "top")) {
        print("there is already a panel at the top of the screen");
        return;
    }
    const panel = new Panel();
    panel.location = "top";
    panel.height = @HEIGHT@;
    panel.floating = false;
    panel.hiding = "none";
    panel.lengthMode = "fill";

    panel.addWidget("org.kde.plasma.kickoff");
    panel.addWidget("org.kde.plasma.appmenu");

    // Pushes everything after it to the right, leaving the notch area empty.
    const spacer = panel.addWidget("org.kde.plasma.panelspacer");
    spacer.currentConfigGroup = ["General"];
    spacer.writeConfig("expanding", true);

    // Network, battery, sound and Bluetooth.
    panel.addWidget("org.kde.plasma.systemtray");

    // "Thu 24 Dec 13:07". Clicking opens a month view with week numbers,
    // holidays and calendar events, like Itsycal.
    const clock = panel.addWidget("org.kde.plasma.digitalclock");
    clock.currentConfigGroup = ["Appearance"];
    clock.writeConfig("showDate", true);
    clock.writeConfig("dateDisplayFormat", 1);
    clock.writeConfig("dateFormat", "custom");
    clock.writeConfig("customDateFormat", "ddd d MMM");
    // The automatic size fills the whole bar, which looks oversized.
    clock.writeConfig("autoFontAndSize", false);
    clock.writeConfig("fontSize", 8);
    clock.writeConfig("fontWeight", 400);
    clock.writeConfig("showWeekNumbers", true);
    clock.writeConfig("enabledCalendarPlugins", ["pimevents", "holidaysevents"]);

    print("created " + panel.id);
})();
