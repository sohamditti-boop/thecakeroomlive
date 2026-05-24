import { X, Palette, Cake } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface OrderTypeModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const OrderTypeModal = ({ isOpen, onClose }: OrderTypeModalProps) => {
  const navigate = useNavigate();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-4 sm:p-6" style={{ zIndex: 9999 }}>
      <div 
        className="bg-white rounded-3xl w-full max-w-lg shadow-2xl relative overflow-hidden transform transition-all animate-in fade-in zoom-in duration-300"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-[#FF4081] via-purple-500 to-indigo-500"></div>
        
        <button 
          onClick={onClose}
          className="absolute top-6 right-6 text-gray-400 hover:text-gray-600 bg-gray-50 hover:bg-gray-100 rounded-full p-2.5 transition-all z-10 border border-gray-100 shadow-sm"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="p-8 sm:p-10 text-center pt-14">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-pink-50 rounded-full mb-6">
             <Cake className="w-10 h-10 text-[#FF4081]" />
          </div>
          
          <h2 className="text-3xl sm:text-4xl font-black text-gray-900 mb-3 tracking-tight">How would you like to order?</h2>
          <p className="text-gray-500 text-lg mb-10 max-w-sm mx-auto">Choose your preferred way to browse our delicious cakes.</p>

          <div className="grid grid-cols-1 gap-5">
            <button 
              onClick={() => { onClose(); navigate('/themes'); }}
              className="w-full relative group bg-white border-2 border-purple-100 hover:border-purple-600 rounded-2xl p-6 transition-all hover:shadow-xl hover:shadow-purple-100/50 flex items-center gap-5 text-left overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-purple-50/50 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500"></div>
              <div className="w-16 h-16 bg-purple-50 rounded-2xl flex items-center justify-center shadow-sm shrink-0 group-hover:bg-purple-600 transition-all duration-300 group-hover:-rotate-6">
                 <Palette className="w-8 h-8 text-purple-600 group-hover:text-white" />
              </div>
              <div className="relative z-10 flex-1">
                <h3 className="text-2xl font-bold text-gray-900 group-hover:text-purple-600 transition-colors">Theme Cakes</h3>
                <p className="text-gray-500 text-sm mt-1.5 font-medium">Cakes for birthdays, anniversaries & special events</p>
              </div>
            </button>

            <button 
              onClick={() => { 
                onClose(); 
                navigate('/regular'); 
              }}
              className="w-full relative group bg-white border-2 border-pink-100 hover:border-[#FF4081] rounded-2xl p-6 transition-all hover:shadow-xl hover:shadow-pink-100/50 flex items-center gap-5 text-left overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-pink-50/50 rounded-full -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-500"></div>
              <div className="w-16 h-16 bg-pink-50 rounded-2xl flex items-center justify-center shadow-sm shrink-0 group-hover:bg-[#FF4081] transition-all duration-300 group-hover:rotate-6">
                 <Cake className="w-8 h-8 text-[#FF4081] group-hover:text-white" />
              </div>
              <div className="relative z-10 flex-1">
                <h3 className="text-2xl font-bold text-gray-900 group-hover:text-[#FF4081] transition-colors">Regular Cakes</h3>
                <p className="text-gray-500 text-sm mt-1.5 font-medium">Browse by weights: Bento, 1kg, Multi-tier & more</p>
              </div>
            </button>
          </div>
          
          <p className="mt-8 text-sm text-gray-400 font-medium">✨ Every design can be made in any flavor</p>
        </div>
      </div>
    </div>
  );
};
