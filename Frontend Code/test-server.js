const http = require('http');

const server = http.createServer((req, res) => {
  res.writeHead(200, { 'Content-Type': 'text/html' });
  res.end(`
    <!DOCTYPE html>
    <html>
    <head><title>Test Server</title></head>
    <body>
      <h1>Test Server Running</h1>
      <p>This confirms the server can run on port 3000</p>
      <p>Time: ${new Date().toISOString()}</p>
    </body>
    </html>
  `);
});

server.listen(3000, () => {
  console.log('Test server running on http://localhost:3000');
});