import type { Product } from './types';
import { categories } from './categories';

// Helper to generate a placeholder image with text
const getPlaceholderImage = (text: string) => {
  const encodedText = encodeURIComponent(text);
  // Using a neutral background color (e.g., f5f5f5) and dark text (333)
  return `https://placehold.co/600x600/f5f5f5/333?text=${encodedText}`;
};

const getRandomPrice = () => Math.floor(Math.random() * (1500 - 500) + 500);

// Specific products for certain subcategories
const specificProducts: Record<string, Partial<Product>[]> = {
  'cricket': [
    { 
      name: 'Rohit 45 Blue Jersey Cake', 
      price: 1299, 
      // Blue background for India jersey
      image: 'https://placehold.co/600x600/0074D9/FFFFFF?text=Rohit+45+Jersey', 
      tags: ['Bestseller'] 
    },
    { 
      name: 'Aman Century Pitch Cake', 
      price: 1499, 
      // Green background for Pitch
      image: 'https://placehold.co/600x600/2ECC40/FFFFFF?text=Green+Pitch+110+Not+Out', 
      tags: ['Premium'] 
    },
    { 
      name: 'Virat Kohli Top Performer', 
      price: 1349, 
      // Blue background
      image: 'https://placehold.co/600x600/001f3f/FFFFFF?text=Virat+Top+Performer', 
      tags: ['Trending'] 
    },
    { 
      name: 'Virat 18 Blue Jersey Cake', 
      price: 1399, 
      // Light Blue background
      image: 'https://placehold.co/600x600/7FDBFF/333333?text=Virat+18+Jersey', 
      tags: ['New'] 
    },
    { 
      name: 'Virat Golden Trophy Cake', 
      price: 1599, 
      // Gold/Yellow background
      image: 'https://placehold.co/600x600/FFDC00/333333?text=Golden+Trophy+Cake', 
      tags: ['Exclusive'] 
    },
  ],
  'cricket-theme': [
    { 
      name: 'Rohit 45 Blue Jersey Cake', 
      price: 1299, 
      image: 'https://placehold.co/600x600/0074D9/FFFFFF?text=Rohit+45+Jersey', 
      tags: ['Bestseller'] 
    },
    { 
      name: 'Aman Century Pitch Cake', 
      price: 1499, 
      image: 'https://placehold.co/600x600/2ECC40/FFFFFF?text=Green+Pitch+110+Not+Out', 
      tags: ['Premium'] 
    },
    { 
      name: 'Virat Kohli Top Performer', 
      price: 1349, 
      image: 'https://placehold.co/600x600/001f3f/FFFFFF?text=Virat+Top+Performer', 
      tags: ['Trending'] 
    },
    { 
      name: 'Virat 18 Blue Jersey Cake', 
      price: 1399, 
      image: 'https://placehold.co/600x600/7FDBFF/333333?text=Virat+18+Jersey', 
      tags: ['New'] 
    },
    { 
      name: 'Virat Golden Trophy Cake', 
      price: 1599, 
      image: 'https://placehold.co/600x600/FFDC00/333333?text=Golden+Trophy+Cake', 
      tags: ['Exclusive'] 
    },
  ]
};

const generateProducts = (): Product[] => {
  const products: Product[] = [];
  let globalId = 1;

  categories.forEach((cat) => {
    // If no subcategories (like Custom), update manually or skip
    if (cat.subcategories.length === 0) return;

    cat.subcategories.forEach((group) => {
      group.items.forEach((sub) => {
        
        // Check if we have specific products for this subcategory
        const specificItems = specificProducts[sub.id];
        
        if (specificItems) {
            specificItems.forEach((item) => {
                products.push({
                    id: `prod-${globalId++}`,
                    name: item.name!,
                    price: item.price || getRandomPrice(),
                    originalPrice: (item.price || getRandomPrice()) + 200, // Mock original price
                    image: item.image || getPlaceholderImage(sub.label),
                    category: cat.id,
                    subcategory: sub.id,
                    isVeg: true,
                    tags: item.tags || [],
                });
            });
        } else {
            // Generate 4 products for each subcategory
            for (let i = 1; i <= 4; i++) {
              const price = getRandomPrice();
              const originals = price + Math.floor(Math.random() * 500);
              
              products.push({
                id: `prod-${globalId++}`,
                name: `${sub.label} Design ${i}`,
                price: price,
                originalPrice: originals,
                // Use dynamic placeholder with the subcategory name
                image: getPlaceholderImage(sub.label),
                category: cat.id,
                subcategory: sub.id,
                isVeg: true,
                tags: Math.random() > 0.7 ? ['Bestseller'] : Math.random() > 0.8 ? ['New'] : [],
              });
            }
        }
      });
    });
  });

  return products;
};

export const products: Product[] = generateProducts();
