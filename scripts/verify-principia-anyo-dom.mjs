import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const exampleRoot = resolve(projectRoot, '.principia/playground/anyo/examples');
const examples = [];

for (const name of (await readdir(exampleRoot)).sort()) {
  const html = await readFile(resolve(exampleRoot, name, 'index.html'), 'utf8');
  const source = await readFile(resolve(exampleRoot, name, 'main.js'), 'utf8');
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
  assert.ok(ids.length > 0, `${name}: no elements found`);
  assert.equal(new Set(ids).size, ids.length, `${name}: duplicate IDs`);
  assert.ok(ids.every(id => id.startsWith('anyo-')), `${name}: unnamespaced ID`);
  for (const match of source.matchAll(/(?:requireElement|listen)\('([\w-]+)'/g)) {
    assert.ok(ids.includes(`anyo-${match[1]}`), `${name}: missing #anyo-${match[1]}`);
  }
  if (source.includes("['yaw', 'pitch', 'zoom', 'wireframe']")) {
    for (const id of ['yaw', 'pitch', 'zoom', 'wireframe']) {
      assert.ok(ids.includes(`anyo-${id}`), `${name}: missing camera control ${id}`);
    }
  }
  assert.ok(source.includes('document.getElementById(`anyo-${id}`)'), name);
  examples.push({ name, html, ids });
  console.log(`DOM contract passed: ${name}`);
}
assert.equal(examples.length, 6);

// Optional browser check against the actual sanitizer installed by Principia.
// Supply the path to an existing Principia checkout with npm ci completed.
if (process.argv[2]) {
  const principiaRoot = resolve(process.argv[2]);
  const { chromium } = await import(pathToFileURL(resolve(
    principiaRoot, 'node_modules/playwright/index.mjs',
  )));
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    await page.addScriptTag({ path: resolve(principiaRoot, 'node_modules/dompurify/dist/purify.js') });
    const result = await page.evaluate((fixtures) => {
      const probe = document.createElement('div');
      probe.innerHTML = DOMPurify.sanitize('<button id="reset">Reset</button>');
      const resetRemoved = !probe.querySelector('#reset');
      const missing = [];
      for (const { name, html, ids } of fixtures) {
        // Mirror Principia 0.24.3's DOM Playground allowlist.
        probe.innerHTML = DOMPurify.sanitize(html, {
          ALLOWED_TAGS: [
            'div', 'section', 'article', 'header', 'footer', 'main', 'nav', 'aside',
            'button', 'input', 'textarea', 'select', 'option', 'label', 'fieldset', 'legend',
            'pre', 'code', 'span', 'p', 'br', 'strong', 'em', 'small', 'mark',
            'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'ul', 'ol', 'li',
            'table', 'caption', 'colgroup', 'col', 'thead', 'tbody', 'tfoot', 'tr', 'th', 'td',
            'details', 'summary', 'progress', 'meter', 'canvas',
          ],
          ALLOWED_ATTR: [
            'id', 'class', 'title', 'role', 'aria-label', 'aria-hidden', 'aria-live',
            'aria-controls', 'aria-expanded', 'aria-pressed', 'aria-selected',
            'type', 'name', 'value', 'placeholder', 'disabled', 'readonly', 'checked',
            'selected', 'multiple', 'required', 'min', 'max', 'step', 'rows', 'cols',
            'for', 'open', 'width', 'height', 'colspan', 'rowspan', 'scope',
          ],
          FORBID_TAGS: [
            'html', 'head', 'body', 'script', 'style', 'iframe', 'object', 'embed',
            'link', 'meta', 'base', 'form', 'a', 'img', 'picture', 'source', 'audio',
            'video', 'track', 'svg', 'math', 'template', 'portal',
          ],
          FORBID_ATTR: [
            'src', 'srcset', 'href', 'action', 'formaction', 'poster', 'autofocus',
            'contenteditable', 'tabindex', 'style',
          ],
          ALLOW_ARIA_ATTR: true,
          ALLOW_DATA_ATTR: true,
          KEEP_CONTENT: true,
        });
        for (const id of ids) {
          if (!probe.querySelector(`#${CSS.escape(id)}`)) missing.push(`${name}: ${id}`);
        }
      }
      return { resetRemoved, missing };
    }, examples);
    assert.deepEqual(result.missing, [], 'Sanitization removed required controls');
    console.log(`Native reset ID removed: ${result.resetRemoved}`);
    console.log('All six examples retain their controls after DOMPurify sanitization.');
  } finally {
    await browser.close();
  }
} else {
  console.log('Static checks passed. Supply a Principia checkout path for the actual sanitizer check.');
}
