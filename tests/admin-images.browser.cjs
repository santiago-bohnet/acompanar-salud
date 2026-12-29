// Ejecutar desde la raíz con node tests/admin-images.browser.cjs
const { readFileSync, writeFileSync, mkdtempSync, rmSync } = require('node:fs');
const { join } = require('node:path');
const { pathToFileURL } = require('node:url');
const { execFileSync } = require('node:child_process');
const assert = require('node:assert/strict');

function checkCourse() {
  const alerts = [];
  window.alert = message => alerts.push(message);
  data = { cursos: [], novedades: [], servicios: [] };
  base = serialize(data);
  $('dashboard').hidden = false;
  render();
  [...$('tabs').children].find(tab => tab.textContent === 'Cursos').click();
  $('new').click();
  const form = $('edit-form');
  for (const field of form.querySelectorAll('input[type=text], textarea')) {
    field.value = 'Curso demo';
  }
  const image = form.elements.imagen;
  image.value = 'https://example.invalid:99999/demo';
  const submit = form.querySelector('button[type=submit]');
  submit.click();
  if (alerts.length !== 1 || !/imagen.*URL HTTPS/.test(alerts[0]) ||
      !$('editor').open || form.elements.titulo.value !== 'Curso demo' ||
      data.cursos.length || !$('publish').disabled) return;

  image.value = 'https://example.invalid/demo.webp';
  submit.click();
  if (alerts.length === 1 && !$('editor').open && data.cursos.length === 1 &&
      data.cursos[0].imagen === image.value && !$('publish').disabled &&
      $('list').textContent.includes('Curso demo')) {
    document.body.dataset.result = 'passed';
  }
}

const browser = process.env.CHROME_BIN ||
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const dir = mkdtempSync(join(__dirname, 'browser-'));
try {
  // Fixture aislada sin red ni sesión. El módulo y la prueba comparten ámbito.
  const script = readFileSync('public/admin/admin.js', 'utf8');
  const html = readFileSync('public/admin/index.html', 'utf8')
    .replace(/<meta http-equiv="Content-Security-Policy"[^>]*>/,
      `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'">`)
    .replace('<script type="module" src="admin.js"></script>',
      () => `<script type="module">${script}\n(${checkCourse})();</script>`);
  const file = join(dir, 'panel.html');
  writeFileSync(file, html);
  const dom = execFileSync(browser, [
    '--headless', '--disable-background-networking', '--no-first-run',
    '--host-resolver-rules=MAP * ~NOTFOUND', '--disable-component-update',
    '--user-data-dir=' + join(dir, 'profile'), '--dump-dom', pathToFileURL(file).href
  ], { encoding: 'utf8', timeout: 30000, windowsHide: true });
  assert.ok(dom.includes('<body data-result="passed">'), 'Falló la corrección de imagen en Cursos');
  console.log('OK: imagen rechazada, curso conservado y guardado tras corregirla');
} finally {
  rmSync(dir, { recursive: true, force: true, maxRetries: 5 });
}
