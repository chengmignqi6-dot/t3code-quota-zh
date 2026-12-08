# T3 Code 精简额度栏 · 中文上下文

**给固定版本的 Windows T3 Code 加一行安静的状态栏和中文说明，不替换原生模型选择器。**

> 非官方社区补丁。仅支持下方指定的 **T3 Code 0.1.14 Windows 构建**，不是完整客户端，不是额度破解工具。未知版本、升级版本和其他补丁会被拒绝。
>
> 本版完成 **0.1.14 适配**：上游在这一版把 Antigravity 额度重新接回原生数据，界面自带官方中文，因此补丁缩小到 **8 个前端文件**，不再改写原生额度页与中文化，只保留自定义底栏、两个弹层、模型徽标和费用页 ¥/$ 切换；已在真实界面逐项核对并保留安装/回滚保护。旧版 0.1.13 请使用 [v1.2.0](https://github.com/chengmignqi6-dot/t3code-quota-zh/releases/tag/v1.2.0)，0.1.12 用 [v1.1.3](https://github.com/chengmignqi6-dot/t3code-quota-zh/releases/tag/v1.1.3)，0.1.11 用 [v1.0.0](https://github.com/chengmignqi6-dot/t3code-quota-zh/releases/tag/v1.0.0)。

![T3 Code 精简额度栏](<docs/showcase/hero-overview.jpg>)

<p align="center">
  <img src="docs/showcase/hero-strip.jpg" alt="底栏与两个面板" width="49%">
  <img src="docs/showcase/hero-usage.jpg" alt="用量页：限制与费用" width="49%">
</p>

## 效果与图集

全部按真实界面的实测尺寸与取样配色重绘，使用**演示数据**，不含任何真实项目、账号、会话或路径。SVG 为矢量源文件，JPG 为同一画面的高清位图（长边 2560，JPG 不是矢量格式）。

**总览一张图**：[全部入口总览](<docs/showcase/overview-map.jpg>) · [SVG](<docs/showcase/overview-map.svg>)

**逐个入口拆分看：**

| 图 | 内容 | 说明 |
|---|---|---|
| [底栏放大](<docs/showcase/detail-composer.jpg>) · [SVG](<docs/showcase/detail-composer.svg>) | 输入框底部的一行 | 四个区域：上下文 / 轮次·工具·速度 / 词元与缓存 / 额度窗口 |
| [上下文面板](<docs/showcase/detail-context.jpg>) · [SVG](<docs/showcase/detail-context.svg>) | 点「上下文」 | 已用 48%、分段条、已缓存 / 未缓存 / 剩余空间、缓存命中 |
| [额度面板](<docs/showcase/detail-quota.jpg>) · [SVG](<docs/showcase/detail-quota.svg>) | 点「周额度」 | 按上游返回的每个额度窗口各一张卡片、重置倒计时、全部额度入口 |
| [模型选择器](<docs/showcase/detail-picker.jpg>) · [SVG](<docs/showcase/detail-picker.svg>) | 点模型按钮 | 两个提供方对照：Antigravity 有每模型额度，Codex 没有 |
| [窄窗口](<docs/showcase/detail-responsive.jpg>) · [SVG](<docs/showcase/detail-responsive.svg>) | 窗口缩小时 | 四档宽度逐级收起次要信息，一行永不叠字 |
| [用量页 · 限制](<docs/showcase/detail-limits.jpg>) · [SVG](<docs/showcase/detail-limits.svg>) | 点「全部额度」 | 按提供商分组的额度卡片，共享池原样标注 |
| [用量页 · 费用](<docs/showcase/detail-cost.jpg>) · [SVG](<docs/showcase/detail-cost.svg>) | 点「费用」 | 人民币总额、每小时图表、统计口径、明细表 |
| [用量页 · token](<docs/showcase/detail-token.jpg>) · [SVG](<docs/showcase/detail-token.svg>) | 点「token」 | 同一份数据的 token 视角，区分缓存与非缓存 |
| [点击路径](<docs/showcase/detail-flow.jpg>) · [SVG](<docs/showcase/detail-flow.svg>) | 总览 | 每一个入口都能打开、关闭并返回 |

每张图的逐项标注见 [图集说明](<docs/showcase/README.md>)。

## 致敬与来源

这个项目是**改造**出来的，不是从零写的。它站在三个 MIT 开源项目上：

| 上游 | 作者 | 我们用了什么 |
|---|---|---|
| [T3 Code](https://github.com/pingdotgg/t3code) | T3 Tools Inc. | 整个客户端本体；只替换 `server.asar` 里的 8 个前端文件，后端与元数据不动 |
| [Leobai03/t3code-quota-ui](https://github.com/Leobai03/t3code-quota-ui) v1.4.6 · `bc642365` | Leobai03 | 「紧凑额度栏 / 底部状态栏」的思路、费用页货币 toolbar、按账户分池与 `shared` 共享池展示；其 MIT 源码作为固定输入被 AST 复用 |
| [nanami-0713/t3code](https://github.com/nanami-0713/t3code) · `d1bb533d` | nanami-0713 | 底栏的轮次 / 工具次数 / 词元速度 / 缓存统计 UI 与算法（统计口径原样保留） |

本项目**不执行**上游 patcher、不分发它们的安装器，只复用 MIT 源码片段并针对 0.1.14 重新绑定锚点。逐项细节、许可与「我们的增量」见 [致敬与来源](<docs/CREDITS.md>)。

如果上游作者认为某处引用不妥，请开 issue，我们会立即调整或移除。

## 下载与安装

- [下载最新发行包](https://github.com/chengmignqi6-dot/t3code-quota-zh/releases/latest) → 选择 `t3code-quota-zh-1.3.0-windows.zip`，**完整解压**。
- 安装 [Node.js 22 或更新版本](https://nodejs.org/)，无需为安装补丁运行 npm install。
- 先运行 [Check.cmd](<Check.cmd>)，再**自行完全退出 T3 Code**。
- 运行 [Install.cmd](<Install.cmd>)，阅读提示，输入 `YES` 才会写入；完成后自行打开 T3。
- 恢复：先退出 T3，再运行 [Restore.cmd](<Restore.cmd>)。不要删除安装目录中生成的原版备份。

**详细步骤、非默认路径及备份位置见 [安装与恢复](<INSTALL.md>)。** Windows SmartScreen/签名校验可能对修改应用包作出警告；不要为此关闭系统安全保护。

## 做了什么

- **一行底栏**：上下文进度条与 `已用/上限`、轮次 · 工具次数 · 词元/秒、会话词元与缓存命中，以及上游返回的额度窗口入口；不再在顶部另挂一排总览。
- **窄窗口自适应**：窗口变窄时按可用宽度逐级收起次要信息（先「词元 · 命中」、再整组统计、最后文字标签），一行永不换行叠字；被收起的内容仍可在两个面板里看到。
- **中文上下文面板**：已用、已缓存、未缓存、剩余空间、压缩预留、缓存命中；数值与格式仍来自原生统计。
- **额度面板**：所选提供方实例与模型、账号归属、上游返回的每个额度窗口各一张卡片、分格额度条、下次重置时间，并提供「全部额度」。0.1.14 原生恢复 Antigravity 额度后，`5小时` 与 `周额度` 会并列显示，两个 Antigravity 实例分别取自己的窗口。
- **模型选择器**：保留原生选择器与思考强度子菜单，代码侧仍按 `instanceId` 给每行匹配所属池的剩余额度；0.1.14 起 Codex 与 Antigravity 都会显示（例如 Codex `3%`、Antigravity 实例 `41%` / `16%`），没有额度数据时仍不显示百分比。
- **用量页**：0.1.14 原生「限制」页已能正确显示 Antigravity 的池与实例，本补丁不再改写它；费用页保留 ¥ CNY / $ USD 切换。由于 0.1.14 把金额格式化结果记忆在组件缓存里，切换货币时视图会自动重载一次，避免出现「顶部总额还是旧币种」的半更新状态。
- **提供商与模型分离**：额度严格绑定当前 `instanceId + model`，不会把另一个提供商的额度套到当前选择上；共享池以 `shared` 原样显示。
- 点「全部额度」会先关闭额度弹层再进入用量页「限制」，不会把弹层留在页面上。
- 品牌名（`Antigravity`、`GPT`、`Claude`、`Google` 等）保持原文。

## 兼容与安全边界

| 项目 | 支持范围 |
|---|---|
| 系统 | Windows；安装/恢复写操作仅允许 Windows |
| T3 Code | 0.1.14，原生提交 `c0eed7328db2` |
| 官方 server.asar SHA-256 | `c4f39ab47fbef6984e504ccddbdeb40d85e00d9b3464bb0d9265e172df6b2836` |
| app.asar SHA-256 | `a914af8189fa8b8551cff87979893203229ebb9e273f77ca101ba76e94528545` |
| 补丁后 server.asar SHA-256 | `0adfcb490d13626ec74f637fce9282e25c988309d87061c173edbd07f5166fd6` |

工具只允许更改 8 个指定前端文件，重新审计 ASAR 后端字节、目录/文件元数据与完整性。它不读取聊天数据库或登录令牌，不自动关闭/启动客户端，不切换模型或账号，不发送 AI 消息。应用自动更新后**不可套用旧补丁或旧备份**。

## 不能保证什么

- **不凭空生成订阅额度。** 提供方没有返回任何额度窗口时，不造数补齐。真实额度依赖上游及有效登录。
- 上游动态错误并非全部中文化。例如 Antigravity 登录过期提示仍可能是英文；需要用户在 T3 自行续登。
- `263k / 1m` 是上下文词元使用量/容量，不是汉字数，也不是订阅剩余额度；缓存占比不代表免费额度。
- 上游缓存估算回退公式保留；缓存数据不一定是逐词元直接计量。`工具 118 次` 是调用次数，不是秒数。
- 已在本机验证固定构建上的原生界面与全部入口，并按 1200 / 900 / 700 / 580 px 四档窗口宽度核对底栏；**未验证其他机器、系统缩放与超高 DPI、所有 GPT/Claude 数值额度**。
- 图集是按真实界面重绘的示意图（演示数据：底栏 `263k/1m 25% · 5小时 44% · 周额度 16%`，费用页 `¥8,323.50`），用于说明布局与交互，不是账号余额证据。

## 源码与复现

安装使用预构建的 [payload](<payload/manifest.json>)，不需要下载完整应用。开发者可从自己合法获得的**精确官方原版**提取少量前端构建输入：

```powershell
npm.cmd run build:deps
node tools/extract-native-014.mjs "D:\path\to\official-original-server.asar"
npm.cmd run build
npm.cmd test
```

`npm run build` 先按 [输入清单](<tools/native-014-input-pins.json>) 校验原版前端字节，再逐一比对重建的 8 文件 SHA-256；不会写入真实 T3。依赖通过 [锁文件](<work/source-build-deps/package-lock.json>) 固定，采用 `--ignore-scripts`。详见 [开发说明](<DEVELOPMENT.md>)。

## 来源与许可

三处上游来源与「我们改了什么」见上方的 [致敬与来源](<docs/CREDITS.md>)。本项目新增代码按 [MIT](<LICENSE>) 发布；第三方版权及依赖许可见 [THIRD_PARTY_NOTICES](<THIRD_PARTY_NOTICES.md>)。不代表上述项目或提供商的官方发行与背书。

## 反馈

[提交 Issue](https://github.com/chengmignqi6-dot/t3code-quota-zh/issues)。请提供 T3 版本、只读检查结果和**脱敏**截图；不要上传令牌、聊天、整份 ASAR、应用数据目录或备份。安全问题见 [SECURITY](<SECURITY.md>)。
