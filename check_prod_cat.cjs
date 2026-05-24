const http = require('https');
const fs = require('fs');

http.get('https://thecakeroomlive.in', (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => {
    const match = data.match(/src="(\/assets\/index-[^"]+\.js)"/);
    if (match) {
      const jsUrl = 'https://thecakeroomlive.in' + match[1];
      console.log('Found JS:', jsUrl);
      http.get(jsUrl, (jsRes) => {
        let jsData = '';
        jsRes.on('data', chunk => jsData += chunk);
        jsRes.on('end', () => {
          const catMatch = jsData.match(/.{0,30}"Theme Cakes".{0,30}/g);
          if (catMatch) {
             console.log("Matches:", catMatch);
          } else {
             console.log("Could not find the Theme Cakes string.");
          }
        });
      });
    }
  });
}).on('error', err => console.error(err));
