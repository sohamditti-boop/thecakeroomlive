import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { db } from '@/lib/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { Calendar, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { fixImageUrl } from '@/lib/utils';

interface OccasionState {
  isActive: boolean;
  title: string;
  description: string;
  date: string;
  imageUrl: string;
}

export const UpcomingOccasion = () => {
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

  if (loading || !occasion) return null;

  const handleSpecialDesignsClick = () => {
    navigate('/special-designs');
  };

  return (
    <section className="py-8 px-4 max-w-7xl mx-auto">
      <div className="bg-gradient-to-br from-pink-50 to-orange-50 rounded-3xl overflow-hidden shadow-lg border border-pink-100 flex flex-col md:flex-row items-center">
        {/* Image Side */}
        {occasion.imageUrl && (
          <div className="w-full md:w-1/2 aspect-video md:aspect-auto md:h-80 relative group overflow-hidden">
            <img 
              src={fixImageUrl(occasion.imageUrl)} 
              alt={occasion.title}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent md:bg-gradient-to-r md:from-black/20" />
            <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-1.5 rounded-full shadow-sm flex items-center gap-1.5 border border-white/50">
              <span className="w-2 h-2 rounded-full bg-pink-500 animate-pulse"></span>
              <span className="text-xs font-bold text-gray-800 tracking-wide uppercase">Limited Time</span>
            </div>
          </div>
        )}

        {/* Content Side */}
        <div className={cn(
          "p-8 md:p-12 flex flex-col justify-center",
          occasion.imageUrl ? "w-full md:w-1/2" : "w-full text-center items-center"
        )}>
           <div className="inline-flex items-center gap-2 text-pink-500 font-semibold tracking-wider text-sm mb-3">
             <Calendar className="w-4 h-4" />
             <span className="uppercase">{occasion.date ? new Date(occasion.date).toLocaleDateString('en-US', { day: 'numeric', month: 'long', year: 'numeric' }) : 'Upcoming Special'}</span>
           </div>
           
           <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-4 leading-tight">
             {occasion.title}
           </h2>
           
           <p className="text-gray-600 text-lg md:text-xl mb-8 leading-relaxed max-w-xl">
             {occasion.description}
           </p>
           
           <button 
             onClick={handleSpecialDesignsClick}
             className="bg-[#FF4081] hover:bg-[#F50057] text-white px-8 py-4 rounded-xl font-bold text-lg transition-all shadow-lg shadow-pink-200 hover:shadow-pink-300 hover:-translate-y-0.5 flex items-center gap-2 group w-fit"
           >
             Order Special Cakes
             <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
           </button>
        </div>
      </div>
    </section>
  );
};
