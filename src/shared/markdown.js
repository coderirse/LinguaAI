/**
 * Small, dependency-free, XSS-safe Markdown renderer for AI output.
 *
 * All model text is treated as untrusted: raw HTML is never passed through,
 * links are restricted to http(s), and every text fragment is escaped.
 * Supports headings, paragraphs, line breaks, fenced code, inline code,
 * bold/italic/strikethrough, links, blockquotes, ordered/unordered lists,
 * horizontal rules and simple GFM tables.
 */

const ESCAPES = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, (char) => ESCAPES[char]);
}

function safeHref(raw) {
  const candidate = String(raw || '').trim().replace(/^<|>$/g, '');
  try {
    const url = new URL(candidate);
    if (url.protocol === 'http:' || url.protocol === 'https:') return url.href;
  } catch {
    // invalid URL — fall through
  }
  return '';
}

function isSpecialStart(source, index) {
  const ch = source[index];
  if (ch === '`' || ch === '*' || ch === '_' || ch === '[' || ch === '~' || ch === '\\') return true;
  return (ch === 'h' || ch === 'H') && /^https?:\/\//i.test(source.slice(index));
}

function findClosing(source, marker, from) {
  let index = from;
  while (index < source.length) {
    index = source.indexOf(marker, index);
    if (index === -1) return -1;
    if (marker === '*' || marker === '_') {
      // A single emphasis marker must not be adjacent to whitespace or another marker.
      const before = source[index - 1];
      const after = source[index + 1];
      if (before !== marker && after !== marker && before && !/\s/.test(before)) {
        // Underscores inside words (snake_case) are literal, not emphasis.
        if (marker === '_' && after && /[A-Za-z0-9]/.test(after)) {
          index += 1;
          continue;
        }
        return index;
      }
    } else {
      return index;
    }
    index += 1;
  }
  return -1;
}

/** Render inline Markdown (no block wrappers) to safe HTML. */
export function renderInline(source) {
  const text = String(source ?? '');
  let out = '';
  let i = 0;
  let buffer = '';

  const flush = () => {
    if (buffer) {
      out += escapeHtml(buffer);
      buffer = '';
    }
  };

  while (i < text.length) {
    const ch = text[i];

    // Backslash escapes
    if (ch === '\\' && i + 1 < text.length && /[\\`*_{}[\]()#+\-.!~>|]/.test(text[i + 1])) {
      buffer += text[i + 1];
      i += 2;
      continue;
    }

    // Inline code
    if (ch === '`') {
      let run = 1;
      while (text[i + run] === '`') run += 1;
      const fence = '`'.repeat(run);
      const close = text.indexOf(fence, i + run);
      if (close !== -1) {
        flush();
        const code = text.slice(i + run, close).replace(/\n/g, ' ');
        out += `<code>${escapeHtml(code)}</code>`;
        i = close + run;
        continue;
      }
    }

    // Links: [label](https://example.com)
    if (ch === '[') {
      const linkMatch = /^\[([^\]]+)\]\(\s*(<[^>]+>|[^)\s]+)(?:\s+"[^"]*")?\s*\)/.exec(text.slice(i));
      if (linkMatch) {
        const href = safeHref(linkMatch[2]);
        if (href) {
          flush();
          out += `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer nofollow">${renderInline(linkMatch[1])}</a>`;
          i += linkMatch[0].length;
          continue;
        }
      }
    }

    // Bold
    if ((ch === '*' || ch === '_') && text[i + 1] === ch && text[i + 2] && text[i + 2] !== ' ') {
      const marker = ch + ch;
      const close = findClosing(text, marker, i + 2);
      if (close !== -1 && close > i + 2) {
        flush();
        // Support nested emphasis closed by a triple marker, e.g. **bold *italic***.
        let innerEnd = close;
        let consume = close + 2;
        if (text[close + 2] === ch) {
          innerEnd = close + 1;
          consume = close + 3;
        }
        out += `<strong>${renderInline(text.slice(i + 2, innerEnd))}</strong>`;
        i = consume;
        continue;
      }
    }

    // Strikethrough
    if (ch === '~' && text[i + 1] === '~' && text[i + 2] && text[i + 2] !== ' ') {
      const close = text.indexOf('~~', i + 2);
      if (close !== -1 && close > i + 2) {
        flush();
        out += `<del>${renderInline(text.slice(i + 2, close))}</del>`;
        i = close + 2;
        continue;
      }
    }

    // Italic / emphasis (single marker)
    if ((ch === '*' || ch === '_') && text[i + 1] && text[i + 1] !== ' ' && text[i + 1] !== ch) {
      const prevChar = text[i - 1] || '';
      // Avoid turning snake_case and URLs' underscores into italics.
      if (ch === '_' && /[A-Za-z0-9]/.test(prevChar)) {
        buffer += ch;
        i += 1;
        continue;
      }
      const close = findClosing(text, ch, i + 1);
      if (close !== -1 && close > i + 1) {
        flush();
        out += `<em>${renderInline(text.slice(i + 1, close))}</em>`;
        i = close + 1;
        continue;
      }
    }

    // Bare autolinks
    if ((ch === 'h' || ch === 'H') && /^https?:\/\//i.test(text.slice(i))) {
      const match = /^https?:\/\/[^\s<>"'`]+/i.exec(text.slice(i));
      if (match) {
        let raw = match[0];
        let trailing = '';
        while (/[.,;:!?]$/.test(raw)) {
          trailing = raw.slice(-1) + trailing;
          raw = raw.slice(0, -1);
        }
        while (raw.endsWith(')') && (raw.match(/\)/g) || []).length > (raw.match(/\(/g) || []).length) {
          trailing = ')' + trailing;
          raw = raw.slice(0, -1);
        }
        const href = safeHref(raw);
        if (href) {
          flush();
          out += `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer nofollow">${escapeHtml(raw)}</a>`;
          buffer += trailing;
          i += match[0].length;
          continue;
        }
      }
    }

    if (isSpecialStart(text, i)) {
      buffer += ch;
      i += 1;
      continue;
    }

    buffer += ch;
    i += 1;
  }
  flush();
  return out;
}

const RE_FENCE = /^\s{0,3}(```+|~~~+)\s*([\w.+#-]*)\s*$/;
const RE_HEADING = /^\s{0,3}(#{1,6})\s+(.*?)\s*#*\s*$/;
const RE_HR = /^\s{0,3}([-*_])(?:\s*\1){2,}\s*$/;
const RE_UL = /^\s{0,3}[-*+]\s+(.*)$/;
const RE_OL = /^\s{0,3}(\d{1,3})[.)]\s+(.*)$/;
const RE_QUOTE = /^\s{0,3}>\s?(.*)$/;
const RE_TABLE_SEP = /^\s*\|?\s*:?-{2,}:?\s*(?:\|\s*:?-{2,}:?\s*)+\|?\s*$/;

function splitTableRow(line) {
  let trimmed = line.trim();
  if (trimmed.startsWith('|')) trimmed = trimmed.slice(1);
  if (trimmed.endsWith('|')) trimmed = trimmed.slice(0, -1);
  return trimmed.split('|').map((cell) => cell.trim());
}

function startsBlock(lines, index) {
  const line = lines[index];
  return (
    RE_FENCE.test(line) ||
    RE_HEADING.test(line) ||
    RE_HR.test(line) ||
    RE_UL.test(line) ||
    RE_OL.test(line) ||
    RE_QUOTE.test(line) ||
    (line.includes('|') && index + 1 < lines.length && RE_TABLE_SEP.test(lines[index + 1]))
  );
}

function renderBlocks(lines) {
  let html = '';
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (!line.trim()) {
      i += 1;
      continue;
    }

    // Fenced code
    const fence = RE_FENCE.exec(line);
    if (fence) {
      const marker = fence[1][0].repeat(3);
      const lang = fence[2] || '';
      const codeLines = [];
      i += 1;
      while (i < lines.length && !new RegExp(`^\\s{0,3}${marker === '```' ? '```' : '~~~'}`).test(lines[i])) {
        codeLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) i += 1;
      html += `<pre><code${lang ? ` class="language-${escapeHtml(lang)}"` : ''}>${escapeHtml(codeLines.join('\n'))}</code></pre>`;
      continue;
    }

    // Heading
    const heading = RE_HEADING.exec(line);
    if (heading) {
      const level = Math.min(6, heading[1].length);
      html += `<h${level}>${renderInline(heading[2])}</h${level}>`;
      i += 1;
      continue;
    }

    // Horizontal rule
    if (RE_HR.test(line)) {
      html += '<hr>';
      i += 1;
      continue;
    }

    // Table
    if (line.includes('|') && i + 1 < lines.length && RE_TABLE_SEP.test(lines[i + 1])) {
      const headers = splitTableRow(line);
      const aligns = splitTableRow(lines[i + 1]).map((cell) => {
        const left = cell.startsWith(':');
        const right = cell.endsWith(':');
        if (left && right) return 'center';
        if (right) return 'right';
        return 'left';
      });
      i += 2;
      const rows = [];
      while (i < lines.length && lines[i].trim() && lines[i].includes('|')) {
        rows.push(splitTableRow(lines[i]));
        i += 1;
      }
      const th = headers
        .map((cell, idx) => `<th style="text-align:${aligns[idx] || 'left'}">${renderInline(cell)}</th>`)
        .join('');
      const body = rows
        .map((row) => {
          const cells = headers
            .map((_, idx) => `<td style="text-align:${aligns[idx] || 'left'}">${renderInline(row[idx] || '')}</td>`)
            .join('');
          return `<tr>${cells}</tr>`;
        })
        .join('');
      html += `<div class="md-table-wrap"><table><thead><tr>${th}</tr></thead><tbody>${body}</tbody></table></div>`;
      continue;
    }

    // Blockquote
    if (RE_QUOTE.test(line)) {
      const quoteLines = [];
      while (i < lines.length && RE_QUOTE.test(lines[i])) {
        quoteLines.push(RE_QUOTE.exec(lines[i])[1]);
        i += 1;
      }
      html += `<blockquote>${renderBlocks(quoteLines)}</blockquote>`;
      continue;
    }

    // Unordered list
    if (RE_UL.test(line)) {
      const items = [];
      while (i < lines.length && RE_UL.test(lines[i])) {
        const content = [RE_UL.exec(lines[i])[1]];
        i += 1;
        while (i < lines.length && lines[i].trim() && /^\s{2,}\S/.test(lines[i]) && !RE_UL.test(lines[i]) && !RE_OL.test(lines[i])) {
          content.push(lines[i].trim());
          i += 1;
        }
        items.push(content.map((part) => renderInline(part)).join('<br>'));
      }
      html += `<ul>${items.map((item) => `<li>${renderInline(item)}</li>`).join('')}</ul>`;
      continue;
    }

    // Ordered list
    if (RE_OL.test(line)) {
      const start = Number(RE_OL.exec(line)[1]) || 1;
      const items = [];
      while (i < lines.length && RE_OL.test(lines[i])) {
        const content = [RE_OL.exec(lines[i])[2]];
        i += 1;
        while (i < lines.length && lines[i].trim() && /^\s{2,}\S/.test(lines[i]) && !RE_UL.test(lines[i]) && !RE_OL.test(lines[i])) {
          content.push(lines[i].trim());
          i += 1;
        }
        items.push(content.map((part) => renderInline(part)).join('<br>'));
      }
      html += `<ol${start !== 1 ? ` start="${start}"` : ''}>${items.map((item) => `<li>${renderInline(item)}</li>`).join('')}</ol>`;
      continue;
    }

    // Paragraph
    const paragraph = [line.trim()];
    i += 1;
    while (i < lines.length && lines[i].trim() && !startsBlock(lines, i)) {
      paragraph.push(lines[i].trim());
      i += 1;
    }
    html += `<p>${paragraph.map((part) => renderInline(part)).join('<br>')}</p>`;
  }

  return html;
}

/** Render full Markdown to a safe HTML fragment (no outer wrapper). */
export function renderMarkdown(markdown) {
  const source = String(markdown ?? '')
    .replace(/\r\n?/g, '\n')
    .replace(/\u0000/g, '');
  return renderBlocks(source.split('\n'));
}
