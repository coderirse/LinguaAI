import test from 'node:test';
import assert from 'node:assert/strict';
import { escapeHtml, renderInline, renderMarkdown } from '../../src/shared/markdown.js';

test('raw HTML and scripts are escaped, never passed through', () => {
  const html = renderMarkdown('<script>alert(1)</script>\n\n<img src=x onerror="alert(2)">\n\n<iframe src="https://evil.test"></iframe>');
  assert.equal(html.includes('<script'), false);
  assert.equal(html.includes('<img'), false);
  assert.equal(html.includes('<iframe'), false);
  assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
  assert.ok(html.includes('&lt;img src=x onerror=&quot;alert(2)&quot;&gt;'));
});

test('dangerous link protocols are rejected, http(s) links get safe rel/target', () => {
  const bad = renderMarkdown('[click](javascript:alert(1)) [data](data:text/html,<script>) [vb](vbscript:msgbox(1))');
  assert.equal(bad.includes('href="javascript'), false);
  assert.equal(bad.includes('href="data:'), false);
  assert.equal(bad.includes('href="vbscript'), false);
  assert.ok(bad.includes('[click](javascript:alert(1))'));
  const good = renderInline('[Anthropic](https://www.anthropic.com/docs?a=1&b=2)');
  assert.ok(good.includes('href="https://www.anthropic.com/docs?a=1&amp;b=2"'));
  assert.ok(good.includes('target="_blank"'));
  assert.ok(good.includes('rel="noopener noreferrer nofollow"'));
});

test('inline formatting: bold, italic, strikethrough, code, autolinks, escapes', () => {
  assert.equal(renderInline('**机缘巧合**'), '<strong>机缘巧合</strong>');
  assert.equal(renderInline('*slow* and _quiet_'), '<em>slow</em> and <em>quiet</em>');
  assert.equal(renderInline('snake_case_name'), 'snake_case_name');
  assert.equal(renderInline('~~old~~'), '<del>old</del>');
  assert.equal(renderInline('`flow state`'), '<code>flow state</code>');
  assert.equal(renderInline('**bold with *italic***'), '<strong>bold with <em>italic</em></strong>');
  assert.ok(renderInline('see https://example.com/a?b=1.').includes('<a href="https://example.com/a?b=1"'));
  assert.equal(renderInline('\\*literal\\*'), '*literal*');
  assert.equal(renderInline('5 < 7 & 8 > 3'), '5 &lt; 7 &amp; 8 &gt; 3');
});

test('block rendering: headings, paragraphs, line breaks, lists, quotes, code fences, hr, table', () => {
  const md = [
    '### 语境释义',
    '',
    '第一行',
    '第二行',
    '',
    '- one',
    '- two',
    '',
    '1. first',
    '2. second',
    '',
    '> quoted **text**',
    '',
    '```js',
    'const a = "<b>";',
    '```',
    '',
    '---',
    '',
    '| 词 | 含义 |',
    '| --- | :---: |',
    '| slow | 慢 |',
  ].join('\n');
  const html = renderMarkdown(md);
  assert.ok(html.includes('<h3>语境释义</h3>'));
  assert.ok(html.includes('<p>第一行<br>第二行</p>'));
  assert.ok(html.includes('<ul><li>one</li><li>two</li></ul>'));
  assert.ok(html.includes('<ol><li>first</li><li>second</li></ol>'));
  assert.ok(html.includes('<blockquote><p>quoted <strong>text</strong></p></blockquote>'));
  assert.ok(html.includes('<pre><code class="language-js">const a = &quot;&lt;b&gt;&quot;;</code></pre>'));
  assert.ok(html.includes('<hr>'));
  assert.ok(html.includes('<div class="md-table-wrap"><table><thead><tr><th style="text-align:left">词</th><th style="text-align:center">含义</th></tr></thead><tbody><tr><td style="text-align:left">slow</td><td style="text-align:center">慢</td></tr></tbody></table></div>'));
});

test('unclosed fences, empty input and extra HTML safety', () => {
  assert.equal(renderMarkdown(''), '');
  assert.equal(renderMarkdown(null), '');
  const unclosed = renderMarkdown('```\n<script>x</script>');
  assert.ok(unclosed.startsWith('<pre><code>'));
  assert.ok(unclosed.includes('&lt;script&gt;x&lt;/script&gt;'));
  assert.equal(escapeHtml(`<a href="x">'&`), '&lt;a href=&quot;x&quot;&gt;&#39;&amp;');
  const imgLink = renderMarkdown('[x](https://example.com/" onmouseover="alert(1))');
  assert.equal(/<a[^>]*onmouseover/i.test(imgLink), false);
  assert.ok(imgLink.includes('&quot; onmouseover=&quot;alert(1))'));
  assert.ok(imgLink.includes('<a href="https://example.com/" target="_blank" rel="noopener noreferrer nofollow">'));
});
