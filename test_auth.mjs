import fs from 'fs';

const envContent = fs.readFileSync('.env', 'utf-8');
const env = {};
envContent.split('\n').forEach(line => {
  const parts = line.split('=');
  if (parts.length >= 2) {
    const key = parts[0].trim();
    const val = parts.slice(1).join('=').trim().replace(/^"|"$/g, '');
    env[key] = val;
  }
});

async function run() {
  const apiKey = env.VITE_FIREBASE_API_KEY;
  const url = `https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=${apiKey}`;
  
  try {
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'cakeroom@gmail.com',
        password: 'admin123',
        returnSecureToken: true
      })
    });
    
    const data = await res.json();
    console.log(data);
  } catch (err) {
    console.error(err);
  }
}

run();
