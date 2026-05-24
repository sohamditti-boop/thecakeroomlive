import { useState, useEffect } from 'react';
import Header from '../sections/Header';
import CategoryMenu from '../sections/CategoryMenu';
import Gallery from '../sections/Gallery';
import GlobalSearchResults from '../sections/GlobalSearchResults';
import AboutSection from '../sections/AboutSection';
import { Search } from 'lucide-react';
import Lightbox from '../components/Lightbox';
import Footer from '../sections/Footer';
import { useCategories } from '../hooks/useCategories';
import { OrderFormModal } from '../components/OrderFormModal';
import { OrderLocationModal } from '../components/OrderLocationModal';
import HowToOrderModal from '../components/HowToOrderModal';
import { UpcomingOccasion } from '../sections/UpcomingOccasion';
import { OrderTypeModal } from '../components/OrderTypeModal';

export interface CakeImage {
  id: string;
  src: string;
  title: string;
  category: string;
  subcategory?: string;
}

function Home() {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>('all');
  const [globalSearch, setGlobalSearch] = useState('');
  const [lightboxImage, setLightboxImage] = useState<CakeImage | null>(null);
  const { categories } = useCategories();
  
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [isOrderTypeModalOpen, setIsOrderTypeModalOpen] = useState(false);
  const [orderInitialImage, setOrderInitialImage] = useState<string | undefined>(undefined);
  
  // Location selection state
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<'barbil' | 'bhubaneswar' | null>(null);

  // How to order state
  const [isHowToOrderOpen, setIsHowToOrderOpen] = useState(false);

  // Scroll to gallery when category is selected
  useEffect(() => {
    if (selectedCategory) {
      const gallerySection = document.getElementById('gallery-section');
      if (gallerySection) {
        gallerySection.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }, [selectedCategory]);

  const handleCategoryClick = (id: string) => {
    if (id === 'home') {
      setSelectedCategory(null);
      setSelectedSubcategory('all');
      return;
    }

    if (id === 'home') {
      setSelectedCategory(null);
      setSelectedSubcategory('all');
      setGlobalSearch('');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    // NEW BEHAVIOR: Always open the modal on any category click, do not load gallery
    setIsOrderTypeModalOpen(true);
  };

  const handleImageClick = (image: CakeImage) => {
    setLightboxImage(image);
  };

  const handleCloseLightbox = () => {
    setLightboxImage(null);
  };

  const handleBackToCategories = () => {
    setSelectedCategory(null);
    setGlobalSearch('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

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

  // Custom categories load in the background, we can show default ones immediately.
  
  return (
    <div className="min-h-screen bg-white">
      <Header onCategoryClick={handleCategoryClick} categories={categories} />
      
      {/* Top Banner Notice */}
      <div className="bg-[#FAF0E6] border-y border-[#E8DCCB] py-3 px-4 shadow-sm">
        <ul className="flex flex-col md:flex-row items-center justify-center gap-2 md:gap-8 text-slate-800 text-sm md:text-base font-medium text-center">
          <li className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-800 block"></span>
            Flavour and size options are in the requirement form
          </li>
          <li className="flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-slate-800 block"></span>
            We can make any design in any flavour
          </li>
        </ul>
      </div>

      <UpcomingOccasion />

      <main className="pb-20 md:pb-0">
        {/* Global Search Bar and Buttons */}
        {!selectedCategory && (
          <div className="max-w-7xl mx-auto px-4 py-4 md:py-6">
            <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
              <div className="relative flex-1 w-full">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input 
                  type="text" 
                  placeholder="Search for cakes, flavours, themes..." 
                  value={globalSearch}
                  onChange={(e) => setGlobalSearch(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 md:py-4 bg-white border border-gray-200 rounded-full focus:outline-none focus:ring-2 focus:ring-[#FF4081] shadow-sm text-sm md:text-base transition-shadow hover:shadow-md"
                />
              </div>
              <div className="flex flex-row w-full sm:w-auto gap-3">
                <button
                  onClick={() => setIsHowToOrderOpen(true)}
                  className="flex-1 sm:flex-none sm:w-auto shrink-0 bg-gradient-to-r from-[#FF4081] to-[#FF7043] hover:from-[#E91E63] hover:to-[#FF5722] text-white px-4 md:px-6 py-3 md:py-4 rounded-full font-bold text-sm md:text-base shadow-lg shadow-pink-200/50 transition-all hover:scale-105 active:scale-95 flex items-center justify-center gap-2"
                >
                  <span className="animate-pulse">✨</span> How To Order?
                </button>
                <button
                  onClick={() => handleOpenOrderModal()}
                  className="flex-1 hidden max-sm:flex shrink-0 border-2 border-[#FF4081] text-[#FF4081] hover:bg-[#FF4081] hover:text-white px-4 py-3 rounded-full font-bold text-[13px] leading-tight text-center shadow-md transition-all hover:scale-105 active:scale-95 items-center justify-center gap-1"
                >
                  Upload Your Own Design
                </button>
              </div>
            </div>
          </div>
        )}

        {globalSearch ? (
          <GlobalSearchResults 
             query={globalSearch} 
             onImageClick={handleImageClick}
             onOpenOrderForm={() => handleOpenOrderModal()}
             onClearSearch={() => setGlobalSearch('')}
          />
        ) : (
          <>
            <CategoryMenu 
              onCategoryClick={handleCategoryClick} 
              selectedCategory={selectedCategory}
              categories={categories}
            />

            <div id="gallery-section">
              <Gallery 
                key={`${selectedCategory}-${selectedSubcategory}`}
                selectedCategory={selectedCategory}
                initialSubcategory={selectedSubcategory}
                onImageClick={handleImageClick}
                onBackToCategories={handleBackToCategories}
                categories={categories}
                onOpenOrderForm={() => handleOpenOrderModal()}
              />
            </div>
            {!selectedCategory && (
              <>
                <AboutSection />
              </>
            )}
          </>
        )}
      </main>
      <Footer onCategoryClick={handleCategoryClick} categories={categories} />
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
      <OrderTypeModal 
        isOpen={isOrderTypeModalOpen}
        onClose={() => setIsOrderTypeModalOpen(false)}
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
      <HowToOrderModal 
        isOpen={isHowToOrderOpen}
        onClose={() => setIsHowToOrderOpen(false)}
      />
    </div>
  );
}

export default Home;

