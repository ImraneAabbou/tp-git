'use strict';

const { cp, mkdir, rm } = require('node:fs/promises');
const path = require('node:path');

async function build() {
  const root = path.resolve(__dirname, '..');
  const dist = path.join(root, 'dist');

  await rm(dist, { recursive: true, force: true });
  await mkdir(dist, { recursive: true });
  await cp(path.join(root, 'server.js'), path.join(dist, 'server.js'));

  console.log('Built dist/server.js');
}

build().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
