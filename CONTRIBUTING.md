# 如何参与 · Contributing

[路线图](ROADMAP.md) · [架构](docs/ARCHITECTURE.md) · [安全反馈](SECURITY.md)

## 提交问题

先查[排障步骤](INSTALL.md#diagnosis)。在 [Issues](https://github.com/ACyCar1o/dsh-hud-haloflux/issues) 写明版本、运行方式、复现步骤、期望与实际结果。多屏问题请标出主副屏、缩放、Lively 模式和重连顺序。公开前移除会话标题、账户、用量、目录和密钥。安全问题按安全说明私下反馈。

## 修改与验证

1. Fork 后从 main 创建主题分支。使用 Windows、Node 24 LTS、Windows PowerShell 5.1 和 PowerShell 7。服务端使用 Node 内置模块。
2. 仅改文档无需安装后台。代码改动先跑[隔离测试](tests/README.md)，再按变更范围完成手工验证。避免在日常桌面测试卸载与屏幕切换。
3. 新增数据源要覆盖目录不存在、空数据和自定义路径。屏幕恢复要覆盖离线、歧义、已有壁纸和主屏保护。避免写死用户名、盘符与屏幕序号。
4. 提交 PR 时说明用户可见变化、验证环境、未测项及回退方式。视觉变化附同分辨率前后图。性能结论请注明版本、采样方法与帧率。
5. 演示只用模拟数据和无声录制。保留 [HALOFLUX 署名与许可](NOTICE.md)，区分视觉原作和 MIT 脚本。不要提交本地备份、运行日志或个人配置。

## English

Branch from main, keep each change focused and run the [Windows checks](tests/README.md). Describe expected and observed behavior, test coverage and remaining limitations. Use synthetic fixtures and redact screenshots. Preserve upstream credits and license terms. Report security issues through [SECURITY.md](SECURITY.md).
