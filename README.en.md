<img src="docs/images/banner.png" alt="PWave – Earthquake Alerts Japan, over lines recorded by a seismometer">

# PWave

[日本語](README.md) | English | [Website](https://pwave.aki.sh/en/) | [Status](https://status.aki.sh/pwave)

[![CI](https://github.com/AxAce67/pwave/actions/workflows/ci.yml/badge.svg)](https://github.com/AxAce67/pwave/actions/workflows/ci.yml) [![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE) ![Node.js 24+](https://img.shields.io/badge/Node.js-24%2B-5FA04E?logo=nodedotjs&logoColor=white) ![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white) ![discord.js 14](https://img.shields.io/badge/discord.js-14-5865F2?logo=discord&logoColor=white)

A Discord bot that reports earthquakes and tsunamis in Japan, with maps. It posts one message per earthquake and keeps updating that message as new information arrives.

<img src="docs/images/intensity-en.png" width="600" alt="Map drawn by PWave, showing the maximum intensity, hypocenter, magnitude, depth and the intensity of each area">

> [!WARNING]
> This is an unofficial bot. Information may be delayed, wrong or missing. Always check official sources such as the Japan Meteorological Agency (JMA) before making safety decisions.

## Features

- **Does not wait for the intensity report:** posts detected shaking and Earthquake Early Warnings before intensities are announced
- **Keeps the channel quiet:** updates one message from the first report to the final details, and replies to it for warnings, cancellations and earthquakes that turn out to be intensity 4 or higher
- **Maps you can read at a glance:** redraws intensities, hypocenters, warning areas and tsunami coasts with every report
- **Covers tsunamis:** follows Major Tsunami Warnings, Tsunami Warnings and Advisories until they are lifted
- **Only what you need:** filters by intensity and prefecture, and can mention a role for strong earthquakes
- **Keeps going:** continues reporting earthquakes and tsunamis from JMA data if P2PQuake goes down, recovers what was missed while disconnected, and sends the server owner one direct message when alerts can no longer be delivered
- **Japanese and English:** messages are in Japanese by default; switch under "More settings" ("そのほかの設定") in `/quake settings`

## Example maps

Drawn from real past announcements.

<table>
<tr>
<td width="50%"><img src="docs/images/forecast-en.png" alt="Map of an Earthquake Early Warning forecast"><br><b>Early Warning (forecast)</b><br>Estimated hypocenter</td>
<td width="50%"><img src="docs/images/warning-en.png" alt="Map of an Earthquake Early Warning"><br><b>Early Warning (alert)</b><br>Areas where strong shaking is expected</td>
</tr>
<tr>
<td width="50%"><img src="docs/images/intensity-en.png" alt="Map of intensities"><br><b>Earthquake report</b><br>Intensity by area and hypocenter</td>
<td width="50%"><img src="docs/images/tsunami-en.png" alt="Map of tsunami warnings"><br><b>Tsunami</b><br>Coasts under warnings and advisories</td>
</tr>
</table>

## Notification stages

Information arrives in this order and updates the same message. Some earthquakes skip stages.

| Stage | Trigger | What is shown |
|---|---|---|
| Shaking detected | Analysis of reports from P2PQuake users | Unconfirmed. Changes to "no announcement" if JMA publishes nothing within 6 minutes |
| Forecast | Earthquake Early Warning (forecast) | Estimated hypocenter. Predicted intensity and magnitude are not shown. Changes to "no report" if no intensity is published within 10 minutes |
| Warning | Earthquake Early Warning (alert) | Areas where strong shaking is expected. Predicted intensity and magnitude are not shown |
| Earthquake report | JMA announcement | Intensity, hypocenter, magnitude and tsunami status |

Weak earthquakes are often not detected from user reports. In that case, the first notification is an Early Warning forecast or the JMA announcement.

## Usage

1. [Add the bot to your server](https://discord.com/oauth2/authorize?client_id=1586026381165334602&scope=bot+applications.commands&permissions=117760), or [host it yourself](#self-hosting).
2. Run `/quake setup` in the channel that should receive alerts.
3. Choose the minimum intensity and regions with `/quake settings`.

| Command | Description | Required permission |
|---|---|---|
| `/quake setup` | Send alerts to the current channel | Manage Server |
| `/quake settings` | Set the channel, minimum intensity, regions, shaking and tsunami alerts, mentions and language | Manage Server |
| `/quake disable` | Turn alerts off | Manage Server |
| `/quake test` | Send a test alert | Manage Server |
| `/quake status` | Show the current settings | None |
| `/quake latest` | Show the latest earthquake on a map, with a menu of other recent ones | None |
| `/quake help` | Explain how to use the bot and what it sends | None |

### When notifications are sent

<details>
<summary><b>Region filter</b></summary>

Choose prefectures in `/quake settings` to receive only information that affects them. With none selected, the bot covers all of Japan.

- Earthquake reports are sent when the intensity in the chosen prefectures reaches the minimum intensity. Overseas earthquakes are not sent.
- Early warnings, tsunami alerts and shaking alerts are sent when their areas include a chosen prefecture.
- Once a message is posted, it keeps being updated even if later reports no longer match.

</details>

<details>
<summary><b>Detected shaking</b></summary>

Shaking alerts are sent before any intensity is known, so the minimum intensity setting does not apply to them. You can turn them off with `/quake settings`.

</details>

<details>
<summary><b>Early Warning forecasts</b></summary>

JMA also issues these for weaker earthquakes that do not reach the alert level. They arrive before the intensity reports, but they are estimates that may change or be cancelled. Small earthquakes often have none, and a forecast can arrive after the shaking.

They are sent when the minimum intensity is "All earthquakes" and no prefectures are chosen. You can turn them off under "More settings" in `/quake settings`.

</details>

<details>
<summary><b>When an earthquake turns out to be strong</b></summary>

Editing a message makes no sound. If an earthquake was first posted as detected shaking or a forecast and turns out to be intensity 4 or higher, the bot also sends one reply. If the minimum intensity is above 4, it replies when that intensity is reached. It does not reply again if a warning or a mention already did.

</details>

<details>
<summary><b>Overseas earthquakes</b></summary>

JMA also announces large earthquakes and eruptions abroad. They are sent when the minimum intensity is "All earthquakes" and no prefectures are chosen. You can turn them off under "More settings" in `/quake settings`.

</details>

<details>
<summary><b>Mentions</b></summary>

Choose a role and an intensity under "More settings" in `/quake settings`. The role is mentioned once when that intensity is reached. Early warnings count as intensity 5 Lower or above. For tsunamis, the role is mentioned for Tsunami Warnings and Major Tsunami Warnings.

Turn on "Allow anyone to @mention this role" in the role settings. The settings panel shows a warning if it is off.

</details>

<details>
<summary><b>Tsunami</b></summary>

Tsunami warnings and advisories are posted separately from earthquakes. The same message is updated from issue to cancellation, with a reply when the level is raised or the alert is lifted. The minimum intensity setting does not affect them.

Tsunami information comes from P2PQuake. JMA data is also checked directly every minute, so alerts still arrive if P2PQuake goes down, though they can be a few minutes late.

</details>

## Self-hosting

You need Node.js 24 or later and a bot created in the [Discord Developer Portal](https://discord.com/developers/applications).

```bash
npm install
cp .env.example .env        # Set DISCORD_TOKEN and DISCORD_CLIENT_ID
npm run register:commands   # Register slash commands
npm run dev
```

Invite the bot with the `bot` and `applications.commands` scopes and these permissions: View Channels, Send Messages, Embed Links, Read Message History and Attach Files (without Attach Files, our own map is not shown). Then run `/quake setup` in the channel that should receive alerts.

### Environment variables

Only `DISCORD_TOKEN` and `DISCORD_CLIENT_ID` are required. See [.env.example](.env.example) for all variables and their defaults.

| Variable | Description |
|---|---|
| `DATABASE_URL` | Path to the SQLite file |
| `LOG_LEVEL` | Log verbosity |
| `HEALTH_PORT` | Port of the HTTP server for monitoring (not started when empty) |
| `P2PQUAKE_LOG_INCOMING` | Set to `true` to log every incoming message |
| `WOLFX_WS_URL` | Where to receive Early Warning forecasts. Leave empty to turn them off |
| `YAHOO_IMAGE_RETRY_DELAYS_MS` | When to try fetching the image, in milliseconds after a report arrives |
| `JMA_POLL_INTERVAL_MS` | How often to check JMA data, in milliseconds |

### Docker

```bash
docker build -t pwave .
docker run --rm --env-file .env -e DATABASE_URL=/data/pwave.sqlite -e HEALTH_PORT=8080 pwave node dist/scripts/register-commands.js
docker run -d --name pwave --restart unless-stopped --env-file .env \
  -e DATABASE_URL=/data/pwave.sqlite -e HEALTH_PORT=8080 -v pwave-data:/data pwave
```

Two copies running on one token send every alert twice. When updating, stop the old one before starting the new one.

- `/live` returns 200 while the process works (for the container health check).
- `/ready` returns 200 while both Discord and P2PQuake are connected, and 503 otherwise (for monitoring). It also shows the state of Wolfx, which does not affect the result.

### Backups

The bot copies its database once a day to `backups/` next to it, and keeps seven days. To restore one, stop the bot, delete the `-wal` and `-shm` files of the database, and copy the backup over the database file.

## Development

```bash
npm run lint    # Type check
npm test        # Run tests
npm run build   # Compile to dist/
npm start       # Run the compiled bot
npm run timings # Time from announcement to post over the last 30 days
```

| Directory | Role |
|---|---|
| `src/sources` | Fetching from P2PQuake, Wolfx, JMA and Yahoo |
| `src/domain` | Matching earthquakes, deciding their stage and interpreting tsunami data |
| `src/services` | Receiving, merging and notifying |
| `src/storage` | SQLite persistence |
| `src/ui` | Discord message formatting (texts are in `src/ui/texts`) |
| `src/commands`, `src/interactions` | Slash commands |
| `site` | Website, terms and privacy policy (`node site/build.ts` writes to `site/dist`) |

## Data sources

- [Japan Meteorological Agency](https://www.jma.go.jp/bosai/map.html#contents=earthquake_map) (earthquake data, reformatted for display)
- [P2PQuake](https://www.p2pquake.net/) (earthquake, tsunami and early warning information is based on JMA announcements)
- [Wolfx Project](https://wolfx.jp/) (Earthquake Early Warnings, based on JMA announcements)
- [JMA multilingual dictionary](https://www.data.jma.go.jp/developer/multilingual.html) (English place names and safety advice, partly adapted)
- [Yahoo! JAPAN Weather & Disaster](https://typhoon.yahoo.co.jp/weather/jp/earthquake/list/) (fallback intensity maps)
- [JMA GIS data](https://www.data.jma.go.jp/developer/gis.html) and [intensity stations](https://www.data.jma.go.jp/eqev/data/intens-st/) (processed into `assets/`; rebuild with `scripts/build-map-assets.py`)
- [Natural Earth](https://www.naturalearthdata.com/) (world map, public domain; rebuilt by `scripts/build-world-map.py`)
- [Noto Sans JP](https://github.com/notofonts/noto-cjk) (map text and the website's Latin letters, SIL Open Font License 1.1)
- [BIZ UDPGothic](https://github.com/googlefonts/morisawa-biz-ud-gothic) (the website's Japanese text, SIL Open Font License 1.1, rebuilt with `scripts/build-site-fonts.sh`)
- [Global Seismograph Network (IU)](https://doi.org/10.7914/SN/IU) (banner waveform: the earthquake off the east coast of Hokkaido on December 18, 2026, recorded at station MAJO in Matsushiro, Nagano)

> [!NOTE]
> The Wolfx operator confirmed in December 2026 that the way PWave uses the data, for Discord notifications and maps, needs no individual permission. Attribution is required. If you redistribute the data, for example through an API, or change how it is used, check the [terms](https://wolfx.jp/en/legal/terms).

## License

The code is under the [MIT License](LICENSE). The map and station data in `assets/` are processed from JMA data, and the fonts are under the SIL Open Font License 1.1 ([Noto Sans JP](assets/fonts/OFL.txt), [BIZ UDPGothic](site/public/fonts/OFL.txt)).
