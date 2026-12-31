import test, { after, before, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { ReadableStream } from 'node:stream/web';
import { createMockServer, TEST_KEY } from '../../scripts/mock-server.mjs';
import {
  readSSE,
  resolveAnthropicEndpoint,
  resolveGeminiEndpoint,
  resolveOpenAIEndpoint,
  streamChat,
} from '../../src/background/providers.js';
import {
  LinguaError,
  extractErrorDetail,
  httpError,
  payloadError,
  toLinguaError,
} from '../../src/background/errors.js';
import { ERROR_CODES } from '../../src/shared/messages.js';

let mock;

before(async () => {
  mock = await createMockServer({ delayMs: 0 });
});
after(async () => {
  await mock?.close();
});
beforeEach(() => {
  mock.reset();
  mock.setDelay(0);
});

async function collectWithOpen(generator, onOpen) {
  let text = '';
  for await (const chunk of generator) text += chunk;
  return text;
}

test('endpoint resolution handles base URLs, versioned URLs and full endpoints', () => {
  assert.equal(resolveOpenAIEndpoint('https://api.deepseek.com'), 'https://api.deepseek.com/chat/completions');
  assert.equal(resolveOpenAIEndpoint('https://api.deepseek.com/'), 'https://api.deepseek.com/chat/completions');
  assert.equal(resolveOpenAIEndpoint('https://api.deepseek.com/v1'), 'https://api.deepseek.com/v1/chat/completions');
  assert.equal(resolveOpenAIEndpoint('https://api.openai.com/v1/'), 'https://api.openai.com/v1/chat/completions');
  assert.equal(resolveOpenAIEndpoint('https://openrouter.ai/api/v1'), 'https://openrouter.ai/api/v1/chat/completions');
  assert.equal(resolveOpenAIEndpoint('http://localhost:11434/v1'), 'http://localhost:11434/v1/chat/completions');
  assert.equal(resolveOpenAIEndpoint('https://proxy.example/openai/chat/completions'), 'https://proxy.example/openai/chat/completions');
  assert.equal(resolveOpenAIEndpoint('https://proxy.example/openai'), 'https://proxy.example/openai/v1/chat/completions');
  assert.equal(resolveOpenAIEndpoint(''), '');

  assert.equal(resolveAnthropicEndpoint('https://api.anthropic.com'), 'https://api.anthropic.com/v1/messages');
  assert.equal(resolveAnthropicEndpoint('https://api.anthropic.com/v1'), 'https://api.anthropic.com/v1/messages');
  assert.equal(resolveAnthropicEndpoint('https://api.anthropic.com/v1/messages'), 'https://api.anthropic.com/v1/messages');
  assert.equal(resolveAnthropicEndpoint('https://gateway.example/anthropic/'), 'https://gateway.example/anthropic/v1/messages');

  assert.equal(
    resolveGeminiEndpoint('https://generativelanguage.googleapis.com', 'gemini-3.8-flash'),
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:streamGenerateContent?alt=sse',
  );
  assert.equal(
    resolveGeminiEndpoint('https://generativelanguage.googleapis.com/v1beta', 'gemini-3.8-flash'),
    'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:streamGenerateContent?alt=sse',
  );
  assert.equal(
    resolveGeminiEndpoint('https://proxy.example/v1beta/models/x:streamGenerateContent', 'x'),
    'https://proxy.example/v1beta/models/x:streamGenerateContent?alt=sse',
  );
  assert.equal(
    resolveGeminiEndpoint('https://proxy.example/v1beta/models/x:streamGenerateContent?alt=sse', 'x'),
    'https://proxy.example/v1beta/models/x:streamGenerateContent?alt=sse',
  );
});

test('readSSE handles chunk boundaries, CRLF, comments, multiline data and trailing events', async () => {
  const encoder = new TextEncoder();
  const chunks = [
    ': keepalive\r\n\r\nevent: message_start\r\ndata: {"type":"mess',
    'age_start"}\r\n\r\ndata: {"type":"content_block_delta",\r\ndata: "delta":{"text":"Hi"}}\r\n\r\n',
    'data: [DONE]',
  ];
  const stream = new ReadableStream({
    start(controller) {
      for (const chunk of chunks) controller.enqueue(encoder.encode(chunk));
      controller.close();
    },
  });
  const events = [];
  for await (const event of readSSE(stream)) events.push(event);
  assert.equal(events.length, 3);
  assert.equal(events[0].event, 'message_start');
  assert.deepEqual(JSON.parse(events[0].data), { type: 'message_start' });
  assert.equal(events[1].event, '');
  assert.equal(events[1].data, '{"type":"content_block_delta",\n"delta":{"text":"Hi"}}');
  assert.equal(events[2].data, '[DONE]');
});

test('OpenAI-compatible streaming returns text, calls onOpen, sends key/model/thinking', async () => {
  let opened = 0;
  const config = {
    provider: 'openai',
    baseUrl: `${mock.baseUrl}/v1`,
    model: 'mock-model',
    apiKey: TEST_KEY,
    disableThinking: true,
  };
  const text = await collectWithOpen(
    streamChat({
      config,
      system: 'Explain this selected word in 简体中文',
      messages: [
        {
          role: 'user',
          content: '<reading_context>\nPage title: Slow Reading\nSelected text (word):\n"""\nserendipity\n"""\n</reading_context>\n\nExplain this selected word.',
        },
      ],
      onOpen: () => {
        opened += 1;
      },
    }),
  );
  assert.match(text, /机缘巧合/);
  assert.match(text, /例：/);
  assert.equal(opened, 1);
  assert.equal(mock.requests.length, 1);
  const req = mock.requests[0];
  assert.equal(req.headers.authorization, `Bearer ${TEST_KEY}`);
  assert.equal(req.body.model, 'mock-model');
  assert.equal(req.body.stream, true);
  assert.deepEqual(req.body.thinking, { type: 'disabled' });
  assert.equal(req.body.messages[0].role, 'system');
  assert.match(req.body.messages[0].content, /Explain this selected word/);
  assert.equal(req.body.messages[1].role, 'user');
});

test('thinking flag is omitted unless enabled; quick prompt returns dictionary translation', async () => {
  const config = {
    provider: 'openai',
    baseUrl: `${mock.baseUrl}/v1`,
    model: 'mock-model',
    apiKey: TEST_KEY,
    disableThinking: false,
  };
  const prompt = {
    system: "Translate the user's text into 简体中文. Output only the translation.",
    messages: [{ role: 'user', content: '<source_text>\nHello, world!\n</source_text>\n\nTranslate the source text.' }],
  };
  const text = await collectWithOpen(streamChat({ config, ...prompt }));
  assert.equal(text, '你好，世界！');
  assert.equal('thinking' in mock.requests[0].body, false);
});

test('Anthropic adapter sends required headers/body and parses text_delta events', async () => {
  let opened = 0;
  const config = { provider: 'anthropic', baseUrl: mock.baseUrl, model: 'claude-mock', apiKey: TEST_KEY };
  const text = await collectWithOpen(
    streamChat({
      config,
      system: 'You are a connection test. Reply with exactly: OK',
      messages: [{ role: 'user', content: 'Reply with exactly: OK' }],
      onOpen: () => {
        opened += 1;
      },
    }),
  );
  assert.equal(text, 'OK');
  assert.equal(opened, 1);
  const req = mock.requests[0];
  assert.equal(req.path, '/v1/messages');
  assert.equal(req.headers['x-api-key'], TEST_KEY);
  assert.equal(req.headers['anthropic-version'], '2023-06-01');
  assert.equal(req.headers['anthropic-dangerous-direct-browser-access'], 'true');
  assert.equal(req.body.stream, true);
  assert.equal(req.body.max_tokens, 8192);
  assert.equal(typeof req.body.system, 'string');
  assert.equal(req.body.messages[0].role, 'user');
});

test('Anthropic selection prompt streams Chinese text', async () => {
  const config = { provider: 'anthropic', baseUrl: mock.baseUrl, model: 'claude-mock', apiKey: TEST_KEY };
  const text = await collectWithOpen(
    streamChat({
      config,
      system: 'Explain this selected word in 简体中文',
      messages: [
        { role: 'user', content: 'Selected text (word):\n"""\nserendipity\n"""\n\nExplain this selected word.' },
      ],
    }),
  );
  assert.match(text, /机缘巧合/);
});

test('Gemini adapter sends x-goog-api-key + contents/systemInstruction and parses SSE', async () => {
  let opened = 0;
  const config = { provider: 'gemini', baseUrl: mock.baseUrl, model: 'gemini-mock', apiKey: TEST_KEY };
  const text = await collectWithOpen(
    streamChat({
      config,
      system: "Translate the user's text into 简体中文.",
      messages: [{ role: 'user', content: '<source_text>\nHello, world!\n</source_text>' }],
      onOpen: () => {
        opened += 1;
      },
    }),
  );
  assert.equal(text, '你好，世界！');
  assert.equal(opened, 1);
  const req = mock.requests[0];
  assert.match(req.path, /^\/v1beta\/models\/gemini-mock:streamGenerateContent\?alt=sse$/);
  assert.equal(req.headers['x-goog-api-key'], TEST_KEY);
  assert.equal(req.headers.authorization, undefined);
  assert.equal(req.body.systemInstruction.parts[0].text.includes("Translate the user's text"), true);
  assert.deepEqual(req.body.contents[0], { role: 'user', parts: [{ text: '<source_text>\nHello, world!\n</source_text>' }] });
});

test('Gemini maps assistant messages to model role', async () => {
  const config = { provider: 'gemini', baseUrl: mock.baseUrl, model: 'gemini-mock', apiKey: TEST_KEY };
  const text = await collectWithOpen(
    streamChat({
      config,
      system: [
        'The reader selected a piece of text on a web page and now asks follow-up questions.',
        'Selected text (word):\n"""\nserendipity\n"""',
      ].join('\n\n'),
      messages: [
        { role: 'user', content: '给个例句' },
        { role: 'assistant', content: '机缘巧合' },
        { role: 'user', content: '给个例句' },
      ],
    }),
  );
  assert.match(text, /例句/);
  const req = mock.requests[0];
  assert.deepEqual(req.body.contents.map((c) => c.role), ['user', 'model', 'user']);
});

test('non-SSE JSON fallback works for all three providers', async () => {
  const originalFetch = globalThis.fetch;
  const responses = {
    openai: { choices: [{ message: { role: 'assistant', content: 'OPENAI-JSON' } }] },
    anthropic: { content: [{ type: 'text', text: 'ANTHROPIC-JSON' }] },
    gemini: { candidates: [{ content: { parts: [{ text: 'GEMINI-JSON' }, { text: 'skip', thought: true }] } }] },
  };
  const calls = [];
  globalThis.fetch = async (url, init) => {
    calls.push(String(url));
    const provider = String(url).includes('/v1/messages') ? 'anthropic' : String(url).includes('generativelanguage') || String(url).includes('/v1beta/') ? 'gemini' : 'openai';
    return new Response(JSON.stringify(responses[provider]), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    });
  };
  try {
    const configs = [
      { provider: 'openai', baseUrl: 'https://mock.test/v1', model: 'm', apiKey: 'k' },
      { provider: 'anthropic', baseUrl: 'https://mock.test', model: 'm', apiKey: 'k' },
      { provider: 'gemini', baseUrl: 'https://mock.test', model: 'm', apiKey: 'k' },
    ];
    const results = [];
    for (const config of configs) {
      let opened = 0;
      let text = '';
      for await (const chunk of streamChat({
        config,
        system: 's',
        messages: [{ role: 'user', content: 'u' }],
        onOpen: () => {
          opened += 1;
        },
      })) {
        text += chunk;
      }
      results.push({ provider: config.provider, text, opened });
    }
    assert.deepEqual(results, [
      { provider: 'openai', text: 'OPENAI-JSON', opened: 1 },
      { provider: 'anthropic', text: 'ANTHROPIC-JSON', opened: 1 },
      { provider: 'gemini', text: 'GEMINI-JSON', opened: 1 },
    ]);
    assert.equal(calls.length, 3);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('HTTP errors map to friendly, classified LinguaErrors', async () => {
  const config = { provider: 'openai', baseUrl: `${mock.baseUrl}/v1`, model: 'mock-model', apiKey: 'wrong-key' };
  await assert.rejects(
    async () => {
      for await (const _ of streamChat({ config, system: 's', messages: [{ role: 'user', content: 'u' }] })) {
        // noop
      }
    },
    (error) => {
      assert.ok(error instanceof LinguaError);
      assert.equal(error.code, ERROR_CODES.AUTH);
      assert.equal(error.status, 401);
      assert.match(error.message, /拒绝了请求（401）/);
      assert.match(error.message, /Incorrect API key/);
      return true;
    },
  );

  const anth = { provider: 'anthropic', baseUrl: mock.baseUrl, model: 'claude-mock', apiKey: 'wrong-key' };
  await assert.rejects(
    async () => {
      for await (const _ of streamChat({ config: anth, system: 's', messages: [{ role: 'user', content: 'u' }] })) {
        // noop
      }
    },
    (error) => error.code === ERROR_CODES.AUTH && error.status === 401,
  );

  const gem = { provider: 'gemini', baseUrl: mock.baseUrl, model: 'gemini-mock', apiKey: 'wrong-key' };
  await assert.rejects(
    async () => {
      for await (const _ of streamChat({ config: gem, system: 's', messages: [{ role: 'user', content: 'u' }] })) {
        // noop
      }
    },
    (error) => error.code === ERROR_CODES.AUTH && error.status === 401,
  );

  assert.equal(httpError(404, 'OpenAI', '{"error":{"message":"model not found"}}').code, ERROR_CODES.NOT_FOUND);
  const limited = httpError(429, 'OpenAI', '{"error":{"message":"slow down"}}', { get: () => '0.25' });
  assert.equal(limited.code, ERROR_CODES.RATE_LIMIT);
  assert.equal(limited.retryable, true);
  assert.equal(limited.retryAfterMs, 250);
  const noBalance = httpError(
    402,
    'OpenAI 兼容',
    '{"error":{"code":"402","message":"Insufficient account balance","type":"insufficient_balance"}}',
  );
  assert.equal(noBalance.code, ERROR_CODES.RATE_LIMIT);
  assert.equal(noBalance.status, 402);
  assert.equal(noBalance.retryable, false);
  assert.match(noBalance.message, /账户余额不足（402）/);
  assert.match(noBalance.message, /充值/);
  assert.match(noBalance.message, /Insufficient account balance/);
  const server = httpError(503, 'OpenAI', '<html>Service Unavailable</html>', { get: () => null });
  assert.equal(server.code, ERROR_CODES.SERVER);
  assert.equal(server.retryable, true);
  const bad = httpError(400, 'OpenAI', '{"error":{"message":"bad param"}}');
  assert.equal(bad.code, ERROR_CODES.BAD_REQUEST);
  assert.match(bad.message, /bad param/);
  assert.equal(extractErrorDetail('{"error":{"message":"hello"}}'), 'hello');
  assert.equal(extractErrorDetail('<html><body>oops</body></html>'), 'oops');
  assert.equal(payloadError({ message: 'rate limit exceeded' }, 'OpenAI').code, ERROR_CODES.RATE_LIMIT);
  assert.equal(toLinguaError(new DOMException('The operation was aborted', 'AbortError')).code, ERROR_CODES.ABORTED);
  assert.equal(toLinguaError(new TypeError('Failed to fetch')).code, ERROR_CODES.NETWORK);
});

test('flaky provider errors are retryable SERVER errors', async () => {
  const config = { provider: 'openai', baseUrl: `${mock.baseUrl}/v1`, model: 'mock-flaky', apiKey: TEST_KEY };
  const run = async () => {
    let text = '';
    for await (const chunk of streamChat({ config, system: 's', messages: [{ role: 'user', content: 'u' }] })) text += chunk;
    return text;
  };
  await assert.rejects(run, (error) => error.code === ERROR_CODES.SERVER && error.retryable === true && error.status === 500);
  const text = await run();
  assert.equal(text, 'OK');
  assert.equal(mock.requests.length, 2);
});

test('unknown provider is rejected', async () => {
  await assert.rejects(
    async () => {
      for await (const _ of streamChat({
        config: { provider: 'mystery', baseUrl: 'https://x.test', model: 'm', apiKey: 'k' },
        system: 's',
        messages: [{ role: 'user', content: 'u' }],
      })) {
        // noop
      }
    },
    (error) => error.code === ERROR_CODES.NOT_CONFIGURED,
  );
});
