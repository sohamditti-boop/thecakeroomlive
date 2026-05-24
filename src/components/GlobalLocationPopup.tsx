import { useState } from 'react';
import { usePricing } from '@/context/PricingContext';
import { MapPin } from 'lucide-react';

export function GlobalLocationPopup() {
  const { setLocation } = usePricing();
  const [show, setShow] = useState(() => {
    try {
      return !localStorage.getItem('cakeroom_location');
    } catch {
      return true;
    }
  });

  const selectCity = (city: string) => {
    setLocation(city);
    setShow(false);
  };

  if (!show) return null;

  return (
    <div className="fixed inset-0 z-[999] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl p-8 max-w-sm w-full shadow-2xl animate-in fade-in zoom-in duration-300 text-center">
        <div className="w-16 h-16 bg-pink-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <MapPin className="w-8 h-8 text-[#FF4081]" />
        </div>
        
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Welcome to CakeRoom!</h2>
        <p className="text-gray-500 mb-8">Where would you like to order from today?</p>

        <div className="space-y-3">
          <button 
            onClick={() => selectCity('barbil')}
            className="w-full bg-white border-2 border-gray-100 hover:border-[#FF4081] text-gray-800 font-bold py-4 px-6 rounded-2xl transition-all hover:shadow-lg focus:outline-none focus:ring-4 focus:ring-pink-100 flex items-center justify-between group"
          >
            <span className="text-lg">Barbil</span>
            <span className="text-[#FF4081] opacity-0 group-hover:opacity-100 transition-opacity">→</span>
          </button>

          <button 
            onClick={() => selectCity('bhubaneswar')}
            className="w-full bg-white border-2 border-gray-100 hover:border-[#FF4081] text-gray-800 font-bold py-4 px-6 rounded-2xl transition-all hover:shadow-lg focus:outline-none focus:ring-4 focus:ring-pink-100 flex items-center justify-between group"
          >
            <span className="text-lg">Bhubaneswar</span>
            <span className="text-[#FF4081] opacity-0 group-hover:opacity-100 transition-opacity">→</span>
          </button>
        </div>
      </div>
    </div>
  );
}
