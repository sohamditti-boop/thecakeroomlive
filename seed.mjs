import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://jxukiofahutvydmpfbkp.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imp4dWtpb2ZhaHV0dnlkbXBmYmtwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE1MDYwODIsImV4cCI6MjA4NzA4MjA4Mn0.l0EK5fYT9TsUbiip4UFqTqbCKSEGeNVqabWl2ebIsCQ';
const supabase = createClient(supabaseUrl, supabaseKey);

const items = [
  { name: 'Sparkle', type: 'fixed', base_price: 20, is_active: true, image: 'https://placehold.co/400x400/FFF0F5/FF69B4?text=Sparkle' },
  { name: 'Spiral (6 pieces)', type: 'fixed', base_price: 50, is_active: true, image: 'https://placehold.co/400x400/FFF0F5/FF69B4?text=Spiral' },
  { name: 'Birthday Poppers', type: 'range', prices: [50, 70], is_active: true, image: 'https://placehold.co/400x400/FFF0F5/FF69B4?text=Poppers' },
  { name: 'Birthday Cap', type: 'range', prices: [15, 20, 30, 40], is_active: true, image: 'https://placehold.co/400x400/FFF0F5/FF69B4?text=Birthday+Cap' },
  { name: 'Snow Spray', type: 'fixed', base_price: 40, is_active: true, image: 'https://placehold.co/400x400/FFF0F5/FF69B4?text=Snow+Spray' },
  { name: 'Mix Colour Metallic Balloon', type: 'fixed', base_price: 90, is_active: true, image: 'https://placehold.co/400x400/FFF0F5/FF69B4?text=Mix+Balloons' },
  { name: 'Single Colour Metallic Balloon', type: 'fixed', base_price: 90, is_active: true, image: 'https://placehold.co/400x400/FFF0F5/FF69B4?text=Single+Balloon' },
  { name: 'Tiara', type: 'fixed', base_price: 50, is_active: true, image: 'https://placehold.co/400x400/FFF0F5/FF69B4?text=Tiara' },
  { name: 'Double Sided Tape', type: 'fixed', base_price: 30, is_active: true, image: 'https://placehold.co/400x400/FFF0F5/FF69B4?text=Tape' },
  { name: 'Premium Anniversary & Birthday Tags', type: 'fixed', base_price: 50, is_active: true, image: 'https://placehold.co/400x400/FFF0F5/FF69B4?text=Tags' }
];

async function seed() {
    console.log("Triggering Reload schema cache...");
    // A known trick to force schema cache reload via postgres rest is calling the rpc
    try {
        await supabase.rpc('reload_schema_cache');
    } catch(e) {}

    await new Promise(r => setTimeout(r, 2000));
    console.log("Seeding...");
    const { data, error } = await supabase.from('decoratives').insert(items);
    if (error) console.error("Error:", error);
    else console.log("Success!");
}

seed();
