![RESONANCE · DSH × HALOFLUX](docs/screenshots/cover-1312.png)

[![Release](https://img.shields.io/github/v/release/ACyCar1o/dsh-hud-haloflux)](https://github.com/ACyCar1o/dsh-hud-haloflux/releases/latest) [![Windows CI](https://github.com/ACyCar1o/dsh-hud-haloflux/actions/workflows/ci.yml/badge.svg)](https://github.com/ACyCar1o/dsh-hud-haloflux/actions/workflows/ci.yml) ![Node](https://img.shields.io/badge/Node.js-24_LTS-339933) [![License](https://img.shields.io/badge/PolyForm_NC_%2B_MIT-licenses-64748b)](NOTICE.md)

# 共振 · 把 AI 会话变成桌面壁纸

**中文** · [English](README.en.md)　｜　[下载 Windows 便携包](https://github.com/ACyCar1o/dsh-hud-haloflux/releases/latest/download/DSH-HUD-portable.zip) · [安装与卸载](INSTALL.md) · [更新日志](CHANGELOG.md)

DeepSeek Harness 开始调用工具，光环随之加速。等代码跑完，桌面又慢下来。两边都在忙时，看一眼蓝色的 DeepSeek 和绿色的 Codex，就知道谁在做什么、今天用了多少 Token。

![演示中，星图计算与渲染检查同时进行，光束掠过两张任务卡](docs/screenshots/demo-1312.gif)

[打开 1920 × 1080 全景](docs/screenshots/overview-1312.png) · [查看光环细节](docs/screenshots/ring-1312.png) · [查看播放器](docs/screenshots/player-1312.png)

> v1.31.2 实际界面，使用模拟会话与用量，无声录制。视觉原作 [HALOFLUX · Ryder191](https://github.com/Ryder191/haloflux) 仅限非商业使用，详见 [NOTICE](NOTICE.md)。

## 一眼看懂桌面

![下方两排面板展示当前任务、调用记录、工具分布、账本与额度](docs/screenshots/panels-1312.png)

- **等任务结束**　看当前任务和最近调用。光环反映活动强弱，任务是否成功仍以原应用为准。
- **同时用两个助手**　顶栏按蓝、绿顺序并排显示用量。下方分别列出 DeepSeek 账本和 Codex 额度，费用缺失时显示「未提供」。
- **副屏常驻**　普通显示器直接在 Lively 选屏。使用 spacedesk 时，可让唯一匹配的空白副屏在重连后恢复。已有壁纸、目标不明确或平板离线时跳过。
- **听歌时**　展开左上角播放器查看 Windows 媒体会话。收起后停止媒体查询。

## 从浏览器预览到桌面

1. Windows 10/11 安装 [Node.js 24 LTS](https://nodejs.org/)，解压便携包到固定目录。无需 npm install。
2. 在同时包含 `dsh-hud` 和 `haloflux` 的目录打开独立 PowerShell。下面的命令会启动本地服务，并写入当前用户的登录启动项。

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\dsh-hud\install.ps1
```

3. 打开 [本地预览](http://127.0.0.1:7788/wall)。想放到桌面，在 [Lively Wallpaper](https://github.com/rocksdanister/lively) 导入 `dsh-hud/wall-proj`，选择目标屏幕。平板自动恢复另需兼容的 Lively 桌面版和 PowerShell 7。

会话保存在自定义目录？参见[路径设置](INSTALL.md#data-paths)。分享桌面前检查标题、余额和媒体信息。服务监听本机回环地址，上游页面可能请求外部字体。

## v1.31.2 做了哪些优化

面板只更新发生变化的内容，播放器收起时停止轮询。早期优化对照中，v1.31.0 到 v1.31.1 的进程组平均 CPU 占用从 **2.19% 降至 0.71%**。v1.31.2 包含这组优化。[查看四轮数据、显存变化与测试限制](docs/PERFORMANCE.md)

[架构图](docs/ARCHITECTURE.md) · [故障排查](INSTALL.md#diagnosis) · [开发路线](ROADMAP.md) · [参与贡献](CONTRIBUTING.md) · [安全反馈](SECURITY.md)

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
