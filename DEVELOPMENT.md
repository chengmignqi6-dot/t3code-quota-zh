# 开发与复现

## 构建

Node.js 22+，npm。无需运行原始上游 patcher：本项目只读取其固定模板及隔离的纯前端变换，不执行上游脚本。

```powershell
npm.cmd run build:deps
node tools/extract-native-015.mjs "D:\path\to\official-original-server.asar"
npm.cmd run build
npm.cmd test
```

依赖位于 [独立构建依赖清单](<work/source-build-deps/package.json>) 和 [完整锁文件](<work/source-build-deps/package-lock.json>)。使用 `npm ci --ignore-scripts`；不依赖机器上的全局 TypeScript/esbuild。

官方原始 ASAR 由使用者自行合法获取，不随源码和发行包分发。提取器严格核对完整原版 SHA-256，仅把客户端前端（`index.html` 与 `assets/*.js|css`）提取到 git 忽略的 `work/pristine-0.1.15`，不接触已安装客户端。

[构建入口](<tools/build-native-015-source.mjs>) 先按 [输入清单](<tools/native-015-input-pins.json>) 逐个校验原版前端的大小与 SHA-256，再在 `work/source-port/native-modules-0.1.15` 和 `work/source-port/native-stage-0.1.15` 输出（均为 git 忽略路径）。构建后的 8 个前端文件必须与 [发行清单](<payload/manifest.json>) 的 SHA-256 完全一致。

0.1.15 的绑定要点：

- 0.1.15 换成 rolldown 多分块：组合器在 `ThreadRouteView` 的 `pP` 组件内，Shell 调用为 `Y0.Shell,{contextRow:af,children:[tv,iv]}`，遥测条插在 `tv` 与 `iv` 之间；memo 缓存 872→880。
- 组合器导航钩子改从 `collapsible-DDFZ63O2.js` 的 `oS` 导出取得（`useParams` 分块里已没有导航钩子）。
- 模型选择器行缓存 99→101，列表 `extraData` 增加 `quotaEntries`；0.1.15 的行对象不含额度，徽标改为从底栏同步的 `providers/sources` 上下文按 `instanceId`（回退显示名）解析。
- 用量页头部组为 `Mt`（`children:[h,C,D]`），¥/$ 切换插在刷新按钮前；偏好读写函数为 `hr/gr`，`__t3SelectNativeLimits` 通过 `gr({...hr(),metric:"limits"})` 进入限制页。
- 金额格式器在 `collapsible-DDFZ63O2.js`：USD `fY`、工厂 `gY`；包裹后 `gY` 继续服务全站金额。
- React/ReactDOM/jsx-runtime 工厂都在 `diffRendering-DymrpUg7.js`：`gR` / `uR` / `vR`。

- 组合器：`ComposerSurface` 仍是独立分块。遥测条插入到原生 Shell 的 `children:[card, bottomRow]` 之间，并把 8 个数据依赖补进 memo 缓存（885→893 槽位）；导航改用 `issuePresentation` 分块导出的 `Km`（原 `useParams` 分块里同名导出已不是导航钩子）。
- 模型选择器：行组件缓存 99→101，列表 `extraData` 增加 `quotaEntries`，徽标按 `instanceId` 匹配。
- 用量页：0.1.15 原生已显示 Antigravity 池，补丁只做两件事：注入 ¥/$ 紧凑切换（切换后重载一次视图），以及「全部额度」跳转（先关闭弹层再设置原生 `metric:"limits"` 偏好）；货币格式器仍包裹原生 locale formatter。
- 补丁文件从 10 个缩到 8 个（`index.html`、telemetry、runtime、ThreadRouteView、ProviderModelPicker、`_chat.usage`、issuePresentation、CSS），后端与 ASAR 元数据不动。

## 验证整个候选 ASAR（不安装）

```powershell
node tools/patch.mjs prepare --original "D:\path\to\official-original-server.asar" --output "D:\temp\candidate.asar"
```

输出必须不存在。该命令只写指定的新候选文件，固定哈希检查、8 文件 allowlist、非目标字节/元数据和变更文件 ASAR integrity 审计全部通过才写出。结果完整 SHA-256 必须等于发行清单中的 `patchedServerSha256`。

离线核对已构建的 stage：

```powershell
node -e "import('./tools/audit-native-015-stage.mjs').then(async m=>{const fs=await import('node:fs');const r=m.auditNative013(fs.readFileSync('D:/path/to/official-original-server.asar'));console.log(r.report)})"
```

## 重新生成图集

```powershell
node tools/showcase/build-showcase.mjs
ego-browser nodejs -e "await import('file:///.../tools/showcase/render-scenes.mjs')"
python tools/showcase/png-to-jpg.py .showcase-renders
```

SVG 是矢量源文件；JPG 由渲染结果按长边 2560 输出。图集使用演示数据，不含真实项目或账号。

## 源码组成

- [src](<src/>)：显示边界、原生数据桥、中文标签与入口（0.1.15 使用 `src/original-composer-014-entry.jsx`）。
- [tools](<tools/>)：固定锚点/AST 适配、构建与安全安装策略；`tools/showcase` 为图集生成器。
- [固定编译输入](<work/source-port/manifest.json>)：MIT 上游源码转译后的 JS、原始 git blob 与 SHA-256。未把历史证据、浏览器会话或私人聊天复制进来。
- [vendor](<vendor/>)：上游固定模板及主题；原脚本不作为安装入口执行。
- [SOURCE-INVENTORY](<SOURCE-INVENTORY.json>)：白名单装配的源码/输入及 payload 字节清单。

## 测试范围与限制

公开测试覆盖固定 payload、清单拒绝、未知版本/坏恢复拒绝、ASAR allowlist/元数据/integrity、中文标签，以及 0.1.15 的组合器/选择器/费用/格式器/额度适配。**通用公开安装入口未在另一台 Windows 机器做端到端实装**；不把这些测试等同于所有账号/模型额度实测。
