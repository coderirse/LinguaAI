/**
 * Local mock of AI providers + fixture website for offline end-to-end tests.
 * Usage: node scripts/mock-server.mjs [port]
 * Exports createMockServer() for the Playwright test runner.
 */

import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FIXTURE_DIR = path.join(root, 'tests', 'fixtures');

export const TEST_KEY = 'test-key';

const DICT = {
  'Essay · 8 min read': '随笔 · 8 分钟阅读',
  'The Quiet Power of Reading Slowly': '慢读的安静力量',
  'In a world that rewards speed, the most valuable thing a reader can do is linger.':
    '在一个奖励速度的世界里，读者能做的最有价值的事，就是多停留一会儿。',
  'A quiet desk, late afternoon.': '午后的安静书桌。',
  'We have been trained to read the way we scroll: fast, restlessly, always half-looking for the next thing. A sentence becomes an obstacle between two clicks. Yet the writers we return to are rarely in a hurry. They ask us to slow down, to hear the rhythm of a paragraph, and to let an idea settle before we judge it.':
    '我们被训练成用刷信息流的方式阅读：飞快、焦躁，总在寻找下一件事。一句话成了两次点击之间的障碍。然而，那些让我们一再回味的作家，很少匆匆忙忙。他们请我们慢下来，去听一个段落的节奏，先让想法沉淀，再作判断。',
  'Why pace changes everything': '为什么节奏会改变一切',
  'When you read slowly, you give unfamiliar words room to reveal themselves. A phrase that looked ordinary on the first pass can turn out to carry the whole argument. The mind makes connections that speed would never allow, and comprehension stops feeling like extraction and starts feeling like conversation.':
    '慢慢读时，陌生的词才有空间显露出自己的意思。第一遍看似普通的短语，可能承载着整篇文章的论点。大脑会建立速度永远不允许的连接，理解也不再像提取信息，而开始像一场对话。',
  'Attention is the rarest form of generosity.': '注意力是最稀缺的慷慨。',
  'Simone Weil': '西蒙娜·薇依',
  'Three small habits': '三个小习惯',
  'Read the first paragraph twice: once for the sound, once for the sense.':
    '第一段读两遍：一遍听声音，一遍品意思。',
  'Keep a pencil nearby and mark one sentence that surprises you.':
    '手边放一支铅笔，标记一句让你意外的话。',
  'Pause at the end of each section and summarize it in your own words.':
    '每读完一节就停一下，用自己的话概括它。',
  'None of these habits takes much time. What they take is a willingness to be a little less efficient. In return, they make reading feel less like consumption and more like a practice—something you can get better at, and something that changes how you see.':
    '这些习惯都不怎么花时间。它们需要的是甘愿稍微低效一点的意愿。作为回报，阅读不再像消费，而更像一种练习——一种你可以越做越好的事，也会改变你看世界的方式。',
  'The point is not to romanticize slowness. Some texts demand speed—a manual, a news brief, a quick reply. But when a piece of writing asks for your attention, the phrase flow state describes what happens: you lose track of the clock because you are fully where you are.':
    '重点并不是把“慢”浪漫化。有些文本需要速度——操作手册、新闻简报、快速回复。但当一篇文字真正请求你的注意时，“心流状态”描述的正是那种感觉：你忘记了时间，因为你完全身处当下。',
  'A note on tools': '关于工具的一点说明',
  'A good reading tool should disappear into the act of reading. It should come when called, explain just enough, and then get out of the way. The point of translation is not to replace the original, but to make it possible to stay with it a little longer.':
    '好的阅读工具应该消失在阅读这个动作里。它随叫随到，解释得恰到好处，然后让到一边。翻译的目的不是取代原文，而是让你有可能在原文里再多停留一会儿。',
  Before: '之前',
  After: '之后',
  'Read to finish': '为了读完而读',
  'Read to understand': '为了理解而读',
  'Look up every word': '每个词都去查',
  'Ask only when a word matters': '只在关键处发问',
  'Close the tab': '关掉标签页',
  'Stay a little longer': '再多停留一会儿',
  'The best afternoons of reading are often the unplanned ones. You follow a footnote and discover serendipity: an essay that changes your mind, a phrase you keep hearing for days, a question you did not know you had.':
    '最好的阅读午后常常是计划之外的。你顺着一条脚注，偶遇了机缘巧合：一篇改变你想法的文章，一句萦绕数日的话，一个你从未意识到自己拥有的问题。',
  'Read slowly enough, and the page begins to answer.': '读得足够慢，书页就会开始回应你。',
  'A small note for this demo page: the button, navigation, code block, and this box are also here to test what a good translator should leave alone.':
    '给这个演示页面的一点小注：按钮、导航、代码块和这个文本框也在这里，用来检验一个优秀的翻译工具应当对哪些内容保持克制。',
  'Hello, world!': '你好，世界！',
  'Good reading is a conversation, not a race.': '好的阅读是一场对话，而不是一场竞赛。',
};

function normalize(text) {
  return String(text || '').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
}

function translate(text) {
  const cleaned = normalize(text);
  return DICT[cleaned] || `【译】${cleaned}`;
}

function extractSelected(text) {
  const match = /Selected text \((?:word|phrase|sentence|passage)\):\s*"""\s*([\s\S]*?)\s*"""/.exec(text || '');
  return match ? match[1].trim() : '';
}

function extractSource(text) {
  const match = /<source_text>\s*([\s\S]*?)\s*<\/source_text>/.exec(text || '');
  return match ? match[1].trim() : '';
}

function wordReply(selected) {
  if (/^serendipity$/i.test(selected.trim())) {
    return [
      '**机缘巧合**',
      '',
      '`/ˌserənˈdɪpəti/` · noun',
      '',
      '指在无意间发现美好事物的运气；在这里，它形容顺着一条脚注偶遇一篇好文章的惊喜。',
      '',
      '例：Finding this café was pure **serendipity**. — 发现这家咖啡馆纯属机缘巧合。',
    ].join('\n');
  }
  return [
    `**${translate(selected)}**`,
    '',
    '`/ˈkɒntekst/` · noun',
    '',
    '这是该词在当前这句话里的意思；它强调语境中的具体含义，而不是词典里的第一条释义。',
    '',
    `例：The word **${selected}** fits this sentence perfectly. — **${selected}** 这个词放在这句话里再合适不过。`,
  ].join('\n');
}

function phraseReply(selected) {
  return [
    `**${translate(selected)}**`,
    '',
    '在这个语境里，它更接近一种自然的说法；如果逐字直译，反而会丢掉原文的语气。',
    '',
    `例：She used the phrase "${selected}" to make the idea feel familiar. — 她用“${translate(selected)}”这个说法，让这个想法变得亲切易懂。`,
  ].join('\n');
}

function chatReply(selected, question) {
  const q = String(question || '');
  const term = selected || '这句话';
  if (/例句|example/i.test(q)) {
    return [
      '**例句**',
      '',
      'Reading slowly, she noticed the quiet **serendipity** hidden in a single footnote.',
      '',
      '她慢慢读着，在一个不起眼的脚注里发现了安静的**机缘巧合**。',
      '',
      '这句话里，它指的是那种“没有刻意寻找，却恰好遇见”的惊喜。',
    ].join('\n');
  }
  if (/用法|usage|怎么用|解释用法/i.test(q)) {
    return [
      '**用法**',
      '',
      `“${term}” 在这里不是孤立的词典义，而是被上下文具体化了：`,
      '',
      '- 它承接前一句的“顺着一条脚注”，说明发现是偶然的；',
      '- 冒号后面的三个名词短语，则把这种偶然展开成具体画面。',
      '',
      '所以翻译时，保留“偶然遇见”的语气，比堆砌形容词更重要。',
    ].join('\n');
  }
  if (/换个说法|改写|rephrase/i.test(q)) {
    return [
      '**更自然的说法**',
      '',
      '你可以把这句话理解为：**没有刻意寻找，却恰好遇见了让阅读变得值得的东西。**',
      '',
      '如果用于口语，也可以说：“You stumble on something wonderful.” 语气更轻，也更像日常对话。',
    ].join('\n');
  }
  if (/总结|要点|summary/i.test(q)) {
    return [
      '**要点**',
      '',
      '- 作者主张放慢阅读速度，让理解从“提取”变成“对话”。',
      '- 慢读需要一点低效的意愿，换来的是更深的注意力和更久的停留。',
      '- 工具应当退到一边，帮助读者留在原文里，而不是取代原文。',
    ].join('\n');
  }
  if (/难句|语法|解释难句/i.test(q)) {
    return [
      '**难句拆解**',
      '',
      '这句话先提出“不要浪漫化慢”，再用“有些文本需要速度”作转折，最后落到“当文字请求你的注意时”。',
      '',
      '冒号后面的 `you lose track of the clock because you are fully where you are` 是解释：忘记了时间，是因为完全在场。',
    ].join('\n');
  }
  return `结合你选中的内容：${String(selected).slice(0, 60)}，我的理解是——它在强调“慢下来”不是姿态，而是一种更充分的在场。你可以继续问我某个词的用法，或让我给一个更具体的例句。`;
}

function batchReply(model, userText) {
  if (model === 'mock-garbage') return '抱歉，这次我无法按要求的格式返回结果。';
  const segments = [];
  const re = /<<<\s*SEG\s+(\d+)\s*>>>\s*\n?([\s\S]*?)\n?\s*<<<\s*END\s+\1\s*>>>/g;
  let match;
  while ((match = re.exec(userText || '')) !== null) {
    segments.push({ id: match[1], text: match[2].trim() });
  }
  const out = [];
  segments.forEach((segment, index) => {
    if (model === 'mock-missing' && segments.length > 1 && index === segments.length - 1) return;
    out.push(`<<<SEG ${segment.id}>>>\n${translate(segment.text)}\n<<<END ${segment.id}>>>`);
  });
  return out.join('\n\n');
}

function generateReply({ model, system, messages }) {
  const lastUser = [...messages].reverse().find((message) => message.role === 'user');
  const userText = lastUser?.content || '';
  if (/connection test/i.test(system || '')) return 'OK';
  if (/You will receive numbered text segments/i.test(system || '')) {
    return batchReply(model, userText);
  }
  if (/follow-up questions/i.test(system || '')) {
    return chatReply(extractSelected(system), userText);
  }
  const taskText = `${system || ''}\n${userText || ''}`;
  if (/Explain this selected word/i.test(taskText)) {
    return wordReply(extractSelected(userText));
  }
  if (/Explain this selected expression/i.test(taskText)) {
    return phraseReply(extractSelected(userText));
  }
  if (/Translate the selected/i.test(taskText)) {
    return translate(extractSelected(userText));
  }
  if (/<source_text>/i.test(userText)) {
    return translate(extractSource(userText));
  }
  return 'OK';
}

function sseWrite(res, payload, eventName = '') {
  if (res.destroyed || res.writableEnded) return false;
  try {
    if (eventName) res.write(`event: ${eventName}\n`);
    res.write(`data: ${typeof payload === 'string' ? payload : JSON.stringify(payload)}\n\n`);
    return true;
  } catch {
    return false;
  }
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function chunkText(text, size = 28) {
  const chars = [...String(text || '')];
  const chunks = [];
  for (let i = 0; i < chars.length; i += size) chunks.push(chars.slice(i, i + size).join(''));
  return chunks;
}

function corsHeaders(extra = {}) {
  return {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': '*',
    'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
    'Access-Control-Max-Age': '600',
    ...extra,
  };
}

function sendJson(res, status, payload, extraHeaders = {}) {
  if (res.destroyed || res.writableEnded) return;
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...corsHeaders(),
    ...extraHeaders,
  });
  res.end(JSON.stringify(payload));
}

function providerError(message, status = 400, type = 'invalid_request_error') {
  return { error: { message, type, code: status } };
}

async function readBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}');
  } catch {
    return {};
  }
}

async function sendOpenAIStream(res, model, reply, delayMs) {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream; charset=utf-8',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
    ...corsHeaders(),
  });
  const base = {
    id: 'chatcmpl-mock',
    object: 'chat.completion.chunk',
    created: Math.floor(Date.now() / 1000),
    model,
  };
  if (!sseWrite(res, { ...base, choices: [{ index: 0, delta: { role: 'assistant', content: '' }, finish_reason: null }] })) return;
  for (const chunk of chunkText(reply)) {
    await sleep(delayMs);
    if (!sseWrite(res, { ...base, choices: [{ index: 0, delta: { content: chunk }, finish_reason: null }] })) return;
  }
  await sleep(delayMs);
  if (!sseWrite(res, { ...base, choices: [{ index: 0, delta: {}, finish_reason: 'stop' }] })) return;
  sseWrite(res, '[DONE]');
  try {
    res.end();
  } catch {
    // client closed
  }
}

async function sendAnthropicStream(res, model, reply, delayMs) {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream; charset=utf-8',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
    ...corsHeaders(),
  });
  sseWrite(
    res,
    {
      type: 'message_start',
      message: {
        id: 'msg_mock',
        type: 'message',
        role: 'assistant',
        model,
        content: [],
        stop_reason: null,
        usage: { input_tokens: 10, output_tokens: 1 },
      },
    },
    'message_start',
  );
  sseWrite(
    res,
    { type: 'content_block_start', index: 0, content_block: { type: 'text', text: '' } },
    'content_block_start',
  );
  for (const chunk of chunkText(reply)) {
    await sleep(delayMs);
    if (!sseWrite(res, { type: 'content_block_delta', index: 0, delta: { type: 'text_delta', text: chunk } }, 'content_block_delta')) return;
  }
  await sleep(delayMs);
  sseWrite(res, { type: 'content_block_stop', index: 0 }, 'content_block_stop');
  sseWrite(res, { type: 'message_delta', delta: { stop_reason: 'end_turn', stop_sequence: null }, usage: { output_tokens: 20 } }, 'message_delta');
  sseWrite(res, { type: 'message_stop' }, 'message_stop');
  try {
    res.end();
  } catch {
    // client closed
  }
}

async function sendGeminiStream(res, model, reply, delayMs) {
  res.writeHead(200, {
    'Content-Type': 'text/event-stream; charset=utf-8',
    'Cache-Control': 'no-cache, no-transform',
    Connection: 'keep-alive',
    ...corsHeaders(),
  });
  const chunks = chunkText(reply);
  for (let i = 0; i < chunks.length; i += 1) {
    await sleep(delayMs);
    const payload = {
      candidates: [
        {
          content: { role: 'model', parts: [{ text: chunks[i] }] },
          ...(i === chunks.length - 1 ? { finishReason: 'STOP' } : {}),
        },
      ],
      modelVersion: model,
    };
    if (!sseWrite(res, payload)) return;
  }
  if (!chunks.length) sseWrite(res, { candidates: [{ content: { role: 'model', parts: [{ text: '' }] }, finishReason: 'STOP' }], modelVersion: model });
  try {
    res.end();
  } catch {
    // client closed
  }
}

function longFixtureHtml() {
  const paragraphs = [];
  for (let i = 1; i <= 28; i += 1) {
    paragraphs.push(
      `<p>Section ${i}. A patient reader notices how each paragraph carries a small piece of the argument. Number ${i} is here to make a long page for testing stops, retries, and batches.</p>`,
    );
    if (i % 5 === 0) paragraphs.push(`<h2>Part ${i}: a longer pause</h2>`);
  }
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Long reading test</title><style>body{max-width:720px;margin:40px auto;padding:0 24px;font:18px/1.8 Georgia,serif;background:#f7f3ea;color:#1d2a25} h2{font-size:26px}</style></head><body><article><h1>A Long Page for Testing</h1>${paragraphs.join('')}</article></body></html>`;
}

/**
 * @param {{port?:number, delayMs?:number}} [options]
 */
export async function createMockServer({ port = 0, delayMs = 8 } = {}) {
  const requests = [];
  const flakyCount = new Map();
  let currentDelay = delayMs;

  const server = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://127.0.0.1');
      if (req.method === 'OPTIONS') {
        res.writeHead(204, corsHeaders());
        res.end();
        return;
      }

      if (req.method === 'GET') {
        if (url.pathname === '/' || url.pathname === '/fixtures/article.html') {
          const html = await readFile(path.join(FIXTURE_DIR, 'article.html'), 'utf8');
          res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
          res.end(html);
          return;
        }
        if (url.pathname === '/fixtures/long.html') {
          res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
          res.end(longFixtureHtml());
          return;
        }
        if (url.pathname === '/favicon.ico') {
          res.writeHead(204);
          res.end();
          return;
        }
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Not found');
        return;
      }

      if (req.method !== 'POST') {
        sendJson(res, 405, providerError('Method not allowed', 405, 'invalid_request_error'));
        return;
      }

      const body = await readBody(req);
      const record = { path: url.pathname + url.search, method: req.method, headers: req.headers, body, time: Date.now() };
      requests.push(record);
      const model = String(body.model || 'mock-model');
      const effectiveDelay = model === 'mock-slow' ? Math.max(currentDelay, 140) : currentDelay;

      // OpenAI-compatible
      if (url.pathname === '/v1/chat/completions') {
        if (req.headers.authorization !== `Bearer ${TEST_KEY}`) {
          sendJson(res, 401, providerError('Incorrect API key provided. Check your API key and try again.', 401, 'authentication_error'));
          return;
        }
        if (!body.model) {
          sendJson(res, 400, providerError('model is required', 400));
          return;
        }
        const flakyKey = `openai:${model}`;
        if (model === 'mock-flaky' && !flakyCount.get(flakyKey)) {
          flakyCount.set(flakyKey, 1);
          sendJson(res, 500, providerError('The server had an error while processing your request. Retry once.', 500, 'server_error'));
          return;
        }
        if (model === 'mock-429') {
          sendJson(res, 429, providerError('Rate limit reached. Check your balance and try again later.', 429, 'rate_limit_error'), { 'Retry-After': '0.1' });
          return;
        }
        const messages = Array.isArray(body.messages) ? body.messages : [];
        const system = messages.find((message) => message.role === 'system')?.content || '';
        const chatMessages = messages.filter((message) => message.role !== 'system');
        const reply = generateReply({ model, system, messages: chatMessages });
        const apiModel = model === 'mock-model' || model.startsWith('mock-') ? model : model;
        if (body.stream) {
          await sendOpenAIStream(res, apiModel, reply, effectiveDelay);
        } else {
          sendJson(res, 200, {
            id: 'chatcmpl-mock',
            object: 'chat.completion',
            created: Math.floor(Date.now() / 1000),
            model: apiModel,
            choices: [{ index: 0, message: { role: 'assistant', content: reply }, finish_reason: 'stop' }],
          });
        }
        return;
      }

      // Anthropic Messages
      if (url.pathname === '/v1/messages') {
        if (!req.headers['anthropic-version']) {
          sendJson(res, 400, providerError('anthropic-version header is required', 400));
          return;
        }
        if (req.headers['x-api-key'] !== TEST_KEY) {
          sendJson(res, 401, { type: 'error', error: { type: 'authentication_error', message: 'invalid x-api-key' } });
          return;
        }
        if (!body.model || !body.max_tokens) {
          sendJson(res, 400, { type: 'error', error: { type: 'invalid_request_error', message: 'model and max_tokens are required' } });
          return;
        }
        const flakyKey = `anthropic:${model}`;
        if (model === 'mock-flaky' && !flakyCount.get(flakyKey)) {
          flakyCount.set(flakyKey, 1);
          sendJson(res, 500, { type: 'error', error: { type: 'api_error', message: 'Overloaded. Retry once.' } });
          return;
        }
        const messages = Array.isArray(body.messages) ? body.messages : [];
        const reply = generateReply({ model, system: body.system || '', messages });
        if (body.stream) {
          await sendAnthropicStream(res, model, reply, effectiveDelay);
        } else {
          sendJson(res, 200, {
            id: 'msg_mock',
            type: 'message',
            role: 'assistant',
            model,
            content: [{ type: 'text', text: reply }],
            stop_reason: 'end_turn',
            usage: { input_tokens: 10, output_tokens: 20 },
          });
        }
        return;
      }

      // Gemini generateContent
      const geminiMatch = /^\/v1beta\/models\/([^:]+):streamGenerateContent$/.exec(url.pathname);
      if (geminiMatch) {
        if (!url.searchParams.get('alt') || url.searchParams.get('alt') !== 'sse') {
          sendJson(res, 400, providerError('alt=sse is required for streaming', 400));
          return;
        }
        if (req.headers['x-goog-api-key'] !== TEST_KEY) {
          sendJson(res, 401, providerError('API key not valid. Please pass a valid API key.', 401, 'authentication_error'));
          return;
        }
        const model = decodeURIComponent(geminiMatch[1]);
        const flakyKey = `gemini:${model}`;
        if (model === 'mock-flaky' && !flakyCount.get(flakyKey)) {
          flakyCount.set(flakyKey, 1);
          sendJson(res, 500, providerError('Internal error. Retry once.', 500, 'server_error'));
          return;
        }
        const system = body.systemInstruction?.parts?.map((part) => part.text || '').join('\n') || '';
        const messages = (body.contents || []).map((item) => ({
          role: item.role === 'model' ? 'assistant' : 'user',
          content: (item.parts || []).map((part) => part.text || '').join('\n'),
        }));
        const reply = generateReply({ model, system, messages });
        await sendGeminiStream(res, model, reply, effectiveDelay);
        return;
      }

      sendJson(res, 404, providerError(`No mock route for ${req.method} ${url.pathname}`, 404));
    } catch (error) {
      sendJson(res, 500, providerError(`Mock server error: ${error?.message || error}`, 500));
    }
  });

  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, '127.0.0.1', resolve);
  });
  const address = server.address();
  const baseUrl = `http://127.0.0.1:${address.port}`;

  return {
    server,
    port: address.port,
    baseUrl,
    articleUrl: `${baseUrl}/fixtures/article.html`,
    longUrl: `${baseUrl}/fixtures/long.html`,
    requests,
    setDelay(ms) {
      currentDelay = ms;
    },
    reset() {
      requests.length = 0;
      flakyCount.clear();
    },
    close() {
      return new Promise((resolve) => {
        server.closeAllConnections?.();
        server.close(() => resolve());
      });
    },
  };
}

const isDirectRun = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirectRun) {
  const port = Number(process.argv[2] || 8765);
  const mock = await createMockServer({ port, delayMs: 25 });
  console.log(`LinguaAI mock server: ${mock.baseUrl}`);
  console.log(`  Article: ${mock.articleUrl}`);
  console.log(`  OpenAI-compatible: ${mock.baseUrl}/v1   key: ${TEST_KEY}   model: mock-model`);
  console.log(`  Anthropic: ${mock.baseUrl}   key: ${TEST_KEY}   model: claude-mock`);
  console.log(`  Gemini: ${mock.baseUrl}   key: ${TEST_KEY}   model: gemini-mock`);
  console.log('Press Ctrl+C to stop.');
}
