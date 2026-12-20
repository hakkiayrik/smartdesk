# SmartDesk

**English** · [Türkçe](README.tr.md)

Turn an old tablet or a desktop browser into a personal dashboard. Arrange your calendar, notes, tasks, timers, and news across three pages. For a quieter display, switch to **Standby** to see a clock alongside one widget at a time.

[Quick start](#quick-start) · [Ubuntu setup](#run-on-ubuntu) · [iPad setup](#open-smartdesk-on-an-ipad) · [Device pairing](#pair-devices) · [Integrations](#integrations) · [Themes](#themes)

![SmartDesk in dark mode with a calendar, weather, prayer times, and a sample news feed](docs/screenshots/en/dashboard.png)

[Light mode](docs/screenshots/en/light.png) · [Layout settings](docs/screenshots/en/layout.png) · [News source](docs/screenshots/en/news-source.png) · [Standby](docs/screenshots/en/standby.png)

The screenshots use sample headlines, weather data, and prayer times.

## Quick start

Install Node.js 18.19 or later and npm. A supported LTS release is recommended. Run these commands to try SmartDesk on your computer.

```sh
git clone https://github.com/hakkiayrik/smartdesk.git
cd smartdesk
npm ci --omit=dev --ignore-scripts
SMARTDESK_HOST=127.0.0.1 node server.cjs
```

Open [SmartDesk](http://127.0.0.1:8787/) on the same computer. To switch from Turkish to English, tap the settings icon (**Panoyu düzenle**) and choose **English**. The page will reload. Press **Ctrl+C** in the terminal to stop the server.

If you already have a checkout, start in the project directory and skip the first two commands. Run `npm ci --omit=dev --ignore-scripts` again when dependencies change.

> [!IMPORTANT]
> Use SmartDesk only on a trusted local network. HTTP traffic is unencrypted. Keep the server off the public internet and avoid port forwarding. Anyone who can reach the server can open the app and request public data such as weather, prices, and news. Pairing grants access to private dashboard data and connected services.
>
> Keep `.smartdesk/` private. It can contain credentials, pairing data, readings, and backups. When sharing the source, use a Git archive instead of zipping your working directory.

## Run on Ubuntu

Place the project in `~/smartdesk`. The bundled systemd user service listens on the local computer by default. To connect a tablet, run `hostname -I` on Ubuntu and identify the IPv4 address on the tablet's network. Enter that address when prompted below. Leave the prompt blank to keep the current setting.

```bash
cd ~/smartdesk
npm ci --omit=dev --ignore-scripts
mkdir -p ~/.config/systemd/user .smartdesk
chmod 700 .smartdesk
read -r -p 'Local IPv4 address (optional) ' local_ip
if [ -n "$local_ip" ]; then
  (umask 077 && printf 'SMARTDESK_HOST=%s\n' "$local_ip" > .smartdesk/server.env)
fi
install -m 600 smartdesk.service ~/.config/systemd/user/
systemctl --user daemon-reload
systemctl --user enable --now smartdesk
systemctl --user restart smartdesk
journalctl --user -u smartdesk -n 10
```

The service runs `/usr/bin/node`. If Node.js is installed elsewhere, edit the path in `smartdesk.service` before installing it. Open the URL printed in the log on a device on the same network. With Ubuntu hosting the dashboard, your Mac can stay off.

### Manage the service

The service definition lives in `~/.config/systemd/user/smartdesk.service`. Run these commands locally or over SSH as needed.

```sh
systemctl --user status smartdesk
journalctl --user -u smartdesk -n 50
systemctl --user restart smartdesk
```

If the server's IP address changes, update `SMARTDESK_HOST` in `.smartdesk/server.env` and restart the service. To keep the service running after you sign out, use `loginctl enable-linger "$USER"` if your system allows it.

## Open SmartDesk on an iPad

1. Connect the iPad and the server to the same local network.
2. **Ubuntu host** — Open the URL from the service log in Safari. **Mac host** — Run `npm ci --omit=dev --ignore-scripts` in the project folder before first use. Double-click `SmartDesk.command` or run `node server.cjs` in that folder. In Safari, open the local network URL shown in Terminal. Press **Ctrl+C** in Terminal to stop the server.
3. In Safari, choose **Share → Add to Home Screen → Add**. The share icon inside SmartDesk opens the installation guide.
4. With the server running, launch SmartDesk from the Home Screen. Tap the cloud icon in the top right to check the status. Look for **Ready offline**. If an update is available, tap **Reload dashboard**.
5. To test offline startup, briefly turn off Wi-Fi, close SmartDesk completely, and reopen it from the Home Screen. If it fails, reconnect and open the same URL with the server running.

SmartDesk runs as a [full-screen web app](https://developer.apple.com/library/archive/documentation/AppleApplications/Reference/SafariWebContent/ConfiguringWebApplications/ConfiguringWebApplications.html). Safari and the Home Screen app may use separate storage. Create entries and pair devices in the view you plan to use. If your Mac's network address changes, use the new URL from Terminal. Keeping the same address helps preserve access to your browser data.

## Use the dashboard

### Pages and layout

Switch between **Dashboard**, **Work**, and **Home** using the tabs or by swiping left or right. Swiping inside **News** changes stories. Each page has its own widget order. A widget can appear once on each page and shares its content and width across pages. The clock and theme also apply across pages. The active tab stays on this device.

- **Add widget** lists widgets available for the current page. The clock appears at the top when enabled.
- To move a widget, press and hold its title until the name appears beside your finger, then drag it into place. On a computer, drag the title with the mouse.
- Under **Edit dashboard**, use the dotted handles or arrows to reorder widgets. Choose **Tile** to share a row equally with another tile or **Full width** to occupy the whole row. Paired devices share the order and sizes.
- The minus button hides a widget and keeps its contents. **Clear examples** removes the sample tasks and notes.

When upgrading from a single-page dashboard, SmartDesk distributes the widgets across three pages on first launch and keeps the original browser record. It can only migrate data from the same browser and site address.

### Language and time

Choose **Panoyu düzenle → English** to switch to English or **Edit dashboard → Türkçe** to return to Turkish. Each browser saves its own preference. Changing the language reloads the page. Personal entries and external content stay in their original language.

The clock, calendar, and prayer times use Türkiye time (UTC+3) in both languages. At startup and every 15 minutes, SmartDesk compares the device clock with the server clock. It uses the last saved offset offline and leaves the system clock unchanged. If you adjust the iPad clock manually, check the server time and reload the dashboard on the same network.

### Standby

Select **Edit dashboard → Standby** to show a clock and one widget on a black background. On narrow phones in portrait orientation, the clock sits above the widget. Tap the clock to switch between analog and digital. Standby uses the same clock correction as the dashboard.

Swipe up or down on the widget to cycle through the widgets enabled across all three pages. Each appears once. You can also use the arrows on the right, the mouse wheel, or the keyboard's up and down arrows. For long lists, scroll to either end and swipe once more. Swipe horizontally inside **News** to change stories. In **Calendar**, use the month arrows or tap a date to add an event.

To add or remove widgets, open settings in the top right and choose **Dashboard**. The browser remembers the view, clock style, and last widget. You start Standby manually. It leaves the device's auto-lock settings unchanged.

### Everyday widgets

| Widget | How to use it |
| --- | --- |
| **Calendar** | Tap a date to add an event. A dot marks a date with entries. Tap the month name to return to today. |
| **Tasks** and **Notes** | Tap the circle to complete a task. Tap a task or note to edit or delete it. Scroll inside the widget to browse longer lists. |
| **Focus timer** | Start a 25-minute session or set a duration of 1–99 minutes using the settings icon. The timer displays **Done!** silently when time runs out. |
| **Room climate** | Choose **Add reading** to record humidity and temperature, or [connect a Bluetooth sensor](#xiaomi-temperature-and-humidity-sensor). |

**Prayer times** defaults to Pendik, Istanbul. Tap the place name to change the province and district. After Isha, the countdown shows the time until the next day's Fajr. The first download requires internet access. SmartDesk stores the [EzanVakti](https://ezanvakti.emushaf.net/) schedule in the browser and refreshes it when ten days remain. Saved dates are available offline.

**Weather** updates every 15 minutes using [Open-Meteo](https://open-meteo.com/). The default location is near central Pendik, independent of the prayer location. SmartDesk does not request GPS access. Offline, the widget shows the last reading and its timestamp. Animated icons reflect the conditions in both Dashboard and Standby. Clear and partly cloudy skies show the sun by day and the moon at night. Browsers that support **Reduce Motion** keep the icons still when that preference is enabled.

## Themes

Open **Edit dashboard** and select **Auto**, **Light**, or **Dark**. The default, **Auto**, switches to light mode at sunrise in Pendik and dark mode at sunset.

In dark mode, choose **Default**, **Midnight blue**, **Purple**, **Emerald**, **Burgundy**, or **Graphite** below the mode selector. The color stays in this browser and returns at sunset in Auto mode. Light mode and Standby keep their own appearance.

**Use weather colors** adjusts all three modes to conditions in Pendik, even when the Weather widget is hidden. If the weather data is more than 90 minutes old, SmartDesk uses the theme's neutral colors. It caches seven days of sunrise and sunset times from [Open-Meteo](https://open-meteo.com/en/docs) and uses seasonal estimates for Pendik outside that range.

Translucent layers give widgets a frosted-glass appearance. Browsers that support background blur also soften the area behind each widget.

## Pair devices

Start with the device that holds the notes and tasks you want to keep. Pairing gives each device read and write access to one shared dashboard.

1. In a terminal on the Ubuntu host or over SSH, run `cd ~/smartdesk && ./bagla`.
2. If you configured a local network address, scan the QR code in the terminal and tap **Pair device** on the page that opens. Alternatively, open SmartDesk on the device, choose **Pair device**, and enter the eight-digit code.
3. If the local and server dashboards differ, choose **Use server dashboard** to download the server copy or **Send this dashboard** to share the local copy. SmartDesk does not merge the two versions. Before replacing a local dashboard, it saves a copy under `smartdesk.before-sync` in browser storage.
4. Wait for **Synced**. To add another device, choose **Synced → Add device via QR code** on a paired device. Scan the code on the new device on the same network and confirm. You can also run `./bagla` again on the server.

Each code works once and expires after 10 minutes or five failed attempts. Generating a new code invalidates the previous one. **Keep the code and screenshots of it private.** Anyone with the code and network access can pair a device and read connected account data. If scanning opens Safari and you want to pair the Home Screen app, enter the numeric code in that app.

### What syncs

| Shared across paired devices | Local to each browser |
| --- | --- |
| Notes, tasks, calendar entries, manual readings, timers, and prayer location | Interface language, weather cache, news feed URL and headlines, clock correction, and device credentials |
| Widget order and width, clock settings, appearance mode, and weather color setting | Active tab, dark theme color, Dashboard or Standby view, Standby clock style, and last Standby widget |

SmartDesk sends saved changes to the server. Other open devices check for updates about every 15 seconds. Offline changes upload when the device reconnects.

Choose **Disconnect and keep local data** to disconnect one device. If a device is lost, run `cd ~/smartdesk && ./bagla revoke` on Ubuntu to revoke **all** device keys. Pair the devices you trust again. Revoking access leaves previously saved copies on those devices.

### Backups and recovery

Keep `~/smartdesk/.smartdesk/desk/` private. The current dashboard is in `board.json`. The `backups/` directory holds the last 20 revisions and the final version from each of the last 30 days with changes. Unchanged data does not create a new backup. These files share the server's disk, so keep an encrypted copy on separate storage as well.

To restore a backup on Ubuntu, choose a filename from the list and enter it without the `.json` extension. Restoring an earlier dashboard creates a new revision.

```bash
cd ~/smartdesk
ls .smartdesk/desk/backups
read -r -p 'Backup name without .json ' revision
systemctl --user stop smartdesk
node desk.cjs restore "$revision"
systemctl --user start smartdesk
```

## Integrations

### Google Calendar

Choose **Add widget → Google Calendar** for a read-only agenda. Your entries in the built-in **Calendar** stay separate. SmartDesk cannot create or edit Google Calendar events through this feed.

1. On a computer, open Google Calendar settings. Under **Settings for my calendars**, choose your calendar, then **Integrate calendar**. Copy the **Secret address in iCal format**. See [Google's calendar guide](https://support.google.com/calendar/answer/37648?hl=en) for details. Work or school administrators may disable this option. Your calendar can stay private.
2. Run `cd ~/smartdesk && ./bagla calendar` on the server. Paste the URL only at the hidden prompt and press Enter. Keep it out of command arguments, browser address bars, chat, and Git. After validation, SmartDesk stores it on the server in `.smartdesk/desk/gcal.json`.
3. [Pair the device](#pair-devices) and tap the widget's refresh icon. The agenda shows up to 100 ongoing and upcoming events across seven calendar days, including today, in Türkiye time. It supports all-day and recurring events. While the widget is open, the server refreshes the feed about every five minutes. The feed size limit is 8 MB.
4. To disconnect, run `./bagla calendar off` in the project directory and reload open dashboards. If the URL was exposed, reset the secret address in Google Calendar.

**Privacy** — All paired devices can read event titles and times. The server keeps descriptions, locations, attendees, and the secret URL out of browser responses. Google events stay out of the shared dashboard file and its backups. Only use trusted devices and networks because local HTTP traffic is unencrypted.

### Todoist

Run `cd ~/smartdesk && ./bagla todoist` on Ubuntu and paste your [personal API token](https://www.todoist.com/help/todoist/integrations/find-your-api-token-Jpzx9IIlB) at the hidden prompt. SmartDesk validates the token and stores it only on the server.

**Work → Todoist** shows up to 100 overdue tasks and tasks due today, excluding tasks assigned to someone else. It refreshes about once a minute while open. Select a task to open it in Todoist. SmartDesk leaves tasks unchanged. All paired devices can see the connected account's tasks.

SmartDesk is an independent project. Todoist did not create, sponsor, or endorse it and has no affiliation with it. Use your personal token only on your own server. Use [OAuth](https://developer.todoist.com/) for deployments that serve other users.

### Currency and gold

**Home → Currency and gold** displays buy and sell prices in Turkish lira for USD, EUR, and one gram of gold, along with percentage changes. The widget refreshes [Trunçgil Finans](https://finans.truncgil.com/docs/) data every five minutes and shows the source timestamp and a warning when prices are stale.

### Xiaomi temperature and humidity sensor

You can always enter readings manually in **Home → Room climate**. Automatic readings require a Bluetooth Low Energy (BLE) adapter on Ubuntu and a thermometer that supports `EBE0CCC1` notifications. SmartDesk reads the [MHO-C401 measurement format](https://github.com/OzzyCzech/MHO-C401). Check hardware and firmware compatibility even if the product name matches.

```sh
sudo apt install bluez python3-bleak python3-dbus
sudo systemctl enable --now bluetooth
cd ~/smartdesk
./bagla sensor
```

Select your sensor from the list or enter its Bluetooth address. The first successful reading sets up a five-minute timer. Ubuntu handles Bluetooth access, so the browser needs no Bluetooth permissions. The widget shows the latest manual or automatic reading. After 15 minutes, an automatic reading is labeled **Last reading**.

Check progress with `journalctl --user -u smartdesk-sensor -n 20`. To stop automatic readings, run `systemctl --user disable --now smartdesk-sensor.timer`.

### RSS and Atom news feeds

News is off on a fresh installation. You choose the source.

1. Select **Add widget → News → Add source**. If the widget is already on the page, tap **Add source**.
2. Enter the direct HTTPS URL of a public RSS or Atom feed you have permission to use. **Save** checks the feed and keeps the previous address if the check fails.
3. Tap a headline or **Read** to open the publisher's website. Swipe or use the arrows to change stories. Tap pause to stop the automatic 10-second rotation.
4. Use the settings icon in the top right of the widget to edit the URL or choose **Remove source**. Hiding the widget preserves the source.

The browser stores the URL locally and sends it to the SmartDesk server with each feed request. **Never use URLs containing passwords, private subscription links, or access keys.** The browser parses the XML and keeps the source name, up to 20 headlines, links, and available publication times in memory. SmartDesk skips article images and summaries and does not save the feed to disk. The widget refreshes about every 10 minutes while visible.

Use the final feed URL because the server rejects redirects. The server accepts UTF-8 feeds up to 1 MB over the standard HTTPS port from hostnames that resolve to public IPv4 addresses. Article links must be absolute HTTP or HTTPS URLs.

### Mac music controls

1. Start `SmartDesk.command` on your Mac, then open `Muzik.command`. The first run requires Xcode Command Line Tools to compile the helper.
2. If macOS requests permission, review the requesting app under **System Settings → Privacy & Security → Accessibility**. Read [Apple's guidance](https://support.apple.com/en-ie/guide/mac-help/mh43185/27/mac/27) and grant access only to an app you trust.
3. On your iPad, open the Mac's local server URL and tap the music note beside SmartDesk. Enter the six-digit code from Terminal. It expires after five minutes or five attempts. Reopen `Muzik.command` for a new code.
4. Start playback on the Mac. Use the music note menu to send previous track, play/pause, and next track commands. macOS determines which player handles the media keys.

Keep the Mac awake and on the same trusted network as the iPad. Music controls use a separate pairing code and unencrypted HTTP. Only one browser can control playback at a time. Pairing a new browser replaces the previous connection. Tap **Unpair** to disconnect. Keep `.smartdesk/` private.

## Storage and offline access

SmartDesk saves the dashboard in the browser and, after pairing, on the server. Unpaired browsers have separate records. Clearing site data can remove local entries and cached files. SmartDesk has no sync integration with Apple Notes or Apple Calendar.

The server delivers the dashboard files and forwards weather and prayer time requests. If the server is unavailable, the browser tries the providers directly. Notes and manual humidity readings stay out of those requests.

The server must be running on first launch. For older versions of Safari, SmartDesk provides an [offline application cache manifest](https://developer.apple.com/library/archive/documentation/iPhone/Conceptual/SafariJSDatabaseGuide/OfflineApplicationCache/OfflineApplicationCache.html). The cloud indicator reports whether the browser saved the app files. Personal data is stored separately. Offline startup has yet to be verified on a physical iPad. If the app fails to reopen, start the server and try the same URL again.

## Project files

| Files | Purpose |
| --- | --- |
| `index.html`, `style.css`, `app.js` | Dashboard interface with ES5-compatible browser code |
| `language.js`, `standby.js`, `sky.js` | Interface translations, Standby view, and weather-based themes |
| `server.cjs`, `pairing.cjs` | HTTP server, QR codes, and the offline manifest for older Safari versions |
| `desk.js`, `desk.cjs` | Dashboard sync, device access, backups, and connected services |
| `google-calendar.cjs`, `news.js`, `rss.cjs` | Calendar and news feeds |
| `media.cjs`, `media-keys.m` | Mac pairing and the helper that sends the three media keys |
| `sensor.py` | Bluetooth sensor setup and readings on Ubuntu |

The server defaults to port `8787`. Set `SMARTDESK_PORT` to change it. When started directly without `SMARTDESK_HOST`, it uses the IPv4 address of the `en0` interface if available, falling back to `127.0.0.1`. The Ubuntu user service explicitly defaults to `127.0.0.1`.

The retro clock uses system fonts. Timers and temperature readings use a local copy of Outfit Light. See the [font license](assets/Outfit-LICENSE.txt).

## Tests

With dependencies installed, run the test suite from the project directory using a current Node.js LTS release.

```sh
npm test
```

## License

SmartDesk's original code and documentation are available under the [MIT License](LICENSE). See the [third-party notices](THIRD_PARTY_NOTICES.md) for fonts, dependencies, and external services. [Open-Meteo](https://open-meteo.com/) provides weather data under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Its free API is limited to non-commercial use.
