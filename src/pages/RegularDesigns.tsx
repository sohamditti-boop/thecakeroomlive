import { useState, useMemo, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useCategories } from '@/hooks/useCategories';
import { ChevronLeft, Sparkles } from 'lucide-react';
import Header from '@/sections/Header';
import Footer from '@/sections/Footer';
import { fixImageUrl } from '@/lib/utils';
import { getPaginatedCakes } from '@/lib/api';
import type { Product } from '@/data/types';

const PAGE_LIMIT = 20;

const REGULAR_GROUPS: Record<string, { title: string, desc: string, emoji: string }> = {
  'bento-mini': { title: 'Bento & Mini', desc: 'Browse our collection of small & personal cakes.', emoji: '🧁' },
  'half-and-one': { title: 'Half Kg & 1 Kg', desc: 'Browse our collection of half kg and 1 kg cakes.', emoji: '🍰' },
  'standard': { title: '1 Kg & 1.5 Kg', desc: 'Browse our collection of standard celebration cakes.', emoji: '🎂' },
  'multi-tier': { title: 'Multi-tier Cakes', desc: 'Browse our collection of premium custom tiered cakes.', emoji: '👑' }
};

const RegularDesigns = () => {
  const { groupId } = useParams<{ groupId: string }>();
  const navigate = useNavigate();
  const { categories } = useCategories();
  
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);

  const groupInfo = useMemo(() => {
    return groupId ? REGULAR_GROUPS[groupId] : null;
  }, [groupId]);

  // Ensure window rests at top on load
  useEffect(() => {
      window.scrollTo(0, 0);
  }, [groupId]);

  // Reset / Refetch when group changes
  useEffect(() => {
    setProducts([]);
    setPage(0);
    setHasMore(true);
    fetchData(0, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [groupId]);

  const fetchData = async (pageNum: number, isNewSearch: boolean) => {
    if (!groupId) return;
    
    setLoading(true);
    setError(null);
    try {
      const data = await getPaginatedCakes(
        'regular-designs',
        groupId,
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
      console.error('Failed to load regular designs', err);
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

  if (!groupInfo) {
      return (
          <div className="min-h-screen bg-gray-50 flex flex-col">
            <Header onCategoryClick={(id) => id === 'home' ? navigate('/') : undefined} categories={categories} />
            <main className="flex-1 flex items-center justify-center">
                <div className="text-center">
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">Category not found</h2>
                    <button onClick={() => navigate('/regular')} className="text-[#FF4081] hover:underline">Return to categories</button>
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
             <button 
                onClick={() => navigate('/regular')}
                className="text-gray-500 hover:text-[#FF4081] mb-8 flex items-center gap-1 font-medium bg-white px-5 py-2.5 rounded-full shadow-sm w-fit transition-all hover:shadow-md"
             >
                <ChevronLeft className="w-5 h-5" /> Back to Categories
             </button>

             <div className="bg-white rounded-3xl p-8 md:p-12 shadow-sm border border-gray-100 mb-12 flex flex-col md:flex-row items-center gap-8 justify-between relative overflow-hidden">
                <div className="absolute -right-12 -top-12 w-48 h-48 bg-pink-50 rounded-full opacity-50 z-0"></div>
                <div className="relative z-10">
                    <div className="flex items-center gap-3 mb-4">
                        <span className="text-4xl">{groupInfo.emoji}</span>
                        <h1 className="text-3xl md:text-5xl font-black text-gray-900 tracking-tight">{groupInfo.title} Designs</h1>
                    </div>
                    <p className="text-gray-500 text-xl font-medium max-w-xl">{groupInfo.desc}</p>
                </div>
             </div>

             {error ? (
                <div className="text-center py-24 bg-red-50 rounded-3xl border border-red-200">
                    <h3 className="text-xl font-bold text-red-900 mb-2">Oops, connection error</h3>
                    <p className="text-red-700 max-w-sm mx-auto mb-6">Failed to load designs. Please check your internet connection.</p>
                    <button onClick={() => fetchData(0, true)} className="bg-red-600 text-white px-8 py-3 rounded-full font-bold hover:bg-red-700 transition-colors">
                        Retry Loading
                    </button>
                </div>
             ) : loading && products.length === 0 ? (
                <div className="flex justify-center py-40">
                    <div className="w-12 h-12 border-4 border-gray-100 border-t-[#FF4081] rounded-full animate-spin"></div>
                </div>
             ) : products.length > 0 ? (
                <>
                   <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                       {products.map(design => (
                           <div 
                              key={design.id} 
                              onClick={() => navigate(`/cake/${design.id}`)}
                              className="bg-white rounded-[24px] overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-500 border border-gray-100 flex flex-col group cursor-pointer hover:-translate-y-2"
                           >
                               <div className="relative aspect-square overflow-hidden bg-gray-100">
                                  <img 
                                    src={fixImageUrl(design.image)} 
                                    alt={design.name} 
                                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" 
                                    loading="lazy"
                                  />
                                  {design.isVeg && (
                                    <div className="absolute top-4 right-4 w-7 h-7 bg-white/90 backdrop-blur-sm rounded-lg flex items-center justify-center border border-green-600 shadow-sm z-10">
                                        <div className="w-3 h-3 bg-green-600 rounded-full"></div>
                                    </div>
                                  )}
                                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-6">
                                      <span className="text-white font-bold bg-white/20 backdrop-blur-md px-5 py-2.5 rounded-xl border border-white/30 w-full text-center">View Details</span>
                                  </div>
                               </div>
                               <div className="p-6 flex flex-col flex-1">
                                   <h3 className="font-bold text-gray-900 text-xl mb-2 line-clamp-1">{design.name}</h3>
                                   <div className="flex items-center gap-2 mt-auto">
                                      <Sparkles className="w-4 h-4 text-amber-400" />
                                      <span className="text-sm font-medium text-gray-500 italic">Handcrafted with love</span>
                                   </div>
                               </div>
                           </div>
                       ))}
                   </div>
                   
                   {hasMore && (
                       <div className="mt-16 text-center">
                           <button 
                              onClick={handleLoadMore} 
                              disabled={loading}
                              className="px-10 py-4 bg-white border-2 border-gray-100 rounded-full font-black text-gray-900 hover:border-[#FF4081] hover:text-[#FF4081] transition-all disabled:opacity-50 shadow-sm hover:shadow-md"
                           >
                               {loading ? 'Loading...' : 'Load More Designs'}
                           </button>
                       </div>
                   )}
                </>
             ) : (
                <div className="text-center py-32 bg-white rounded-[40px] border-2 border-dashed border-gray-200">
                    <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto mb-6 text-4xl">🔎</div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">No designs found</h3>
                    <p className="text-gray-500 text-lg mb-8">We haven't uploaded any designs in this category yet.</p>
                    <button onClick={() => navigate('/regular')} className="bg-gray-900 text-white px-8 py-3 rounded-full font-bold hover:bg-gray-800 transition-colors shadow-lg">
                       Back to Categories
                    </button>
                </div>
             )}
         </div>
      </main>

      <Footer 
        onCategoryClick={(id) => {
          if (id === 'home') navigate('/');
          else {
            navigate('/');
            setTimeout(() => {
              const el = document.getElementById('categories');
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            }, 100);
          }
        }} 
        categories={categories} 
      />
    </div>
  );
};

export default RegularDesigns;
