import { useState, useRef, useEffect } from 'react';
import { ChevronDown, Sparkles } from 'lucide-react';

const Navigation = () => {
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const navRef = useRef<HTMLDivElement>(null);

  const navItems = [
    { name: 'Cakes', hasDropdown: true },
    { name: 'Theme Cakes', hasDropdown: true },
    { name: 'By Relationship', hasDropdown: true },
    { name: 'Desserts', hasDropdown: true },
    { name: 'Birthday', hasDropdown: true },
    { name: 'Hampers', hasDropdown: false, isNew: true },
    { name: 'Anniversary', hasDropdown: true },
    { name: 'Occasions', hasDropdown: true },
  ];

  const dropdownContent: Record<string, string[]> = {
    'Cakes': ['Black Forest', 'Chocolate', 'Strawberry', 'Vanilla', 'Butterscotch', 'Pineapple', 'Red Velvet', 'Fruit'],
    'Theme Cakes': ['Birthday', 'Anniversary', 'Wedding', 'Baby Shower', 'Corporate', 'Superhero', 'Princess', 'Cartoon'],
    'By Relationship': ['For Him', 'For Her', 'For Kids', 'For Parents', 'For Friends', 'For Couple'],
    'Desserts': ['Cupcakes', 'Pastries', 'Brownies', 'Cookies', 'Macarons', 'Donuts'],
    'Birthday': ['1st Birthday', 'Kids', 'Teenagers', 'Adults', 'Milestone', 'Surprise'],
    'Anniversary': ['1st Anniversary', '25th Anniversary', '50th Anniversary', 'Wedding', 'Engagement'],
    'Occasions': ['New Year', 'Valentine', 'Diwali', 'Christmas', 'Rakhi', 'Mother\'s Day', 'Father\'s Day'],
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setActiveDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <nav ref={navRef} className="hidden md:block bg-white border-b border-gray-200 sticky top-[60px] z-40">
      <div className="max-w-7xl mx-auto px-4">
        <ul className="flex items-center justify-center gap-1">
          {navItems.map((item) => (
            <li 
              key={item.name}
              className="relative"
              onMouseEnter={() => item.hasDropdown && setActiveDropdown(item.name)}
              onMouseLeave={() => setActiveDropdown(null)}
            >
              <button 
                className={`flex items-center gap-1 px-4 py-3 text-sm font-medium transition-colors hover:text-[#FF4081] ${
                  activeDropdown === item.name ? 'text-[#FF4081]' : 'text-gray-700'
                }`}
              >
                {item.name}
                {item.isNew && (
                  <span className="flex items-center gap-0.5 ml-1 px-1.5 py-0.5 bg-[#FF4081] text-white text-[10px] rounded-full">
                    <Sparkles className="w-3 h-3" />
                    New
                  </span>
                )}
                {item.hasDropdown && <ChevronDown className="w-4 h-4" />}
              </button>

              {/* Dropdown Menu */}
              {item.hasDropdown && activeDropdown === item.name && (
                <div className="absolute top-full left-0 bg-white shadow-lg rounded-b-lg border border-gray-100 min-w-[200px] py-2 z-50">
                  {dropdownContent[item.name]?.map((subItem) => (
                    <a
                      key={subItem}
                      href="#"
                      className="block px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 hover:text-[#FF4081]"
                    >
                      {subItem}
                    </a>
                  ))}
                </div>
              )}
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
};

export default Navigation;
