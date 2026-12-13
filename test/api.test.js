'use strict';

const { after, before, test } = require('node:test');
const assert = require('node:assert/strict');

const { createServer } = require('../server');

let server;
let baseUrl;

before(async () => {
  server = createServer();

  await new Promise((resolve, reject) => {
    server.once('error', reject);
    server.listen(0, '127.0.0.1', resolve);
  });

  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}`;
});

after(async () => {
  if (!server) {
    return;
  }

  await new Promise((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  });
});

async function get(pathname) {
  const response = await fetch(`${baseUrl}${pathname}`);
  const body = await response.json();

  return { response, body };
}

test('adds two numbers', async () => {
  const { response, body } = await get('/add/2/3');

  assert.equal(response.status, 200);
  assert.deepEqual(body, { operation: 'add', a: 2, b: 3, result: 5 });
});

test('adds negative and decimal numbers', async () => {
  const { response, body } = await get('/add/-1.5/0.5');

  assert.equal(response.status, 200);
  assert.deepEqual(body, { operation: 'add', a: -1.5, b: 0.5, result: -1 });
});

test('divides two numbers', async () => {
  const { response, body } = await get('/div/9/3');

  assert.equal(response.status, 200);
  assert.deepEqual(body, { operation: 'div', a: 9, b: 3, result: 3 });
});

test('rejects division by zero', async () => {
  const { response, body } = await get('/div/1/0');

  assert.equal(response.status, 400);
  assert.deepEqual(body, { error: 'Division by zero' });
});

test('rejects non-numeric operands', async () => {
  const { response, body } = await get('/add/2/not-a-number');

  assert.equal(response.status, 400);
  assert.deepEqual(body, { error: 'Operands must be finite numbers' });
});

test('returns 404 for an unknown operation', async () => {
  const { response, body } = await get('/multiply/2/3');

  assert.equal(response.status, 404);
  assert.deepEqual(body, { error: 'Not found' });
});

test('returns 405 for non-GET requests', async () => {
  const response = await fetch(`${baseUrl}/add/2/3`, { method: 'POST' });
  const body = await response.json();

  assert.equal(response.status, 405);
  assert.equal(response.headers.get('allow'), 'GET');
  assert.deepEqual(body, { error: 'Method not allowed' });
});
