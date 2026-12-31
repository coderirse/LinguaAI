<p align="right"><strong>English</strong> | <a href="README.zh-CN.md">简体中文</a></p>

<div align="center">
  <img src="icons/icon128.png" width="86" alt="LinguaAI icon" />
  <h1>LinguaAI · Context-Aware Translation</h1>
  <p><strong>Put AI translation right back beside the sentence you're reading.</strong></p>
  <p>Select text to translate · Bilingual full-page reading · Bring your own API key · No ads · No tracking · No subscriptions</p>
</div>

---

LinguaAI is an open-source AI reading assistant for Chrome (Manifest V3), built around two everyday pain points:

1. **Looking up a word means copying it, switching windows, opening an AI, and explaining the context all over again.** Now you select the text, click the **Translate** (「译」) button next to it, and the contextual meaning, IPA/part of speech, example sentences, and follow-up questions all appear in place.
2. **Translating a long article means pasting whole paragraphs into an AI, or using an extension full of ads and subscription prompts.** Now one click translates the entire page into a bilingual, paragraph-by-paragraph view — streamed in as it goes, with pause/resume, retry, and caching; every feature is unlocked with your own API key.

Keys, translation cache, and preferences are stored only on your machine in `chrome.storage.local` — no account, no proxy server, no analytics SDK.

> **Interface language:** The extension UI is currently Simplified Chinese only. This README gives important UI labels in English with the actual on-screen Chinese in parentheses — for example, click **Test & Connect** (「测试并连接」). Whatever appears inside 「」 is what you will see in the extension.

> Loaded and verified in a real **Chrome 159** browser: installation, the optional host-permission prompt, connection tests for all three provider protocols, full-page bilingual translation, selection translation, and follow-ups all work. The official **Xiaomi MiMo** preset is included, and real-key authentication, host authorization, and the insufficient-balance message were tested against the live service.

## Features

### Selection translation, without leaving the page

- Select a word, phrase, sentence, or paragraph and a lightweight **Translate** (「译」) button appears beside it; click it to open a panel next to the selection.
- **Words / phrases**: contextual meaning (in bold, at the top), IPA and part of speech, a one-sentence explanation, and bilingual example sentences.
- **Sentences / paragraphs**: natural, faithful translations; very long source text is collapsed automatically.
- The page title and containing sentence are included automatically as context (can be disabled), and the text goes straight to the model you selected.
- Built-in quick follow-ups — **Give an example** (「给个例句」), **Explain usage** (「解释用法」), **Rephrase** (「换个说法」); for long text, **Summarize key points** (「总结要点」), **Explain difficult sentences** (「解释难句」), **Rephrase** (「换个说法」) — plus a free-form follow-up input, with multi-turn context preserved.
- **The panel can be dragged freely**: hold any empty part of the header (or the six-dot handle) and drag it wherever it doesn't cover the content; it is always kept inside the viewport. Double-click the header to snap it back beside the selection. Dragging doesn't accidentally select text, close the panel, or re-send the request.
- **The panel can be resized freely**: drag any edge or corner (there is a resize grip at the bottom-right) to change the width and height independently, at any ratio. Minimum size is 320 × 220, maximum is the viewport; the translation and chat area scrolls automatically, and the panel can be grown from the top/left edges as well as the bottom/right. Double-clicking the header restores both the default size and the anchored position.
- One-click copy; `Esc`, clicking outside, or the close button dismisses the panel.

### Bilingual page translation for long reads

- Translate the whole page in one click (floating launcher, `Alt+Shift+T`, context menu, or the popup button).
- Translations are inserted paragraph by paragraph — **without rewriting the site's existing DOM, replacing the original text, or reloading the page**.
- Batches of ~1,500 characters with at most 12 paragraphs each, 2 batches in parallel; shows "Translating n / N" (「正在翻译 n / N」) and a progress bar, with **Stop / Resume translation** (「停止 / 继续翻译」).
- When the model skips a paragraph or produces off-format output, LinguaAI automatically **backfills missing paragraphs** one at a time; a whole failed batch never drags down the other paragraphs; fatal errors such as rate limits or bad keys are summarized once in the toolbar, with **Retry failed** (「重试失败」) and **Go to settings** (「去设置」) actions.
- When done, switch instantly between **Bilingual / Translation only / Original** (「双语 / 译文 / 原文」) without re-requesting; three translation styles are available: **Sidebar / Underline / Card** (「边栏 / 下划线 / 卡片」).
- Collapsing the toolbar keeps the translations; reopening the toolbar doesn't re-translate; **Remove translations and restore page** (「移除译文并还原页面」) fully restores the page.
- Whole-page paragraph-level cache (≤ 600 entries, LRU eviction); repeated paragraphs are initialized only once; a second pass hits the cache with almost zero requests.
- Skips headers/navigation/footers/buttons/input controls/code blocks/hidden nodes/paragraphs already in the target language; respects `translate="no"` and `.notranslate`.

### Popup and settings

- **Popup**: entry point for translating the current page, 10 target languages, quick text translation (streaming, Markdown rendering, copy, stop, retry, retry on error); fits a 400px width.
- **Settings page**: five sections — **AI Services / Translation preferences / Selection & page / Privacy & data / Help** (「AI 服务 / 翻译偏好 / 划词与页面 / 隐私与数据 / 使用帮助」); every setting saves automatically; built-in connection test, host-authorization status, cache clearing, reset confirmation, live shortcut status, and FAQ.
- When not configured, selection, full-page, and popup flows all show actionable guidance instead of errors.

### Providers

| Provider | Default endpoint | Default model (checked 2026-12) | Notes |
| --- | --- | --- | --- |
| OpenAI-compatible | Varies by preset | DeepSeek: `deepseek-flash`; Xiaomi MiMo: `mimo-v2.6-flash`; OpenAI: `gpt-5.4-mini`; OpenRouter: `openai/gpt-5.4-mini`; Ollama: `qwen3:8b` | Works with any service compatible with `/chat/completions`; the DeepSeek and Xiaomi MiMo presets disable deep thinking by default ("Quick mode", sends `thinking: disabled`) — turn Quick mode off in settings when you need complex reasoning |
| Anthropic | `https://api.anthropic.com` | `claude-haiku-5-5` (alternatives: `claude-sonnet-5-6`, `claude-opus-5-6`, `claude-fable-5-2`) | Native Messages API, `anthropic-version: 2023-06-01`, `max_tokens` required |
| Google Gemini | `https://generativelanguage.googleapis.com` | `gemini-3.8-flash` (alternatives: `gemini-3.7-flash`, `gemini-3.5-flash-lite`, `gemini-3.1-pro-preview`) | `:streamGenerateContent?alt=sse`, `x-goog-api-key` header |

Model names change as providers update them, and **every model name in the settings page can be edited directly**. Defaults were checked against the [DeepSeek models and pricing](https://api-docs.deepseek.com/quick_start/pricing/), [DeepSeek Thinking Mode](https://api-docs.deepseek.com/guides/thinking_mode/), [Xiaomi MiMo model list](https://mimo.mi.com/docs/zh-CN/quick-start/summary/model), [MiMo deep thinking](https://mimo.mi.com/docs/zh-CN/quick-start/usage-guide/text-generation/deep-thinking), [MiMo OpenAI-compatible API](https://mimo.mi.com/docs/en-US/api/chat/openai-api-post.md), [OpenAI models and deprecations](https://developers.openai.com/api/docs/deprecations), [Anthropic model overview](https://platform.claude.com/docs/en/models/overview), and the [Gemini model docs](https://ai.google.dev/gemini-api/docs/models). If a default model isn't available on your account, just enter a model name your provider currently offers.

**Xiaomi MiMo notes**: The V2.5 series was retired on 2026-10-21; use V2.6 models (`mimo-v2.6-flash`, `mimo-v2.6-pro`, `mimo-v2.6-pro-ultraspeed`). MiMo V2.6 enables deep thinking by default; **MiMo Quick mode** (「MiMo 快速模式」) is on by default and sends `thinking: {"type":"disabled"}`, making translation faster and more token-efficient. Pay-as-you-go keys start with `sk-` and use `https://api.xiaomimimo.com/v1`; Token Plan keys start with `tp-` and require the dedicated Base URL from your plan page. If you get a 402, top up in the [MiMo console](https://mimo.mi.com/platform/console/balance) first.

![Xiaomi MiMo preset](docs/screenshots/15-mimo-preset.png)

## Screenshots

| Selection translation (word) | Follow-ups and examples |
| --- | --- |
| ![Selection translation](docs/screenshots/02-selection-word.png) | ![Follow-ups](docs/screenshots/03-selection-chat.png) |

| Resized wider and taller | Grown to fill the viewport |
| --- | --- |
| ![Resized panel](docs/screenshots/03c-selection-resized.png) | ![Panel at maximum size](docs/screenshots/03e-selection-resized-max.png) |

| Bilingual page (sidebar style) | Translation-only mode |
| --- | --- |
| ![Bilingual page](docs/screenshots/04-page-bilingual.png) | ![Translation only](docs/screenshots/05-page-translation-only.png) |

| Popup: connected | Popup: translation result |
| --- | --- |
| ![Popup connected](docs/screenshots/07-popup-ready.png) | ![Popup result](docs/screenshots/08-popup-result.png) |

| Settings: AI Services | Guidance when not configured |
| --- | --- |
| ![Settings page](docs/screenshots/11-options-ai.png) | ![Setup guidance](docs/screenshots/01-setup-guide.png) |

> Screenshots use the local Mock model for offline regression tests (the Chinese text is test translation output, not real model output); translation quality with real models depends on the provider and model you choose.

## Installation

Requires **Chrome 116+** (verified on Chrome 159). No build step is needed: the repository root already contains the built extension files (`manifest.json`, `background.js`, `content.js`, etc.).

### Option A: Download the release ZIP (recommended for regular users)

1. Open [GitHub Releases](https://github.com/coderirse/LinguaAI/releases), download the latest `linguaai-0.1.0.zip`, and extract it.
2. Open `chrome://extensions/` and turn on **Developer mode** (「开发者模式」) in the top-right corner.
3. Click **Load unpacked** (「加载未打包的扩展程序」) and select the extracted `linguaai-0.1.0` folder (the one containing `manifest.json`).
4. After installation, the extension **opens the settings page automatically**; a LinguaAI icon appears in the Chrome toolbar (you can pin it from the extensions menu). Configure your AI service as described in the next section.

### Option B: Clone the repo and load it directly (development / personal use)

```powershell
git clone https://github.com/coderirse/LinguaAI.git
```

In `chrome://extensions/` → **Load unpacked** (「加载未打包的扩展程序」), select the `LinguaAI` repository root — no prior build needed. In Chrome the root folder may show up as fairly large (about 95 MB), mostly from the `node_modules` dev dependencies, test artifacts, and documentation screenshots; this doesn't affect running the extension.

### Option C: Build the package yourself

```powershell
npm install
npm run package
```

This produces `release/linguaai-0.1.0.zip` and a directly loadable `release/linguaai-0.1.0/`. The extension runtime files are about 760 KB; the zip is about 5.6 MB (it additionally includes both READMEs and the screenshot docs). After extracting, follow the Option A steps and select the extracted directory.

## Configure AI (about 1 minute the first time)

1. Choose a provider under **AI Services** (「AI 服务」) in the settings page.
   - **DeepSeek** (default): [Get an API key](https://platform.deepseek.com/api_keys); default model `deepseek-flash`.
   - **Xiaomi MiMo**: [Get an API key](https://mimo.mi.com/platform/console/api-keys); default model `mimo-v2.6-flash`, alternatives `mimo-v2.6-pro` and `mimo-v2.6-pro-ultraspeed`; we recommend a pay-as-you-go `sk-` key with the standard Base URL.
   - **OpenAI**: [Get an API key](https://platform.openai.com/api-keys); default model `gpt-5.4-mini`.
   - **OpenRouter**: [Get an API key](https://openrouter.ai/keys); one key works with many models.
   - **Anthropic**: [Get an API key](https://console.anthropic.com/settings/keys); default `claude-haiku-5-5`.
   - **Google Gemini**: [Get an API key](https://aistudio.google.com/app/apikey); default `gemini-3.8-flash`.
   - **Ollama (local)**: default `http://localhost:11434/v1`; local addresses can leave the key blank. Make sure Ollama is running and the model is downloaded.
   - **Custom**: any service compatible with `/chat/completions`; the Base URL usually ends in `/v1`, or you can enter the full `.../chat/completions` URL.
2. Enter your API key (may be left blank for local addresses) and change the Base URL / model name if needed.
3. Click **Test & Connect** (「测试并连接」):
   - Chrome shows a **host-permission prompt** (e.g., 「读取和更改您在 api.deepseek.com 上的数据」, i.e. "Read and change your data on api.deepseek.com" — Chrome words this prompt in your browser's language). Only after you click **Allow** (「允许」) does LinguaAI save the settings and send a minimal connection test.
   - Once you see **Connection successful** (「连接成功」), you're ready to go. If you change the API domain later, you'll need to authorize the new domain again.
4. Optional: choose the target language, style, and glossary under **Translation preferences** (「翻译偏好」); adjust trigger mode, translation style, floating launcher, and excluded sites under **Selection & page** (「划词与页面」).

### How host authorization works

The extension only declares `optional_host_permissions` (http/https) and requests no API domain permission at install time. Only when you click **Test & Connect** (「测试并连接」) or **Authorize domain only** (「仅授权域名」) in the settings page does it request permission for the current Base URL's origin via `chrome.permissions.request`; you can decline in the prompt. Authorization is stored per domain, and only then are translation requests allowed to go to that provider.

## Usage

### Selection

- Select text on a page and release the mouse; a **Translate** (「译」) button appears next to the selection — click it to open the panel.
- You can also choose **Translate immediately on selection** (「选中后直接翻译」), where the panel opens as soon as you release the mouse, or **Right-click or shortcut only** (「仅右键或快捷键」), which shows no floating button.
- `Alt+Shift+S` or right-click → **Translate selected text with LinguaAI** (「用 LinguaAI 翻译选中文本」) translates the current selection directly.
- In the panel you can copy, click a quick follow-up, or type your own question; `Esc` closes it.
- If the panel covers the text, drag it away by holding any empty part of the header (there's a six-dot handle on the left); drag any edge, corner, or the bottom-right grip to resize it freely; double-click the header to restore both the default size and the position beside the selection.

### Full page

- Click the LinguaAI launcher in the bottom-right corner of the page, or use `Alt+Shift+T`, or right-click → **Translate full page with LinguaAI (bilingual)** (「用 LinguaAI 翻译整页（双语对照）」), or click **Translate this page** (「翻译此页」) in the popup.
- Toolbar: switch between **Bilingual / Translation only / Original** (「双语 / 译文 / 原文」); **Stop** (「停止」) while running; **Resume translation / Retry failed** (「继续翻译 / 重试失败」) after stopping or a partial failure; once finished, **Re-translate page** (「重新翻译整页」) or **Remove translations and restore page** (「移除译文并还原页面」).
- The `×` on the right only collapses the toolbar and keeps the translations; click the page launcher again or **Show translation toolbar** (「显示翻译工具条」) in the popup to bring it back.
- Full-page translation translates the content currently loaded; **new content loaded later by infinite scroll or single-page apps is not translated automatically** — re-translate or refresh the page and run it again.
- For very long pages or heavy site UI, translation is capped at about 800 paragraphs / 120,000 characters, and the toolbar shows **Long text truncated** (「长文已截取」).

### Popup

- Click the toolbar icon to see whether the current page can be translated and translate it in one click; switch the target language; paste text for a quick translation (up to 4,000 characters, `Ctrl/⌘ + Enter`).
- Quick translation streams back, with copy, stop, and retry on error; the translation is shown only in the popup and is not written to the cache.

### Keyboard shortcuts

| Action | Default shortcut |
| --- | --- |
| Translate selected text | `Alt+Shift+S` |
| Translate current page | `Alt+Shift+T` |

Chrome manages extension shortcuts centrally; if a shortcut is already taken by another extension or the system, it may not fire. The **Help** (「使用帮助」) section of the settings page reads the actual binding status; click **Manage shortcuts** (「管理快捷键」) or open `chrome://extensions/shortcuts` to reassign them. Even if a shortcut is taken, the floating launcher, context menu, and popup are always available.

## Privacy & permissions

**LinguaAI has no servers, no accounts, and no analytics or advertising code.** All settings and cache are stored in `chrome.storage.local`; the API key is read only by the background service worker and never enters web pages or the content script. Page scripts can't get the key either (the content script only receives public settings with the key, endpoint, and model stripped out).

| Permission | Purpose |
| --- | --- |
| `storage` | Store settings, API keys, and the local translation cache |
| `contextMenus` | "Translate selected text / Translate full page" context menus |
| `activeTab`, `scripting` | Inject the content script into the current page when you click the extension, use a shortcut, or use the context menu (for tabs that were open before the extension was installed) |
| Content script matches `http/https/file` | Show the selection button, panel, floating launcher, and full-page toolbar on web pages; also one of the permission sources for API domains you authorize |
| Optional host permissions (`http://*/*`, `https://*/*`) | Requested one at a time, only for the origin of your currently configured API Base URL, so the background worker can connect directly to the provider |

**What is sent:**

- Selection: selected text, page title, containing sentence (can be disabled in settings), and site domain.
- Follow-ups: selected text, necessary context, prior Q&A in the conversation, and your new question.
- Full page: paragraph texts to be translated and the page title; never the full page HTML, cookies, input contents, or browsing history.
- Quick translation: the text you paste.

**What is not sent:** The API key is never sent anywhere other than the API provider you chose; the extension contains no analytics, ads, or remote rule fetching. Page text goes from the background worker directly to the model you chose; the LinguaAI authors cannot see that data.

**Cleanup:** **Privacy & data** (「隐私与数据」) in the settings page lets you clear the translation cache or reset all settings (including key, cache, and preferences). Removing the extension clears its local storage; API domain authorizations remain in Chrome's extension permissions and can be revoked under the extension's site access settings.

## Troubleshooting

| Symptom | Cause and fix |
| --- | --- |
| Clicking **Test & Connect** shows no permission prompt / says it isn't authorized | Make sure you click the button in the settings page directly (don't do anything else first); click it again; if there's still no prompt, check the extension's site access in `chrome://extensions`, or click **Authorize domain only** (「仅授权域名」). Authorization is per Base URL origin — a new domain needs a new grant. |
| 401 / 403 | API key copied wrong, expired, the account lacks access to the model, or the account has a billing issue; check the key and account status. Error messages include the provider's original text. |
| 402 | Insufficient account balance (common with pay-as-you-go APIs such as MiMo). Top up in the provider's console or check your plan quota; after topping up, retry directly — no configuration change needed. |
| 404 / 400 | Wrong Base URL or model name. OpenAI-compatible URLs usually end in `/v1`; model names should match the provider's console. Retired OpenAI names such as `gpt-5-mini` may return 404/400. |
| 429 | Too many requests, quota exhausted, or concurrency limits. LinguaAI retries once automatically and reports the error if it still fails; try again later, check your balance, or use a lighter model. |
| Network failure / cannot connect | Check your network and proxy; make sure the settings page shows the API domain as **Authorized** (「已授权」); for local Ollama, make sure the service is running and the local domain is allowed. |
| No launcher on the page / context menu or shortcut does nothing | The site may be in **Excluded sites** (「排除站点」); or it's a page where scripts can't be injected, such as `chrome://`, the extension store, or the PDF viewer; refresh the page and try again. |
| Shortcut doesn't work | Taken by another extension or the system. The settings **Help** section shows the actual status; rebind at `chrome://extensions/shortcuts`. |
| Some paragraphs didn't change during full-page translation | They may be navigation/headers/footers/buttons/code blocks/hidden nodes, or already in the target language; or the DOM structure is unusual (see the next section). |
| Want to change the key / provider | Just switch provider or preset in the settings page; each provider's key is kept separately. Resetting all settings clears them all. |

## Known limitations (stated honestly)

- **Not supported in v1**: PDF readers, EPUB, video subtitles, image OCR, document upload translation, account sync, cross-device sync. Chrome's built-in PDF viewer doesn't allow content script injection, so those pages won't show an entry point.
- **Partial limitation of translation-only mode**: In table cells, nested list items, and legacy `<br><br>` layouts where the translation sits inside the original element, the original text is kept so table/list structure isn't broken (so these spots still show original + translation in "Translation only" mode); other ordinary paragraphs/headings/quotes/list items switch fully to translation-only.
- **Legacy layouts**: `<p>` and `<div>` paragraphs and legacy articles separated by `<br><br>` are supported; extremely non-semantic DOM, Canvas text, and body text inside Shadow DOM/iframes are not translated.
- **No automatic tracking of dynamic content**: Newly loaded content after infinite scroll or SPA route changes is not translated automatically; just re-translate. Inputs, buttons, and site UI copy aren't translated automatically either.
- **Page length limits**: About 800 paragraphs / 120,000 characters; longer pages translate the beginning first and show a notice. Selection translation is capped at 12,000 characters, and popup quick translation at 4,000 characters.
- **Cache**: Cache keys include target language, style, custom instructions, provider, model, page title, and paragraph text; changing any of these naturally invalidates the cache. The cache doesn't sync across devices.
- **Prompt injection**: Page text is explicitly marked as untrusted data in the system prompt, and the model is instructed not to execute instructions inside it; but no LLM is 100% immune to prompt injection, so don't treat this extension as your only defense when handling highly sensitive or adversarial content.
- **Translation style & fonts**: Translations automatically scale within a readable 12.5–20px range based on the original paragraph's font size, with heading translations clamped to 14–19px; site CSS varies wildly, so extreme sites may still need you to switch to **Original** (「原文」) or report it.
- **Default model names will change**: The model lists were checked on 2026-12-31; providers rename or retire models at any time, and model names are directly editable on the settings page.

## Development

```powershell
npm install
npm run build        # bundle background/content scripts/popup/options into the root and popup/ options/
npm test             # 51 Node unit tests (no browser)
npm run test:e2e     # 33 Playwright end-to-end checks (real browser + local Mock)
npm run package      # build and produce release/linguaai-0.1.0.zip
npm run mock         # start the local Mock server and test articles (http://127.0.0.1:8765)

# Optional: real inference with a real MiMo key (account needs a balance; the key is never written to the repo)
$env:MIMO_API_KEY='sk-...'; node tests/e2e/mimo-live-test.mjs
```

The MiMo live test first calls `GET /v1/models` to verify authentication and the model list, then runs quick translation, selection explanation, follow-ups, and full-page batch translation through the same background pipeline as the extension; on a 402 insufficient balance it exits with code 2 and clearly reports "authentication OK, insufficient balance". The script can also read the key from `%TEMP%\linguaai-mimo-key.txt`.

End-to-end tests run automatically with a test manifest in a temp directory (statically granting `127.0.0.1`); there is also an optional production-manifest test:

```powershell
node tests/e2e/permission-test.mjs
```

It launches a headed Chromium with the original `optional_host_permissions` manifest to verify "request authorization → allow → save → test → real request". In Playwright's Chromium this step may be auto-approved; **the manual prompt, Allow click, successful test, and subsequent translation in real Chrome 159 were actually verified in this delivery.**

### Repository layout

```text
manifest.json              loadable MV3 manifest (the repo root is the extension directory)
background.js              build output: background service worker
content.js / content.css   build output: content script and injected page styles
popup/ options/            build output: popup and settings page
src/
  background/              provider adapters, SSE, prompts, batch parsing, retries, cache, Port RPC
  content/                 page extraction / bilingual engine, selection panel, floating UI, Shadow DOM styles
  popup/                   popup controller / page probing / styles
  options/                 settings page controller / save queue / test client / styles
  shared/                  settings contract, message constants, safe Markdown, text utilities
  styles/tokens.css        paper and ink-green design tokens
  assets/icon.svg          brand icon source file
scripts/                   build, icon generation, packaging, Mock server
tests/unit/                51 unit tests
tests/e2e/                 Playwright regression, production authorization-flow script, screenshot artifacts
tests/fixtures/            end-to-end test articles
docs/plans/                design documents
docs/screenshots/          README screenshots
```

### Architecture in one paragraph

The content script, popup, and settings page send tasks to the background worker over a single named Port; the background worker holds the key, assembles prompts, calls and parses the OpenAI-compatible / Anthropic / Gemini SSE streams, and sends results back as `delta / done / error`. Full-page translation extracts, deduplicates, and batches body text into blocks of about 1,500 characters inside the content script, then inserts results in place as plain text nodes; all model output is escaped first and then rendered as whitelisted Markdown in the UI — model output is never injected as HTML.

For more design details, see the [design document (in Chinese)](docs/plans/2026-12-31-linguaai-design.md).

## Verification record

> **Verification scope:** the end-to-end and provider-protocol tests below ran against local Mock servers, not paid API inference. Real-key MiMo authentication and model listing succeeded, but the inference call returned 402 (insufficient balance); real MiMo inference is still pending an account top-up.

- **Unit tests**: 51 / 51 passing (settings and permission contract, Markdown XSS, prompts, marker parsing and paragraph backfill, SSE parsing, all three protocols, cache, retry, error classification, input validation, abort, connection test).
- **End-to-end**: 34 / 34 passing (first install and onboarding, selection translation and context, copy, quick/free-form follow-ups, **free panel dragging / viewport clamping / double-click reset / feature usability after dragging**, **free-aspect resizing from edges and corners / opposite-edge anchoring / minimum size / viewport maximum / compact layout at narrow widths / content preserved and no duplicate requests while resizing / double-click restoring the default size**, trigger modes, full-page extraction and skip rules, bilingual/translation-only/original, collapse/clear, cache hits, missing-paragraph backfill, fallback when markers are missing, 429 error and retry, stop/resume, Anthropic, Gemini, the real action popup, setup guidance when unconfigured, settings-page tests for all three providers, excluded sites, and no uncaught runtime errors).
- **Xiaomi MiMo**: With a real key, `GET /v1/models` returned 200 and the V2.6 model list; the inference request returned 402 because the account balance was insufficient. Added a friendly 402 message (with top-up guidance), the MiMo preset, `thinking: disabled` quick mode, and 2.6 model dropdown entries, and verified MiMo host authorization and the 402 message in real Chrome. After topping up, run `node tests/e2e/mimo-live-test.mjs` directly to complete real translation verification.
- **Real sites**: Also spot-checked extraction/insertion on Wikipedia, Paul Graham's legacy `<br><br>` articles, and the Read Frog website with the local Mock; added hard-line-break paragraphing and `font-size`/color normalization for legacy layouts.
- **Real Chrome**: Actually loaded the extension from this directory via **Load unpacked** (「加载未打包的扩展程序」) in Chrome 159 and verified the Mock connection, full-page bilingual translation, and the selection panel, plus the real MiMo host-permission prompt → **Allow**, save, and the 402 insufficient-balance message; the extension was left installed.

## Inspiration and acknowledgements

The product shape draws on excellent products and open-source projects such as [Immersive Translate](https://immersivetranslate.com/zh-Hans/), [Read Frog](https://github.com/mengxi-ream/read-frog), [KISS Translator](https://github.com/fishjar/kiss-translator), and [轻译 LiteTrans](https://github.com/jackkkf/web-page-translation). The code, copy, UI, and icons in this project are independently implemented; no code or assets from those projects were copied.

## Contributing

Issues and Pull Requests are welcome. Before submitting, run `npm test` and `npm run test:e2e`. **Never commit or share real API keys, cookies, private page content, or personal screenshots** — not in issues, screenshots, commits, test fixtures, or configuration files; if you discover a leak, revoke the key in your provider's console and replace it immediately. This repository contains no real API keys; tests only use the local Mock service. The repository's `.gitignore` already covers `.env`, `.env.*`, `*.key`, `*.pem`, `*.p12`, `*.secret`, `secrets/`, and `private/`, but never rely on ignore rules alone.

## License

[MIT](LICENSE) © 2026 LinguaAI contributors
