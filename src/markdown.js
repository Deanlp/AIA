// A small Markdown renderer for course lessons. No dependencies.
//
// Supports what the lessons use: front matter, headings, paragraphs, bold,
// italic, inline code, links, nested lists, task lists (- [ ]), tables,
// fenced code blocks, horizontal rules, block quotes and Obsidian callouts
// (> [!tip] Title). Two special fenced blocks:
//
//   ```prompt   → a copy-ready prompt box, enhanced with a "Copy prompt" button
//   ```quiz     → a self-check quiz (see content/README.md for the format)
//
// Task-list items become tracked checkboxes; each gets an index in page order.

export function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function parseFrontMatter(src) {
  const meta = {};
  let body = src.replace(/^﻿/, "");
  const m = body.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?/);
  if (m) {
    for (const line of m[1].split(/\r?\n/)) {
      const kv = line.match(/^([A-Za-z_][\w-]*):\s*(.*)$/);
      if (!kv) continue;
      let v = kv[2].trim();
      if (/^".*"$/.test(v)) {
        try { v = JSON.parse(v); } catch { v = v.slice(1, -1); }
      } else {
        v = v.replace(/^'|'$/g, "");
      }
      meta[kv[1]] = String(v).trim();
    }
    body = body.slice(m[0].length);
  }
  return { meta, body };
}

function slugify(s) {
  return s
    .toLowerCase()
    .replace(/<[^>]+>/g, "")
    .replace(/&[a-z]+;/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
}

function inline(text) {
  const codes = [];
  let s = text.replace(/`([^`]+)`/g, (_, c) => {
    codes.push(c);
    return `\u0000${codes.length - 1}\u0000`;
  });
  s = esc(s);
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, u) => {
    const ok = /^(https?:|mailto:|\/|#)/.test(u);
    const ext = /^https?:/.test(u);
    return `<a href="${ok ? u : "#"}"${ext ? ' rel="noopener" target="_blank"' : ""}>${t}</a>`;
  });
  s = s.replace(/\*\*((?:[^*]|\*(?!\*))+?)\*\*/g, "<strong>$1</strong>");
  s = s.replace(/(^|[^*\w])\*([^*\s][^*]*?)\*(?!\w)/g, "$1<em>$2</em>");
  s = s.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${esc(codes[+i])}</code>`);
  return s;
}

const LIST_RE = /^(\s*)([-*+]|\d+[.)])\s+(.*)$/;
const FENCE_RE = /^\s*```\s*([\w-]*)\s*$/;

function isBlockStart(line, next) {
  return (
    FENCE_RE.test(line) ||
    /^#{1,6}\s/.test(line) ||
    /^\s*>/.test(line) ||
    LIST_RE.test(line) ||
    /^\s*(-{3,}|\*{3,})\s*$/.test(line) ||
    (/^\s*\|/.test(line) && next !== undefined && /^\s*\|?\s*:?-{2,}/.test(next))
  );
}

function renderListItems(items, ctx) {
  let pos = 0;
  function level(indent) {
    const ordered = items[pos].ordered;
    const tag = ordered ? "ol" : "ul";
    const start = ordered && items[pos].num > 1 ? ` start="${items[pos].num}"` : "";
    let hasTask = false;
    let html = "";
    while (pos < items.length && items[pos].indent >= indent) {
      if (items[pos].indent > indent) {
        html = html.replace(/<\/li>$/, "") + level(items[pos].indent) + "</li>";
        continue;
      }
      const it = items[pos++];
      const t = it.text.match(/^\[( |x|X)\]\s+(.*)$/);
      if (t) {
        hasTask = true;
        const i = ctx.tasks++;
        html += `<li class="task"><label><input type="checkbox" data-task="${i}"${
          ctx.checked.has(i) ? " checked" : ""
        }> <span>${inline(t[2])}</span></label></li>`;
      } else {
        html += `<li>${inline(it.text)}</li>`;
      }
    }
    return `<${tag}${start}${hasTask ? ' class="tasks"' : ""}>${html}</${tag}>`;
  }
  let out = "";
  while (pos < items.length) out += level(items[pos].indent);
  return out;
}

function renderTable(rows) {
  const cells = (r) =>
    r.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());
  const head = cells(rows[0]);
  const body = rows.slice(2).map(cells);
  return (
    '<div class="table-wrap"><table><thead><tr>' +
    head.map((c) => `<th>${inline(c)}</th>`).join("") +
    "</tr></thead><tbody>" +
    body.map((r) => "<tr>" + r.map((c) => `<td>${inline(c)}</td>`).join("") + "</tr>").join("") +
    "</tbody></table></div>"
  );
}

// Quiz format (blank line between questions):
//   ? Question text
//   - wrong option
//   + right option
//   > Explanation shown after checking
function renderQuiz(lines, ctx) {
  const qs = [];
  let cur = null;
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith("?")) {
      cur = { q: line.slice(1).trim(), opts: [], answer: -1, explain: "" };
      qs.push(cur);
    } else if (cur && (line.startsWith("-") || line.startsWith("+"))) {
      if (line.startsWith("+")) cur.answer = cur.opts.length;
      cur.opts.push(line.slice(1).trim());
    } else if (cur && line.startsWith(">")) {
      cur.explain += (cur.explain ? " " : "") + line.slice(1).trim();
    }
  }
  ctx.quizQuestions += qs.length;
  const qid = ctx.quizzes++;
  const body = qs
    .map((q, n) => {
      const opts = q.opts
        .map(
          (o, i) =>
            `<label class="opt"><input type="radio" name="q${qid}-${n}" value="${i}"> <span>${inline(o)}</span></label>`
        )
        .join("");
      return `<fieldset class="q" data-answer="${q.answer}"><legend><b>${n + 1}.</b> ${inline(
        q.q
      )}</legend>${opts}<p class="q-explain" hidden>${inline(q.explain)}</p></fieldset>`;
    })
    .join("");
  return `<form class="quiz" data-quiz="${qid}" novalidate><h3 class="quiz-title">Self-check quiz</h3>${body}<button type="button" class="btn btn-primary" data-check>Check my answers</button><p class="quiz-result" aria-live="polite"></p></form>`;
}

function renderBlocks(lines, ctx) {
  let out = "";
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];

    if (line.trim() === "") { i++; continue; }

    const fence = line.match(FENCE_RE);
    if (fence) {
      const lang = fence[1];
      const buf = [];
      i++;
      while (i < lines.length && !/^\s*```\s*$/.test(lines[i])) buf.push(lines[i++]);
      i++;
      if (lang === "quiz") out += renderQuiz(buf, ctx);
      else if (lang === "prompt")
        out += `<div class="prompt"><div class="prompt-head"><span>Prompt — copy and paste</span></div><pre data-copy data-prompt><code>${esc(buf.join("\n"))}</code></pre></div>`;
      else out += `<pre data-copy><code>${esc(buf.join("\n"))}</code></pre>`;
      continue;
    }

    const h = line.match(/^(#{1,6})\s+(.*?)\s*#*\s*$/);
    if (h) {
      const lvl = Math.min(h[1].length, 4);
      const html = inline(h[2]);
      out += `<h${lvl} id="${slugify(html)}">${html}</h${lvl}>`;
      i++;
      continue;
    }

    if (/^\s*(-{3,}|\*{3,})\s*$/.test(line)) { out += "<hr>"; i++; continue; }

    if (/^\s*\|/.test(line) && lines[i + 1] && /^\s*\|?\s*:?-{2,}/.test(lines[i + 1])) {
      const rows = [];
      while (i < lines.length && /^\s*\|/.test(lines[i])) rows.push(lines[i++]);
      out += renderTable(rows);
      continue;
    }

    if (/^\s*>/.test(line)) {
      const buf = [];
      while (i < lines.length && /^\s*>/.test(lines[i])) buf.push(lines[i++].replace(/^\s*>\s?/, ""));
      const c = buf[0] && buf[0].match(/^\[!(\w+)\][+-]?\s*(.*)$/);
      if (c) {
        const type = c[1].toLowerCase();
        const title = c[2] || type.charAt(0).toUpperCase() + type.slice(1);
        out += `<div class="callout callout-${esc(type)}"><p class="callout-title">${inline(title)}</p>${renderBlocks(buf.slice(1), ctx)}</div>`;
      } else {
        out += `<blockquote>${renderBlocks(buf, ctx)}</blockquote>`;
      }
      continue;
    }

    if (LIST_RE.test(line)) {
      const items = [];
      while (i < lines.length) {
        const m = lines[i].match(LIST_RE);
        if (m) {
          items.push({ indent: m[1].replace(/\t/g, "    ").length, ordered: /\d/.test(m[2]), num: parseInt(m[2], 10) || 0, text: m[3] });
          i++;
          continue;
        }
        if (lines[i].trim() === "") {
          if (lines[i + 1] !== undefined && LIST_RE.test(lines[i + 1])) { i++; continue; }
          break;
        }
        if (/^\s+\S/.test(lines[i]) && items.length) {
          items[items.length - 1].text += " " + lines[i].trim();
          i++;
          continue;
        }
        break;
      }
      out += renderListItems(items, ctx);
      continue;
    }

    const para = [];
    while (i < lines.length && lines[i].trim() !== "" && !isBlockStart(lines[i], lines[i + 1])) {
      para.push(lines[i].trim());
      i++;
    }
    if (para.length) out += `<p>${inline(para.join(" "))}</p>`;
    else i++;
  }
  return out;
}

// Render a Markdown body. `checked` is a Set of task indexes already ticked.
export function renderMarkdown(body, checked = new Set()) {
  const ctx = { tasks: 0, quizzes: 0, quizQuestions: 0, checked };
  const html = renderBlocks(body.replace(/\r\n/g, "\n").split("\n"), ctx);
  return { html, tasks: ctx.tasks, quizzes: ctx.quizzes, quizQuestions: ctx.quizQuestions };
}
