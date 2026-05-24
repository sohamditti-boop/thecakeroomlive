const https = require('https');
https.get('https://thecakeroomlive.in/', (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => console.log('Contains error catcher:', data.includes('Global Error Catcher for Instagram Mobile Debugging')));
}).on('error', err => console.error(err));
