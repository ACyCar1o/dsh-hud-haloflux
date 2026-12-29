# DSH × HALOFLUX — 实时联动桌面壁纸

**中文** | [English](README.en.md)

![Version](https://img.shields.io/github/v/tag/ACyCar1o/dsh-hud-haloflux?label=version&color=blue)
![Node](https://img.shields.io/badge/node-%E2%89%A522-339933)
![License](https://img.shields.io/badge/license-PolyForm%20NC%20%2B%20MIT-lightgrey)
![Platform](https://img.shields.io/badge/platform-Windows%2010%2F11-0078D4)

[下载 v1.31.0](https://github.com/ACyCar1o/dsh-hud-haloflux/releases/tag/v1.31.0) · [安装指南](INSTALL.md) · [更新日志](CHANGELOG.md)

**共振 RESONANCE** 把 DeepSeek Harness 和 Codex 放在同一张动态壁纸上。顶部每组数字左蓝右绿，左边看 DeepSeek，右边看 Codex。今天用了多少 Token、缓存命中率多少、调用了几次工具，一眼就能对照。

[HALOFLUX](https://github.com/Ryder191/haloflux) 光环随会话活动改变转速。下方可以查看最近调用、DeepSeek 账本和 Codex 额度。桌面会显示会话标题，分享屏幕前请注意隐私。下方截图和无声 GIF 均使用演示数据。

> ⚠️ HALOFLUX 采用 **PolyForm Noncommercial** 许可：**仅限个人非商业使用**，详见 [NOTICE.md](NOTICE.md)。
> 署名默认不在画面上显示（`bridge.js` 的 `SHOW_CREDIT = true` 可重新打开）；完整版权信息见 `NOTICE.md` / `LICENSE`。

![整体画面](docs/screenshots/overview-131.png)

![会话活动与光环联动](docs/screenshots/demo-131.gif)

**平板重连** · Lively 使用按屏幕独立设置时，单台 spacedesk 副屏重新连接后可自动恢复空白壁纸。已有壁纸保持原样，平板离线时不回退到主屏。需要 PowerShell 7、兼容的 Lively 桌面版和匹配的壁纸库路径，详见[安装指南](INSTALL.md)。

## 特性

- **真实数据驱动**：事件速率 → 转速；每次工具调用 → 一次真实光束爆发；报错 → 闪光变密
- **多平台标题卡堆叠**：每个活跃来源一张浮动标题卡，跟随光环移动；谁最近操作谁浮到最前（全亮原尺寸），其余逐层缩小、下移、压暗；圆点到卡片有连线；会话开始/窗口出现即出现；未对话 30 分钟后开始淡出，10 分钟后消失（有对话即重置计时）
- **用量费用**：今日 tokens、花费、余额、缓存命中、峰谷剩余（读 `dsh-cost-meter` 账本）
- **机器状态**：CPU / GPU / 内存占用直接读 Lively 宿主 API（每秒刷新）
- **本地播放器**：读取系统媒体会话，可上一首 / 播放暂停 / 下一首，面板可收起
- **隐私友好**：面板上的绝对路径只显示末两段（分享前仍需检查会话标题）
- **空闲待机**：会话安静时降低光环转速
- **静默后台**：开机零窗口（`conhost --headless` + 单实例守护），node 掉线 3–10 秒自愈

![面板](docs/screenshots/panels-131.png)

*按来源查看会话、工具调用、费用和额度。缺失的统计项以短横线表示。*

![圆环数据带](docs/screenshots/ring-131.png)

*光环特写，使用模拟工具活动。*

![本地播放器](docs/screenshots/player-131.png)

*本地播放器：读取 Windows 媒体会话（QQ 音乐 / Spotify 等），可上一首 / 播放暂停 / 下一首。*


## 字体规范

全站统一：**JetBrains Mono（数字/英文）→ MiSans → HarmonyOS Sans SC → 微软雅黑**。

| 层级 | 用途 | 字号 | 字重 | 颜色 |
|---|---|---|---|---|
| Display | 「现在任务」动词、「进度」主数字 | 16px | 800 | `#ffffff` |
| 面板标题 | 各面板标题 | 10px（小窗 8.5px） | 800 | `#e8eaee` / 小窗 `#9aa0aa` |
| 正文 | 列表行、描述 | 9.5px | 400 | `#b9bec7` |
| 强调 | 动词、关键数值 | 9.5px | 700 | `#ffffff` |
| 弱化 | 时间戳、单位、辅助说明 | 9.5px | 400 | `#8d939c` |
| 图表标签 | 工具分布、环带卡片 | 9.5px | 700 | `#e8eaee` |
| 统计数字 | 事件速率、计数 | 9.5–11px（等宽） | 700 | `#ffffff` |
| 环带 | 圆环上的数据卡（受带宽限制） | 9px / 6px | 800 / 500 | 白 100% / 90% |

原则：**同一层级只能有一个字号和字重**；正文里的动词/数值统一加粗提白，辅助信息统一压灰。

所有文字（含图表标签、计数、事件速率数值）都用 **DOM 渲染**，canvas 只画柱状/热力等图形，从根上保证字体与面板完全一致。

> 当前版本见 [`VERSION`](VERSION) · 每个版本修了什么见 [CHANGELOG.md](CHANGELOG.md)


## ⚠️ 与 DSH 的进程管理冲突（重要）

DSH 在 Windows 上会把**每条命令的整棵进程树**塞进一个 `KILL_ON_JOB_CLOSE` 的 Job：

- 从命令里起的常驻进程（Lively、数据服务、守护脚本）会落进 Job，Job 关闭时被一起杀掉 → **壁纸突然消失**；
- 常驻进程不退出 → Job 永远不空 → **那条命令永远不返回**（会话卡住）；
- 卡住的命令会让 DSH 自动更新的"任务排空"检查 10 秒超时（`desktop update: task inspection timed out`）。

所以本项目**不从 DSH 命令里启动常驻进程**：它们由开机启动项拉起，并用 `conhost.exe --headless`
托管（实测零窗口）。日常恢复壁纸用 `dsh-hud\recover-wallpaper.cmd`；
维护后台用 `dsh-hud\stack.ps1`（清理重复实例、重启守护、跑一次自愈测试）。

## 快速开始

```powershell
# 1. 装 Node.js 22+（只需要它，服务端零第三方依赖）
winget install OpenJS.NodeJS.LTS

# 2. 解压本项目，运行安装脚本（自动写开机自启 + 启动服务）
powershell -NoProfile -ExecutionPolicy Bypass -File dsh-hud\install.ps1

# 3. 装 Lively Wallpaper
winget install --id rocksdanister.LivelyWallpaper

# 4. Lively -> 添加壁纸 -> URL -> http://127.0.0.1:7788/wall
```

详见 [INSTALL.md](INSTALL.md)。

## Codex Hooks（可选，反应更快更准）

默认靠轮询 `~/.codex/sessions` 判断 Codex 活动。如果装了 Codex 桌面版（支持 Hooks），
可以再加一层**事件推送**：工具开始/结束、提交、停止都会即时通知壁纸，不用等轮询。

```powershell
# 安装（用户级，自动备份 hooks.json；回滚用 -Uninstall）
powershell -NoProfile -ExecutionPolicy Bypass -File dsh-hud\install-codex-hooks.ps1
```

安装后在 **Codex 桌面版 → 设置 → Hooks** 里把 dsh-hud 的条目点一次「信任」即可。

- 覆盖事件：`UserPromptSubmit / PreModelRequest / PostModelRequest / PreToolUse / PostToolUse / PermissionRequest / Stop / Interrupt`
- 转发链：Codex Hook → `dsh-hud\codex-hook.mjs`（<1 秒退出）→ `POST http://127.0.0.1:7788/hook` → 壁纸立即打光束
- 不读 prompt / 代码 / 工具输入输出，只转事件名与工具名

## 后台运行与自愈

```
登录 → %Startup%\dsh-hud-start.vbs（ASCII、无窗口）
        → conhost.exe --headless powershell -File dsh-hud\daemon.ps1
             → 单实例守护（文件锁）
                  ├─ 7788 不在监听 → 隐藏启动 node server.mjs（掉线 3–10 秒内拉起）
                  └─ 启动时调用 fix-wallpaper-screen.ps1 选屏
```

| 脚本 | 作用 |
|---|---|
| `dsh-hud/daemon.ps1` | 守护：node 掉线自动重启，日志写 `server.log` |
| `dsh-hud/stack.ps1` | 维护：清理重复守护/node，重启一份干净的，并做自愈测试 |
| `dsh-hud/recover-wallpaper.cmd` | 壁纸丢了双击恢复（重载 + 选屏 + 打开预览） |
| `dsh-hud/start.ps1` | 一次性设置：平板重连监听 + 确保守护在跑（不常驻） |

> 不需要管理员权限、不需要计划任务；也不要从 DSH 命令里直接运行 `daemon.ps1`（它会被当成命令子进程）。

## 目录

| 路径 | 说明 |
|---|---|
| `dsh-hud/server.mjs` | 数据服务：会话增量解码、SSE、媒体/外部 AI/用量/多 Agent 探针 |
| `dsh-hud/bridge.js` | 注入 HALOFLUX 的桥：联动、面板、中文化、壁纸模式 |
| `dsh-hud/agents.mjs` | 多 Agent 探针：Codex / WorkBuddy / Claude Code（只读本机会话） |
| `dsh-hud/workbuddy-probe.ps1` | WorkBuddy OCR 备用探针（主路径走事件流，平时不运行） |
| `dsh-hud/external.ps1` | ChatGPT 桌面版状态（UI Automation） |
| `dsh-hud/media.ps1` | 系统媒体会话读写（上下曲/播放暂停） |
| `dsh-hud/fix-wallpaper-screen.ps1` | 检查 spacedesk 平板并调用 tablet-lively.ps1 |
| `dsh-hud/daemon.ps1` | 无窗口守护：node 掉线自动重启 |
| `dsh-hud/stack.ps1` | 后台维护：清重复实例 + 重启 + 自愈测试 |
| `dsh-hud/wall-proj/` | Lively / Wallpaper Engine 壁纸工程 |
| `dsh-hud/install.ps1` | 一键安装（写开机自启 + 启动守护） |
| `dsh-hud/verify-after-reboot.ps1` | 重启后自检 |
| `haloflux/` | HALOFLUX 原始视觉（未改动，服务端运行时注入 bridge） |
| `CHANGELOG.md` | 每个版本修了什么 |

## 架构

```
~/.dsh/sessions/<workspace>/session-*.jsonl.zstd      ~/.codex · ~/.workbuddy · ~/.claude
        │ 每 500ms 增量解码（多帧 zstd）                 │ 只读探针（agents.mjs）
        └───────────────────────┬────────────────────────┘
                                ▼
                  dsh-hud/server.mjs  (127.0.0.1:7788)
                                │ SSE /stream · JSON /state /usage /media /external
                                ▼
                  haloflux/lab.html + 运行时注入 bridge.js
                                │ setParam() / onBeat() 驱动内部参数
                                ▼
                  Lively Wallpaper（WebView2）→ iPad 桌面壁纸
```

## 性能（本机实测，3840×2160 / i9-14900KF）

| 场景 | CPU | 内存 |
|---|---|---|
| 数据服务 | ≈0.3% 单核 | 70–110 MB |
| 壁纸 · 待命 | ≈2–4% 单核 | ≈0.8–1.1 GB |
| 壁纸 · 工作中 | ≈30–41% 单核 | ≈1.1–1.3 GB |

> 内存大头是 Lively/WebView2 基线（换任何壁纸都差不多）。
> 可在 `bridge.js` 调 `devicePixelRatio`、帧率、`LOAD` 进一步降载。

## 作者与致谢

- **项目作者**：**竹子Away（ACyCar1o）** · [B 站主页](https://space.bilibili.com/8124574) · [GitHub](https://github.com/ACyCar1o)
- **视觉原作**：**HALOFLUX** by **Ryder191**（`RYDER CODE / Ms MAIKEBAIs CAT`，B 站：**麦克白夫人的猫**）
  - [GitHub 仓库](https://github.com/Ryder191/haloflux) · [B 站主页](https://space.bilibili.com/485939159) · [原作演示视频（B 站）](https://www.bilibili.com/video/BV1dhn163E2V)
- 感谢在 HALOFLUX 之上做 DSH 移植与 HUD 探索的社区项目（见文末 [相关项目](#相关项目)）

## 许可与权益（务必阅读）

| 部分 | 许可 | 能不能商用 | 要求 |
|---|---|---|---|
| **视觉引擎** `haloflux/` | HALOFLUX **PolyForm Noncommercial 1.0.0** | ❌ **严禁任何商业用途** | 必须保留版权声明、注明作者与仓库链接 |
| **二次开发脚本** `dsh-hud/` | **MIT**（见 `LICENSE-MIT`） | ✅ 可用（但视觉部分仍受上一条约束） | 保留版权与许可声明 |
| **背景音乐** `haloflux/audio/` | 原作者以 **CC0** 发布 | ✅ | 无 |
| **你的数据** | 只留本机 | — | 不读取登录凭据，不上传任何内容 |

**「商业用途」具体包括**（原作明文列举）：在公司内部或代表公司使用、集成到商业产品/服务、接单或有偿项目、
出售软件或它的产出（**付费壁纸、模板、素材、视频**）、**商业广告与推广**。原作不提供任何商业授权。

**转发到壁纸平台**（Steam 创意工坊 / Wallpaper Engine / Lively 等）时：简介里必须直接写
`Original work: HALOFLUX by Ryder191 (RYDER CODE / Ms MAIKEBAIs CAT)` 和
`Source: https://github.com/Ryder191/haloflux`，不得冒充原创、不得以任何形式盈利，并附带 `LICENSE`。

**发到抖音 / B 站 / 小红书 / YouTube / X 等平台**：必须在**文案、标题或简介**里直接注明
`来源：HALOFLUX，作者 Ryder191 - https://github.com/Ryder191/haloflux`（不能只写在评论区）；
平台不允许放链接时写 `GitHub：Ryder191/haloflux`。未注明来源的分享不在许可范围内。

- 完整条款见 **[NOTICE.md](NOTICE.md)** 与 **[LICENSE](LICENSE)**（`LICENSE` 与上游逐字节一致）。
- 画布上的署名默认**隐藏**（`bridge.js` 里 `SHOW_CREDIT = true` 可恢复显示），署名信息保留在 README / NOTICE 中。

## 相关项目

### 运行时依赖（直接使用）

| 项目 | 许可 | 用途 |
|---|---|---|
| [Ryder191/haloflux](https://github.com/Ryder191/haloflux) | PolyForm Noncommercial 1.0.0 | 视觉引擎；本仓库 `haloflux/` 即其原始文件，运行时注入 `bridge.js` |
| [rocksdanister/lively](https://github.com/rocksdanister/lively) | GPL-3.0 | 壁纸宿主；通过 `setwp` 挂载/重载页面，并使用 `--system-information` 与 `--pause-event` |

### 设计参考（未复用其代码）

以下项目仅用于产品方向与工程经验的参考，本项目未包含或复制其源代码；版权与许可归各原作者所有。

| 项目 | 参考点 |
|---|---|
| [Ke-wood/dsh-haloflux](https://github.com/Ke-wood/dsh-haloflux) | 最早将 HALOFLUX 接入 DSH Web GUI，验证了"会话数据驱动光环"的可行性 |
| [Michael-ZAG/dsh-haloflux](https://github.com/Michael-ZAG/dsh-haloflux) | HUD 面板布局、相位环与上下文弧的探索 |
| [b1ub1u/dsh-hud-haloflux-live2](https://github.com/b1ub1u/dsh-hud-haloflux-live2) | 多平台同屏方案；其「`setwp --file reload` 会泄漏 2–3.5 GB WebView 进程」的实测结论影响了本项目的守护策略 |
| [caihao373-star/agent-halo](https://github.com/caihao373-star/agent-halo) | 多智能体监控与规划进度环，为「其他 AI」面板提供参考 |

> 除上表「运行时依赖」外，本项目不包含其他项目的代码。
