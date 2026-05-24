import { useState, useEffect } from 'react';
import { searchCakes } from '@/lib/api';
import type { Product } from '@/data/types';
import type { CakeImage } from '../pages/Home';
import { fixImageUrl } from '../lib/utils';

interface GlobalSearchResultsProps {
  query: string;
  onImageClick: (image: CakeImage) => void;
  onOpenOrderForm: () => void;
  onClearSearch: () => void;
}

const PAGE_LIMIT = 20;

const GlobalSearchResults = ({ query, onImageClick, onOpenOrderForm, onClearSearch }: GlobalSearchResultsProps) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);

  useEffect(() => {
    if (!query.trim()) {
      setProducts([]);
      return;
    }
    setProducts([]);
    setPage(0);
    setHasMore(true);
    fetchData(0, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  const fetchData = async (pageNum: number, isNewSearch: boolean) => {
    if (!query.trim()) return;
    
    setLoading(true);
    setError(null);
    try {
      const data = await searchCakes(query, pageNum, PAGE_LIMIT);
      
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
      console.error('Failed to load search results', err);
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

  return (
    <div className="bg-gray-50 min-h-screen py-8 px-4 md:px-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900">
              Search Results
            </h2>
            <p className="text-gray-500 mt-1">
              Results for "{query}"
            </p>
          </div>
          <button 
            onClick={onClearSearch}
            className="text-[#FF4081] hover:underline font-medium text-sm md:text-base self-start md:self-auto"
          >
            Clear Search
          </button>
        </div>

        {/* Product Grid */}
        {error && products.length === 0 ? (
          <div className="text-center py-20 bg-red-50 rounded-xl border border-red-200 px-6">
            <h3 className="text-lg font-bold text-red-800 mb-2">Oops! Couldn't load the cakes</h3>
            <p className="text-red-600 mb-4">{error}</p>
            <p className="text-sm text-gray-700 bg-white p-3 rounded-lg border border-red-100 inline-block">
              Instagram's browser sometimes blocks content. Please tap the three dots (<span className="font-bold text-xl leading-none">⋮</span>) 
              in the top right corner and select <span className="font-bold">"Open in Browser"</span> or <span className="font-bold">"Open in Chrome/Safari"</span>.
            </p>
          </div>
        ) : loading && products.length === 0 ? (
          <div className="flex justify-center items-center py-20">
            <div className="w-12 h-12 border-4 border-gray-100 border-t-[#FF4081] rounded-full animate-spin"></div>
          </div>
        ) : products.length > 0 ? (
          <>
            {error && products.length > 0 && (
               <div className="mb-6 p-4 bg-orange-50 border border-orange-200 rounded-lg text-orange-800 text-sm flex items-start gap-3">
                 <span className="text-lg leading-none mt-0.5">⚠️</span>
                 <div>
                   <p className="font-semibold mb-1">Using offline mode.</p>
                   <p>Instagram's browser sometimes blocks live updates. Showing cached designs. Open in Chrome/Safari for the full live catalog.</p>
                 </div>
               </div>
            )}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {products.map((product) => (
                <div 
                  key={product.id}
                  className="group bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow cursor-pointer"
                  onClick={() => onImageClick({
                    id: product.id,
                    src: fixImageUrl(product.image),
                    title: product.name,
                    category: product.subcategory || product.category || ''
                  })}
                >
                  <div className="relative aspect-square overflow-hidden bg-gray-100">
                     <img 
                       src={fixImageUrl(product.image)} 
                       alt={product.name}
                       className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                       loading="lazy"
                     />
                   
                     {product.tags && product.tags.length > 0 && (
                       <div className="absolute top-2 left-2 flex gap-1 z-10">
                         {product.tags.map(tag => (
                           <span key={tag} className="bg-yellow-400 text-xs font-bold px-2 py-0.5 rounded-full text-black">
                             {tag}
                           </span>
                         ))}
                       </div>
                     )}
                     <div className="absolute top-2 right-2 flex gap-1 z-10">
                        {product.isVeg && (
                          <div className="w-5 h-5 bg-white rounded flex items-center justify-center border border-green-600">
                            <div className="w-2.5 h-2.5 bg-green-600 rounded-full"></div>
                          </div>
                        )}
                     </div>
                  </div>
                  
                  <div className="p-3">
                    <h3 className="font-medium text-gray-900 truncate text-sm md:text-base">{product.name}</h3>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="text-center py-20 text-gray-500 bg-white rounded-xl border border-dashed border-gray-300">
            <p>No cakes found matching "{query}".</p>
            <button 
              onClick={onClearSearch}
              className="mt-2 text-[#FF4081] hover:underline font-medium"
            >
              Back to all categories
            </button>
          </div>
        )}

        {/* Load More */}
        {hasMore && products.length > 0 && (
          <div className="mt-12 text-center">
            <button
              onClick={handleLoadMore}
              disabled={loading}
              className="bg-white border border-gray-200 text-gray-900 px-8 py-3 rounded-full font-semibold hover:bg-gray-50 transition-colors shadow-sm disabled:opacity-50"
            >
              {loading ? 'Loading...' : 'Load More Results'}
            </button>
          </div>
        )}

        {/* WhatsApp CTA */}
        <div className="mt-12 p-6 bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl border border-green-100 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="text-center md:text-left">
            <h3 className="text-lg md:text-xl font-bold text-gray-900 mb-2">Can't find what you're looking for?</h3>
            <p className="text-sm md:text-base text-gray-600">We specialize in custom cakes! Send us a photo and we'll bake it for you.</p>
          </div>
          <button
             onClick={onOpenOrderForm}
             className="w-full md:w-auto bg-green-500 text-white px-6 py-3 rounded-xl font-bold hover:bg-green-600 transition-colors shadow-lg flex items-center justify-center gap-2"
          >
            <span>Custom Order</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default GlobalSearchResults;
