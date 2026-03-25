const http = require('http');

const data = JSON.stringify({
    repoUrl: 'https://github.com/swastikk005/AI_chatbot.git',
    name: 'AI Chatbot'
});

const options = {
    hostname: 'localhost',
    port: 5000,
    path: '/api/github',
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Content-Length': data.length
    }
};

const req = http.request(options, (res) => {
    let response = '';
    res.on('data', (chunk) => response += chunk);
    res.on('end', () => console.log('Response:', response));
});

req.on('error', (error) => console.error('Error:', error));
req.write(data);
req.end();
