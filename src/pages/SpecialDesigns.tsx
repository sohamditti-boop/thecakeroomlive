import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { db } from '@/lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { ArrowLeft, Loader2, Calendar } from 'lucide-react';
import { fixImageUrl } from '@/lib/utils';
import Header from '@/sections/Header';
import Footer from '@/sections/Footer';

interface OccasionState {
  isActive: boolean;
  title: string;
  description: string;
  date: string;
  imageUrl: string;
  specialDesigns?: string[];
}

export default function SpecialDesigns() {
  const navigate = useNavigate();
  const [occasion, setOccasion] = useState<OccasionState | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOccasion();
  }, []);

  const fetchOccasion = async () => {
    try {
      const docRef = doc(db, 'store_settings', 'upcoming_occasion');
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        const data = docSnap.data();
        if (data && data.value && data.value.isActive) {
          setOccasion(data.value as OccasionState);
        }
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleOrderClick = (designUrl: string) => {
    const phoneNumber = "919438089457";
    const message = encodeURIComponent(`Hi, I'm interested in ordering this special design for ${occasion?.title || 'the upcoming occasion'}. Here is the design: ${designUrl}`);
    window.location.href = `https://wa.me/${phoneNumber}?text=${message}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Loader2 className="w-8 h-8 text-[#FF4081] animate-spin" />
      </div>
    );
  }

  if (!occasion) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <Header categories={[]} onCategoryClick={() => {}} />
        <main className="flex-1 flex flex-col items-center justify-center p-4">
            <h1 className="text-2xl font-bold text-gray-800 mb-4">No Special Occasion Found</h1>
            <button 
              onClick={() => navigate('/')}
              className="px-6 py-2 bg-[#FF4081] text-white rounded-lg font-medium hover:bg-[#F50057] transition-colors flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Home
            </button>
        </main>
        <Footer categories={[]} onCategoryClick={() => {}} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Header categories={[]} onCategoryClick={() => {}} />
      
      {/* Hero Banner */}
      <div className="relative pt-20 pb-16 md:pt-32 md:pb-24 overflow-hidden bg-gray-900">
        {occasion.imageUrl && (
            <img 
              src={fixImageUrl(occasion.imageUrl)} 
              alt={occasion.title}
              className="absolute inset-0 w-full h-full object-cover opacity-40 mix-blend-overlay"
            />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-gray-900/60 to-transparent" />
        
        <div className="relative z-10 max-w-7xl mx-auto px-4 text-center">
             <div className="inline-flex items-center gap-2 text-pink-400 font-semibold tracking-wider text-sm mb-4 bg-black/30 px-4 py-2 rounded-full backdrop-blur-md border border-white/10">
               <Calendar className="w-4 h-4" />
               <span className="uppercase">{occasion.date ? new Date(occasion.date).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' }) : 'Upcoming Special'}</span>
             </div>
             
             <h1 className="text-4xl md:text-6xl font-extrabold text-white mb-6 leading-tight drop-shadow-lg">
               {occasion.title} <br className="hidden md:block" />
               <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-400 to-orange-400">Special Designs</span>
             </h1>
             
             <p className="text-gray-300 text-lg md:text-xl max-w-2xl mx-auto leading-relaxed drop-shadow-md">
               {occasion.description}
             </p>
        </div>
      </div>

      <main className="flex-1 max-w-7xl mx-auto px-4 py-16 w-full">
        <div className="flex justify-between items-center mb-10">
            <h2 className="text-2xl font-bold text-gray-900">Available Designs</h2>
            <button 
              onClick={() => navigate('/')}
              className="text-gray-500 hover:text-[#FF4081] font-medium transition-colors flex items-center gap-2"
            >
              <ArrowLeft className="w-4 h-4" /> Back to Home
            </button>
        </div>

        {occasion.specialDesigns && occasion.specialDesigns.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {occasion.specialDesigns.map((designUrl, index) => (
              <div key={index} className="group flex flex-col bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                <div className="aspect-[4/5] overflow-hidden bg-gray-100 relative">
                  <img 
                    src={fixImageUrl(designUrl)} 
                    alt={`Special Design ${index + 1}`}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </div>
                <div className="p-5 flex flex-col items-center">
                    <button 
                        onClick={() => handleOrderClick(fixImageUrl(designUrl))}
                        className="w-full bg-gray-900 hover:bg-[#FF4081] text-white py-3 rounded-xl font-bold transition-colors duration-300 shadow-md flex justify-center items-center gap-2"
                    >
                        Order This Design
                    </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-24 bg-gray-50 rounded-3xl border border-dashed border-gray-200">
            <div className="w-16 h-16 bg-pink-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <Calendar className="w-8 h-8 text-pink-500" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">No Designs Yet</h3>
            <p className="text-gray-500">Special designs for this occasion are coming soon.</p>
          </div>
        )}
      </main>
      
      <Footer categories={[]} onCategoryClick={() => {}} />
    </div>
  );
}
