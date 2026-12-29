![RESONANCE · DSH × HALOFLUX](docs/screenshots/cover-1312.png)

[![Release](https://img.shields.io/github/v/release/ACyCar1o/dsh-hud-haloflux)](https://github.com/ACyCar1o/dsh-hud-haloflux/releases/latest) [![Windows CI](https://github.com/ACyCar1o/dsh-hud-haloflux/actions/workflows/ci.yml/badge.svg)](https://github.com/ACyCar1o/dsh-hud-haloflux/actions/workflows/ci.yml) ![Node](https://img.shields.io/badge/Node.js-24_LTS-339933) [![License](https://img.shields.io/badge/PolyForm_NC_%2B_MIT-licenses-64748b)](NOTICE.md)

# Resonance · A live wallpaper for AI sessions

[中文](README.md) · **English**　｜　[Download for Windows](https://github.com/ACyCar1o/dsh-hud-haloflux/releases/latest/download/DSH-HUD-portable.zip) · [Setup guide](INSTALL.md) · [Changelog](CHANGELOG.md)

Watch the ring accelerate as DeepSeek Harness calls tools and slow down as work settles. Follow DeepSeek in blue and Codex in green, with session titles and token counts side by side.

![Two simulated sessions on the v1.31.2 wallpaper](docs/screenshots/demo-1312.gif)

[Full HD desktop](docs/screenshots/overview-1312.png) · [Ring detail](docs/screenshots/ring-1312.png) · [Media controls](docs/screenshots/player-1312.png)

> Captured in v1.31.2 with synthetic data and no audio. Original visual by [Ryder191](https://github.com/Ryder191/haloflux). Noncommercial use only. See [NOTICE](NOTICE.md).

## Reading the display

![Recent calls, session activity, tool distribution and usage panels](docs/screenshots/panels-1312.png)

- **Follow a task.** Read the active card and recent tool calls. Motion indicates activity. Check the source app for the final result.
- **Compare usage.** The lower panels separate DeepSeek billing from Codex limits. Missing fees stay unavailable.
- **Use a second screen.** Select a monitor in Lively. Optional spacedesk recovery requires one unambiguous, empty secondary display in per-screen mode. Occupied screens are left alone.
- **Control playback.** Expand the media panel for Windows controls. Collapsing it stops media polling.

## Quick start

1. Install [Node.js 24 LTS](https://nodejs.org/) on Windows 10 or 11. Extract the portable archive to a permanent folder. No npm install is required.
2. Open a standalone PowerShell window in the folder containing both `dsh-hud` and `haloflux`. This starts the service and registers it at user sign-in.

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\dsh-hud\install.ps1
```

3. Open the [local preview](http://127.0.0.1:7788/wall). For a desktop wallpaper, import `dsh-hud/wall-proj` into [Lively](https://github.com/rocksdanister/lively) and pick a monitor. Optional tablet recovery also requires PowerShell 7 and a compatible desktop build of Lively.

If the preview fails, check [service status](http://127.0.0.1:7788/stats) for `service: dsh-hud` and a matching version. Check [custom data roots](INSTALL.md#data-paths) if sessions are missing. The service binds to loopback. External fonts may load. Hide private titles, balances and media information before sharing.

## Performance

v1.31.2 includes incremental panel updates and on-demand media queries. In an earlier four-run comparison of v1.31.0 and v1.31.1, mean process-group CPU fell from **2.19% to 0.71%**. See [measurements and limitations](docs/PERFORMANCE.md) for GPU and memory figures.

[Architecture](docs/ARCHITECTURE.md) · [Diagnostics](INSTALL.md#diagnosis) · [Roadmap](ROADMAP.md) · [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md)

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
