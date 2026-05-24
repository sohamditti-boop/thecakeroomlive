const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

const CAKE_MENU = {
  barbil: {
    "Creamy Vanilla": { bento: 220, mini: 280, half: 370, one: 750 },
    "Vanilla Chocochips": { bento: 220, mini: 300, half: 400, one: 800 },
    "Caffeine Love": { bento: 220, mini: 300, half: 400, one: 800 },
    "Pineapple Punch": { bento: 220, mini: 300, half: 400, one: 800 },
    "White Forest": { bento: 220, mini: 300, half: 400, one: 800 },
    "Black Forest": { bento: 220, mini: 300, half: 400, one: 800 },
    "Black Current": { bento: 220, mini: 300, half: 400, one: 800 },
    "Tangy Orange": { bento: 220, mini: 300, half: 400, one: 800 },
    "Strawberry Temptation": { bento: 220, mini: 300, half: 400, one: 800 },
    "Crunchy Butterscotch": { bento: 220, mini: 300, half: 400, one: 800 },
    "Yummy Chocolate": { bento: 220, mini: 320, half: 420, one: 840 },
    "Blueberry Madness": { bento: 250, mini: 350, half: 450, one: 900 },
    "Red Velvet": { bento: 250, mini: 350, half: 450, one: 900 },
    "Tender Coconut": { bento: 250, mini: 350, half: 450, one: 900 },
    "Chocolaty Oreo": { bento: 250, mini: 350, half: 500, one: 1000 },
    "Choco Coffee Mocha": { bento: 250, mini: 350, half: 500, one: 1000 },
    "Rich Chocolate": { bento: 250, mini: 350, half: 500, one: 1000 },
    "Chocolate Chocochips": { bento: 250, mini: 350, half: 500, one: 1000 },
    "Midnight Coffee": { bento: 250, mini: 350, half: 500, one: 1000 },
    "Choco Butterscotch": { bento: 250, mini: 350, half: 500, one: 1000 },
    "Dark Forest": { bento: 250, mini: 350, half: 500, one: 1000 },
    "Fresh Mango": { half: 600, one: 1200 },
    "Fresh Lichi": { half: 600, one: 1200 },
    "Fresh Fruit Blast": { half: 600, one: 1200 },
    "Death by Chocolate": { half: 600, one: 1200 },
    "Nutty Chocolate": { half: 600, one: 1200 },
    "Choco Nutella/Hazelnut": { half: 650, one: 1300 },
    "Baked Cheese Cake": { half: 650, one: 1300 },
    "Honey Almond": { half: 600, one: 1200 },
    "Meetha Paan": { half: 550, one: 1100 },
    "Badam Pista": { half: 650, one: 1300 },
    "Thandai": { half: 650, one: 1300 },
    "Rasmalai": { half: 650, one: 1300 },
    "The flavor splash": { half: 650, one: 1300 }
  },
  bhubaneswar: {
    "Creamy Vanilla": { bento: 250, mini: 300, half: 450, one: 900 },
    "Yummy Chocolate": { bento: 250, mini: 350, half: 500, one: 1000 },
    "Vanilla Chocochips": { bento: 250, mini: 350, half: 500, one: 1000 },
    "Caffeine Love": { bento: 250, mini: 350, half: 500, one: 1000 },
    "Pineapple Punch": { bento: 250, mini: 350, half: 500, one: 1000 },
    "White Forest": { bento: 250, mini: 350, half: 500, one: 1000 },
    "Black Forest": { bento: 250, mini: 350, half: 500, one: 1000 },
    "Black Current": { bento: 250, mini: 350, half: 500, one: 1000 },
    "Tangy Orange": { bento: 250, mini: 350, half: 500, one: 1000 },
    "Strawberry Temptation": { bento: 250, mini: 350, half: 500, one: 1000 },
    "Crunchy Butterscotch": { bento: 250, mini: 350, half: 500, one: 1000 },
    "Blueberry Madness": { bento: 300, mini: 350, half: 550, one: 1100 },
    "Red Velvet": { bento: 300, mini: 400, half: 600, one: 1200 },
    "Chocolaty Oreo": { bento: 300, mini: 400, half: 600, one: 1200 },
    "Midnight Coffee": { bento: 300, mini: 400, half: 600, one: 1200 },
    "Choco Coffee Mocha": { bento: 300, mini: 400, half: 600, one: 1200 },
    "Chocolate Chocochips": { bento: 300, mini: 400, half: 600, one: 1200 },
    "Choco Butterscotch": { bento: 300, mini: 400, half: 600, one: 1200 },
    "Dark Forest": { bento: 300, mini: 400, half: 600, one: 1000 },
    "Rich Chocolate": { bento: 300, mini: 400, half: 600, one: 1200 },
    "Fresh Mango": { half: 650, one: 1300 },
    "Fresh Lichi": { half: 650, one: 1300 },
    "Fresh Fruit Blast": { half: 650, one: 1300 },
    "Choco Hazelnut": { half: 750, one: 1500 },
    "Choco Nutella/Hazelnut": { half: 750, one: 1500 },
    "Baked Cheese Cake": { half: 700, one: 1400 },
    "Death by Chocolate": { half: 700, one: 1400 },
    "Nutty Chocolate": { half: 700, one: 1400 },
    "Belgian Chocolate": { half: 800, one: 1600 },
    "Honey Almond": { half: 700, one: 1400 },
    "Meetha Paan": { mini: 450, half: 650, one: 1300 },
    "Badam Pista": { mini: 500, half: 750, one: 1500 },
    "Rasmalai": { mini: 500, half: 750, one: 1500 },
    "Thandai": { mini: 500, half: 750, one: 1500 },
    "Triple Chocolate Cake": { half: 750, one: 1500 }
  }
};

async function migrate_prices() {
  const envContent = fs.readFileSync('.env', 'utf8');
  const urlMatch = envContent.match(/VITE_SUPABASE_URL\s*=\s*(.+)/);
  const keyMatch = envContent.match(/VITE_SUPABASE_ANON_KEY\s*=\s*(.+)/);
  
  if (!urlMatch || !keyMatch) return;
  
  const url = urlMatch[1].trim().replace(/['"]/g, '');
  const key = keyMatch[1].trim().replace(/['"]/g, '');
  const supabase = createClient(url, key);
  
  const { data: flavors, error: fetchError } = await supabase.from('flavors').select('id, name');
  if (fetchError || !flavors) return;
  
  let successCount = 0;
  for (const flavor of flavors) {
    const combinedPrices = {
      barbil: CAKE_MENU.barbil[flavor.name] || {},
      bhubaneswar: CAKE_MENU.bhubaneswar[flavor.name] || {}
    };

    // If completely empty, you could skip, but let's just upload whatever we have
    const { error: updateError } = await supabase
      .from('flavors')
      .update({ prices: combinedPrices })
      .eq('id', flavor.id);
      
    if (!updateError) successCount++;
  }
  
  console.log('Migration Complete. Successfully updated', successCount, 'flavors JSON prices.');
}

migrate_prices();
