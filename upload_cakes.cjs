const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const path = require('path');

const supabaseUrl = 'https://jxukiofahutvydmpfbkp.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imp4dWtpb2ZhaHV0dnlkbXBmYmtwIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE1MDYwODIsImV4cCI6MjA4NzA4MjA4Mn0.l0EK5fYT9TsUbiip4UFqTqbCKSEGeNVqabWl2ebIsCQ';
const supabase = createClient(supabaseUrl, supabaseKey);

const ASSETS_PATH = 'C:/Users/soham/Downloads/Cake Flavors';

function getMimeType(filePath) {
    const ext = path.extname(filePath).toLowerCase();
    switch (ext) {
        case '.jpg':
        case '.jpeg': return 'image/jpeg';
        case '.png': return 'image/png';
        case '.webp': return 'image/webp';
        case '.gif': return 'image/gif';
        default: return 'application/octet-stream';
    }
}

async function uploadImages() {
    console.log("Starting bulk upload from:", ASSETS_PATH);
    if (!fs.existsSync(ASSETS_PATH)) {
        console.error("Directory not found:", ASSETS_PATH);
        return;
    }

    const flavours = fs.readdirSync(ASSETS_PATH).filter(f => fs.statSync(path.join(ASSETS_PATH, f)).isDirectory());
    console.log(`Found ${flavours.length} flavours`);

    let totalUploaded = 0;
    
    for (const flavour of flavours) {
        console.log(`\nProcessing Flavour: ${flavour}`);
        const flavourDir = path.join(ASSETS_PATH, flavour);
        const sizes = fs.readdirSync(flavourDir).filter(f => fs.statSync(path.join(flavourDir, f)).isDirectory());
        
        const subcategorySlug = flavour.toLowerCase().replace(/[\/\s]+/g, '-');

        for (const size of sizes) {
            console.log(`  Size category: ${size}`);
            const sizeDir = path.join(flavourDir, size);
            const files = fs.readdirSync(sizeDir).filter(f => {
                const ext = path.extname(f).toLowerCase();
                return ['.jpg', '.jpeg', '.png', '.webp', '.gif'].includes(ext);
            });

            for (let i = 0; i < files.length; i++) {
                const file = files[i];
                const filePath = path.join(sizeDir, file);
                const mimeType = getMimeType(filePath);
                
                try {
                    const fileBuffer = fs.readFileSync(filePath);
                    const ext = path.extname(file).toLowerCase() || '.jpg';
                    const uniqueFilename = `design-${subcategorySlug}-${Date.now()}-${i}${ext}`;
                    
                    console.log(`    Uploading ${file} to storage...`);
                    const { error: uploadError } = await supabase.storage
                        .from('gallery')
                        .upload(`cakes/${uniqueFilename}`, fileBuffer, {
                            contentType: mimeType,
                            cacheControl: '3600',
                            upsert: false
                        });

                    if (uploadError) {
                        console.error(`    Upload failed: ${uploadError.message}`);
                        continue;
                    }

                    const { data: { publicUrl } } = supabase.storage
                        .from('gallery')
                        .getPublicUrl(`cakes/${uniqueFilename}`);
                        
                    console.log(`    Creating database entry for ${flavour}...`);
                    const { error: dbError } = await supabase
                        .from('gallery_items')
                        .insert([{
                            name: `${flavour} Design`,
                            image_url: publicUrl,
                            category: 'flavours',
                            subcategory: subcategorySlug,
                            is_veg: true,
                            price: 0,
                            weights: [size],
                            description: `Beautiful ${flavour} cake design for size: ${size}.`,
                            images: [publicUrl],
                            is_active: true
                        }]);
                        
                    if (dbError) {
                        console.error(`    DB Insert failed:`, dbError.message);
                    } else {
                        console.log(`    Success: ${flavour} - ${size}`);
                        totalUploaded++;
                    }
                } catch (err) {
                    console.error(`    Error processing ${file}:`, err.message);
                }
            }
        }
    }
    
    console.log(`\nUpload complete! Successfully processed ${totalUploaded} designs.`);
}

uploadImages().catch(console.error);
