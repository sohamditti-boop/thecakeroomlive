import { useState, useMemo, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { useCategories } from '@/hooks/useCategories';
import { ChevronLeft } from 'lucide-react';
import Header from '@/sections/Header';
import Footer from '@/sections/Footer';
import Lightbox from '@/components/Lightbox';
import { OrderLocationModal } from '@/components/OrderLocationModal';
import { OrderFormModal } from '@/components/OrderFormModal';
import { fixImageUrl } from '@/lib/utils';
import type { CakeImage } from './Home';
import { getFlavourCakes, getFlavourWeights } from '@/lib/api';
import { usePricing } from '@/context/PricingContext';
import type { Product } from '@/data/types';

const PAGE_LIMIT = 20;

const FlavourDesigns = () => {
  const { flavourId } = useParams<{ flavourId: string }>();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { categories, flavours } = useCategories();
  
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [allAvailableWeights, setAllAvailableWeights] = useState<string[]>([]);
  
  const [lightboxImage, setLightboxImage] = useState<CakeImage | null>(null);
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<'barbil' | 'bhubaneswar' | null>(null);
  const [orderInitialImage, setOrderInitialImage] = useState<string | undefined>(undefined);
  
  const initialSize = searchParams.get('size');
  const [activeWeightFilter, setActiveWeightFilter] = useState<string | null>(initialSize);

  const { location, pricingMap, setLocation } = usePricing();

  const flavourData = useMemo(() => {
      return flavours.find(f => f.id === flavourId);
  }, [flavours, flavourId]);

  const startingPrice = useMemo(() => {
    if (flavourId && location) {
      const pricesMap = pricingMap[flavourId] || {};
      const prices = Object.values(pricesMap);
      if (prices.length > 0) {
        return Math.min(...prices);
      }
    }
    return null;
  }, [flavourId, location, pricingMap]);


  // Ensure window rests at top on load
  useEffect(() => {
      window.scrollTo(0, 0);
  }, [flavourId]);

  // Fetch available weights for this flavour
  useEffect(() => {
    if (!flavourId) return;
    getFlavourWeights(flavourId).then(weights => {
      setAllAvailableWeights(weights);
    }).catch(err => console.error("Could not fetch flavour weights:", err));
  }, [flavourId]);


  // Reset / Refetch when flavour or weight filter changes
  useEffect(() => {
    if (activeWeightFilter === null && allAvailableWeights.length > 0) {
      // If we are just viewing sizes, don't fetch products yet to save data
      // Well, wait. We need products to be empty or don't care.
      setProducts([]);
      return;
    }
    
    setProducts([]);
    setPage(0);
    setHasMore(true);
    fetchData(0, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [flavourId, activeWeightFilter]);

  const fetchData = async (pageNum: number, isNewSearch: boolean) => {
    if (!flavourId || activeWeightFilter === null) return;
    
    setLoading(true);
    setError(null);
    try {
      const data = await getFlavourCakes(
        flavourId,
        activeWeightFilter,
        pageNum,
        PAGE_LIMIT
      );
      
      if (isNewSearch) {
        setProducts(data);
      } else {
        setProducts((prev) => {
           const newIds = new Set(data.map(p => p.id));
           const filteredPrev = prev.filter(p => !newIds.has(p.id));
           return [...filteredPrev, ...data];
        });
      }
      setHasMore(data.length === PAGE_LIMIT);
    } catch (err: unknown) {
      console.error('Failed to load flavour designs', err);
      setError('Failed to fetch');
    } finally {
      setLoading(false);
    }
  };

  const handleLoadMore = () => {
    const nextPage = page + 1;
    setPage(nextPage);
    fetchData(nextPage, false);
  };

  const handleImageClick = (id: string, src: string, name: string) => {
     setLightboxImage({ id, src, title: name, category: 'Flavour', subcategory: flavourData?.name });
  };
  const handleCloseLightbox = () => setLightboxImage(null);

  const handleOpenOrderModal = (imageSrc?: string) => {
    setOrderInitialImage(imageSrc);
    setIsLocationModalOpen(true);
    if (lightboxImage) handleCloseLightbox();
  };


  if (!flavourData) {
      return (
          <div className="min-h-screen bg-gray-50 flex flex-col">
            <Header onCategoryClick={(id) => id === 'home' ? navigate('/') : undefined} categories={categories} />
            <main className="flex-1 flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">Flavour not found</h2>
                    <button onClick={() => navigate('/flavours')} className="text-[#FF4081] hover:underline">Return to flavours</button>
                </div>
            </main>
          </div>
      );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header onCategoryClick={(id) => id === 'home' ? navigate('/') : undefined} categories={categories} />
      
      <main className="flex-1 pb-20 pt-8 px-4 md:px-6">
         <div className="max-w-7xl mx-auto">
             <div className="flex items-center gap-2 mb-6">
                 <button 
                    onClick={() => {
                        if (activeWeightFilter) setActiveWeightFilter(null);
                        else navigate('/flavours');
                    }}
                    className="text-gray-500 hover:text-[#FF4081] flex items-center gap-1 font-medium bg-white px-4 py-2 rounded-full shadow-sm w-fit transition-colors"
                 >
                    <ChevronLeft className="w-4 h-4" /> 
                    {activeWeightFilter ? `Back to Sizes` : 'Back to Flavours'}
                 </button>
                 {activeWeightFilter && flavourData && (
                    <div className="hidden sm:flex items-center gap-2 text-sm font-medium text-gray-500">
                      <span className="text-gray-300">/</span>
                      <span>{flavourData.name}</span>
                      <span className="text-gray-300">/</span>
                      <span className="text-gray-900">{activeWeightFilter}</span>
                    </div>
                 )}
             </div>


             {flavourData && (
                <div className="bg-white rounded-3xl p-6 md:p-10 shadow-sm border border-gray-100 mb-10 flex flex-col md:flex-row items-center gap-8 justify-between">
                    <div>
                        <div className="flex items-center gap-3 mb-2">
                           <span className="bg-pink-100 text-[#FF4081] text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider">{flavourData.group_name}</span>
                        </div>
                        <h1 className="text-3xl md:text-5xl font-bold italic text-gray-900 mb-3">{flavourData.name} Designs</h1>
                        <p className="text-gray-500 text-lg">Browse curated designs crafted specifically for our {flavourData.name.toLowerCase()} cake base.</p>

                    </div>
                </div>
             )}

             {activeWeightFilter === null ? (
                <div className="mt-8">
                     <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">Select a Size</h2>
                     {allAvailableWeights.length > 0 ? (
                         <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            {allAvailableWeights.map(weight => (
                               <button
                                  key={weight}
                                  onClick={() => setActiveWeightFilter(weight)}
                                  className="bg-white hover:bg-[#FFF0F5] border border-gray-100 hover:border-pink-200 p-8 py-12 rounded-3xl shadow-sm hover:shadow-md transition-all flex flex-col items-center justify-center gap-4 group cursor-pointer"
                               >
                                  <div className="text-5xl group-hover:scale-110 transition-transform">🎂</div>
                                  <span className="font-bold text-gray-900 text-lg md:text-xl text-center">{weight}</span>
                               </button>
                            ))}
                         </div>
                     ) : (
                         <div className="text-center py-16 bg-white rounded-3xl border border-dashed border-gray-300">
                             <p className="text-gray-500">No active sizes found for this flavour.</p>
                         </div>
                     )}
                </div>
             ) : (
                <>
                   {error ? (
                     <div className="text-center py-24 bg-red-50 rounded-3xl border border-red-200">
                         <h3 className="text-xl font-bold text-red-900 mb-2">Oops, connection error</h3>
                         <p className="text-red-700 max-w-sm mx-auto mb-6">Instagram's browser sometimes blocks requests. Open in Chrome/Safari.</p>
                     </div>
                   ) : loading && products.length === 0 ? (
                     <div className="flex justify-center py-20">
                         <div className="w-10 h-10 border-4 border-gray-200 border-t-[#FF4081] rounded-full animate-spin"></div>
                     </div>
                   ) : products.length > 0 ? (
                       <>
                         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mt-8">
                             {products.map(design => (
                                 <div key={design.id} className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all border border-gray-100 flex flex-col group">
                                     <div 
                                        className="relative aspect-square cursor-pointer overflow-hidden bg-gray-100"
                                        onClick={() => handleImageClick(design.id, fixImageUrl(design.image), design.name)}
                                     >
                                        <img 
                                          src={fixImageUrl(design.image)} 
                                          alt={design.name} 
                                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                                        />
                                        {design.isVeg && (
                                          <div className="absolute top-3 right-3 w-6 h-6 bg-white/90 backdrop-blur-sm rounded flex items-center justify-center border border-green-600 shadow-sm z-10">
                                              <div className="w-3 h-3 bg-green-600 rounded-full"></div>
                                          </div>
                                        )}
                                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center z-0">
                                            <span className="text-white font-medium bg-black/50 px-4 py-2 rounded-full backdrop-blur-md">View Full Image</span>
                                        </div>
                                     </div>
                                     <div className="p-5 flex flex-col flex-1">
                                         <h3 className="font-bold text-gray-900 text-lg mb-2">{design.name}</h3>
                                         {design.description && (
                                             <p className="text-sm text-gray-500 mb-4 line-clamp-2">{design.description}</p>
                                         )}
                                         {design.weights && design.weights.length > 0 && (
                                             <div className="flex flex-wrap gap-1 mb-4">
                                                 {design.weights.map(w => (
                                                     <span key={w} className="text-[10px] uppercase tracking-wider font-bold bg-gray-100 text-gray-600 px-2 py-1 rounded">{w}</span>
                                                 ))}
                                             </div>
                                         )}
                                         
                                         <div className="mt-auto pt-4 border-t border-gray-100 flex items-center justify-between">
                                             <div>
                                                 <p className="text-xs text-gray-400 font-medium">Starting at</p>
                                                 <p className="text-lg font-black text-[#FF4081]">₹{design.price || startingPrice || flavourData?.base_price}</p>
                                             </div>
                                             <button 
                                                onClick={() => handleOpenOrderModal(fixImageUrl(design.image))}
                                                className="bg-gray-900 hover:bg-[#FF4081] text-white px-5 py-2.5 rounded-xl font-bold text-sm transition-colors shadow-sm"
                                             >
                                                 Quick Order
                                             </button>
                                         </div>
                                     </div>
                                 </div>
                             ))}
                         </div>
                         
                         {hasMore && (
                            <div className="mt-12 text-center">
                               <button
                                 onClick={handleLoadMore}
                                 disabled={loading}
                                 className="bg-white border border-gray-200 text-gray-900 px-8 py-3 rounded-full font-semibold hover:bg-gray-50 transition-colors shadow-sm disabled:opacity-50"
                               >
                                 {loading ? 'Loading...' : 'Load More Designs'}
                               </button>
                            </div>
                         )}
                       </>
                   ) : (
                       <div className="text-center py-24 bg-white rounded-3xl border border-dashed border-gray-300">
                           <div className="text-6xl mb-4">🎂</div>
                           <h3 className="text-xl font-bold text-gray-900 mb-2">No designs found</h3>
                           <p className="text-gray-500 max-w-sm mx-auto mb-6">We're currently whipping up new designs for this flavour. Check back soon!</p>
                           <button 
                               onClick={() => handleOpenOrderModal()}
                               className="bg-[#FF4081] text-white font-bold py-3 px-8 rounded-full shadow-lg hover:shadow-xl hover:-translate-y-0.5 transition-all"
                           >
                               Order a Custom Design
                           </button>
                       </div>
                   )}
                </>
             )}
         </div>
      </main>

      <Footer onCategoryClick={(id) => id === 'home' ? navigate('/') : undefined} categories={categories} />

      <Lightbox 
        image={lightboxImage}
        onClose={handleCloseLightbox}
        onOrderDesign={() => handleOpenOrderModal(lightboxImage?.src)}
      />
      
      <OrderLocationModal 
        isOpen={isLocationModalOpen}
        onClose={() => setIsLocationModalOpen(false)}
        onSelectLocation={loc => {
          setLocation(loc);
          setSelectedLocation(loc as 'barbil' | 'bhubaneswar');
          setIsLocationModalOpen(false);
          setIsOrderModalOpen(true);
        }}
      />
      
      <OrderFormModal 
        isOpen={isOrderModalOpen}
        onClose={() => {
          setIsOrderModalOpen(false);
          setOrderInitialImage(undefined);
          setSelectedLocation(null);
        }}
        initialImageSrc={orderInitialImage}
        location={selectedLocation || (location as 'barbil' | 'bhubaneswar')}
      />
    </div>
  );
};

export default FlavourDesigns;
