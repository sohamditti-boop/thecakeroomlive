import { useState, useEffect } from 'react';
import { X, Sparkles, Plus, Minus, Check } from 'lucide-react';
import { db } from '@/lib/firebase';
import { collection, getDocs, query, where, orderBy } from 'firebase/firestore';
import { fixImageUrl } from '../lib/utils';
import type { Decorative } from '@/data/types';
import { cn } from '@/lib/utils';

export interface SelectedDecorative {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

interface DecorativesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onContinue: (items: SelectedDecorative[]) => void;
  occasion?: string;
}

export const DecorativesModal = ({ isOpen, onClose, onContinue, occasion }: DecorativesModalProps) => {
  const [decoratives, setDecoratives] = useState<Decorative[]>([]);
  const [loading, setLoading] = useState(true);
  
  // State to track user selections. key is item ID.
  const [selections, setSelections] = useState<Record<string, { quantity: number; selectedPrice?: number }>>({});

  useEffect(() => {
    if (isOpen) {
      fetchDecoratives();
    }
  }, [isOpen]);

  const fetchDecoratives = async () => {
    try {
      setLoading(true);
      const q = query(
        collection(db, 'decoratives'), 
        where('is_active', '==', true), 
        orderBy('created_at', 'asc')
      );
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

      setDecoratives(data as Decorative[] || []);
    } catch (error) {
      console.error('Error fetching active decoratives:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleQuantityChange = (id: string, delta: number, type: 'fixed' | 'range') => {
    setSelections(prev => {
      const current = prev[id] || { quantity: 0 };
      
      // For range types, they must select a price first before tweaking quantity
      if (type === 'range' && !current.selectedPrice && delta > 0) {
        return prev;
      }
      
      const newQuantity = Math.max(0, current.quantity + delta);
      
      if (newQuantity === 0) {
        const newState = { ...prev };
        delete newState[id];
        return newState;
      }
      
      return {
        ...prev,
        [id]: {
          ...current,
          quantity: newQuantity
        }
      };
    });
  };

  const handlePriceSelect = (id: string, price: number) => {
    setSelections(prev => {
      const current = prev[id] || { quantity: 0 };
      return {
        ...prev,
        [id]: {
          selectedPrice: price,
          quantity: current.quantity || 1 // Auto-select quantity 1 if they clicked a price
        }
      };
    });
  };

  const handleSkip = () => {
    onContinue([]);
  };

  const handleAddAndContinue = () => {
    const finalItems: SelectedDecorative[] = [];
    
    Object.entries(selections).forEach(([id, selection]) => {
      if (selection.quantity > 0) {
        const item = decoratives.find(d => d.id === id);
        if (item) {
          finalItems.push({
            id: item.id,
            name: item.name,
            price: item.type === 'fixed' ? (item.base_price || 0) : (selection.selectedPrice || 0),
            quantity: selection.quantity
          });
        }
      }
    });
    
    onContinue(finalItems);
  };

  if (!isOpen) return null;

  const totalAmount = Object.entries(selections).reduce((acc, [id, sel]) => {
     const item = decoratives.find(d => d.id === id);
     if (!item) return acc;
     const price = item.type === 'fixed' ? (item.base_price || 0) : (sel.selectedPrice || 0);
     return acc + (price * sel.quantity);
  }, 0);

  const isBirthday = occasion?.toLowerCase().includes('birthday');
  const isAnniversary = occasion?.toLowerCase().includes('anniversary');

  return (
    <div className="fixed inset-0 z-[200] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      <div 
        className="bg-white rounded-2xl w-full max-w-4xl shadow-2xl relative mt-auto mb-auto md:my-8 flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-900 bg-gray-100 hover:bg-gray-200 rounded-full p-2 transition-colors z-10"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="p-6 sm:p-8 text-center border-b border-gray-100 shrink-0">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Sparkles className="w-6 h-6 text-[#FF4081]" />
            <h2 className="text-2xl font-bold text-gray-900">Want Decoratives?</h2>
          </div>
          <p className="text-gray-500 text-sm">Add some celebration magic to your order ✨</p>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 scrollbar-hide bg-white">
          {loading ? (
             <div className="h-40 flex items-center justify-center text-[#FF4081]">
               <div className="w-8 h-8 border-4 border-[#FF4081] border-t-transparent rounded-full animate-spin"></div>
             </div>
          ) : (
             <div className="flex flex-col">
               {decoratives.map((item) => {
                 const selection = selections[item.id];
                 const isSelected = !!selection && selection.quantity > 0;
                 
                 // Auto highlighting
                 let isHighlighted = false;
                 if (isBirthday && item.name.toLowerCase().includes('birthday')) isHighlighted = true;
                 if (isAnniversary && item.name.toLowerCase().includes('anniversary')) isHighlighted = true;

                 return (
                   <div 
                     key={item.id} 
                     className={cn(
                       "flex flex-row items-center gap-4 py-6 border-b border-gray-100 last:border-0 relative",
                       isHighlighted && "bg-yellow-50/30 -mx-4 px-4 sm:-mx-6 sm:px-6",
                       isSelected && "bg-pink-50/20 -mx-4 px-4 sm:-mx-6 sm:px-6"
                     )}
                   >
                     {/* Left: Image (square, exactly like reference) */}
                     <div className="w-24 h-24 sm:w-28 sm:h-28 bg-gray-50 rounded-xl overflow-hidden shrink-0 border border-gray-100 relative shadow-sm">
                        <img src={fixImageUrl(item.image)} alt={item.name} className="w-full h-full object-cover" />
                        {isHighlighted && !isSelected && (
                          <div className="absolute top-0 left-0 bg-[#3d9b57] text-white text-[10px] font-bold px-2 py-0.5 rounded-br-lg shadow-sm">
                            ★ Recommended
                          </div>
                        )}
                        {isSelected && (
                           <div className="absolute top-1 right-1 bg-[#3d9b57] text-white p-0.5 rounded-full shadow-sm">
                             <Check className="w-3.5 h-3.5" />
                           </div>
                        )}
                     </div>
                     
                     {/* Middle: Name & Variations (Left aligned, vertically centered) */}
                     <div className="flex-1 flex flex-col justify-center min-h-[6rem]">
                       <div className="flex items-start gap-2 mb-1">
                         {/* Veg-style icon marker */}
                         <div className="w-3.5 h-3.5 mt-1 shrink-0 rounded-[3px] border border-[#3d9b57] flex items-center justify-center">
                           <div className="w-1.5 h-1.5 rounded-full bg-[#3d9b57]"></div>
                         </div>
                         <h3 className="font-bold text-gray-800 text-base sm:text-lg leading-tight pr-2">
                           {item.name}
                         </h3>
                       </div>
                       
                       {/* Price Selection */}
                       {item.type === 'fixed' ? (
                         <div className="text-gray-900 font-semibold text-sm sm:text-base mt-1">
                           ₹{item.base_price}
                         </div>
                       ) : (
                         <div className="mt-2 space-y-2">
                           {item.prices?.map(price => (
                             <label key={price} onClick={() => handlePriceSelect(item.id, price)} className="flex items-center gap-2 cursor-pointer group">
                               <div className={cn(
                                 "w-4 h-4 rounded-full border flex items-center justify-center transition-colors shrink-0",
                                 selection?.selectedPrice === price 
                                   ? "border-[#3d9b57] bg-[#3d9b57]" 
                                   : "border-gray-300 group-hover:border-[#3d9b57]"
                               )}>
                                 {selection?.selectedPrice === price && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                               </div>
                               <span className="text-sm text-gray-700 font-medium">₹{price}</span>
                             </label>
                           ))}
                         </div>
                       )}
                     </div>

                     {/* Right: Add/Quantity Button (Floating right like reference) */}
                     <div className="shrink-0 flex flex-col items-center justify-center">
                       <div className="w-[105px] sm:w-[120px] relative">
                         {!isSelected ? (
                           <button
                             onClick={() => {
                               if (item.type === 'fixed') {
                                 handleQuantityChange(item.id, 1, 'fixed');
                               } else {
                                 if (item.prices && item.prices.length > 0) {
                                     handlePriceSelect(item.id, item.prices[0]);
                                 }
                               }
                             }}
                             className="w-full py-2 bg-white text-[#5c6274] font-bold rounded-xl text-sm sm:text-base hover:bg-gray-50 transition-colors border-2 border-gray-200/80 shadow-sm flex items-center justify-center gap-1 uppercase tracking-widest h-11 relative"
                           >
                             ADD <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 font-normal text-lg leading-none">+</span>
                           </button>
                         ) : (
                           <div className="flex items-center justify-between bg-white text-[#3d9b57] font-bold rounded-xl p-1 border-2 border-[#3d9b57] shadow-sm h-11 px-2.5">
                             <button 
                               onClick={() => handleQuantityChange(item.id, -1, item.type)}
                               className="p-1 hover:bg-green-50 rounded-md transition-colors"
                             >
                               <Minus className="w-4 h-4" />
                             </button>
                             <span className="text-base px-2">{selection.quantity}</span>
                             <button 
                               onClick={() => handleQuantityChange(item.id, 1, item.type)}
                               className="p-1 hover:bg-green-50 rounded-md transition-colors"
                             >
                               <Plus className="w-4 h-4" />
                             </button>
                           </div>
                         )}
                         {item.type === 'range' && !isSelected && (
                           <p className="text-[10px] sm:text-xs text-[#8c91a0] font-medium text-center mt-2 w-full truncate">customisable</p>
                         )}
                       </div>
                     </div>
                   </div>
                 );
               })}
             </div>
          )}
        </div>

        <div className="p-4 sm:p-6 border-t border-gray-100 shrink-0 bg-white shadow-[0_-10px_40px_rgba(0,0,0,0.05)] rounded-b-2xl">
          <div className="flex flex-col sm:flex-row gap-3">
            <button
               onClick={handleSkip}
               className="flex-1 py-3 text-gray-500 font-medium hover:bg-gray-50 rounded-xl transition-colors order-2 sm:order-1 border border-transparent hover:border-gray-200"
            >
               Skip to Order
            </button>
            <button
               onClick={handleAddAndContinue}
               disabled={totalAmount === 0}
               className={cn(
                 "flex-[2] py-3 text-white font-bold rounded-xl transition-all shadow-lg order-1 sm:order-2 flex items-center justify-center gap-2",
                 totalAmount > 0 
                   ? "bg-[#FF4081] hover:bg-[#F50057] shadow-pink-200" 
                   : "bg-gray-300 shadow-none cursor-not-allowed hidden sm:flex"
               )}
            >
               {totalAmount > 0 ? `Add Extras & Continue (₹${totalAmount})` : "Select items to add"}
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
