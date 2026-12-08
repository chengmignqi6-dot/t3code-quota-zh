# 验证记录

验证对象：T3 Code 0.1.14 Windows 构建（上游提交 `c0eed7328db2`），官方 `server.asar` SHA-256 `c4f39ab4…`，`app.asar` `a914af81…`；补丁后 `server.asar` SHA-256 `0adfcb49…`。

## 1. 构建与静态审计（可复现）

| 检查 | 结果 |
|---|---|
| 原版输入逐个比对大小与 SHA-256（[输入清单](<tools/native-014-input-pins.json>)） | 14/14 通过 |
| 重建 8 个前端文件后，payload 与 stage 逐字节一致 | 通过（`tools/verify-payload.mjs --built`） |
| 组合器绑定：Shell 子节点插入、8 个 memo 依赖、实例+模型对 | 通过（`tests/native-014-port.test.mjs`） |
| 模型选择器：行缓存 99→101、`quotaEntries` 按 `instanceId` 匹配 | 通过 |
| 用量页：¥/$ 切换注入原生头部、重载行为、`metric:"limits"` 导出 | 通过 |
| 货币格式器包裹原生 locale formatter | 通过 |
| ASAR：仅 8 个前端文件变化；其余字节、目录/文件元数据、变更文件 integrity | 通过 |
| 公开策略测试（坏 payload、未知版本、恢复哈希、symlink、中文标签、源清单） | 12/12 通过 |

合计 `node --test tests/patch-policy.test.mjs tests/native-014-port.test.mjs` = **17 / 17 通过**。

## 2. 真实安装（本机）

- 安装前：官方哈希核对通过；UI Automation 读到无「停止/中断」、无「运行中」，发送按钮禁用 → 判定空闲。
- 优雅关闭全部进程 → 哈希复查 → `File.Replace` 原子替换并保留原版备份 → 重启。
- 安装后 `server.asar` = `0adfcb49…`；`app.asar` 未改动。
- 回滚路径已保留：`resources/server.asar.t3-quota-014-original`（与原版哈希一致）。

## 3. 真实界面逐项核对（安装后）

| 入口 | 核对内容 | 结果 |
|---|---|---|
| 底栏 | 上下文条与 `263k/1m 25%`、`20轮 · 工具357次 · 59词元/秒`、`263.3K词元 · 命中96%`、`5小时 44% · 周额度 16%` | 通过 |
| 上下文面板 | 已用25%、已缓存258k 25%、未缓存5.5k 0.5%、剩余785k 75%、命中 最近98%/会话96%、20轮·工具357次 | 通过 |
| 额度面板 | `Antigravity-2 · gemini-4-neon`、`Google账号`、5小时 44%（3小时41分后重置）、周额度 16%（6天0小时后重置）、全部额度 | 通过 |
| 模型选择器 | Codex `GPT-6.2-Sol/Astra 3%`；`Gemini 4 Neon/Carbon 41%` 与收藏区同模型 `16%`（不同实例）；Ctrl+1…9、Thinking Level 原样 | 通过 |
| 用量页 · 限制 | 直接进入「限制」标签；原生已显示 `Antigravity`：`Claude and GPT models · 5-hour 100%`（两实例）、`Gemini Models · 5-hour 72%`（实例100%/44%，+28% 还需3小时40分）、`Claude and GPT · Weekly 100%`、`Gemini Models · Weekly 28%`（41%/16%） | 通过 |
| 用量页 · 费用 | 7天 `¥8,323.50`、`97 个会话`、每天费用曲线、`¥5,723.82 / ¥2,599.68`、按类型统计、明细表 | 通过 |
| 用量页 · token | 与费用共用原生切换（本版未单独截图） | 未单测 |
| 货币切换 | 点 `$` 后视图重载，总额 `US$1,148.07`、图表轴、明细、缓存节省全部变为 US$；点 `¥` 后同页一致变回 CNY，无半更新 | 通过 |
| 「全部额度」 | 弹层先关闭，再进入用量页「限制」标签 | 通过 |
| 原生控件 | 侧栏、会话、输入框、附件、语音、发送、思考强度菜单均未改动 | 通过 |

## 4. 窄窗口

0.1.14 的底栏容器查询沿用了同一套 CSS 结构，本版**未重新逐档截图**；上一版在 1200 / 900 / 700 / 580 px 的结论见 v1.2.0 的验证记录，仍以单行为目标，被隐藏的值可在两个面板看到。

## 5. 未覆盖

- 另一台 Windows 机器、系统缩放 ≠100%、超高 DPI 的端到端安装（本次发版时用户将自行在另一台电脑安装验证）；
- 其他账号的额度数值与更多 Antigravity 实例；
- 上游动态错误文案的全量中文化。

## 复现

```powershell
npm.cmd run build:deps
node tools/extract-native-014.mjs "D:\path\to\official-original-server.asar"
npm.cmd run build
npm.cmd test
node tools/verify-payload.mjs --built
```
