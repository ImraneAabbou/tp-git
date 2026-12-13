'use strict';

const http = require('node:http');

const DEFAULT_PORT = 3000;
const HOST = process.env.HOST || '0.0.0.0';

const operations = {
  add: (a, b) => a + b,
  div: (a, b) => a / b,
};

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);

  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

function parseOperand(value) {
  const normalized = value.trim();

  if (normalized === '') {
    return null;
  }

  const number = Number(normalized);
  return Number.isFinite(number) ? number : null;
}

function handleRequest(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }

  let pathname;
  try {
    pathname = new URL(req.url, 'http://localhost').pathname;
  } catch {
    sendJson(res, 400, { error: 'Invalid URL' });
    return;
  }

  const segments = pathname.split('/').slice(1);
  if (segments.length !== 3) {
    sendJson(res, 404, { error: 'Not found' });
    return;
  }

  const [operation, rawA, rawB] = segments;
  const calculate = operations[operation];

  if (!calculate) {
    sendJson(res, 404, { error: 'Not found' });
    return;
  }

  const a = parseOperand(rawA);
  const b = parseOperand(rawB);

  if (a === null || b === null) {
    sendJson(res, 400, { error: 'Operands must be finite numbers' });
    return;
  }

  if (operation === 'div' && b === 0) {
    sendJson(res, 400, { error: 'Division by zero' });
    return;
  }

  sendJson(res, 200, {
    operation,
    a,
    b,
    result: calculate(a, b),
  });
}

function createServer() {
  return http.createServer(handleRequest);
}

if (require.main === module) {
  const port = Number(process.env.PORT) || DEFAULT_PORT;
  const server = createServer();

  server.listen(port, HOST, () => {
    const { port: listeningPort } = server.address();
    console.log(`API listening on http://${HOST}:${listeningPort}`);
  });
}

module.exports = { createServer };
