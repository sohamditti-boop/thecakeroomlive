const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

async function migrate_prices() {
  const envContent = fs.readFileSync('.env', 'utf8');
  const urlMatch = envContent.match(/VITE_SUPABASE_URL\s*=\s*(.+)/);
  const keyMatch = envContent.match(/VITE_SUPABASE_ANON_KEY\s*=\s*(.+)/);
  
  if (!urlMatch || !keyMatch) {
    console.error('Could not find Supabase credentials from .env');
    return;
  }
  
  const url = urlMatch[1].trim().replace(/['"]/g, '');
  const key = keyMatch[1].trim().replace(/['"]/g, '');
  
  const supabase = createClient(url, key);
  
  const barbilMenu = {
    'Creamy Vanilla': { half: 370 },
    'Vanilla Chocochips': { half: 400 },
    'Caffeine Love': { half: 400 },
    'Pineapple Punch': { half: 400 },
    'White Forest': { half: 400 },
    'Black Forest': { half: 400 },
    'Black Current': { half: 400 },
    'Tangy Orange': { half: 400 },
    'Strawberry Temptation': { half: 400 },
    'Crunchy Butterscotch': { half: 400 },
    'Yummy Chocolate': { half: 420 },
    'Blueberry Madness': { half: 450 },
    'Red Velvet': { half: 450 },
    'Tender Coconut': { half: 450 },
    'Chocolaty Oreo': { half: 500 },
    'Choco Coffee Mocha': { half: 500 },
    'Rich Chocolate': { half: 500 },
    'Chocolate Chocochips': { half: 500 },
    'Midnight Coffee': { half: 500 },
    'Choco Butterscotch': { half: 500 },
    'Dark Forest': { half: 500 },
    'Fresh Mango': { half: 600 },
    'Fresh Lichi': { half: 600 },
    'Fresh Fruit Blast': { half: 600 },
    'Death by Chocolate': { half: 600 },
    'Nutty Chocolate': { half: 600 },
    'Choco Nutella/Hazelnut': { half: 650 },
    'Baked Cheese Cake': { half: 650 },
    'Honey Almond': { half: 600 },
    'Meetha Paan': { half: 550 },
    'Badam Pista': { half: 650 },
    'Thandai': { half: 650 },
    'Rasmalai': { half: 650 },
    'The flavor splash': { half: 650 }
  };
  
  const { data: flavors, error: fetchError } = await supabase.from('flavors').select('id, name');
  if (fetchError) {
    console.error('Error fetching flavors:', fetchError);
    return;
  }
  
  let successCount = 0;
  for (const flavor of flavors) {
    const prices = barbilMenu[flavor.name];
    if (prices && prices.half) {
      const { error: updateError } = await supabase
        .from('flavors')
        .update({ base_price: prices.half })
        .eq('id', flavor.id);
        
      if (updateError) {
        console.error('Error updating flavor:', flavor.name, updateError);
      } else {
        console.log('Updated:', flavor.name, 'to', prices.half);
        successCount++;
      }
    } else {
       console.log('Warning: No half price found for flavor', flavor.name);
    }
  }
  
  console.log('Migration Complete. Successfully updated', successCount, 'flavors.');
}

migrate_prices();
