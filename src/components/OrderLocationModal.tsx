import { X, MapPin } from 'lucide-react';

interface OrderLocationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectLocation: (location: 'barbil' | 'bhubaneswar') => void;
}

export const OrderLocationModal = ({ isOpen, onClose, onSelectLocation }: OrderLocationModalProps) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[200] bg-black/60 flex items-center justify-center p-4">
      <div 
        className="bg-white rounded-2xl w-full max-w-sm shadow-xl relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-full p-2 transition-colors z-10"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="p-6 sm:p-8 text-center">
          <div className="w-16 h-16 bg-pink-100 text-[#FF4081] rounded-full flex items-center justify-center mx-auto mb-4">
            <MapPin className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Order from where?</h2>
          <p className="text-gray-500 text-sm mb-6">Please select the location where you would like to place your order.</p>

          <div className="space-y-3">
            <button
              onClick={() => onSelectLocation('bhubaneswar')}
              className="w-full bg-white border-2 border-[#FF4081] text-[#FF4081] hover:bg-pink-50 font-bold text-lg py-3 rounded-xl transition-colors flex items-center justify-center gap-2"
            >
              Bhubaneswar
            </button>
            <button
              onClick={() => onSelectLocation('barbil')}
              className="w-full bg-[#FF4081] hover:bg-[#F50057] text-white font-bold text-lg py-3 rounded-xl transition-colors shadow-md shadow-pink-200 flex items-center justify-center gap-2"
            >
              Barbil
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
