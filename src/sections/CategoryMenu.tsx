import { useRef } from 'react';
import { ChevronLeft, ChevronRight, Hash } from 'lucide-react';
import type { Category } from '@/data/types';
import { fixImageUrl } from '@/lib/utils';

interface CategoryMenuProps {
  onCategoryClick: (category: string) => void;
  selectedCategory: string | null;
  categories: Category[];
}

const CategoryMenu = ({ onCategoryClick, selectedCategory, categories }: CategoryMenuProps) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  // Map to simplified display structure
  const displayCategories = categories.map(cat => ({
    id: cat.id,
    name: cat.label,
    icon: Hash, 
    image: fixImageUrl(cat.image) || `https://placehold.co/600x600/e4002b/FFF?text=${encodeURIComponent(cat.label)}`,
    description: 'Explore collection'
  }));

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = direction === 'left' ? -300 : 300;
      scrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  if(!selectedCategory) {
    return (
      <section className="py-12 bg-white" id="categories">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
            <div>
              <h2 className="text-3xl font-bold italic text-[#FF4081]">Our Categories</h2>
              <p className="text-gray-500 mt-2">Find the perfect cake for every occasion</p>
            </div>
            <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto">
              <div className="flex gap-2 shrink-0">
                <button 
                  onClick={() => scroll('left')}
                  className="p-2 rounded-full border border-gray-200 hover:bg-[#FF4081] hover:text-white transition-colors"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button 
                  onClick={() => scroll('right')}
                  className="p-2 rounded-full border border-gray-200 hover:bg-[#FF4081] hover:text-white transition-colors"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
          {/* Desktop Grid */}
          <div className="hidden md:grid grid-cols-4 lg:grid-cols-6 gap-4">
            {displayCategories.map((category) => (
              <button
                key={category.id}
                onClick={() => onCategoryClick(category.id)}
                className="group flex flex-col items-center p-4 rounded-xl border border-gray-100 hover:border-[#FF4081]/20 hover:bg-[#FF4081]/5 transition-all outline-none focus:ring-2 focus:ring-[#FF4081] focus:ring-offset-2"
              >
                <div className="w-full aspect-square mb-4 rounded-lg overflow-hidden relative group-hover:shadow-lg transition-all">
                   <img 
                     src={fixImageUrl(category.image)} 
                     alt={category.name}
                     className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500"
                     loading="lazy"
                     decoding="async"
                   />
                   <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-3">
                     <span className="text-white font-bold text-sm">{category.name}</span>
                   </div>
                </div>
              </button>
            ))}
          </div>

          {/* Mobile Scroll View */}
          <div 
            ref={scrollRef}
            className="flex gap-3 overflow-x-auto scrollbar-hide px-4 -mx-4 pb-4 md:hidden"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {displayCategories.map((category) => (
              <button
                key={category.id}
                onClick={() => onCategoryClick(category.id)}
                className="flex-shrink-0 w-32 flex flex-col items-center"
              >
                <div className="w-24 h-24 rounded-full p-0.5 border-2 border-[#FF4081] mb-3 overflow-hidden">
                   <img 
                     src={fixImageUrl(category.image)} 
                     alt={category.name}
                     className="w-full h-full object-cover rounded-full"
                     loading="lazy"
                     decoding="async"
                   />
                </div>
                <span className="text-xs font-semibold text-center text-gray-800 line-clamp-2">
                  {category.name}
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // Condensed View when sticky or category selected (Mobile specific mostly, or secondary nav)
  return (
    <div className="border-b bg-white sticky top-[60px] z-40 shadow-sm">
       <div className="max-w-7xl mx-auto px-4">
         <div 
            className="flex gap-3 overflow-x-auto scrollbar-hide py-3"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          >
            {displayCategories.map((category) => (
              <button
                key={category.id}
                onClick={() => onCategoryClick(category.id)}
                className={`flex-shrink-0 px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                  selectedCategory === category.id 
                    ? 'bg-[#FF4081] text-white shadow-md' 
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {category.name}
              </button>
            ))}
          </div>
       </div>
    </div>
  );
};

export default CategoryMenu;


