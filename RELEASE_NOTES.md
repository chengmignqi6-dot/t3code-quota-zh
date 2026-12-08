# v1.3.0 — T3 Code 0.1.14 适配

- **适配版本**：Windows T3 Code **0.1.14**（上游提交 `c0eed7328db2`）。
- **下载**：`t3code-quota-zh-1.3.0-windows.zip`（见下方 Assets），含 `SHA256SUMS.txt`。
- **系统**：Windows；安装/恢复写操作仅 Windows。
- **旧版**：0.1.13 用 v1.2.0，0.1.12 用 v1.1.3，0.1.11 用 v1.0.0；本版只接受 0.1.14 官方构建。

## 本版变化

- **上游把 Antigravity 额度接回原生**：0.1.14 起官方数据里重新带出 Antigravity 的 5 小时 / 周额度窗口。底栏、额度弹层、模型选择器徽标都直接读这份数据，`5小时` 与 `周额度` 并列显示，两个 Antigravity 实例各自取自己的窗口，不互相套用。
- **官方界面已是中文**：0.1.14 自带 `zh` 语言包，本补丁删掉了原生中文化变换和原生额度页改写；补丁目标从 **10 个前端文件缩到 8 个**，后端字节与 ASAR 元数据继续不动。
- **锚点重绑**：组合器缓存 885→893；模型选择器行缓存 99→101、列表 `extraData` 增加 `quotaEntries`；导航钩子改从 `issuePresentation` 分块取（`useParams` 里同名导出已不是导航）；主样式迁到 `themeResolver-*.css` 后图层顺序（properties/theme/base/clerk/components/utilities）原样保留。
- **费用页 ¥ / $ 切换**：保留紧凑货币切换。0.1.14 把金额格式化结果记忆在组件缓存里，切换货币时视图会自动重载一次，避免出现「顶部总额还是旧币种、明细已换算」的半更新状态。
- **「全部额度」**：仍然先关闭额度弹层，再设置原生 `metric:"limits"` 偏好进入「限制」页；0.1.14 原生限制页已能显示 Antigravity 的池与实例，本补丁不再改写它。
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
| 官方 server.asar（0.1.14） | `c4f39ab47fbef6984e504ccddbdeb40d85e00d9b3464bb0d9265e172df6b2836` |
| app.asar（0.1.14） | `a914af8189fa8b8551cff87979893203229ebb9e273f77ca101ba76e94528545` |
| 补丁后 server.asar | `0adfcb490d13626ec74f637fce9282e25c988309d87061c173edbd07f5166fd6` |

## 已知边界

- 不凭空生成订阅额度：上游没有返回的窗口不显示、不补造。
- 切换 ¥/$ 时视图会重载一次（约 1 秒），这是绕过原生金额记忆化缓存的有意行为，不是崩溃。
- 上游动态错误未全部中文化；例如 Antigravity 登录过期提示仍可能是英文。
- 图集为按真实界面重绘的示意图（演示数据），不是账号余额证据。

本项目为非官方社区补丁，不代表 T3 Code、OpenAI、Google 或上游作者；来源与许可见仓库 `docs/CREDITS.md`。
