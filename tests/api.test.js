const test = require('node:test');
const assert = require('node:assert');
const app = require('../server');

let server;
let baseUrl;

test.before(async () => {
  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

test.after(async () => {
  await new Promise((resolve) => server.close(resolve));
});

test('GET /api/health mengembalikan status OK', async () => {
  const res = await fetch(`${baseUrl}/api/health`);
  const body = await res.json();
  assert.strictEqual(res.status, 200);
  assert.strictEqual(body.status, 'OK');
});

test('GET /api/services mengembalikan daftar layanan', async () => {
  const res = await fetch(`${baseUrl}/api/services`);
  const body = await res.json();
  assert.strictEqual(res.status, 200);
  assert.strictEqual(body.success, true);
  assert.ok(Array.isArray(body.data) && body.data.length > 0);
});

test('GET /api/projects dengan filter kategori Mobile hanya mengembalikan proyek Mobile', async () => {
  const res = await fetch(`${baseUrl}/api/projects?category=Mobile`);
  const body = await res.json();
  assert.strictEqual(res.status, 200);
  assert.ok(body.data.every(item => item.category === 'Mobile'));
});

test('POST /api/contact menolak input email tidak valid (400)', async () => {
  const res = await fetch(`${baseUrl}/api/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Budi',
      email: 'bukan-email',
      message: 'Halo, saya ingin konsultasi proyek web.'
    })
  });
  assert.strictEqual(res.status, 400);
});

test('POST /api/contact menerima input valid dan menyimpan pesan (201)', async () => {
  const res = await fetch(`${baseUrl}/api/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Andi Wijaya',
      email: 'andi@example.com',
      message: 'Kami membutuhkan pembuatan sistem dashboard perusahaan.'
    })
  });
  const body = await res.json();
  assert.strictEqual(res.status, 201);
  assert.strictEqual(body.success, true);
});
