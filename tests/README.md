# 本地回归检查

在仓库根目录使用 Node 24 LTS 和 Windows PowerShell。测试使用临时用户数据、独立端口和模拟的进程与显示器，不会安装启动项或终止正在运行的壁纸。

```powershell
node --check dsh-hud/bridge.js
node --test tests/hud.test.mjs
powershell.exe -NoProfile -ExecutionPolicy Bypass -File tests/runtime.ps1
pwsh -NoProfile -File tests/runtime.ps1
```

## 发布前人工检查

1. 在测试用户中用带中文与空格的目录安装，检查重复安装、端口冲突、重登和卸载。
2. 保持其他显示器有独立壁纸，记录 Lively PID。断开平板至少 6 分钟，检查宿主和其他屏幕不受影响。重连后检查空白副屏是否恢复，已有其他壁纸时应跳过。
3. 打开 /stats 核对版本和时间。暂停后 canvasFps 应为 0，恢复后重新计数。cardFps 独立更新。多个页面共用最后一次上报，测试时只保留一页。
4. 使用相同的示例数据、分辨率和机器比较视觉和性能。禁止将真实会话数据加入测试夹具。
