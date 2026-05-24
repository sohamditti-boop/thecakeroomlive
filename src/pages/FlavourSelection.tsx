import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCategories } from '@/hooks/useCategories';
import { ChevronLeft, Search, Star, X, ChevronRight, CakeSlice } from 'lucide-react';
import Header from '@/sections/Header';
import Footer from '@/sections/Footer';
import pricingData from '@/data/pricing-data.json';

// Standard mapping for size details
const SIZE_DETAILS: Record<string, { title: string, desc: string }> = {
  bento: { title: 'Bento Cake', desc: 'Small, cute cake for 1-2 people' },
  mini: { title: 'Mini Cake (300g)', desc: 'Perfect size for 2-3 people' },
  half_kg: { title: '1/2 Kg Cake', desc: 'Standard celebration cake' },
  one_kg: { title: '1 Kg Cake', desc: 'Perfect for larger gatherings' }
};

const FLAVOUR_GROUPS = Object.keys(pricingData.categories);

const FlavourSelection = () => {
  const navigate = useNavigate();
  const { categories } = useCategories();
  const [searchQuery, setSearchQuery] = useState('');
  
  // Modal State
  const [selectedFlavour, setSelectedFlavour] = useState<{name: string, group_name: string} | null>(null);

  // Get location
  const location = useMemo(() => {
    try {
      return (localStorage.getItem('cakeroom_location') as string) || 'barbil';
    } catch {
      return 'barbil';
    }
  }, []);

  // Use all active flavours from JSON, filtering only by search query
  const allFlavours = useMemo(() => {
    const list: {name: string, group_name: string, is_popular?: boolean}[] = [];
    Object.entries(pricingData.categories).forEach(([groupName, flavours]) => {
      Object.keys(flavours).forEach(name => {
        if (!searchQuery || name.toLowerCase().includes(searchQuery.toLowerCase())) {
          list.push({ name, group_name: groupName });
        }
      });
    });
    return list;
  }, [searchQuery]);

  // Group the filtered results
  const groupedFlavours = useMemo(() => {
    const groups: Record<string, {name: string, group_name: string, is_popular?: boolean}[]> = {};
    FLAVOUR_GROUPS.forEach(g => groups[g] = []);
    
    allFlavours.forEach(f => {
      if (!groups[f.group_name]) groups[f.group_name] = [];
      groups[f.group_name].push(f);
    });
    
    return groups;
  }, [allFlavours]);

  const getFlavorEmoji = (name: string) => {
    const n = name.toLowerCase();
    if (n.includes('chocolate') || n.includes('choco')) return '🍫';
    if (n.includes('strawberry')) return '🍓';
    if (n.includes('vanilla')) return '🍦';
    if (n.includes('red velvet')) return '🍰';
    if (n.includes('pineapple')) return '🍍';
    if (n.includes('fruit')) return '🍎';
    if (n.includes('blueberry')) return '🫐';
    if (n.includes('butterscotch')) return '🍯';
    if (n.includes('coffee') || n.includes('caffine')) return '☕';
    if (n.includes('mango')) return '🥭';
    if (n.includes('black forest')) return '🎂';
    if (n.includes('white forest')) return '🍰';
    return '🧁';
  };

  const activeGroups = FLAVOUR_GROUPS.filter(g => groupedFlavours[g] && groupedFlavours[g].length > 0);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header onCategoryClick={(id) => id === 'home' ? navigate('/') : undefined} categories={categories} />
      
      <main className="flex-1 pb-20 pt-8 px-4 md:px-6">
         <div className="max-w-7xl mx-auto">
             <button 
                onClick={() => navigate('/')}
                className="text-gray-500 hover:text-[#FF4081] mb-6 flex items-center gap-1 font-medium bg-white px-4 py-2 rounded-full shadow-sm w-fit transition-colors"
             >
                <ChevronLeft className="w-5 h-5" /> Back to Home
             </button>

             <div className="text-center mb-10">
                 <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-gray-900 mb-4 font-serif italic">Our Premium Flavours</h1>
                 <p className="text-gray-500 text-lg max-w-2xl mx-auto">Discover our handcrafted cake flavours. From everyday classics to exotic specialities, pick your perfect match!</p>
             </div>

             <div className="max-w-xl mx-auto mb-12 relative group z-10">
                 <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5 group-focus-within:text-[#FF4081] transition-colors" />
                 <input 
                    type="text" 
                    placeholder="Search flavours (e.g. Chocolate, Vanilla)..." 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 bg-white border border-gray-200 rounded-full focus:outline-none focus:ring-2 focus:ring-[#FF4081] focus:border-transparent shadow-sm text-base transition-all hover:shadow-md"
                 />
             </div>

             {/* Dynamic Grouped Flavours Rendering */}
             <div className="space-y-16">
               {activeGroups.map(groupName => (
                 <section key={groupName}>
                   <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-6 flex items-center gap-3">
                     {groupName}
                     <div className="h-px bg-gray-200 flex-1 ml-4 hidden md:block"></div>
                   </h2>
                   
                   <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                       {groupedFlavours[groupName].map(flavour => (
                           <div 
                               key={flavour.name} 
                               onClick={() => setSelectedFlavour(flavour)}
                               className="bg-white rounded-[12px] p-4 shadow-[0_4px_10px_rgba(0,0,0,0.05)] hover:shadow-xl transition-all duration-300 hover:-translate-y-1 border border-gray-100 cursor-pointer flex flex-col h-full group relative overflow-hidden"
                           >
                               {/* Popular Badge */}
                               {flavour.is_popular && (
                                  <div className="absolute top-3 right-3 bg-gradient-to-r from-amber-400 to-orange-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-md flex items-center gap-1 z-10">
                                     <Star className="w-2.5 h-2.5 fill-white" /> Popular
                                  </div>
                               )}

                               <div className="flex-1 flex flex-col pt-2">
                                 <h3 className="font-bold text-gray-900 text-xl mb-6 line-clamp-2 leading-tight flex items-center gap-2">
                                     <span className="text-2xl shrink-0 group-hover:scale-110 transition-transform duration-300">{getFlavorEmoji(flavour.name)}</span>
                                     {flavour.name}
                                 </h3>
                                 <button className="w-full py-2.5 bg-pink-50/50 hover:bg-[#FF4081] hover:text-white text-gray-700 text-sm font-bold rounded-lg transition-all duration-300 flex items-center justify-center gap-2 mt-auto border border-pink-100/50 hover:border-[#FF4081] group-hover:shadow-sm">
                                     View Options <ChevronRight className="w-4 h-4" />
                                 </button>
                               </div>
                           </div>
                       ))}
                   </div>
                 </section>
               ))}
             </div>

             {allFlavours.length === 0 && (
                 <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-gray-300 mt-8">
                     <p className="text-gray-500 mb-3 text-lg">No flavours found matching "{searchQuery}"</p>
                     <button onClick={() => setSearchQuery('')} className="text-[#FF4081] font-bold hover:underline px-6 py-2 bg-pink-50 rounded-full">
                        Clear search
                     </button>
                 </div>
             )}
         </div>
      </main>

      {/* Cake Type Selection Modal */}
      {selectedFlavour && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm transition-opacity">
          <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="px-6 py-5 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
              <div>
                <h3 className="text-xs font-bold text-[#FF4081] uppercase tracking-wider mb-1">Choose Your Cake Type</h3>
                <h2 className="text-2xl sm:text-3xl font-bold text-gray-900">{selectedFlavour.name}</h2>
              </div>
              <button 
                onClick={() => setSelectedFlavour(null)} 
                className="p-2 bg-white rounded-full text-gray-400 hover:text-gray-600 hover:bg-gray-100 border border-gray-200 shadow-sm transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Modal Body - Sizes Grid */}
            <div className="p-6 overflow-y-auto bg-gray-50/30">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                
                {/* Dynamically render sizes that have a price in the current location */}
                {['bento', 'mini', 'half_kg', 'one_kg'].map(sizeKey => {
                   const flavourGroup = pricingData.categories[selectedFlavour.group_name as keyof typeof pricingData.categories];
                   // @ts-expect-error - dynamic indexing of JSON
                   const flavourPrices = flavourGroup[selectedFlavour.name];
                   const locPrices = flavourPrices[location as keyof typeof flavourPrices] || {};
                   const price = locPrices[sizeKey as keyof typeof locPrices];
                   
                   // Only render if this size pricing exists and is greater than 0
                   if (!price || price <= 0) return null;

                   const details = SIZE_DETAILS[sizeKey];

                   return (
                     <div 
                       key={sizeKey}
                       className="bg-white border-2 border-gray-100 rounded-2xl p-5 hover:border-[#FF4081] hover:shadow-lg transition-all cursor-pointer flex flex-col group relative overflow-hidden"
                       onClick={() => navigate(`/cake/custom?flavour=${selectedFlavour.name}&size=${sizeKey}`)}
                     >
                       <div className="absolute -right-4 -top-4 w-20 h-20 bg-pink-50 rounded-full group-hover:scale-150 transition-transform duration-500 ease-out z-0"></div>
                       
                       <div className="relative z-10 flex flex-col h-full">
                         <div className="w-12 h-12 bg-pink-100 text-[#FF4081] rounded-xl flex items-center justify-center mb-4 shadow-sm group-hover:bg-[#FF4081] group-hover:text-white transition-colors">
                           <CakeSlice className="w-6 h-6" />
                         </div>
                         <h4 className="text-xl font-bold text-gray-900 mb-1">{details.title}</h4>
                         <p className="text-sm text-gray-500 mb-4 flex-1">{details.desc}</p>
                         
                         <div className="border-t border-gray-100 pt-4 flex items-center justify-between mt-auto">
                           <div>
                             <p className="text-xs text-gray-400 font-medium mb-0.5">Price</p>
                             <p className="text-lg font-black text-[#FF4081]">₹{price}</p>
                           </div>
                           <button className="bg-gray-900 text-white px-4 py-2 rounded-lg text-sm font-bold group-hover:bg-[#FF4081] transition-colors shadow-sm">
                             Select
                           </button>
                         </div>
                       </div>
                     </div>
                   );
                })}

                {/* Hardcoded Multi-tier option if requested, or we rely purely on DB sizes? 
                    The prompt said: "Multi-Tier Cake... Price: ₹1500+ ... Description: Custom premium cakes for events"
                    Let's strictly include it as a generic premium card that routes to /special-designs or similar. 
                */}
                <div 
                  className="bg-gradient-to-br from-gray-900 to-gray-800 border-2 border-gray-800 rounded-2xl p-5 hover:shadow-2xl hover:shadow-gray-900/20 transition-all cursor-pointer flex flex-col group relative overflow-hidden"
                  onClick={() => navigate(`/special-designs`)}
                >
                  <div className="relative z-10 flex flex-col h-full">
                    <div className="w-12 h-12 bg-gray-800 text-amber-400 border border-gray-700 rounded-xl flex items-center justify-center mb-4 shadow-sm">
                      <Star className="w-6 h-6 fill-amber-400" />
                    </div>
                    <h4 className="text-xl font-bold text-white mb-1">Multi-Tier Cake</h4>
                    <p className="text-sm text-gray-400 mb-4 flex-1">Custom premium tiered cakes for special events and grand celebrations.</p>
                    
                    <div className="border-t border-gray-700 pt-4 flex items-center justify-between mt-auto">
                      <div>
                        <p className="text-xs text-gray-500 font-medium mb-0.5">Starting Price</p>
                        <p className="text-lg font-black text-amber-400">₹1500+</p>
                      </div>
                      <button className="bg-white text-gray-900 px-4 py-2 rounded-lg text-sm font-bold group-hover:bg-amber-400 transition-colors shadow-sm">
                        View Designs
                      </button>
                    </div>
                  </div>
                </div>

              </div>
            </div>
          </div>
        </div>
      )}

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

export default FlavourSelection;
