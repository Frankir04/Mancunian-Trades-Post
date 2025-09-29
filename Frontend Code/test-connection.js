const http = require('http');

function testConnection(port) {
  return new Promise((resolve, reject) => {
    console.log(`🔍 Attempting connection to localhost:${port}...`);
    
    const options = {
      hostname: 'localhost',
      port: port,
      path: '/',
      method: 'GET',
      timeout: 10000,
      agent: false
    };

    const req = http.request(options, (res) => {
      console.log(`✅ Server responding on port ${port} - Status: ${res.statusCode}`);
      
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        if (data.includes('Mancunian') || data.includes('<!DOCTYPE html>')) {
          console.log(`✅ Valid HTML response received from port ${port}`);
        }
        resolve(true);
      });
    });

    req.on('error', (err) => {
      console.log(`❌ Connection failed on port ${port}: ${err.message} (Code: ${err.code})`);
      resolve(false);
    });

    req.on('timeout', () => {
      console.log(`❌ Timeout on port ${port}`);
      req.destroy();
      resolve(false);
    });

    req.setTimeout(10000);
    req.end();
  });
}

async function main() {
  console.log('🔍 Testing server connectivity...');
  
  const port3000 = await testConnection(3000);
  
  if (port3000) {
    console.log('✅ Frontend server is accessible for E2E tests');
  } else {
    console.log('❌ Frontend server not accessible - checking other ports...');
    await testConnection(3001);
    await testConnection(3002);
    await testConnection(3003);
  }
}

main().catch(console.error);