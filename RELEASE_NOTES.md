# v1.4.0 — T3 Code 0.1.15 适配

- **适配版本**：Windows T3 Code **0.1.15**（上游提交 `4a68c84103da`）。
- **下载**：`t3code-quota-zh-1.4.0-windows.zip`（见下方 Assets），含 `SHA256SUMS.txt`。
- **系统**：Windows；安装/恢复写操作仅 Windows。
- **旧版**：0.1.14 用 v1.3.0，0.1.13 用 v1.2.0，0.1.12 用 v1.1.3；本版只接受 0.1.15 官方构建。

## 本版变化

- **重新绑定 rolldown 分块**：0.1.15 的前端改成 rolldown 多分块打包。组合器在 `ThreadRouteView` 内（Shell 调用 `Y0.Shell,{contextRow:af,children:[tv,iv]}`），遥测条插在卡片与底行之间，memo 缓存 872→880；导航钩子改从 `collapsible-DDFZ63O2.js` 的 `oS` 导出取得。
- **模型选择器徽标**：行缓存 99→101，列表 `extraData` 增加 `quotaEntries`。0.1.15 的选择器行对象不再带额度，因此徽标改为从底栏同步的 `providers/sources` 上下文解析：Codex 两行 `3%`，Antigravity 实例一 `4%`、实例二 `0%`，按 `instanceId`（回退显示名）匹配，两个实例不混排。
- **Antigravity 额度**：继续直接使用 0.1.15 原生返回的数据，底栏并列显示 `5小时` 与 `周额度`（实测 `5小时 100% · 周额度 4%`），不造数、不跨实例套用。
- **用量页**：头部组为 `Mt`（`children:[h,C,D]`），¥/$ 切换注入到刷新按钮前；偏好读写函数 `hr/gr`，`__t3SelectNativeLimits` 通过 `gr({...hr(),metric:"limits"})` 进入原生限制页。切换货币后视图自动重载一次，避免原生金额记忆化缓存造成半更新。
- **金额格式器**：位于 `collapsible-DDFZ63O2.js`（USD `fY`、工厂 `gY`），包裹后仍服务全站金额；实测 `¥7,122.04` 与 `US$982.35` 整页一致。
- 三个哈希（原版 / 补丁 / app.asar）与 8 个前端文件全部更新；后端字节、元数据与 ASAR integrity 审计通过。

## 安装

1. 完整解压 ZIP。
2. 先运行 `Check.cmd`，再自行完全退出 T3 Code。
3. 运行 `Install.cmd`，阅读提示并输入 `YES`。
4. 恢复：退出 T3 后运行 `Restore.cmd`。

详见包内 `INSTALL.md`；文件哈希见 `SHA256SUMS.txt` 与 `VALIDATION.md`。

## 哈希

| 文件 | SHA-256 |
|---|---|
| 官方 server.asar（0.1.15） | `e0c9ff753abdf81218420c8986fda712ac1501a7c69c26bbd10639d539e93c56` |
| app.asar（0.1.15） | `8a97d78684dc8fbf646996f03b683481e60795c9991a3ab59e10bd1659e1d205` |
| 补丁后 server.asar | `3d1bb38410cdfb73c85fcd663ddca29ed1d4de79c69351c0797e7eb745470b90` |

## 已知边界

- 不凭空生成订阅额度：上游没有返回的窗口不显示、不补造。
- 切换 ¥/$ 时视图会重载一次（约 1 秒），这是绕过原生金额记忆化缓存的有意行为，不是崩溃。
- 上游动态错误未全部中文化；例如 Antigravity 登录过期提示仍可能是英文。
- 图集为按真实界面重绘的示意图（演示数据），不是账号余额证据。

本项目为非官方社区补丁，不代表 T3 Code、OpenAI、Google 或上游作者；来源与许可见仓库 `docs/CREDITS.md`。
