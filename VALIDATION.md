# 验证记录

验证对象：T3 Code 0.1.13 Windows 构建（上游提交 `bc0f04da94f6`），官方 `server.asar` SHA-256 `1a6f9c5a…`，`app.asar` `8fd57f73…`；补丁后 `server.asar` SHA-256 `ec60a298…`。

## 1. 构建与静态审计（可复现）

| 检查 | 结果 |
|---|---|
| 原版输入逐个比对大小与 SHA-256（[输入清单](<tools/native-013-input-pins.json>)） | 13/13 通过 |
| 重建 10 个前端文件后，payload 与 stage 逐字节一致 | 通过（`tools/verify-payload.mjs --built`） |
| 组合器绑定：Shell 子节点插入、8 个 memo 依赖、`Ys/Qs` 实例+模型对 | 通过（`tests/native-013-port.test.mjs`） |
| 模型选择器：行组件缓存 99→101、`quotaEntries` 按 `instanceId` 匹配 | 通过 |
| 费用页：货币工具栏、`__t3UseSavedBreakdown`、根组件包装 | 通过 |
| 货币格式器包裹原生 `g(locale,currency)` | 通过 |
| ASAR：仅 10 个前端文件变化；其余字节、目录/文件元数据、变更文件 integrity | 通过 |
| 公开策略测试（坏 payload、未知版本、恢复哈希、symlink、中文标签、源清单） | 12/12 通过 |

合计 `node --test tests/patch-policy.test.mjs tests/native-013-port.test.mjs` = **17 / 17 通过**。

## 2. 真实安装（本机）

- 安装前：官方哈希核对通过；UI Automation 读到无「停止/中断」、无「运行中」，发送按钮禁用 → 判定空闲。
- 优雅关闭全部进程 → 哈希复查 → `File.Replace` 原子替换并保留原版备份 → 重启。
- 安装后 `server.asar` = `ec60a298…`；`app.asar` 未改动。
- 回滚路径已保留：`resources/server.asar.t3-quota-013-original`（与原版哈希一致）。

## 3. 真实界面逐项核对（安装后）

| 入口 | 核对内容 | 结果 |
|---|---|---|
| 底栏 | 上下文条与 `218k/258k 84%`、`12轮 · 工具574次 · 958词元/秒`、`217.7K词元 · 命中99%`、`周额度 61%` | 通过 |
| 上下文面板 | 已用84%、已缓存217k 84%、未缓存853 0.3%、剩余41k 16%、命中 最近100%/会话99%、12轮·工具574次 | 通过 |
| 额度面板 | `Codex cli · gpt-6.2-…`、`ChatGPT Pro 100`、周额度61%、6天2小时后重置、全部额度 | 通过 |
| 模型选择器 | 收藏区 Codex 两行 `61%` 徽标；Antigravity 未上报额度→无徽标；Ctrl+1…9、Thinking Level 原样 | 通过 |
| 用量页 · 限制 | 直接进入「限制」标签；Codex Weekly 61%、6天2小时、Fast ~1d 9h to cap、ChatGPT usage 入口 | 通过 |
| 用量页 · 费用 | `¥1,993.26`、每小时曲线、统计口径、`¥384.71 / ¥1,371.91 / ¥236.64`、明细表 | 通过 |
| 用量页 · token | 910M / 892M / 15.4M / 2.01M、缓存节省 ¥25,721.14 | 通过 |
| 货币切换 | 切到 `$` 后总额 `US$274.93`、坐标轴与明细同步；切回 `¥` 一致（≈7.25 汇率，无二次换算） | 通过 |
| 「全部额度」 | 弹层先关闭，再进入用量页「限制」标签 | 通过 |
| 原生控件 | 侧栏、会话、输入框、附件、语音、发送、思考强度菜单均未改动 | 通过 |

## 4. 窄窗口

在 1200 / 900 / 700 / 580 px 窗口宽度下各截图一次：

- 1200：上下文 + 统计 + 词元 + 额度全部显示；
- 900：隐藏「词元 · 命中」；
- 700：隐藏整组统计（上下文 + 额度仍在）；
- 580：只留数值要点。

四档均为单行、不叠字、不溢出；被隐藏的值仍可在上下文面板看到。

## 5. 未覆盖

- 另一台 Windows 机器、系统缩放 ≠100%、超高 DPI 的端到端安装；
- 5 小时窗口与共享池的现场数据（本次账号上游只返回了 Codex 周额度）；
- 其他账号的额度数值；
- 上游动态错误文案的全量中文化。

## 复现

```powershell
npm.cmd run build:deps
node tools/extract-native-013.mjs "D:\path\to\official-original-server.asar"
npm.cmd run build
npm.cmd test
node tools/verify-payload.mjs --built
```
