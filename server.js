const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = 9214;

const MIME_TYPES = {
    '.html': 'text/html',
    '.css': 'text/css',
    '.js': 'text/javascript',
    '.png': 'image/png',
    '.jpg': 'image/jpeg',
    '.svg': 'image/svg+xml',
    '.json': 'application/json'
};

const server = http.createServer((req, res) => {
    // Basic routing
    let urlPath = req.url === '/' ? '/index.html' : req.url;
    
    // Safety check to prevent directory traversal
    urlPath = urlPath.replace(/\.\./g, '');
    
    let filePath = path.join(__dirname, urlPath);
    const ext = path.extname(filePath);
    
    fs.readFile(filePath, (err, content) => {
        if (err) {
            if(err.code === 'ENOENT') {
                res.writeHead(404);
                res.end("404 - File not found");
            } else {
                res.writeHead(500);
                res.end("500 - Server Error");
            }
        } else {
            res.writeHead(200, { 'Content-Type': MIME_TYPES[ext] || 'text/plain' });
            res.end(content, 'utf-8');
        }
    });
});

server.listen(PORT, () => {
    console.log(`\n===========================================`);
    console.log(`🚀 Total Project Localhost running successfully!`);
    console.log(`👉 Click here to view: http://localhost:${PORT}`);
    console.log(`===========================================\n`);
});
