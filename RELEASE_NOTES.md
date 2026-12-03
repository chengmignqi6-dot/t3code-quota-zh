# v1.2.0 — T3 Code 0.1.13 适配

- **适配版本**：Windows T3 Code **0.1.13**（上游提交 `bc0f04da94f6`）。
- **下载**：`t3code-quota-zh-1.2.0-windows.zip`（见下方 Assets），含 `SHA256SUMS.txt`。
- **系统**：Windows；安装/恢复写操作仅 Windows。
- **旧版**：0.1.12 用 v1.1.3，0.1.11 用 v1.0.0；本版只接受 0.1.13 官方构建。

## 本版变化

- 组合器已拆成独立 `ComposerSurface` 分块：遥测条改为插入原生 Shell 的「输入卡片 ↔ 底行」之间，并把 8 个数据依赖补进 memo，解决了 0.1.13 中的刷新与位置问题。
- 模型选择器行组件与列表 `extraData` 结构变化：每模型额度徽标重新绑定，仍严格按 `instanceId` 匹配，不跨提供商套用。
- 共享额度函数移入新的 runtime 分块，额度页、费用页锚点重新绑定；费用页货币工具栏改为紧凑布局。
- 货币格式器改为包裹原生 locale formatter（`g(locale,currency)`），¥ 走汇率换算，$ 原样；实测切换无二次换算。
- 点「全部额度」会先关闭额度弹层，再进入用量页「限制」。
- 三个哈希（原版 / 补丁 / app.asar）与 10 个前端文件全部更新；后端字节、元数据与 ASAR integrity 审计通过。

## 安装

1. 完整解压 ZIP。
2. 先运行 `Check.cmd`，再自行完全退出 T3 Code。
3. 运行 `Install.cmd`，阅读提示并输入 `YES`。
4. 恢复：退出 T3 后运行 `Restore.cmd`。

详见包内 `INSTALL.md`；文件哈希见 `SHA256SUMS.txt` 与 `VALIDATION.md`。

## 哈希

| 文件 | SHA-256 |
|---|---|
| 官方 server.asar（0.1.13） | `1a6f9c5a4e467f0870a15c3991d3ca587c900befd646f75a9f1bcfab308c0543` |
| app.asar（0.1.13） | `8fd57f731b472f7f30c37d69932f3feff869ab3c9f3e4f4351a02b8770bf9edc` |
| 补丁后 server.asar | `ec60a2982834e433fd1b382ad4c96f21b5622b38bb9cc001a9e0a663b7943a8d` |

## 已知边界

- 不凭空生成订阅额度：上游没有返回的窗口不显示、不补造。
- 上游动态错误未全部中文化；例如 Antigravity 登录过期提示仍可能是英文。
- 图集为按真实界面重绘的示意图（演示数据），不是账号余额证据。

本项目为非官方社区补丁，不代表 T3 Code、OpenAI、Google 或上游作者；来源与许可见仓库 `docs/CREDITS.md`。
