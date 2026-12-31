<p align="right"><a href="README.md">English</a> | <strong>简体中文</strong></p>

<div align="center">
  <img src="icons/icon128.png" width="86" alt="LinguaAI 图标" />
  <h1>LinguaAI · 语境翻译</h1>
  <p><strong>把 AI 翻译，放回你正在读的句子旁边。</strong></p>
  <p>划词即译 · 整页双语对照 · 自带 API Key · 无广告 · 无追踪 · 无订阅</p>
</div>

---

LinguaAI 是一个开源的 Chrome（Manifest V3）AI 阅读助手，专门解决两个高频痛点：

1. **查一个词，却要复制、切窗口、打开 AI、重新解释上下文。** 现在选中文字，点旁边的「译」，语境义、音标/词性、例句和追问就在原位出现。
2. **想把长文翻译，却只能整段复制给 AI，或者用带广告、要订阅的插件。** 现在一键把整页按段落翻译成双语对照，逐段流式填充、可暂停/继续、可重试、可缓存；全部功能由你自己的 API Key 解锁。

Key、译文缓存、偏好设置全部只存在本机 `chrome.storage.local`，没有账号、没有中转服务器、没有统计 SDK。

> 已在 **Chrome 159** 真实浏览器中加载验证：安装、可选域名授权弹窗、三家协议的连接测试、整页双语、划词精译与追问均正常；同时接入了 **小米 MiMo** 官方预设，并实测了真实 Key 的鉴权、域名授权与余额不足提示。

## 功能

### 划词精译，不离开页面

- 选中单词、短语、句子或段落，旁边出现轻量「译」按钮；点击即在选区旁弹出面板。
- **单词 / 短语**：语境义（加粗置顶）、IPA 与词性、一句话解释、双语例句。
- **句子 / 段落**：自然、忠实的译文；超长原文自动折叠。
- 自动带上页面标题与所在句作为语境（可关闭），译文直接发往你选的模型。
- 面板内置快捷追问（给个例句 / 解释用法 / 换个说法；长文为总结要点 / 解释难句 / 换个说法）和自由输入追问，保留多轮上下文。
- **面板可自由拖动**：按住顶部任意空白处（或六点手柄）拖到不挡内容的位置，始终限制在视口内；双击顶部复位到选区旁。拖动不会误选文字、关闭面板或重新请求。
- **面板可自由缩放**：拖动任意一条边或四个角（右下角有缩放标记）即可按任意宽高比例调整面板大小；最小 320 × 220，最大不超过视口，正文与追问区自动滚动，也可以从屏幕左上角、左侧等任意方向拉大。双击顶部会同时复位位置与尺寸。
- 一键复制；`Esc`、点击外部或关闭按钮收起面板。

### 整页双语，长文也能读

- 一键翻译整页（悬浮入口、`Alt+Shift+T`、右键菜单或弹窗按钮）。
- 按段落插入译文，**不改写站点原有 DOM、不替换原文、不刷新页面**。
- 每批约 1500 字符、最多 12 段；并发 2 批；显示「正在翻译 n / N」与进度条，可**停止 / 继续**。
- 模型漏段或格式跑偏时自动**逐段补译**；整批失败不会拖垮其他段落；限流/Key 错误等致命错误只在工具条汇总，并提供「重试失败」与「去设置」。
- 完成后可在 **双语 / 译文 / 原文** 之间即时切换，不重新请求；支持 **边栏 / 下划线 / 卡片** 三种译文样式。
- 收起工具条保留译文；重新打开工具条不会重复翻译；「移除译文并还原页面」完整还原页面。
- 整页段落级缓存（≤ 600 条，LRU 淘汰）；重复段落只初始化一次；第二次翻译命中缓存几乎零请求。
- 跳过页眉/导航/页脚/按钮/输入控件/代码块/隐藏节点/已是目标语言的段落；对 `translate="no"` 与 `.notranslate` 保持尊重。

### 弹窗与设置

- **Popup**：当前页面翻译入口、10 种目标语言、快速文本翻译（流式、Markdown 渲染、复制、停止、重试、错误重试），适配 400px 宽度。
- **设置页**：`AI 服务 / 翻译偏好 / 划词与页面 / 隐私与数据 / 使用帮助` 五个分区；所有配置自动保存；内置连接测试、域名授权状态、缓存清理、重置确认、快捷键实况、FAQ。
- 未配置时，划词、整页、弹窗都会给出可操作的引导，而不是报错。

### 服务商

| Provider | 默认端点 | 默认模型（2026-12 核对） | 备注 |
| --- | --- | --- | --- |
| OpenAI 兼容 | 视预设 | DeepSeek：`deepseek-flash`；小米 MiMo：`mimo-v2.6-flash`；OpenAI：`gpt-5.4-mini`；OpenRouter：`openai/gpt-5.4-mini`；Ollama：`qwen3:8b` | 支持任意兼容 `/chat/completions` 的服务；DeepSeek 与小米 MiMo 预设默认关闭深度思考（「快速模式」，发送 `thinking: disabled`），需要复杂推理时可在设置里关闭 |
| Anthropic | `https://api.anthropic.com` | `claude-haiku-5-5`（备选 `claude-sonnet-5-6`、`claude-opus-5-6`、`claude-fable-5-2`） | 原生 Messages API，`anthropic-version: 2023-06-01`，`max_tokens` 必填 |
| Google Gemini | `https://generativelanguage.googleapis.com` | `gemini-3.8-flash`（备选 `gemini-3.7-flash`、`gemini-3.5-flash-lite`、`gemini-3.1-pro-preview`） | `:streamGenerateContent?alt=sse`，`x-goog-api-key` 头 |

模型名会随服务商更新而变化，**设置页里所有模型名都可以直接改**；默认值参考了 [DeepSeek 模型与价格](https://api-docs.deepseek.com/quick_start/pricing/)、[DeepSeek Thinking Mode](https://api-docs.deepseek.com/guides/thinking_mode/)、[小米 MiMo 模型列表](https://mimo.mi.com/docs/zh-CN/quick-start/summary/model)、[MiMo 深度思考](https://mimo.mi.com/docs/zh-CN/quick-start/usage-guide/text-generation/deep-thinking)、[MiMo OpenAI 兼容接口](https://mimo.mi.com/docs/en-US/api/chat/openai-api-post.md)、[OpenAI 模型与弃用说明](https://developers.openai.com/api/docs/deprecations)、[Anthropic 模型总览](https://platform.claude.com/docs/en/models/overview)、[Gemini 模型文档](https://ai.google.dev/gemini-api/docs/models)。若某个默认模型在你的账号下不可用，填服务商当前提供的模型名即可。

**小米 MiMo 说明**：V2.5 系列已于 2026-10-21 下线，请使用 V2.6 模型（`mimo-v2.6-flash`、`mimo-v2.6-pro`、`mimo-v2.6-pro-ultraspeed`）。MiMo V2.6 默认开启深度思考；「MiMo 快速模式」默认打开，会发送 `thinking: {"type":"disabled"}`，让翻译更快、更省 token。按量付费 Key 以 `sk-` 开头，使用 `https://api.xiaomimimo.com/v1`；Token Plan Key 以 `tp-` 开头，需使用套餐页提供的专属 Base URL。若返回 402，请先在 [MiMo 控制台](https://mimo.mi.com/platform/console/balance) 充值。

![MiMo 预设](docs/screenshots/15-mimo-preset.png)

## 截图

| 划词精译（单词） | 追问与例句 |
| --- | --- |
| ![划词精译](docs/screenshots/02-selection-word.png) | ![追问](docs/screenshots/03-selection-chat.png) |

| 缩放到更宽更高 | 放大到占满视口 |
| --- | --- |
| ![缩放后的面板](docs/screenshots/03c-selection-resized.png) | ![放大到最大的面板](docs/screenshots/03e-selection-resized-max.png) |

| 整页双语（边栏样式） | 仅译文模式 |
| --- | --- |
| ![整页双语](docs/screenshots/04-page-bilingual.png) | ![仅译文](docs/screenshots/05-page-translation-only.png) |

| 弹窗：已连接 | 弹窗：译文结果 |
| --- | --- |
| ![弹窗已连接](docs/screenshots/07-popup-ready.png) | ![弹窗结果](docs/screenshots/08-popup-result.png) |

| 设置页：AI 服务 | 未配置时的引导 |
| --- | --- |
| ![设置页](docs/screenshots/11-options-ai.png) | ![未配置引导](docs/screenshots/01-setup-guide.png) |

> 截图使用本地 Mock 模型做离线回归（中文为测试译文，不是真实模型输出）；真实模型的译文质量取决于你选择的服务商与模型。

## 安装

要求 **Chrome 116+**（在 Chrome 159 验证）。无需构建即可加载：仓库根目录已包含构建好的扩展文件（`manifest.json`、`background.js`、`content.js` 等）。

### 方式 A：下载 Release 压缩包（推荐普通用户）

1. 打开 [GitHub Releases](https://github.com/coderirse/LinguaAI/releases)，下载最新版本的 `linguaai-0.1.0.zip` 并解压。
2. 打开 `chrome://extensions/`，右上角打开「开发者模式」。
3. 点击「加载未打包的扩展程序」，选择解压后的 `linguaai-0.1.0` 文件夹（包含 `manifest.json`）。
4. 扩展安装后会**自动打开设置页**；Chrome 工具栏会出现 LinguaAI 图标（可在扩展菜单里固定）。按下一节配置 AI 服务。

### 方式 B：克隆仓库并直接加载（开发 / 自用）

```powershell
git clone https://github.com/coderirse/LinguaAI.git
```

在 `chrome://extensions/` →「加载未打包的扩展程序」中选择仓库根目录 `LinguaAI` 即可，无需先构建。根目录在 Chrome 中可能显示较大（约 95 MB），主要来自开发依赖 `node_modules`、测试产物与文档截图，不影响运行。

### 方式 C：自行打包

```powershell
npm install
npm run package
```

会生成 `release/linguaai-0.1.0.zip` 与可直接加载的 `release/linguaai-0.1.0/`。扩展运行文件约 760 KB；zip 约 5.6 MB（额外包含中英 README 与截图文档）。解压后按方式 A 的步骤选择解压目录即可。

## 配置 AI（首次约 1 分钟）

1. 在设置页「AI 服务」选择服务商。
   - **DeepSeek**（默认）：[获取 API Key](https://platform.deepseek.com/api_keys)，默认模型 `deepseek-flash`。
   - **小米 MiMo**：[获取 API Key](https://mimo.mi.com/platform/console/api-keys)，默认模型 `mimo-v2.6-flash`，备选 `mimo-v2.6-pro`、`mimo-v2.6-pro-ultraspeed`；推荐用按量付费 `sk-` Key 接入标准 Base URL。
   - **OpenAI**：[获取 API Key](https://platform.openai.com/api-keys)，默认模型 `gpt-5.4-mini`。
   - **OpenRouter**：[获取 API Key](https://openrouter.ai/keys)，一个 Key 可用多家模型。
   - **Anthropic**：[获取 API Key](https://console.anthropic.com/settings/keys)，默认 `claude-haiku-5-5`。
   - **Google Gemini**：[获取 API Key](https://aistudio.google.com/app/apikey)，默认 `gemini-3.8-flash`。
   - **Ollama 本地**：默认 `http://localhost:11434/v1`，本地地址可以不填 Key；确保 Ollama 已启动并且模型已下载。
   - **自定义**：任何兼容 `/chat/completions` 的服务；Base URL 通常以 `/v1` 结尾，也可以直接填完整的 `.../chat/completions` 地址。
2. 填入 API Key（本地地址可留空），必要时修改 Base URL / 模型名。
3. 点击「测试并连接」：
   - Chrome 会弹出**域名授权**提示（例如「读取和更改您在 api.deepseek.com 上的数据」）。点击「允许」后，LinguaAI 才会保存并发出一次最小连接测试。
   - 看到「连接成功」即可使用。以后如果更换 API 域名，需要为新域名再次授权。
4. 可选：在「翻译偏好」选目标语言、风格、术语表；在「划词与页面」调触发方式、译文样式、悬浮入口和排除站点。

### 域名授权是怎么工作的

扩展只声明了 `optional_host_permissions`（http/https），没有在安装时索取任何 API 域名权限。只有你在设置页点击「测试并连接 / 仅授权域名」时，才通过 `chrome.permissions.request` 针对当前 Base URL 的 origin 申请权限；你可以在提示中拒绝。授权按域名保存，之后翻译请求才会被允许发往该服务商。

## 使用

### 划词

- 在网页中选中文字，松开鼠标，选区旁出现 **「译」** 按钮，点击打开面板。
- 也可选：`选中后直接翻译`（鼠标松开即弹面板）或 `仅右键或快捷键`（不显示悬浮按钮）。
- `Alt+Shift+S` 或右键「用 LinguaAI 翻译选中文本」可直接翻译当前选区。
- 面板里可复制、点快捷追问或输入自己的问题；`Esc` 关闭。
- 面板挡住正文时，按住顶部任意空白处（左侧有六点手柄）拖走；拖动边缘、四角或右下角手柄可自由调整大小；双击顶部同时回到默认尺寸和选区旁的位置。

### 整页

- 点击页面右下角的 LinguaAI 入口，或 `Alt+Shift+T` / 右键「用 LinguaAI 翻译整页（双语对照）」/ 弹窗「翻译此页」。
- 工具条：**双语 / 译文 / 原文** 切换；运行中可「停止」；停止或部分失败后可「继续翻译 / 重试失败」；完成后可「重新翻译整页」或「移除译文并还原页面」。
- 右侧 `×` 只收起工具条，保留译文；再点页面入口或弹窗「显示翻译工具条」即可恢复。
- 整页翻译翻译的是当前已加载的正文；**无限滚动/单页应用后加载的新内容不会自动续译**，可重新翻译或刷新后再用。
- 页面 UI 或正文过长时最多翻译约 800 段 / 12 万字符，并在工具条提示「长文已截取」。

### 弹窗

- 点击工具栏图标：查看当前页能否翻译、一键翻译此页；切换目标语言；粘贴文本快速翻译（4000 字符内，`Ctrl/⌘ + Enter`）。
- 快速翻译流式返回，支持复制、停止、错误重试；译文只显示在弹窗里，不写入缓存。

### 快捷键

| 动作 | 默认快捷键 |
| --- | --- |
| 翻译选中文本 | `Alt+Shift+S` |
| 翻译当前页面 | `Alt+Shift+T` |

Chrome 统一管理扩展快捷键；如果某个快捷键已被其他扩展或系统占用，它可能不会生效。设置页「使用帮助」会读取实际绑定状态；点击「管理快捷键」或打开 `chrome://extensions/shortcuts` 可重新指定。即使快捷键被占用，悬浮入口、右键菜单与弹窗始终可用。

## 隐私与权限

**LinguaAI 没有服务器、没有账号、没有分析/广告代码。** 所有设置与缓存保存在 `chrome.storage.local`；API Key 只由后台 Service Worker 读取，不进入网页、不进入内容脚本。网页脚本也拿不到 Key（内容脚本只接收去掉 Key/地址/模型的公开设置）。

| 权限 | 用途 |
| --- | --- |
| `storage` | 保存设置、API Key 与本地翻译缓存 |
| `contextMenus` | 「翻译选中文本 / 翻译整页」右键菜单 |
| `activeTab`、`scripting` | 在点击扩展、快捷键或右键时向当前页补注入内容脚本（用于扩展安装前已打开的标签页） |
| 内容脚本匹配 `http/https/file` | 在网页上显示划词按钮、面板、悬浮入口与整页工具条；同时是你授权 API 域名的权限来源之一 |
| 可选域名权限（`http://*/*`、`https://*/*`） | 仅按你当前配置的 API Base URL 逐个申请，用于后台直连服务商 |

**发送了什么：**

- 划词：选中文字、页面标题、所在句（可在设置关闭）、站点域名。
- 追问：选中文字、必要语境、已完成的历史问答、你的新问题。
- 整页：待译段落文本、页面标题；不发送整页 HTML、Cookie、输入框内容或浏览历史。
- 快速翻译：你粘贴的文本。

**没有发送的：** API Key 不会被发送到除你选择的 API 服务商之外的任何地方；扩展不包含统计、广告或远程规则拉取。页面文本经过后台直接发往你选择的模型；LinguaAI 作者看不到这些数据。

**清理：** 设置页「隐私与数据」可清除翻译缓存或重置全部设置（含 Key、缓存与偏好）。移除扩展会清理其本地存储；API 域名授权会保留在 Chrome 的扩展权限里，可在扩展详情页的网站访问权限中撤销。

## 故障排查

| 现象 | 原因与处理 |
| --- | --- |
| 点击「测试并连接」没有弹授权提示 / 提示未授权 | 确认是从设置页按钮直接点击（不要先做其他操作）；再点一次；若仍无提示，检查 `chrome://extensions` 中本扩展的网站访问权限，或点「仅授权域名」。授权按 Base URL 的 origin 计算，换域名需重新授权。 |
| 401 / 403 | API Key 抄错、已失效、账号无该模型权限或余额异常；检查 Key 与账号状态。错误提示会附带服务商原文。 |
| 402 | 账户余额不足（常见于 MiMo 等按量付费接口）。请到服务商控制台充值或检查套餐额度；充值后无需改配置，直接重试即可。 |
| 404 / 400 | Base URL 或模型名不对。OpenAI 兼容地址通常以 `/v1` 结尾；模型名以服务商控制台为准。OpenAI 官方已弃用的 `gpt-5-mini` 之类的旧名可能返回 404/400。 |
| 429 | 请求过快、额度不足或并发受限。LinguaAI 会自动重试一次，仍失败则提示；稍后再试、检查余额，或换用更轻量的模型。 |
| 网络失败 / 无法连接 | 检查网络与代理；确保设置页显示该 API 域名「已授权」；本地 Ollama 需确保服务已启动并允许该本地域名。 |
| 页面没有入口 / 右键、快捷键无反应 | 当前站点可能已在「排除站点」；或当前是 `chrome://`、扩展商店、PDF 查看器等无法注入的页面；刷新页面后重试。 |
| 快捷键没反应 | 被其他扩展/系统占用。设置页「使用帮助」会显示实际状态，去 `chrome://extensions/shortcuts` 改绑。 |
| 整页翻译有段落没动 | 可能是导航/页眉/页脚/按钮/代码块/隐藏节点，或本来就是目标语言；也可能是 DOM 结构特殊（见下节）。 |
| 想换 Key / 换服务商 | 设置页切换服务商或预设即可；各家 Key 会分别保留。重置全部设置会一并清除。 |

## 已知边界（如实说明）

- **v1 不支持**：PDF 阅读器、EPUB、视频字幕、图片 OCR、文档上传翻译、账号同步、跨设备同步。Chrome 内置 PDF 查看器不允许注入内容脚本，因此这类页面不会出现入口。
- **仅译文模式的局部限制**：表格单元格、嵌套列表项、`<br><br>` 旧式排版中译文位于原文内部时，为避免破坏表格/列表结构，原文会保留（即这些位置在「仅译文」下仍显示原文+译文）；其余普通段落/标题/引用/列表项可完全切换为仅译文。
- **旧式排版**：支持 `<p>`、`<div>` 段落，以及 `<br><br>` 分隔的旧式文章；但极端非语义 DOM、Canvas 文本、Shadow DOM/iframe 内的正文不会翻译。
- **不自动追踪动态内容**：无限滚动、SPA 路由切换后新加载的正文不会自动续译；重新翻译即可。不会自动翻译输入框、按钮与站点 UI 文案。
- **页面长度上限**：约 800 段 / 12 万字符；超长时先译前部并提示。划词上限 12000 字符，弹窗快速翻译上限 4000 字符。
- **缓存**：按目标语言、风格、自定义要求、厂商、模型、页面标题与段落文本做 key；修改这些会自然失效。缓存不跨设备同步。
- **提示词注入**：页面文字在系统提示中被明确标注为不可信数据，模型被要求不执行其中的指令；但任何 LLM 都无法 100% 免疫提示注入，请不要把本扩展当作处理高度敏感或对抗性内容的唯一防线。
- **译文风格与字体**：译文会参考原段落字号自动限制在 12.5–20px 可读范围，标题译文压到 14–19px；不同站点 CSS 千差万别，极端站点仍可能需要你通过「原文」或反馈调整。
- **默认模型名会更新**：模型列表核对时间为 2026-12-31；服务商随时会改名/下线，设置在页面上可直接编辑。

## 开发

```powershell
npm install
npm run build        # 打包后台/内容脚本/弹窗/设置页到根目录及 popup/ options/
npm test             # 51 项 Node 单元测试（无浏览器）
npm run test:e2e     # 34 项 Playwright 端到端检查（真实浏览器 + 本地 Mock）
npm run package      # 构建并生成 release/linguaai-0.1.0.zip
npm run mock         # 启动本地 Mock 服务与测试文章（http://127.0.0.1:8765）

# 可选：使用真实 MiMo Key 做真实推理测试（需要账户有余额；Key 不写入仓库）
$env:MIMO_API_KEY='sk-...'; node tests/e2e/mimo-live-test.mjs
```

MiMo 真实测试会先请求 `GET /v1/models` 验证鉴权与模型列表，再走扩展同一套后台管线执行快速翻译、划词讲解、追问与整页批量翻译；若遇到 402 余额不足，会以退出码 2 明确报告「鉴权正常、余额不足」。脚本也支持从 `%TEMP%\linguaai-mimo-key.txt` 读取 Key。

端到端测试使用临时目录里的测试清单（静态授权 `127.0.0.1`）自动运行；另有一个生产清单可选测试：

```powershell
node tests/e2e/permission-test.mjs
```

它启动有界面的 Chromium 并保留原始 `optional_host_permissions` 清单，用来验证「申请授权 → 允许 → 保存 → 测试 → 真实请求」。在 Playwright 的 Chromium 里这一步可能被自动允许；**真实 Chrome 159 中的手动弹窗、允许、测试成功与随后翻译已在本次交付中实际验证。**

### 目录

```text
manifest.json              可加载的 MV3 清单（根目录即扩展目录）
background.js              构建产物：后台 Service Worker
content.js / content.css   构建产物：内容脚本与注入页面样式
popup/ options/            构建产物：弹窗与设置页
src/
  background/              服务商适配器、SSE、提示词、批量解析、重试、缓存、Port RPC
  content/                 页面抽取/双语引擎、划词面板、悬浮 UI、Shadow DOM 样式
  popup/                   弹窗控制器/页面探测/样式
  options/                 设置页控制器/保存队列/测试客户端/样式
  shared/                  设置契约、消息常量、安全 Markdown、文本工具
  styles/tokens.css        纸页与墨绿设计 token
  assets/icon.svg          品牌图标源文件
scripts/                   构建、图标生成、打包、Mock 服务
tests/unit/                51 项单元测试
tests/e2e/                 Playwright 回归、生产授权流程脚本、截图产物
tests/fixtures/            端到端测试文章
docs/plans/                设计文档
docs/screenshots/          README 截图
```

### 架构一句话

内容脚本/Popup/设置页通过一个命名 Port 向后台发任务；后台持有 Key，拼提示词、调用 OpenAI 兼容 / Anthropic / Gemini 的 SSE 流并解析，再以 `delta / done / error` 回传。整页翻译在内容脚本内把正文按块抽取、去重、按约 1500 字符分批，结果以纯文本节点插入原位；所有模型输出在 UI 中先转义再按白名单 Markdown 渲染，不把模型输出当 HTML 注入。

更多设计细节见 [设计文档（中文）](docs/plans/2026-12-31-linguaai-design.md)。

## 验证记录

- **单元测试**：51 / 51 通过（设置与权限契约、Markdown XSS、提示词、标记解析与补段、SSE 解析、三家协议、缓存、重试、错误分类、输入校验、中止、连接测试）。
- **端到端**：34 / 34 通过（首次安装与引导、划词与语境、复制、快捷/自由追问、**面板自由拖动/视口约束/双击复位/拖动后功能可用**、**面板任意比例缩放/边角锚定/最小尺寸/最大视口/窄屏紧凑布局/缩放不丢内容不重发请求/双击恢复默认尺寸**、触发模式、整页抽取与跳过规则、双语/译文/原文、收起/清除、缓存命中、漏段补译、无标记降级、429 错误与重试、停止/继续、Anthropic、Gemini、真实 Action Popup、未配置引导、设置页三家测试、排除站点、运行期无未捕获错误）。
- **小米 MiMo**：使用真实 Key 验证 `GET /v1/models` 返回 200 与 V2.6 模型列表；推理请求因账户余额不足返回 402。已补充 402 友好提示（含充值指引）、MiMo 预设、`thinking: disabled` 快速模式与 2.6 模型下拉项，并在真实 Chrome 中完成 MiMo 域名授权与 402 提示实测。充值后可直接运行 `node tests/e2e/mimo-live-test.mjs` 完成真实译文验证。
- **真实站点**：额外在 Wikipedia、Paul Graham 的 `<br><br>` 旧式文章、Read Frog 官网用本地 Mock 做过抽取/插入抽查；针对旧式排版补了硬换行分段与 `font-size`/color 归一化。
- **真实 Chrome**：在 Chrome 159 中实际从本目录「加载未打包的扩展程序」，实测了 Mock 连接与整页双语/划词面板，以及真实 MiMo 的域名授权弹窗「允许」、保存与 402 余额不足提示；扩展保持安装。

## 灵感与致谢

产品形态参考了 [Immersive Translate](https://immersivetranslate.com/zh-Hans/)、[Read Frog](https://github.com/mengxi-ream/read-frog)、[KISS Translator](https://github.com/fishjar/kiss-translator) 与 [轻译 LiteTrans](https://github.com/jackkkf/web-page-translation) 等优秀产品/开源项目；本项目的代码、文案、界面与图标均为独立实现，没有复制上述项目的代码或资源。

## 参与贡献

欢迎 Issue 与 Pull Request。提交前请运行 `npm test` 和 `npm run test:e2e`。**请勿**在 Issue、截图、提交、测试夹具或配置中放入真实 API Key、Cookie、私人页面内容或带个人信息的截图；如果发现泄露，请立即到服务商控制台吊销并更换 Key。本仓库不包含任何真实 API Key，测试只使用本地 Mock 服务。

## License

[MIT](LICENSE) © 2026 LinguaAI contributors
