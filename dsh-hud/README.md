# dsh-hud — 数据服务与视觉桥

这是 DSH × HALOFLUX 联动壁纸的**后台部分**。完整介绍、截图与安装步骤见仓库根目录
[README.md](../README.md)；每个版本改了什么见 [CHANGELOG.md](../CHANGELOG.md)。

- 作者：竹子Away（ACyCar1o） · [B 站](https://space.bilibili.com/8124574)
- 许可：脚本 **MIT**；视觉 `haloflux/` 为 **PolyForm Noncommercial 1.0.0**（详见 ../NOTICE.md）

## 共振 RESONANCE

`codex-stats.mjs` 从本地会话日志汇总用量。`server.mjs` 通过 `/shared-stats` 提供双来源统计。`tablet-lively.ps1` 通过 Lively 的本地接口确认平板设备 ID，详见[安装指南](../INSTALL.md)。

## 组成

| 文件 | 作用 |
|---|---|
| `server.mjs` | 数据服务（127.0.0.1:7788）：会话增量解码、SSE、媒体/外部 AI/用量/多 Agent 探针 |
| `bridge.js` | 运行时注入 HALOFLUX 的桥：联动、面板、中文化、壁纸模式 |
| `agents.mjs` | 多 Agent 探针：Codex / WorkBuddy / Claude Code |
| `external.ps1` / `workbuddy-probe.ps1` | ChatGPT UIA 探针 / WorkBuddy 备用 OCR 探针 |
| `media.ps1` | 系统媒体会话读写 |
| `fix-wallpaper-screen.ps1` | 仅恢复空白的 spacedesk 副屏 |
| `daemon.ps1` | 无窗口守护：仅守护本项目 Node 服务，Lively 自启由用户控制 |
| `stack.ps1` | 后台维护：按安装路径重启服务与监听 |
| `start.ps1` | 一次性设置：平板重连监听 + 确保守护在跑 |
| `recover-wallpaper.cmd` | 检查服务并尝试恢复空白平板 |
| `wall-proj/` | Lively / Wallpaper Engine 壁纸工程 |

## 后台结构

```
登录 → dsh-hud-start.vbs → start.ps1
    ├─ daemon.ps1 → node server.mjs（仅守护本项目的数据服务）
    └─ unlock-reload.ps1 → 平板监听（可选，等待 Lively 和 spacedesk）
```

> 不要把 `daemon.ps1` 放进 DSH 命令里运行（DSH 会把它当命令子进程）。
