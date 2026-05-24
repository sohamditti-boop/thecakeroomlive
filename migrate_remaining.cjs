const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

const CAKE_MENU = {
  barbil: {
    "Caffine Love": { bento: 220, mini: 300, half: 400, one: 800 },
    "Black Forest": { bento: 220, mini: 300, half: 400, one: 800 },
    "Black Current": { bento: 220, mini: 300, half: 400, one: 800 },
    "Blueberryy Madness": { bento: 250, mini: 350, half: 450, one: 900 }
  },
  bhubaneswar: {
    "Caffine Love": { bento: 250, mini: 350, half: 500, one: 1000 },
    "Black Forest": { bento: 250, mini: 350, half: 500, one: 1000 },
    "Black Current": { bento: 250, mini: 350, half: 500, one: 1000 },
    "Blueberryy Madness": { bento: 300, mini: 350, half: 550, one: 1100 }
  }
};

async function fix_prices() {
  const envContent = fs.readFileSync('.env', 'utf8');
  const urlMatch = envContent.match(/VITE_SUPABASE_URL\s*=\s*(.+)/);
  const keyMatch = envContent.match(/VITE_SUPABASE_ANON_KEY\s*=\s*(.+)/);
  
  if (!urlMatch || !keyMatch) return;
  
  const url = urlMatch[1].trim().replace(/['"]/g, '');
  const key = keyMatch[1].trim().replace(/['"]/g, '');
  const supabase = createClient(url, key);
  
  const { data: flavors, error: fetchError } = await supabase.from('flavors').select('id, name');
  if (fetchError || !flavors) return;
  
  for (const flavor of flavors) {
    if (CAKE_MENU.barbil[flavor.name]) {
      const combinedPrices = {
        barbil: CAKE_MENU.barbil[flavor.name] || {},
        bhubaneswar: CAKE_MENU.bhubaneswar[flavor.name] || {}
      };
      
      await supabase
        .from('flavors')
        .update({ prices: combinedPrices })
        .eq('id', flavor.id);
      
      console.log(`Fixed ${flavor.name}`);
    }
  }
}

fix_prices();
