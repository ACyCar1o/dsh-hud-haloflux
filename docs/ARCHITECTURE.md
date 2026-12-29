# 一次工具调用如何到达桌面

[首页](../README.md) · [安装与排错](../INSTALL.md) · [性能对照](PERFORMANCE.md)

```mermaid
flowchart LR
  subgraph sources["本机数据 · Local sources"]
    D["DSH sessions / ledger"]
    C["Codex sessions"]
    A["WorkBuddy / Claude / ChatGPT"]
    M["Windows media"]
  end
  D --> S
  C --> T["codex-stats.mjs"]
  C --> G["agents.mjs"]
  A --> G
  T --> S["server.mjs · loopback"]
  G --> S
  M -->|"/media"| S
  S -->|"/stream · SSE"| B["bridge.js"]
  S -->|"/usage · /shared-stats"| B
  B --> R["HALOFLUX Canvas"]
  B --> P["HUD cards"]
  B -->|"/debug/state"| S
  S --> F["/stats"]
```

1. **读取**　[server.mjs](../dsh-hud/server.mjs) 增量读取 DSH 会话。日志末尾只有部分压缩帧时，等待后续数据。[目录配置](../dsh-hud/data-paths.mjs) 决定读取位置。
2. **传递**　浏览器打开 /wall 后，通过 EventSource 接收状态。额度、用量与媒体信息走独立请求。媒体面板收起时停止轮询。
3. **绘制**　[bridge.js](../dsh-hud/bridge.js) 把活动映射到光环和标题卡。内容变化时更新对应节点。诊断上报分别记录画布与卡片频率。
4. **检查**　服务监听 127.0.0.1:7788。多个页面共享最后一次上报，浏览器预览可能掩盖壁纸未加载的问题。检查时只保留目标页。

## 登录与多屏恢复

```mermaid
flowchart TD
  L["Windows 登录"] --> V["dsh-hud-start.vbs"] --> P["start.ps1"]
  P --> D["daemon.ps1"] --> S["Node 本地服务"]
  P --> W["unlock-reload.ps1"]
  W --> Q{"Lively 独立屏幕模式且<br/>唯一匹配的 spacedesk 副屏？"}
  Q -->|否| N["跳过，保留当前布局"]
  Q -->|是| E{"目标空白且壁纸项目唯一？"}
  E -->|否| N
  E -->|是| H["按设备 ID 恢复该屏"]
```

Lively 的启动由用户管理。普通屏幕由用户在宿主里选定。自动恢复依赖兼容的 Lively 接口，无法匹配时检查 [安装指南](../INSTALL.md#diagnosis)。
