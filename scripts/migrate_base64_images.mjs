import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error("Missing VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY environment variables.");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function migrate() {
  console.log('Fetching items with base64 images...');
  const { data: items, error: fetchError } = await supabase
    .from('gallery_items')
    .select('id, image_url')
    .like('image_url', 'data:image/%');

  if (fetchError) {
    console.error('Error fetching items:', fetchError);
    return;
  }

  if (!items || items.length === 0) {
    console.log('No base64 images found to migrate.');
    return;
  }

  console.log(`Found ${items.length} items to migrate.`);

  let successCount = 0;
  let failCount = 0;

  for (const item of items) {
    console.log(`Migrating item ${item.id}...`);
    try {
      const match = item.image_url.match(/^data:(image\/\w+);base64,(.+)$/);
      if (!match) {
        console.warn(`Item ${item.id} image_url is not a valid base64 data URI format. Skipping.`);
        failCount++;
        continue;
      }
      const mimeType = match[1];
      const base64Data = match[2];
      const extension = mimeType.split('/')[1] || 'png';

      const buffer = Buffer.from(base64Data, 'base64');

      const fileName = `migrated-${item.id}-${Date.now()}.${extension}`;
      
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('gallery')
        .upload(`cakes/${fileName}`, buffer, {
          contentType: mimeType,
          upsert: false
        });

      if (uploadError) {
        console.error(`Error uploading image for item ${item.id}:`, uploadError);
        failCount++;
        continue;
      }

      const { data: { publicUrl } } = supabase.storage
        .from('gallery')
        .getPublicUrl(`cakes/${fileName}`);

      const { error: updateError } = await supabase
        .from('gallery_items')
        .update({ image_url: publicUrl })
        .eq('id', item.id);

      if (updateError) {
        console.error(`Error updating item ${item.id} with new URL:`, updateError);
        failCount++;
      } else {
        console.log(`Item ${item.id} successfully migrated to URL.`);
        successCount++;
      }

    } catch (err) {
      console.error(`Exception migrating item ${item.id}:`, err);
      failCount++;
    }
  }
  console.log(`Migration complete. Successfully updated: ${successCount}, Failed: ${failCount}`);
}

migrate();
