import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCategories } from '@/hooks/useCategories';
import { ChevronLeft } from 'lucide-react';
import Header from '@/sections/Header';
import Footer from '@/sections/Footer';
import Gallery from '@/sections/Gallery';
import type { CakeImage } from './Home';
import Lightbox from '@/components/Lightbox';
import { OrderLocationModal } from '@/components/OrderLocationModal';
import { OrderFormModal } from '@/components/OrderFormModal';
import { fixImageUrl } from '@/lib/utils';

const ThemeCakes = () => {
  const navigate = useNavigate();
  const { categories } = useCategories();
  
  // Local state similar to Home but dedicated to themes
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>('all');
  const [lightboxImage, setLightboxImage] = useState<CakeImage | null>(null);

  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<'barbil' | 'bhubaneswar' | null>(null);
  const [orderInitialImage, setOrderInitialImage] = useState<string | undefined>(undefined);

  // We only want theme-related categories (e.g. Birthday, Anniversary, Theme Cakes, Occasions)
  // Let's exclude 'cakes' (By Flavour/Type) since this is the Themes flow.
  const themeCategories = useMemo(() => {
    return categories.filter(c => c.id !== 'cakes');
  }, [categories]);

  const handleCategoryClick = (id: string) => {
      // Find parent category for the subcategory
      let parentCategory = null;
      for (const cat of themeCategories) {
        if (cat.id === id) {
           setSelectedCategory(id);
           setSelectedSubcategory('all');
           return;
        }
        for (const sub of cat.subcategories) {
          if (sub.items.some(item => item.id === id)) {
            parentCategory = cat.id;
            break;
          }
        }
        if (parentCategory) break;
      }
  
      if (parentCategory) {
        setSelectedCategory(parentCategory);
        setSelectedSubcategory(id);
      } else {
        setSelectedCategory(id);
        setSelectedSubcategory('all');
      }

      setTimeout(() => {
         document.getElementById('theme-gallery')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
  };

  const handleImageClick = (image: CakeImage) => setLightboxImage(image);
  const handleCloseLightbox = () => setLightboxImage(null);

  const handleOpenOrderModal = (imageSrc?: string) => {
    setOrderInitialImage(imageSrc);
    setIsLocationModalOpen(true);
    if (lightboxImage) handleCloseLightbox();
  };

  const handleLocationSelect = (location: 'barbil' | 'bhubaneswar') => {
    setSelectedLocation(location);
    setIsLocationModalOpen(false);
    setIsOrderModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header onCategoryClick={(id) => id === 'home' ? navigate('/') : handleCategoryClick(id)} categories={categories} />
      
      <main className="flex-1 pb-20 pt-8 px-4 md:px-6">
         <div className="max-w-7xl mx-auto">
             <button 
                onClick={() => navigate('/')}
                className="text-gray-500 hover:text-[#FF4081] mb-6 flex items-center gap-1 font-medium bg-white px-4 py-2 rounded-full shadow-sm w-fit"
             >
                <ChevronLeft className="w-4 h-4" /> Back to Home
             </button>

             <div className="text-center mb-10">
                 <h1 className="text-4xl md:text-5xl font-bold italic text-gray-900 mb-4">Order By Theme</h1>
                 <p className="text-gray-500 text-lg max-w-2xl mx-auto">Discover the perfect cake design for birthdays, anniversaries, kids, and special milestones.</p>
             </div>

             {!selectedCategory && (
                 <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6 mb-12">
                     <div 
                       onClick={() => {
                           setSelectedCategory('all');
                           setSelectedSubcategory('all');
                           setTimeout(() => {
                             document.getElementById('theme-gallery')?.scrollIntoView({ behavior: 'smooth' });
                           }, 100);
                       }}
                       className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all cursor-pointer group border border-gray-100"
                     >
                         <div className="aspect-[4/3] overflow-hidden relative flex items-center justify-center bg-pink-50 hover:bg-pink-100/50 transition-colors">
                             <div className="text-center group-hover:scale-105 transition-transform duration-500 p-4">
                                 <span className="text-5xl drop-shadow-sm mb-2 block">✨</span>
                                 <h3 className="text-pink-600 font-bold text-xl">All Designs</h3>
                                 <p className="text-pink-500 text-sm font-medium mt-1">Explore our full collection →</p>
                             </div>
                         </div>
                     </div>
                     {themeCategories.map(cat => (
                         <div 
                           key={cat.id} 
                           onClick={() => handleCategoryClick(cat.id)}
                           className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all cursor-pointer group border border-gray-100"
                         >
                             <div className="aspect-[4/3] overflow-hidden relative">
                                 <img 
                                     src={fixImageUrl(cat.image || '')} 
                                     alt={cat.label} 
                                     className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                                 />
                                 <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent flex flex-col justify-end p-4">
                                     <h3 className="text-white font-bold text-xl">{cat.label}</h3>
                                     <p className="text-pink-200 text-sm font-medium mt-1 group-hover:text-white transition-colors">Explore designs →</p>
                                 </div>
                             </div>
                             {cat.subcategories.length > 0 && (
                                 <div className="p-4 bg-white hidden md:block border-t border-gray-50">
                                     <div className="flex flex-wrap gap-2 max-h-16 overflow-hidden">
                                         {cat.subcategories.flatMap(g => g.items).slice(0, 5).map(item => (
                                             <span key={item.id} className="text-xs bg-gray-50 text-gray-600 px-2 py-1 rounded-md border border-gray-100 whitespace-nowrap">
                                                 {item.label}
                                             </span>
                                         ))}
                                         {cat.subcategories.flatMap(g => g.items).length > 5 && (
                                             <span className="text-xs bg-pink-50 text-pink-600 px-2 py-1 rounded-md font-medium whitespace-nowrap">
                                                 +{cat.subcategories.flatMap(g => g.items).length - 5} more
                                             </span>
                                         )}
                                     </div>
                                 </div>
                             )}
                         </div>
                     ))}
                 </div>
             )}

             {/* Gallery View for a Selected Theme */}
             {selectedCategory && (
                 <div id="theme-gallery" className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
                     <Gallery 
                        key={`${selectedCategory}-${selectedSubcategory}`}
                        selectedCategory={selectedCategory}
                        initialSubcategory={selectedSubcategory}
                        onImageClick={handleImageClick}
                        onBackToCategories={() => setSelectedCategory(null)}
                        categories={categories}
                        onOpenOrderForm={() => handleOpenOrderModal()}
                      />
                 </div>
             )}
         </div>
      </main>

      <Footer onCategoryClick={(id) => id === 'home' ? navigate('/') : handleCategoryClick(id)} categories={categories} />
      
      <Lightbox 
        image={lightboxImage}
        onClose={handleCloseLightbox}
        onOrderDesign={() => handleOpenOrderModal(lightboxImage?.src)}
      />
      
      <OrderLocationModal 
        isOpen={isLocationModalOpen}
        onClose={() => setIsLocationModalOpen(false)}
        onSelectLocation={handleLocationSelect}
      />
      
      <OrderFormModal 
        isOpen={isOrderModalOpen}
        onClose={() => {
          setIsOrderModalOpen(false);
          setOrderInitialImage(undefined);
          setSelectedLocation(null);
        }}
        initialImageSrc={orderInitialImage}
        location={selectedLocation}
      />
    </div>
  );
};

export default ThemeCakes;
