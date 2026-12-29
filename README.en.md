# DSH × HALOFLUX — Live Session-Driven Desktop Wallpaper

[中文](README.md) | **English**

![Version](https://img.shields.io/github/v/tag/ACyCar1o/dsh-hud-haloflux?label=version&color=blue)
![Node](https://img.shields.io/badge/node-24%20LTS-339933)
![License](https://img.shields.io/badge/license-PolyForm%20NC%20%2B%20MIT-lightgrey)
![Platform](https://img.shields.io/badge/platform-Windows%2010%2F11-0078D4)

[Download v1.31.2](https://github.com/ACyCar1o/dsh-hud-haloflux/releases/download/v1.31.2/DSH-HUD-portable.zip) · [Installation](INSTALL.md) · [Changes](CHANGELOG.md)

**共振 RESONANCE** puts DeepSeek Harness and Codex on one desktop. Read the blue numbers on the left for DeepSeek and the green numbers on the right for Codex. Compare tokens, input, output, cache hits and tool calls without switching windows.

The HALOFLUX ring responds to session activity. The lower panels show recent tools, the DeepSeek ledger and Codex quota when available. Session titles can appear on screen. The screenshots and silent GIF below use simulated sessions and usage data.

> ⚠️ HALOFLUX is licensed under **PolyForm Noncommercial** — **personal, non-commercial use only**.
> Details in [NOTICE.md](NOTICE.md). The on-screen credit is hidden by default; set `SHOW_CREDIT = true` in `bridge.js` to show it again.

![Live demo](docs/screenshots/demo-131.gif)

**New in v1.31.2** · Fewer redundant UI updates, isolated display recovery and [custom data folders](INSTALL.md#data-paths).

[Full resolution preview](docs/screenshots/overview-131.png)

**Tablet reconnect** · In Lively’s per-screen mode, one non-primary spacedesk display can recover an empty wallpaper slot. Other screens and existing wallpapers are left alone. Requires PowerShell 7, compatible Lively desktop IPC and the configured library folder. See [setup](INSTALL.md).

## Features

- **Driven by real data** — event rate → ring speed; every tool call → a real beam burst; errors → denser flashes
- **Idle standby** — after ~4 s without events the timeline drops to 10% speed instead of spinning forever
- **Usage & cost** — today's tokens, spend, balance, cache hit rate, peak/off-peak countdown (from the `dsh-cost-meter` ledger)
- **Local music** — read and control the system media session; the player panel is collapsible
- **Chinese UI** — MiSans for Chinese, JetBrains Mono for Latin/digits
- **Wallpaper-ready** — Lively / Wallpaper Engine project with auto-reconnect when the service restarts

![Panels](docs/screenshots/panels-131.png)

*Compare sessions, tool activity and quotas. Missing values appear as a dash.*

![Ring data band](docs/screenshots/ring-131.png)

*Ring detail with sample activity.*

![Local player](docs/screenshots/player-131.png)

*Local player: reads the Windows media session (QQ Music / Spotify, ...), with prev / play-pause / next.*


## Typography

One stack everywhere: **JetBrains Mono (digits/Latin) → MiSans → HarmonyOS Sans SC → Microsoft YaHei**.

| Tier | Usage | Size | Weight | Color |
|---|---|---|---|---|
| Display | current-task verb, progress headline | 16px | 800 | `#ffffff` |
| Panel title | panel headers | 10px (mini 8.5px) | 800 | `#e8eaee` / `#9aa0aa` |
| Body | list rows, descriptions | 9.5px | 400 | `#b9bec7` |
| Emphasis | verbs, key values | 9.5px | 700 | `#ffffff` |
| Muted | timestamps, units, hints | 9.5px | 400 | `#8d939c` |
| Chart labels | tool distribution, ring cards | 9.5px | 700 | `#e8eaee` |
| Numerals | event rate, counters | 9.5–11px mono | 700 | `#ffffff` |
| Ring | data cards on the band (band-limited) | 9px / 6px | 800 / 500 | white 100% / 90% |

Rule: one size and weight per tier; verbs and values always bold+white; secondary info always muted.

All text (chart labels, counters, event-rate value) is rendered as **DOM**; canvas only draws the bars/heat graphics, so fonts can never drift between the panels and the charts.

> Current version: see [`VERSION`](VERSION) · see [CHANGELOG.md](CHANGELOG.md) for what each release fixes

## Quick start

v1.31.2 requires Node with native Zstd support. Enable startup in Lively itself if desired. The HUD no longer restarts the entire wallpaper host. The /stats endpoint reports Canvas draws and card updates separately. Neither measures tablet delivery.

```powershell
# 1. Node.js 24 LTS (the only runtime dependency; the server has zero npm packages)
winget install OpenJS.NodeJS.LTS

# 2. Unpack this project and run the installer (writes autostart + starts the server)
powershell -NoProfile -ExecutionPolicy Bypass -File dsh-hud\install.ps1

# 3. Install Lively Wallpaper
winget install --id rocksdanister.LivelyWallpaper

# 4. Lively -> Add wallpaper -> URL -> http://127.0.0.1:7788/wall
```

Full prerequisites and troubleshooting: [INSTALL.md](INSTALL.md).

## Layout

| Path | Purpose |
|---|---|
| `dsh-hud/server.mjs` | Data service: incremental session decoding, SSE, media/external-AI/usage proxies |
| `dsh-hud/bridge.js` | Bridge injected into HALOFLUX: live linking, panels, localization, wallpaper mode |
| `dsh-hud/fix-wallpaper-screen.ps1` | Starts the spacedesk-only check via tablet-lively.ps1 |
| `dsh-hud/media.ps1` | System media session (prev/play/next) |
| `dsh-hud/external.ps1` | ChatGPT desktop state via UI Automation |
| `dsh-hud/wall-proj/` | Lively / Wallpaper Engine wallpaper project |
| `dsh-hud/install.ps1` | One-shot installer (autostart + start) |
| `haloflux/` | Original HALOFLUX visuals (untouched; the bridge is injected at runtime) |

## Architecture

```
~/.dsh/sessions/<workspace>/session-*.jsonl.zstd
        │ decoded incrementally every 500 ms (multi-frame zstd)
        ▼
dsh-hud/server.mjs  (127.0.0.1:7788)
        │ SSE /stream · JSON /state /usage /media /external
        ▼
haloflux/lab.html + runtime-injected bridge.js
        │ setParam() / onBeat() drive internal params
        ▼
Lively Wallpaper (WebView2) → desktop wallpaper
```

## Performance

Compare /stats canvasFps and cardFps at the same resolution and workload. These measure local rendering, not network delivery.

## Author & credits

- **Author**: 竹子Away (ACyCar1o) · [Bilibili](https://space.bilibili.com/8124574) · [GitHub](https://github.com/ACyCar1o)
- **Original visual**: **HALOFLUX** by **Ryder191** (`RYDER CODE / Ms MAIKEBAIs CAT`, Bilibili: **麦克白夫人的猫**)
  - [GitHub](https://github.com/Ryder191/haloflux) · [Bilibili](https://space.bilibili.com/485939159) · [Original demo video](https://www.bilibili.com/video/BV1dhn163E2V)

## License

| Part | License | Commercial use | Requirement |
|---|---|---|---|
| `haloflux/` visual engine | HALOFLUX **PolyForm Noncommercial 1.0.0** | ❌ **strictly forbidden** | keep copyright notice, author and repo link |
| `dsh-hud/` scripts | **MIT** (`LICENSE-MIT`) | allowed (visual part still restricted) | keep copyright/license notice |
| background music | **CC0** by the original author | allowed | none |

**Commercial use includes** (as stated by the original author): use inside or on behalf of a company,
integration into commercial products/services, client or paid work, selling the software or its output
(paid wallpapers, templates, assets, videos), and commercial advertising/promotion. No commercial license is offered.

**Republishing on wallpaper platforms** must keep in the item description:
`Original work: HALOFLUX by Ryder191 (RYDER CODE / Ms MAIKEBAIs CAT)` and
`Source: https://github.com/Ryder191/haloflux`, must not pretend to be original, must not make any profit,
and must ship the `LICENSE`.

**Posting videos/screenshots** (Bilibili, Douyin, YouTube, X, ...) requires the source in the caption/title/description:
`Source: HALOFLUX by Ryder191 - https://github.com/Ryder191/haloflux` (if links are not allowed: `GitHub: Ryder191/haloflux`).

See **[NOTICE.md](NOTICE.md)** and **[LICENSE](LICENSE)** for the full terms.
The on-canvas credit line is hidden by default (`SHOW_CREDIT = true` in `bridge.js` re-enables it); attribution lives in README/NOTICE.

## Related projects

### Runtime dependencies (used directly)

| Project | License | Role |
|---|---|---|
| [Ryder191/haloflux](https://github.com/Ryder191/haloflux) | PolyForm Noncommercial 1.0.0 | Visual engine; `haloflux/` in this repo is its original files, `bridge.js` is injected at runtime |
| [rocksdanister/lively](https://github.com/rocksdanister/lively) | GPL-3.0 | Wallpaper host; mounted/reloaded via `setwp`, using `--system-information` and `--pause-event` |

### Design references (no code reused)

These projects informed product direction and engineering decisions only. No source code from them is included in this
repository; copyrights and licenses remain with their respective authors.

| Project | Reference point |
|---|---|
| [Ke-wood/dsh-haloflux](https://github.com/Ke-wood/dsh-haloflux) | First DSH Web GUI port; proved session-driven visuals work |
| [Michael-ZAG/dsh-haloflux](https://github.com/Michael-ZAG/dsh-haloflux) | HUD layout, phase ring and context arc explorations |
| [b1ub1u/dsh-hud-haloflux-live2](https://github.com/b1ub1u/dsh-hud-haloflux-live2) | Multi-platform screen; its finding that `setwp --file reload` leaks a 2–3.5GB WebView process shaped our restart strategy |
| [caihao373-star/agent-halo](https://github.com/caihao373-star/agent-halo) | Multi-agent monitoring and plan-progress ring, reference for the "Other AI" panel |

> Apart from the runtime dependencies above, this project contains no code from other projects.
