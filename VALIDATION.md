# 验证记录

验证对象：T3 Code 0.1.15 Windows 构建（上游提交 `4a68c84103da`），官方 `server.asar` SHA-256 `e0c9ff75…`，`app.asar` `8a97d786…`；补丁后 `server.asar` SHA-256 `3d1bb384…`。

## 1. 构建与静态审计（可复现）

| 检查 | 结果 |
|---|---|
| 原版输入逐个比对大小与 SHA-256（[输入清单](<tools/native-015-input-pins.json>)） | 7/7 通过 |
| 重建 8 个前端文件后，payload 与 stage 逐字节一致 | 通过（`tools/verify-payload.mjs --built`） |
| 组合器绑定：Shell 子节点插入、8 个 memo 依赖（872→880）、实例+模型对 | 通过（`tests/native-015-port.test.mjs`） |
| 模型选择器：行缓存 99→101、`quotaEntries`、实例/显示名回退解析 | 通过 |
| 用量页：¥/$ 切换注入原生头部、重载行为、`metric:"limits"` 导出 | 通过 |
| 货币格式器包裹原生 locale formatter（`gY`/`fY`） | 通过 |
| ASAR：仅 8 个前端文件变化；其余字节、目录/文件元数据、变更文件 integrity | 通过 |
| 公开策略测试（坏 payload、未知版本、恢复哈希、symlink、中文标签、源清单） | 12/12 通过 |

合计 `node --test tests/patch-policy.test.mjs tests/native-015-port.test.mjs` = **17 / 17 通过**。

## 2. 真实安装（本机）

- 安装前：官方哈希核对通过；UI Automation 读到无「停止/中断」按钮 → 判定空闲。
- 优雅关闭全部进程 → 哈希复查 → `File.Replace` 原子替换并保留原版备份 → 重启。
- 安装后 `server.asar` = `3d1bb384…`；`app.asar` 未改动。
- 回滚路径已保留：`resources/server.asar.t3-quota-015-original`（与原版哈希一致）。

## 3. 真实界面逐项核对（安装后）

| 入口 | 核对内容 | 结果 |
|---|---|---|
| 底栏（Codex 线程） | `上下文 293k/475k 62% · 13轮 · 工具114次 · 1085词元/秒`、`293.4K词元 · 命中96%`、`周额度 3%` | 通过 |
| 底栏（Antigravity 线程） | `上下文 585k/1m 48% · 13轮 · 工具121次 · 158词元/秒`、`505.0K词元 · 命中95%`、`5小时 100% · 周额度 4%` | 通过 |
| 上下文面板 | 已用62%、`293k/475k`、已缓存284k 60%、未缓存9.1k 1.9%、剩余182k 38%、命中 最近97%/会话96%、13轮·工具114次 | 通过 |
| 额度面板 | `Codex cli · gpt-6.2-sol`、`ChatGPT Pro 100 Subscription`、周额度3%、19小时15分后重置、全部额度 | 通过 |
| 模型选择器 | Codex 两行 `3%`；Antigravity 实例一 `4%`、实例二 `0%`（红）；Ctrl+1…9、Thinking Level 原样 | 通过 |
| 用量页 · 限制 | 经「全部额度」进入；原生 Codex Weekly 3%，Antigravity：Gemini Models · 5-hour 100%、Gemini Models · Weekly 2%（实例4%/0%）、Claude and GPT · 5-hour 100%、Claude and GPT · Weekly 81%（100%/62%） | 通过 |
| 用量页 · 费用 | 7天 `¥7,122.04`、`94 个会话`、每天费用曲线、`¥4,382.09 / ¥2,739.96`、按类型统计、明细表 | 通过 |
| 货币切换 | 点 `$` 后视图重载，总额 `US$982.35`、图表轴、明细、缓存节省 `US$11,413.48` 全部为 USD；切回 `¥` 同页一致 | 通过 |
| 「全部额度」 | 弹层先关闭，再进入用量页「限制」标签 | 通过 |
| 原生控件 | 侧栏、会话、输入框、附件、语音、发送、思考强度菜单均未改动 | 通过 |

## 4. 窄窗口

0.1.15 的底栏容器查询沿用同一套 CSS 结构，本版**未重新逐档截图**；上一版在 1200 / 900 / 700 / 580 px 的结论仍以单行为目标，被隐藏的值可在两个面板看到。

## 5. 未覆盖

- 另一台 Windows 机器、系统缩放 ≠100%、超高 DPI 的端到端安装；
- 其他账号的额度数值与更多 Antigravity 实例；
- 上游动态错误文案的全量中文化。

## 复现

```powershell
npm.cmd run build:deps
node tools/extract-native-015.mjs "D:\path\to\official-original-server.asar"
npm.cmd run build
npm.cmd test
node tools/verify-payload.mjs --built
```
