const http = require('node:http');
const { createReadStream, realpathSync, statSync } = require('node:fs');
const path = require('node:path');

const root = realpathSync(path.join(__dirname, '..'));
const types = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'text/javascript; charset=utf-8',
    '.svg': 'image/svg+xml',
    '.ttf': 'font/ttf',
    '.webp': 'image/webp',
};

const server = http.createServer((request, response) => {
    try {
        const { pathname } = new URL(request.url, 'http://127.0.0.1');
        const resource = pathname === '/' ? '/index.html' : decodeURIComponent(pathname);
        if (!['GET', 'HEAD'].includes(request.method)
            || !/^\/(?:index\.html|assets\/(?:[\w-]+\/)*[\w-]+\.[\w]+)$/.test(resource)) {
            response.writeHead(404).end();
            return;
        }

        const file = realpathSync(path.join(root, resource));
        const mime = types[path.extname(file)];
        if (!file.startsWith(root + path.sep) || !mime || !statSync(file).isFile()) {
            response.writeHead(404).end();
            return;
        }

        response.writeHead(200, { 'Content-Type': mime, 'Cache-Control': 'no-store' });
        if (request.method === 'HEAD') response.end();
        else createReadStream(file).on('error', () => response.destroy()).pipe(response);
    } catch {
        response.writeHead(404).end();
    }
});

server.listen(8091, '127.0.0.1', () => {
    console.log('Zerna Tweaker: http://127.0.0.1:8091/?tweaker=1');
});
