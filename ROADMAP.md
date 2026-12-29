# 开发路线 · Roadmap

[当前发布](https://github.com/ACyCar1o/dsh-hud-haloflux/releases/latest) · [历史记录](CHANGELOG.md) · [提交建议](https://github.com/ACyCar1o/dsh-hud-haloflux/issues)

以下按验证优先级排列。候选项尚无发布日期。

| 阶段 | 工作 | 完成条件 |
|---|---|---|
| 已发布 · v1.31.2 | 按需刷新、独立副屏恢复、自定义数据路径 | [回归用例](tests/README.md)覆盖路径、进程归属与屏幕选择 |
| 下一步验证 | 扩展设备兼容记录 | 分别记录单屏、不同 DPI、多副屏、平板离线与重连结果，区分模拟测试与实机 |
| 下一步验证 | 建立持续性能基线 | 用相同模拟会话记录空闲、活跃、展开播放器三组数据，附分辨率与帧率 |
| 候选 | 分享时隐藏敏感信息 | 标题、余额、媒体信息可隐藏，默认外观保持一致 |
| 暂存 · v1.32.0 构想 | 独立配置中心 | 先验证设备自动发现、预览与取消、配置迁移和恢复默认。原型不随当前版本分发 |

有新环境的反馈，请附 Windows、Node、Lively 版本和屏幕布局。无需上传真实会话或整个日志目录。

Planned work is provisional. Device coverage and repeatable benchmarks come first. The settings center is a deferred concept.
