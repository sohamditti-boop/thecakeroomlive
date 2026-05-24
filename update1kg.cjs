const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

async function update_prices() {
  const envContent = fs.readFileSync('.env', 'utf8');
  const urlMatch = envContent.match(/VITE_SUPABASE_URL\s*=\s*(.+)/);
  const keyMatch = envContent.match(/VITE_SUPABASE_ANON_KEY\s*=\s*(.+)/);
  
  const url = urlMatch[1].trim().replace(/['"]/g, '');
  const key = keyMatch[1].trim().replace(/['"]/g, '');
  
  const supabase = createClient(url, key);
  
  // Flavours that don't have bento or mini in Barbil
  const oneKgPrices = {
    'Fresh Mango': 1200,
    'Fresh Lichi': 1200,
    'Fresh Fruit Blast': 1200,
    'Death by Chocolate': 1200,
    'Nutty Chocolate': 1200,
    'Choco Nutella/Hazelnut': 1300,
    'Baked Cheese Cake': 1300,
    'Honey Almond': 1200,
    'Meetha Paan': 1100,
    'Badam Pista': 1300,
    'Thandai': 1300,
    'Rasmalai': 1300,
    'The flavor splash': 1300
  };
  
  const { data: flavors, error: fetchError } = await supabase.from('flavors').select('id, name');
  
  let successCount = 0;
  for (const flavor of flavors) {
    if (oneKgPrices[flavor.name]) {
      await supabase
        .from('flavors')
        .update({ base_price: oneKgPrices[flavor.name] })
        .eq('id', flavor.id);
      console.log('Updated:', flavor.name, 'to 1kg price:', oneKgPrices[flavor.name]);
      successCount++;
    }
  }
  
  console.log('Successfully updated', successCount, 'flavors to 1kg base price.');
}

update_prices();
