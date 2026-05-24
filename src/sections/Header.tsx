import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, ChevronDown, ChevronUp, Instagram, MapPin, ShoppingCart } from 'lucide-react';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import type { Category } from '@/data/types';
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuItem,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu";
import { useCart } from '@/context/CartContext';
import { usePricing } from '@/context/PricingContext';

interface HeaderProps {
  onCategoryClick: (category: string) => void;
  categories: Category[];
}

const Header = ({ onCategoryClick, categories }: HeaderProps) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);
  const [isInstaPopupOpen, setIsInstaPopupOpen] = useState(false);
  const [isLocationPopupOpen, setIsLocationPopupOpen] = useState(false);
  const { itemCount } = useCart();
  const { location, setLocation } = usePricing();

  const toggleCategory = (categoryId: string) => {
    setExpandedCategory(prev => prev === categoryId ? null : categoryId);
  };

  const handleMobileNavClick = (categoryId: string) => {
    onCategoryClick(categoryId);
    setIsMenuOpen(false);
    window.scrollTo({ top: document.getElementById('gallery-section')?.offsetTop || 0, behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-50 bg-[#FF4081] text-white">
      {/* Main Header */}
      <div className="flex items-center justify-between px-4 py-3 md:px-6">
        {/* Logo */}
        <button 
          onClick={() => onCategoryClick('home')} 
          className="flex items-center gap-2 hover:opacity-90 transition-opacity"
        >
          <img src="/images/newlogo.png" alt="The Cake Room" className="h-12 object-contain bg-white rounded-md px-2 py-1" loading="lazy" decoding="async" />
        </button>

        {/* Desktop Navigation - Mega Menu style */}
        <div className="hidden lg:block">
          <NavigationMenu>
            <NavigationMenuList className="gap-2">
              <NavigationMenuItem>
                <button 
                  onClick={() => onCategoryClick('home')}
                  className="group inline-flex h-10 w-max items-center justify-center rounded-md bg-transparent px-4 py-2 text-sm font-medium transition-colors hover:bg-white/10 focus:bg-white/10 focus:outline-none disabled:pointer-events-none disabled:opacity-50 data-[active]:bg-white/10"
                >
                  Home
                </button>
              </NavigationMenuItem>

              {categories.map((category) => (
                <NavigationMenuItem key={category.id}>
                  {category.subcategories.length > 0 ? (
                    <>
                      <NavigationMenuTrigger className="bg-transparent hover:bg-white/10 focus:bg-white/10 data-[state=open]:bg-white/10 text-white">
                        {category.label}
                      </NavigationMenuTrigger>
                      <NavigationMenuContent>
                        <ul className="grid w-[400px] gap-3 p-4 md:w-[500px] md:grid-cols-2 lg:w-[600px] bg-white text-gray-800 max-h-[80vh] overflow-y-auto scrollbar-hide">
                          {category.subcategories.map((group) => (
                            <li key={group.label} className="row-span-3">
                              <div className="font-bold text-[#FF4081] mb-2">{group.label}</div>
                              <ul className="space-y-1">
                                {group.items.map((item) => (
                                  <li key={item.id}>
                                    <button
                                      onClick={() => {
                                        onCategoryClick(item.id);
                                        // Scroll to gallery
                                        const el = document.getElementById('gallery-section');
                                        if(el) el.scrollIntoView({ behavior: 'smooth' });
                                      }}
                                      className="text-sm text-gray-600 hover:text-[#FF4081] hover:underline block py-1"
                                    >
                                      {item.label}
                                    </button>
                                  </li>
                                ))}
                              </ul>
                            </li>
                          ))}
                        </ul>
                      </NavigationMenuContent>
                    </>
                  ) : (
                    <button
                      onClick={() => {
                        onCategoryClick(category.id);
                        const el = document.getElementById('gallery-section');
                        if(el) el.scrollIntoView({ behavior: 'smooth' });
                      }}
                       className="group inline-flex h-10 w-max items-center justify-center rounded-md bg-transparent px-4 py-2 text-sm font-medium transition-colors hover:bg-white/10 focus:bg-white/10 focus:outline-none disabled:pointer-events-none disabled:opacity-50 data-[active]:bg-white/10"
                    >
                      {category.label}
                    </button>
                  )}
                </NavigationMenuItem>
              ))}
            </NavigationMenuList>
          </NavigationMenu>
        </div>

        {/* Desktop Action Icons */}
        <div className="hidden lg:flex items-center gap-4">
          <button 
            onClick={() => {
              localStorage.removeItem('cakeroom_location');
              window.location.reload();
            }}
            className="flex items-center gap-1.5 text-sm font-semibold bg-white/20 hover:bg-white/30 px-4 py-2 rounded-full transition-colors backdrop-blur-sm shadow-sm"
          >
            <MapPin className="w-4 h-4" />
            Change City
          </button>

          <Link
            to="/cart"
            className="relative p-2 hover:bg-white/10 rounded-lg transition-colors"
          >
            <ShoppingCart className="w-5 h-5" />
            {itemCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-white text-[#FF4081] rounded-full text-[10px] font-bold flex items-center justify-center shadow-sm">
                {itemCount}
              </span>
            )}
          </Link>
        </div>

        {/* Mobile actions (Location + Instagram + Menu Menu) */}
        <div className="flex items-center gap-1 lg:hidden">
          <Link
            to="/cart"
            className="relative p-2 hover:opacity-80 transition-opacity"
          >
            <ShoppingCart className="w-6 h-6 text-white" />
            {itemCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-white text-[#FF4081] rounded-full text-[10px] font-bold flex items-center justify-center shadow-sm">
                {itemCount}
              </span>
            )}
          </Link>
          <button 
            onClick={() => setIsLocationPopupOpen(true)}
            className="flex flex-col items-center justify-center p-1 hover:opacity-80 transition-opacity min-w-[50px]"
          >
            <MapPin className="w-5 h-5 text-white" />
            <span className="text-[9px] font-bold text-white/90 leading-none mt-1 uppercase tracking-wider">
              {location === 'bhubaneswar' ? 'Bhubaneswar' : 'Barbil'}
            </span>
          </button>
          <button 
            onClick={() => setIsInstaPopupOpen(true)}
            className="p-2 hover:opacity-80 transition-opacity"
          >
            <Instagram className="w-6 h-6 text-white" />
          </button>
          <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
            <SheetTrigger asChild>
              <button className="p-2">
                <Menu className="w-6 h-6" />
              </button>
            </SheetTrigger>
          <SheetContent side="right" className="w-[300px] bg-white p-0 border-l border-gray-200 overflow-y-auto">
            <div className="p-4 bg-[#FF4081] text-white">
              <div className="flex items-center justify-between mb-4">
                <img src="/images/newlogo.png" alt="The Cake Room" className="h-10 object-contain bg-white rounded-md px-2 py-1" loading="lazy" decoding="async" />
                <button onClick={() => setIsMenuOpen(false)}>
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>
            
            <div className="p-4">
              <nav className="space-y-4">
                <button 
                  onClick={() => {
                    localStorage.removeItem('cakeroom_location');
                    window.location.reload();
                  }}
                  className="w-full flex items-center justify-center gap-2 bg-pink-50 hover:bg-pink-100 text-[#FF4081] font-bold py-3 rounded-xl mb-6 transition-colors"
                >
                  <MapPin className="w-5 h-5" />
                  Change City
                </button>

                <button 
                   onClick={() => handleMobileNavClick('home')}
                   className="block w-full text-left text-lg font-bold text-gray-800 border-b pb-2"
                >
                  Home
                </button>

                {categories.map((category) => (
                  <div key={category.id} className="space-y-2">
                    <button 
                      onClick={() => toggleCategory(category.id)}
                      className="w-full flex items-center justify-between font-bold text-[#FF4081] text-lg"
                    >
                      {category.label}
                      {expandedCategory === category.id ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                    </button>
                    {expandedCategory === category.id && (
                      <div className="pl-2 space-y-4">
                        {category.subcategories.map((group) => (
                          <div key={group.label}>
                             <h4 className="font-semibold text-gray-700 text-sm mb-1 bg-gray-50 p-1">{group.label}</h4>
                             <ul className="pl-2 space-y-1 border-l-2 border-[#FF4081]/20">
                               {group.items.map((item) => (
                                 <li key={item.id}>
                                   <button
                                     onClick={() => handleMobileNavClick(item.id)}
                                     className="text-sm text-gray-600 py-1 block active:text-[#FF4081]"
                                   >
                                     {item.label}
                                   </button>
                                 </li>
                               ))}
                             </ul>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </nav>

              <div className="h-10" /> {/* Spacer */}
            </div>
          </SheetContent>
        </Sheet>
        </div>

        {/* Instagram Popup */}
        <Dialog open={isInstaPopupOpen} onOpenChange={setIsInstaPopupOpen}>
          <DialogContent className="w-[90vw] max-w-[400px] rounded-[24px] bg-gradient-to-br from-blue-50 to-pink-50/50 p-6 border-none shadow-xl">
            <DialogHeader>
              <DialogTitle className="sr-only">Instagram Accounts</DialogTitle>
            </DialogHeader>
            <div className="flex flex-col gap-4 mt-2">
              <a
                href="https://instagram.com/the_cake_room_barbil"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 bg-[#df2368] text-white py-3.5 px-4 rounded-full font-bold text-sm sm:text-base hover:opacity-90 transition-opacity shadow-sm"
              >
                <Instagram className="w-[1.2rem] h-[1.2rem] flex-shrink-0" />
                the_cake_room_barbil
              </a>
              <a
                href="https://instagram.com/the_cake_room_bhubaneswar"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 bg-[#df2368] text-white py-3.5 px-4 rounded-full font-bold text-sm sm:text-base hover:opacity-90 transition-opacity shadow-sm"
              >
                <Instagram className="w-[1.2rem] h-[1.2rem] flex-shrink-0" />
                the_cake_room_bhubaneswar
              </a>
            </div>
          </DialogContent>
        </Dialog>

        {/* Location Popup */}
        <Dialog open={isLocationPopupOpen} onOpenChange={setIsLocationPopupOpen}>
          <DialogContent className="w-[90vw] max-w-[400px] rounded-[24px] bg-gradient-to-br from-blue-50 to-pink-50/50 p-6 border-none shadow-xl">
            <DialogHeader>
              <DialogTitle className="text-xl font-bold text-gray-900 text-center">Welcome to CakeRoom!</DialogTitle>
              <p className="text-gray-500 text-center text-sm mt-1">Where would you like to order from today?</p>
            </DialogHeader>
            <div className="flex flex-col gap-3 mt-4">
              <button 
                onClick={() => { setLocation('barbil'); setIsLocationPopupOpen(false); }}
                className="w-full bg-white border-2 border-gray-100 hover:border-[#FF4081] text-gray-800 font-bold py-4 px-6 rounded-2xl transition-all hover:shadow-lg focus:outline-none focus:ring-4 focus:ring-pink-100 flex items-center justify-between group"
              >
                <span className="text-lg">Barbil</span>
                <span className="text-[#FF4081] opacity-0 group-hover:opacity-100 transition-opacity">→</span>
              </button>
              <button 
                onClick={() => { setLocation('bhubaneswar'); setIsLocationPopupOpen(false); }}
                className="w-full bg-white border-2 border-gray-100 hover:border-[#FF4081] text-gray-800 font-bold py-4 px-6 rounded-2xl transition-all hover:shadow-lg focus:outline-none focus:ring-4 focus:ring-pink-100 flex items-center justify-between group"
              >
                <span className="text-lg">Bhubaneswar</span>
                <span className="text-[#FF4081] opacity-0 group-hover:opacity-100 transition-opacity">→</span>
              </button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </header>
  );
};

export default Header;
