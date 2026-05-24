import { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Filter, Search } from 'lucide-react';
import type { Category, Product } from '@/data/types';
import { cn } from '@/lib/utils';
import type { CakeImage } from '../pages/Home';
import { fixImageUrl } from '../lib/utils';
import { getPaginatedCakes } from '@/lib/api';

interface GalleryProps {
  selectedCategory: string | null;
  initialSubcategory?: string;
  onImageClick: (image: CakeImage) => void;
  onBackToCategories: () => void;
  categories: Category[];
  onOpenOrderForm: () => void;
}

const PAGE_LIMIT = 20;

const Gallery = ({ selectedCategory, initialSubcategory = 'all', onBackToCategories, categories, onOpenOrderForm }: GalleryProps) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);

  const [activeSubcategory, setActiveSubcategory] = useState<string>(initialSubcategory);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    setProducts([]);
    setPage(0);
    setHasMore(true);
    fetchData(0, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedCategory, activeSubcategory, searchQuery]);

  const fetchData = async (pageNum: number, isNewSearch: boolean) => {
    if (!selectedCategory) return;
    
    setLoading(true);
    setError(null);
    try {
      const data = await getPaginatedCakes(
        selectedCategory,
        activeSubcategory,
        pageNum,
        PAGE_LIMIT,
        searchQuery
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
      console.error('Failed to load gallery items', err);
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

  const currentCategoryDisplay = useMemo(() => {
    if (!selectedCategory || selectedCategory === 'home') return null;
    if (selectedCategory === 'all') return { id: 'all', label: 'All Designs', subcategories: [] } as unknown as Category;
    return categories.find(c => c.id === selectedCategory);
  }, [selectedCategory, categories]);

  const filterOptions = useMemo(() => {
    if (!currentCategoryDisplay || currentCategoryDisplay.id === 'all') return [];
    
    const options = [{ id: 'all', label: 'All Designs' }];
    
    currentCategoryDisplay.subcategories.forEach(group => {
      group.items.forEach(item => {
        options.push({ id: item.id, label: item.label });
      });
    });
    
    return options;
  }, [currentCategoryDisplay]);

  if (!selectedCategory) return null;

  return (
    <div className="bg-gray-50 min-h-screen py-8 px-4 md:px-6">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <button 
            onClick={onBackToCategories}
            className="text-[#FF4081] hover:underline mb-2 flex items-center gap-1 font-medium"
          >
            ← Back to All Categories
          </button>
          
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-3xl font-bold italic text-gray-900">
                {currentCategoryDisplay?.label || 'Gallery'}
              </h2>
            </div>
            
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input 
                type="text"
                placeholder="Search designs..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (e.target.value) {
                    setActiveSubcategory('all');
                  }
                }}
                className="pl-10 pr-4 py-2 border border-gray-200 rounded-full w-full md:w-64 focus:outline-none focus:ring-2 focus:ring-[#FF4081] focus:border-transparent"
              />
            </div>
          </div>
        </div>

        {filterOptions.length > 1 && (
          <div className="mb-8 overflow-x-auto pb-4 scrollbar-hide">
            <div className="flex items-center gap-2 min-w-max">
              <Filter className="w-5 h-5 text-gray-400 mr-2" />
              {filterOptions.map((option) => (
                <button
                  key={option.id}
                  onClick={() => setActiveSubcategory(option.id)}
                  className={cn(
                    "px-4 py-1.5 rounded-full text-sm font-medium transition-colors whitespace-nowrap",
                    activeSubcategory === option.id
                      ? "bg-[#FF4081] text-white"
                      : "bg-white text-gray-600 hover:bg-gray-100 border border-gray-200"
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        )}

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
                   <p>Instagram's browser sometimes blocks live updates. Showing limited designs. Open in Chrome/Safari for the full live catalog.</p>
                 </div>
               </div>
            )}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {products.map((product) => (
              <div 
                key={product.id}
                className="group bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all hover:-translate-y-1"
              >
                <Link
                  to={`/cake/${product.id}`}
                  className="block"
                >
                <div className="relative aspect-square overflow-hidden bg-gray-100">
                   <img 
                     src={fixImageUrl(product.image, 400)} 
                     alt={`${product.name} cake`}
                     className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                     loading="lazy"
                     decoding="async"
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
                </Link>
                
                <div className="p-3">
                  <Link to={`/cake/${product.id}`}>
                    <h3 className="font-medium text-gray-900 truncate hover:text-[#FF4081] transition-colors">{product.name}</h3>
                  </Link>
                  <div className="flex items-center justify-between mt-2">
                    {product.price > 0 ? (
                      <span className="text-sm font-bold text-[#FF4081]">₹{product.price}</span>
                    ) : (
                      <span className="text-xs text-gray-400">Price on selection</span>
                    )}
                    <Link
                      to={`/cake/${product.id}`}
                      className="text-xs bg-[#FF4081] text-white px-3 py-1.5 rounded-full font-bold hover:bg-[#F50057] transition-colors shadow-sm"
                    >
                      Order Now
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
          </>
        ) : (
          <div className="text-center py-20 text-gray-500 bg-white rounded-xl border border-dashed border-gray-300">
            <p>No cakes found matching your criteria.</p>
            <button 
              onClick={() => { setActiveSubcategory('all'); setSearchQuery(''); }}
              className="mt-2 text-[#FF4081] hover:underline font-medium"
            >
              Clear filters
            </button>
          </div>
        )}

        {hasMore && products.length > 0 && (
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
        
        {(() => {
          const isInstagram = /Instagram/.test(navigator.userAgent);
          if (isInstagram) {
            return (
              <div className="mt-6 text-center text-sm text-pink-600 font-medium bg-pink-50 p-3 rounded-lg">
                For the best experience and fully loaded designs, please tap the three dots in the top right and select "Open in Browser".
              </div>
            );
          }
          return null;
        })()}

        <div className="mt-12 p-6 bg-gradient-to-r from-green-50 to-emerald-50 rounded-2xl border border-green-100 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="text-center md:text-left">
            <h3 className="text-xl font-bold text-gray-900 mb-2">Can't find what you're looking for?</h3>
            <p className="text-gray-600">We specialize in custom cakes! Send us a photo and we'll bake it for you.</p>
          </div>
          <button
             onClick={onOpenOrderForm}
             className="bg-green-500 text-white px-6 py-3 rounded-xl font-bold hover:bg-green-600 transition-colors shadow-lg flex items-center gap-2"
          >
            <span>Custom Order</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Gallery;
