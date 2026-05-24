import { useNavigate } from 'react-router-dom';
import { useCategories } from '@/hooks/useCategories';
import { ChevronLeft, Cake, Star, Sparkles, ChevronRight } from 'lucide-react';
import Header from '@/sections/Header';
import Footer from '@/sections/Footer';

const REGULAR_GROUPS = [
  {
    id: 'bento-mini',
    title: 'Bento & Mini',
    description: 'Small, cute & personal cakes perfect for 1-2 people.',
    icon: <Cake className="w-10 h-10" />,
    color: 'bg-pink-50',
    textColor: 'text-pink-600',
    hoverBorder: 'hover:border-pink-300',
    hoverShadow: 'hover:shadow-pink-100/50',
    emoji: '🧁'
  },
  {
    id: 'half-and-one',
    title: 'Half Kg & 1 Kg',
    description: 'Perfect for small gatherings and intimate celebrations.',
    icon: <Cake className="w-10 h-10" />,
    color: 'bg-blue-50',
    textColor: 'text-blue-600',
    hoverBorder: 'hover:border-blue-300',
    hoverShadow: 'hover:shadow-blue-100/50',
    emoji: '🍰'
  },
  {
    id: 'standard',
    title: '1 Kg & 1.5 Kg',
    description: 'Perfect for birthdays, anniversaries and family celebrations.',
    icon: <Sparkles className="w-10 h-10" />,
    color: 'bg-purple-50',
    textColor: 'text-purple-600',
    hoverBorder: 'hover:border-purple-300',
    hoverShadow: 'hover:shadow-purple-100/50',
    emoji: '🎂'
  },
  {
    id: 'multi-tier',
    title: 'Multi-tier Cakes',
    description: 'Premium custom tiered cakes for grand celebrations.',
    icon: <Star className="w-10 h-10" />,
    color: 'bg-amber-50',
    textColor: 'text-amber-600',
    hoverBorder: 'hover:border-amber-300',
    hoverShadow: 'hover:shadow-amber-100/50',
    emoji: '👑'
  }
];

const RegularCakes = () => {
  const navigate = useNavigate();
  const { categories } = useCategories();

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header onCategoryClick={(id) => id === 'home' ? navigate('/') : undefined} categories={categories} />
      
      <main className="flex-1 pb-20 pt-8 px-4 md:px-6">
         <div className="max-w-7xl mx-auto">
             <button 
                onClick={() => navigate('/')}
                className="text-gray-500 hover:text-[#FF4081] mb-8 flex items-center gap-1 font-medium bg-white px-5 py-2.5 rounded-full shadow-sm w-fit transition-all hover:shadow-md"
             >
                <ChevronLeft className="w-5 h-5" /> Back to Home
             </button>

             <div className="text-center mb-16">
                 <h1 className="text-4xl md:text-6xl font-black tracking-tight text-gray-900 mb-6 font-serif italic">Regular Cakes</h1>
                 <p className="text-gray-500 text-xl max-w-2xl mx-auto font-medium">Choose your preferred cake size and browse our beautiful designs.</p>
             </div>

             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 max-w-7xl mx-auto px-4">
                {REGULAR_GROUPS.map((group) => (
                  <button
                    key={group.id}
                    onClick={() => navigate(`/regular/${group.id}`)}
                    className={`group relative bg-white border-2 border-gray-100 ${group.hoverBorder} rounded-[32px] p-10 transition-all duration-500 ${group.hoverShadow} hover:-translate-y-2 text-left flex flex-col items-center text-center overflow-hidden`}
                  >
                    <div className={`absolute -right-8 -top-8 w-40 h-40 ${group.color} rounded-full opacity-50 group-hover:scale-150 transition-transform duration-700 ease-out z-0`}></div>
                    
                    <div className={`relative z-10 w-24 h-24 ${group.color} ${group.textColor} rounded-[24px] flex items-center justify-center mb-8 shadow-sm group-hover:scale-110 group-hover:rotate-6 transition-all duration-500`}>
                      {group.icon}
                    </div>

                    <div className="relative z-10 flex-1 flex flex-col items-center">
                      <div className="flex items-center gap-3 mb-4">
                        <span className="text-3xl group-hover:scale-125 transition-transform duration-500">{group.emoji}</span>
                        <h2 className="text-3xl font-black text-gray-900 tracking-tight">{group.title}</h2>
                      </div>
                      <p className="text-gray-500 text-lg font-medium leading-relaxed mb-10 max-w-[280px]">
                        {group.description}
                      </p>
                      
                      <div className={`mt-auto inline-flex items-center gap-2 font-bold ${group.textColor} group-hover:gap-4 transition-all duration-300`}>
                        View Designs <ChevronRight className="w-5 h-5" />
                      </div>
                    </div>
                  </button>
                ))}
             </div>

             <div className="mt-24 text-center">
                <div className="inline-flex items-center gap-3 px-8 py-4 bg-white rounded-full shadow-sm border border-gray-100">
                   <Sparkles className="w-5 h-5 text-amber-400 fill-amber-400" />
                   <p className="text-gray-600 font-bold">Every design can be customized in any of our 25+ premium flavors</p>
                </div>
             </div>
         </div>
      </main>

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

export default RegularCakes;
