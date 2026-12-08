import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

test('el sitio tiene index.html, .nojekyll y rutas relativas', () => {
  assert.ok(fs.existsSync('index.html'));
  assert.ok(fs.existsSync('.nojekyll'));
  const html = fs.readFileSync('index.html', 'utf8');
  assert.ok(!/(src|href)="\//.test(html), 'no debe haber rutas absolutas en index.html');
});

test('es.json es JSON válido', () => {
  const d = JSON.parse(fs.readFileSync('src/i18n/es.json', 'utf8'));
  assert.equal(typeof d.app.titulo, 'string');
});
