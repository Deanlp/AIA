const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = path.join(__dirname, '..');
const renderer = fs.readFileSync(path.join(root, 'src/markdown.js'), 'utf8');
const browserScript = fs.readFileSync(path.join(root, 'public/js/learn.js'), 'utf8');
const markdown = import('data:text/javascript;base64,' + Buffer.from(renderer).toString('base64'));

test('renderer keeps prompt text escaped and separate from ordinary code and quizzes', async () => {
  const { renderMarkdown } = await markdown;
  const result = renderMarkdown([
    'Before', '', '```prompt', '  First <tag> & "quotes"', '', 'last  ', '```',
    '```js', 'ordinary <code>', '```',
    '```quiz', '? Is this a prompt?', '- Yes', '+ No', '> Explanation', '```',
    '```prompt', 'Second & <script>alert(1)</script>', '```', 'After'
  ].join('\n'));
  assert.equal((result.html.match(/data-copy data-prompt/g) || []).length, 2);
  assert.equal((result.html.match(/<pre data-copy>/g) || []).length, 1);
  assert.match(result.html, /<pre data-copy data-prompt><code>  First &lt;tag&gt; &amp; &quot;quotes&quot;\n\nlast  <\/code><\/pre>/);
  assert.match(result.html, /<pre data-copy><code>ordinary &lt;code&gt;<\/code><\/pre>/);
  assert.match(result.html, /Second &amp; &lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.doesNotMatch(result.html, /<script>/);
  assert.match(result.html, /<form class="quiz"/);
  assert.match(result.html, /<p>After<\/p>/);
  assert.equal(result.quizzes, 1);
  assert.equal(result.quizQuestions, 1);
  // No nonfunctional button or status is rendered for a no-JS visitor.
  assert.doesNotMatch(result.html, /Copy prompt|prompt-copy-status/);
});

// Minimal DOM: the script is exercised unchanged with two independent prompt
// wrappers and an ordinary code block. The fake does not implement clipboard.
class Element {
  constructor(tag) { this.tag = tag; this.children = []; this.attrs = {}; this.listeners = {}; this.textContent = ''; this.disabled = false; }
  setAttribute(name, value) { this.attrs[name] = value; }
  appendChild(child) { this.children.push(child); child.parentNode = this; }
  insertBefore(child, before) { this.children.splice(this.children.indexOf(before), 0, child); child.parentNode = this; }
  querySelector(selector) {
    if (selector === '.prompt-head') return this.children.find(x => x.className === 'prompt-head') || null;
    if (selector === 'code') return this.children.find(x => x.tag === 'code') || null;
    return null;
  }
  addEventListener(type, fn) { this.listeners[type] = fn; }
  click() { if (!this.disabled) this.listeners.click(); }
}
function setup(navigator = {}, secure = true) {
  function prompt(text) {
    const wrapper = new Element('div'), head = new Element('div'), pre = new Element('pre'), code = new Element('code');
    head.className = 'prompt-head'; code.textContent = text; pre.appendChild(code);
    wrapper.appendChild(head); wrapper.appendChild(pre);
    return { wrapper, head, pre, code, get button() { return head.children[0]; }, get status() { return wrapper.children[1]; } };
  }
  const prompts = [prompt('  <first> & "quoted"\n\nlast  '), prompt('Second\nline')];
  const genericParent = new Element('div'), generic = new Element('pre');
  generic.innerText = 'ordinary'; genericParent.appendChild(generic);
  const document = {
    createElement: tag => new Element(tag),
    querySelectorAll(selector) {
      if (selector === 'pre[data-copy][data-prompt]') return prompts.map(p => p.pre);
      if (selector === 'pre[data-copy]:not([data-prompt])') return [generic];
      return [];
    },
    querySelector() { return null; }
  };
  vm.runInNewContext(browserScript, { document, navigator, window: { isSecureContext: secure }, setTimeout() {} });
  return { prompts, genericButton: genericParent.children[0] };
}
const flush = () => new Promise(resolve => setImmediate(resolve));

test('only a user click copies exact code text; success waits for resolution and is local', async () => {
  const calls = []; let resolve;
  const { prompts } = setup({ clipboard: { writeText(text) { calls.push(text); return new Promise(r => { resolve = r; }); } } });
  assert.deepEqual(calls, []);
  const [first, second] = prompts;
  assert.equal(first.button.type, 'button');
  assert.equal(first.button.textContent, 'Copy prompt');
  assert.equal(first.status.attrs.role, 'status');
  assert.equal(first.status.attrs['aria-live'], 'polite');
  first.button.click();
  assert.deepEqual(calls, ['  <first> & "quoted"\n\nlast  ']);
  assert.equal(first.status.textContent, 'Copying prompt…');
  assert.equal(second.status.textContent, '');
  assert.equal(first.button.disabled, true);
  resolve(); await flush();
  assert.equal(first.status.textContent, 'Prompt copied.');
  assert.equal(first.button.disabled, false);
  second.button.click();
  assert.equal(calls[1], 'Second\nline');
  resolve(); await flush();
  assert.equal(second.status.textContent, 'Prompt copied.');
});

test('rejected clipboard gives manual guidance, never success', async () => {
  const { prompts } = setup({ clipboard: { writeText: () => Promise.reject(new Error('denied')) } });
  prompts[0].button.click(); await flush();
  assert.match(prompts[0].status.textContent, /denied.*Select the prompt text below and copy it manually/);
  assert.equal(prompts[0].button.disabled, false);
});

test('insecure and unavailable clipboard give manual guidance without calling writeText', () => {
  let calls = 0;
  const insecure = setup({ clipboard: { writeText() { calls++; } } }, false);
  insecure.prompts[0].button.click();
  assert.match(insecure.prompts[0].status.textContent, /secure connection \(HTTPS\).*Select the prompt text below and copy it manually/);
  assert.equal(calls, 0);
  for (const navigator of [{}, { clipboard: {} }]) {
    const unavailable = setup(navigator);
    unavailable.prompts[0].button.click();
    assert.match(unavailable.prompts[0].status.textContent, /unavailable.*Select the prompt text below and copy it manually/);
  }
});

test('synchronous clipboard errors and throwing getters give manual guidance', () => {
  const throwingGetter = {};
  Object.defineProperty(throwingGetter, 'clipboard', { get() { throw new Error('blocked'); } });
  for (const navigator of [throwingGetter, { clipboard: { writeText() { throw new Error('blocked'); } } }]) {
    const { prompts } = setup(navigator);
    prompts[0].button.click();
    assert.match(prompts[0].status.textContent, /couldn't start copying.*Select the prompt text below and copy it manually/);
    assert.equal(prompts[0].button.disabled, false);
  }
});

test('ordinary code retains its generic copy button', async () => {
  const calls = [];
  const { genericButton } = setup({ clipboard: { writeText(text) { calls.push(text); return Promise.resolve(); } } });
  assert.equal(genericButton.textContent, 'Copy');
  assert.deepEqual(calls, []);
  genericButton.click(); await flush();
  assert.deepEqual(calls, ['ordinary']);
  assert.equal(genericButton.textContent, 'Copied ✔');
});

test('a failed retry replaces an earlier success', async () => {
  let count = 0;
  const { prompts } = setup({ clipboard: { writeText() { return ++count === 1 ? Promise.resolve() : Promise.reject(new Error('denied')); } } });
  prompts[0].button.click(); await flush();
  assert.equal(prompts[0].status.textContent, 'Prompt copied.');
  prompts[0].button.click(); await flush();
  assert.match(prompts[0].status.textContent, /copy it manually/);
  assert.doesNotMatch(prompts[0].status.textContent, /Prompt copied/);
});

test('ordinary code retains its generic failure feedback', async () => {
  const { genericButton } = setup({ clipboard: { writeText: () => Promise.reject(new Error('denied')) } });
  genericButton.click(); await flush();
  assert.equal(genericButton.textContent, 'Select and copy');
});
