const https = require('https');

const options = {
  hostname: 'jxukiofahutvydmpfbkp.supabase.co',
  path: '/rest/v1/gallery_items?select=id,name,image_url&limit=5',
  method: 'GET',
  headers: {
    'apikey': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imp4dWtpb2ZhaHV0dnlkbXBmYmtwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE1MDYwODIsImV4cCI6MjA4NzA4MjA4Mn0.l0EK5fYT9TsUbiip4UFqTqbCKSEGeNVqabWl2ebIsCQ',
    'Authorization': 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imp4dWtpb2ZhaHV0dnlkbXBmYmtwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE1MDYwODIsImV4cCI6MjA4NzA4MjA4Mn0.l0EK5fYT9TsUbiip4UFqTqbCKSEGeNVqabWl2ebIsCQ'
  }
};

https.request(options, (res) => {
  let data = '';
  res.on('data', chunk => data += chunk);
  res.on('end', () => console.log('Images:', JSON.parse(data)));
}).on('error', err => console.error(err)).end();
