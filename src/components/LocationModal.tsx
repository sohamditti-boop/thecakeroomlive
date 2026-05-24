import { useState } from 'react';
import { MapPin, Navigation, Search } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface LocationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectLocation: (location: string) => void;
}

const LocationModal = ({ isOpen, onClose, onSelectLocation }: LocationModalProps) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isDetecting, setIsDetecting] = useState(false);

  const popularCities = [
    'Delhi', 'Mumbai', 'Bangalore', 'Hyderabad', 'Chennai', 
    'Kolkata', 'Pune', 'Ahmedabad', 'Jaipur', 'Lucknow'
  ];

  const filteredCities = popularCities.filter(city => 
    city.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleDetectLocation = () => {
    setIsDetecting(true);
    // Simulate location detection
    setTimeout(() => {
      onSelectLocation('Current Location');
      setIsDetecting(false);
      onClose();
    }, 1500);
  };

  const handleSelectCity = (city: string) => {
    onSelectLocation(city);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md p-0 overflow-hidden">
        <DialogHeader className="p-4 pb-0">
          <DialogTitle className="flex items-center gap-2 text-lg">
            <MapPin className="w-5 h-5 text-[#FF4081]" />
            Enter Delivery Location
          </DialogTitle>
        </DialogHeader>
        
        <div className="p-4 space-y-4">
          {/* Search Input */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              type="text"
              placeholder="Search for area/locality/pincode"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 pr-4"
            />
          </div>

          {/* Detect Location Button */}
          <Button
            variant="outline"
            onClick={handleDetectLocation}
            disabled={isDetecting}
            className="w-full flex items-center justify-center gap-2 text-[#FF4081] border-[#FF4081] hover:bg-pink-50"
          >
            <Navigation className={`w-4 h-4 ${isDetecting ? 'animate-spin' : ''}`} />
            {isDetecting ? 'Detecting...' : 'Use my current location'}
          </Button>

          {/* Popular Cities */}
          <div>
            <h3 className="text-sm font-semibold text-gray-700 mb-3">
              {searchQuery ? 'Search Results' : 'Popular Cities'}
            </h3>
            <div className="flex flex-wrap gap-2">
              {filteredCities.map((city) => (
                <button
                  key={city}
                  onClick={() => handleSelectCity(city)}
                  className="px-4 py-2 bg-gray-100 hover:bg-[#FF4081] hover:text-white rounded-full text-sm transition-colors"
                >
                  {city}
                </button>
              ))}
              {filteredCities.length === 0 && searchQuery && (
                <p className="text-gray-500 text-sm">No cities found</p>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default LocationModal;
