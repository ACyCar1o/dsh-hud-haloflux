# 安装 · Windows

**4 步，约 5–10 分钟**（含下载 Lively）。装完之后，桌面壁纸上会出现一个跟随 DSH 干活而变化的科幻光环。

![整体画面](docs/screenshots/overview-131.png)

> 只看效果、先不装壁纸也行：第 3 步装完就能在浏览器打开 <http://127.0.0.1:7788/> 预览。
> 图片路径是相对仓库根目录的；单独把本文件发给别人时，图片会显示不出来，这是正常的。

---

## 开始之前（30 秒读完）

**需要：**
- Windows 10 / 11（64 位）
- [Node.js](https://nodejs.org) 推荐 24 LTS，需提供 `node:zlib` 的 `zstdDecompressSync`。安装时自动检查该能力。
- [Lively Wallpaper](https://www.rocksdanister.com/lively/)（免费，把网页变成桌面壁纸；不装也能用浏览器预览）

**不需要：**
- ❌ Git
- ❌ Python
- ❌ `npm install`（服务端零依赖，只用 Node 内置模块）

**装完之后，你电脑上会多出：**
- 一个**无窗口**的开机自启后台进程（`dsh-hud-start.vbs` → `start.ps1` → 守护进程）
- 一个只监听 `127.0.0.1:7788` 的本地服务（不对外开放、不上传任何数据）
- 会话统计在本机处理。上游页面可能请求 Google Fonts 字体，分享前请检查会话标题与用量。

---

## 第 1 步 · 装 Node.js

打开 PowerShell，输入：

```powershell
winget install OpenJS.NodeJS.LTS
```

装完**关掉 PowerShell 重开一个**，然后验证：

```powershell
node -v
```

推荐 24 LTS。Node 20 不支持本项目使用的内置 Zstd 解压。已安装其他版本时先检查，输出应为 `function`。

```powershell
node -p "typeof require('node:zlib').zstdDecompressSync"
```

## 第 2 步 · 下载并解压

1. 打开仓库页面，点右上角 **Code → Download ZIP**
2. 解压到**一个固定的、以后不会删的目录**，例如：

```
D:\Apps\dsh-hud\
├── dsh-hud\        ← 程序和脚本
└── haloflux\       ← 画面本体
```

⚠️ **两个文件夹必须同级**（都在你解压出来的这一层里），缺一个都跑不起来。

⚠️ 不要放在：桌面、下载文件夹、临时目录、OneDrive 同步目录 —— 路径变动或同步都会让自启失效。

---

## 第 3 步 · 一键安装

在 PowerShell 里 `cd` 到刚才解压的目录（能同时看到 `dsh-hud` 和 `haloflux` 的那一层），运行：

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File dsh-hud\install.ps1
```

安装脚本先检查 Node 和端口归属，再写入 UTF-16 登录启动项并核对服务身份。遇到旧目录启动项或其他程序占用 7788 时会停止。迁移目录前先从原目录执行下方卸载步骤，保留原文件。

原地更新时执行 `powershell -NoProfile -ExecutionPolicy Bypass -File dsh-hud\stack.ps1`，然后确认服务和页面版本。若旧页面仍在运行，请在 Lively 中只重开对应壁纸。Lively 是否随登录启动由你在宿主内设置。

## 第 4 步 · 接到桌面壁纸上

**先在浏览器里看一眼：** <http://127.0.0.1:7788/>

觉得好看，再装壁纸宿主：

```powershell
winget install --id rocksdanister.LivelyWallpaper
```

然后在 Lively 里二选一：

**方式 B（推荐，兼容性最好）**

```
Lively → 添加壁纸 → 打开工程文件 → 选 dsh-hud\wall-proj（或其中的 LivelyInfo.json）
```

**方式 A（如果你的 Lively 版本有 URL 入口）**

```
Lively → 添加壁纸 → URL / 网页 → 填：http://127.0.0.1:7788/wall
```

装好后，DSH 一开始干活，光环就会转快、光束会爆发。

---

## 怎么确认真的装好了

一条命令：

```powershell
Invoke-RestMethod http://127.0.0.1:7788/stats
```

检查 service 是否为 dsh-hud，version 与 pageVer 是否匹配。打开壁纸后等待约 10 秒，确认 clients 和 sampleAt。canvasFps（兼容字段 pageFps）表示画布每秒完成的绘制次数，cardFps 表示标题卡更新频率。采样来自最后上报的页面，刷新时间约 5 秒。页面断开后旧值可能保留，请先看 sampleAt。两项均不代表平板实际接收帧率。

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File dsh-hud\verify-after-reboot.ps1
```

此检查验证登录项、守护、端口及页面心跳，浏览器预览也能产生心跳。请另行核实目标屏幕。

## 出问题了？先看这 3 个

### ① 壁纸黑屏 / 显示「等待 dsh-hud 服务」

九成是后台服务没起来。

```
双击：dsh-hud\recover-wallpaper.cmd
```

还不行就手动跑 `dsh-hud\start.ps1` 看报错，或检查 `dsh-hud\server.log`。

### ② 关掉 DSH 之后壁纸就没了

别从 DSH 的对话框里启动后台进程（它会被当成子进程一起杀掉）。正常只应从**开机自启**启动；需要重启后台时用：

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File dsh-hud\stack.ps1
```

### ③ 可选功能 · spacedesk 平板重连

普通显示器请在 Lively 里手动选屏。自动恢复仅适用于一台非主屏的 spacedesk 显示器，且 Lively 采用每屏独立壁纸模式。平板未连接、设备不明确或目标已有壁纸时会跳过。

1. 安装兼容的 Lively 桌面版和 PowerShell 7（`winget install --id Microsoft.PowerShell`），启动 Lively。普通 URL 壁纸不需要平板监听。
2. 导入 wall-proj 工程。脚本读取 Lively 的 WallpaperDir，在 wallpapers 下查找唯一的 HALOFLUX · DSH LIVE 项目。未找到或存在重复时不切换。可用 fix-wallpaper-screen.ps1 的 -Library 指定本次检查的工程目录。
3. 保存工作并重新登录 Windows，让启动项加载新版监听。也可以在仓库根目录执行以下只读检查。

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File dsh-hud\fix-wallpaper-screen.ps1 -DryRun
```

查看 `dsh-hud\wallpaper-screen.log` 核对目标。监听通过 Lively 本地接口按设备 ID 匹配。若版本不兼容，请用 Lively 手动选屏。旧的 `-Prefer primary` 不再切换主屏。

### 全量问题表

| 现象 | 原因 | 处理 |
|---|---|---|
| 壁纸黑屏 / 「等待 dsh-hud 服务」 | 数据服务没起来 | 双击 `recover-wallpaper.cmd`；看 `server.log` |
| 退出 DSH 后壁纸消失 | 曾从 DSH 命令里启动常驻进程 | 用开机自启重启，或跑 `stack.ps1` |
| 壁纸跑到别的显示器 | Lively 屏幕编号变了 | 在 Lively 手动选屏，检查上方重连条件 |
| 画面卡顿 | 后台资源紧张 | 调 `bridge.js` 的 `devicePixelRatio` / `LOAD` / `quality`（见下） |
| 中文显示成方块 | 缺字体 | 装 MiSans，或改 `bridge.js` 字体栈 |
| 没有声音 | 正常：壁纸自带 BGM 已硬静音 | 播放器面板控制的是系统音乐软件 |
| 重启后全没了 | 项目目录被移动/删除 | 核对旧启动项后重新安装 |
| 卡片没有标题 | Node 版本低于 22（`node:sqlite` 不可用） | 升级到 Node 24 LTS |

---

## 更多功能（不用也能跑）

### Codex / WorkBuddy / Claude Code / ChatGPT 状态接入

如果你的 Codex 支持 Hooks（`codex features list` 里 `hooks` 为 stable / true）：

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File dsh-hud\install-codex-hooks.ps1
```

然后打开 Codex 桌面版 **设置 → Hooks**，信任 dsh-hud 的条目（只需一次）。
回滚：加 `-Uninstall` 参数，`hooks.json` 会自动备份。

普通显示器请在 Lively 中手动选屏。平板重连流程见上方。

### 画面卡顿

打开 `dsh-hud\bridge.js`，调这几个值（越小越省）：

| 参数 | 默认 | 可改为 | 说明 |
|---|---|---|---|
| `devicePixelRatio` | `0.95` | `0.8` / `0.7` | 渲染分辨率倍率（约在文件后半段，搜 `Object.defineProperty(window, 'devicePixelRatio'`） |
| `LOAD` | `0.45` | `0.3` | 壁纸模式的整体负载（搜 `const LOAD`） |
| `quality` 上限 | `0.6` | `0.45` | 壁纸模式的细节上限（搜 `quality = Math.min`） |
| 帧节奏 | `32 + 40·(1-AC)^1.6` ms | 把 `40` 调大 | 空闲降频、活跃升频（搜 `Math.pow(1 - AC`） |

---

## 停用与卸载

在项目根目录执行。先检查预览输出，只处理当前登录会话中来自本目录的进程。未被识别的旧安装需人工确认，不要按脚本文件名批量结束进程。

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File dsh-hud\stack.ps1 -Uninstall -WhatIf
# 仅安装过可选 Hooks 时执行下一行
powershell -NoProfile -ExecutionPolicy Bypass -File dsh-hud\install-codex-hooks.ps1 -Uninstall
powershell -NoProfile -ExecutionPolicy Bypass -File dsh-hud\stack.ps1 -Uninstall
```

仅临时停用可替换为 -StopOnly。卸载保留项目文件和 Lively 内的壁纸，请在宿主中手动移除指定壁纸并确认备份。Hooks 回滚只匹配本项目当前命令，Node 路径变化或自定义混合组需自行核对。

## 依赖清单（完整版）

### 必需

| 依赖 | 用途 | 安装方式 | 是否自带 |
|---|---|---|---|
| Windows 10/11 x64 | 运行平台 | — | — |
| **Node.js 24 LTS（推荐）** | 数据服务 / 静态托管 / SSE / 多平台会话标题 | `winget install OpenJS.NodeJS.LTS` | ❌ |
| PowerShell 5.1 | 媒体控制、ChatGPT 读取、脚本运行 | 系统自带 | ✅ |
| **Lively Wallpaper** | 把页面变成桌面壁纸 | `winget install --id rocksdanister.LivelyWallpaper` | ❌ |
| Edge WebView2 Runtime | Lively 渲染网页壁纸 | 随 Lively / Windows 自动装 | ❌ 一般已有 |
| **HALOFLUX** | 视觉本体 | — | ✅ 仓库里的 `haloflux/` |

> 服务端**零 npm 依赖**，不需要 `npm install`，只用 Node 内置模块。

### 可选（没有也能跑，只是少对应面板）

| 依赖 | 影响的面板 | 缺失时表现 |
|---|---|---|
| **DeepSeek Harness 桌面版** | 主数据源（会话事件、进度、工具流） | 面板无数据，画面保持待命 |
| dsh-cost-meter 插件 | 「用量 · 费用」、顶部花费/余额 | 显示「暂无用量数据」 |
| Codex 桌面版（含 Hooks） | GPT 卡片、工具事件加速 | 显示「Codex 未运行」 |
| WorkBuddy | WorkBuddy 卡片 | 显示「未运行」 |
| Claude Code | Claude Code 卡片 | 显示「未安装」 |
| ChatGPT 桌面版 | ChatGPT 面板/卡片 | 显示「未运行」 |
| QQ 音乐 / Spotify | 左上播放器 | 显示「未检测到播放器」 |
| MiSans / HarmonyOS Sans | 中文排版 | 回退微软雅黑 |
| Wallpaper Engine（付费） | 替代 Lively | 用 Lively 即可 |

---

## 它读你哪些数据

服务端**只读**以下本机数据，全部在本机处理，不上传任何内容：

- `~/.dsh/sessions/**` —— DSH 会话日志（事件、工具调用、token）
- `~/.dsh/storages/cost-meter/ledger.json` —— 用量账本（花费、余额、峰谷）
- `~/.codex/sessions/**`、`~/.codex/session_index.jsonl`、`~/.codex/state_5.sqlite` —— Codex / ChatGPT 桌面版的会话标题与模型
- `~/.workbuddy/projects/**/*.jsonl`、`~/.workbuddy/sessions/*.json`、`~/.workbuddy/workbuddy.db` —— WorkBuddy 会话状态与标题
- `~/.claude/projects/**` —— Claude Code 会话
- Windows 媒体会话（SMTC）—— 当前播放的音乐
- ChatGPT 窗口的 UI Automation 文本 —— 判断运行状态、读取当前对话标题
- `%LOCALAPPDATA%\Lively Wallpaper\WallpaperLayout.json` —— 判断壁纸挂在哪块屏

面板与截图上的绝对路径**只显示最后两段**。不读取任何登录凭据、cookie 或密码。

---

## 后台结构

```
登录 → dsh-hud-start.vbs → start.ps1
    ├─ daemon.ps1 → node server.mjs（仅守护本项目的数据服务）
    └─ unlock-reload.ps1 → 平板监听（可选，等待 Lively 和 spacedesk）
```

| 想干什么 | 命令 |
|---|---|
| 壁纸没了 | 双击 `dsh-hud\recover-wallpaper.cmd` |
| 后台彻底重来 | `powershell -File dsh-hud\stack.ps1` |
| 检查服务 | `powershell -NoProfile -ExecutionPolicy Bypass -File dsh-hud\verify-after-reboot.ps1` |

> 全程无窗口；**不要**从 DSH 命令里运行 `daemon.ps1`（会被 DSH 当作子进程杀掉）。

---

## 许可

- **视觉本体**（`haloflux/`）：HALOFLUX by Ryder191（RYDER CODE / Ms MAIKEBAIs CAT，中文网名「麦克白夫人的猫」），
  **PolyForm Noncommercial 1.0.0** —— 仅限个人非商业使用，**严禁商用**。
  原仓库：<https://github.com/Ryder191/haloflux>
- **本项目脚本**（`dsh-hud/`）：**MIT**（见 `LICENSE-MIT`）。
- **壁纸宿主** Lively Wallpaper：**GPL-3.0**，本项目只调用其 CLI，不修改也不分发其源码。
- 完整条款见 [NOTICE.md](NOTICE.md)、[LICENSE](LICENSE)、[LICENSE-MIT](LICENSE-MIT)。

---

遇到文档没写到的问题，开 [Issue](https://github.com/ACyCar1o/dsh-hud-haloflux/issues)，
或看 [CHANGELOG.md](CHANGELOG.md) 了解最近改动。

<a id="data-paths"></a>

## 自定义数据目录 / Custom data folders

默认无需设置。若迁移过数据，在 Windows 用户环境变量中填入对应的绝对路径，重新登录后生效。留空或使用相对路径时，HUD 读取默认目录。只影响读取，不搬移文件。

| 变量 / Variable | 默认目录 / Default |
|---|---|
| HUD_DSH_HOME | ~/.dsh |
| CODEX_HOME | ~/.codex |
| HUD_WORKBUDDY_HOME | ~/.workbuddy |
| CLAUDE_CONFIG_DIR | ~/.claude |

Use absolute paths to the application data roots, not their sessions subfolders. CODEX_HOME 和 CLAUDE_CONFIG_DIR 也可能影响原应用，请沿用原应用的设置。
