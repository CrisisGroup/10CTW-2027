import { readFile, stat } from 'node:fs/promises';
import { resolve, sep } from 'node:path';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';

const base = (process.env.BASE_PATH || '/10CTW-2027/').replace(/\/?$/, '/');
const root = resolve('dist');
const html = await readFile(resolve(root, 'index.html'), 'utf8');
const urls = [...html.matchAll(/\s(?:src|href|data-src|data-poster|poster)="([^"]+)"/g)].map((match) => match[1])
  .filter((url) => !/^(?:https?:|data:|#)/.test(url));
assert(urls.length > 10, 'Expected map story assets');
for (const url of urls) assert(url.startsWith(base), `Asset escapes repository subpath: ${url}`);

const server = createServer(async (request, response) => {
  try {
    const path = new URL(request.url, 'http://localhost').pathname;
    if (!path.startsWith(base)) { response.writeHead(404).end(); return; }
    const target = resolve(root, decodeURIComponent(path.slice(base.length)) || 'index.html');
    assert(target.startsWith(root + sep));
    assert((await stat(target)).isFile());
    response.writeHead(200).end(await readFile(target));
  } catch { response.writeHead(404).end(); }
});
await new Promise((done) => server.listen(0, '127.0.0.1', done));
try {
  const origin = `http://127.0.0.1:${server.address().port}`;
  assert.equal((await fetch(origin + base)).status, 200);
  for (const url of new Set(urls)) assert.equal((await fetch(origin + url)).status, 200, url);
  console.log(`Verified HTML and ${new Set(urls).size} assets served under ${base}`);
} finally { server.close(); }
