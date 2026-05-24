import { useState, useMemo, useEffect } from 'react';
import { useParams, useNavigate, Link, useSearchParams } from 'react-router-dom';
import { useCart } from '@/context/CartContext';
import { fixImageUrl } from '@/lib/utils';
import { ShoppingCart, ArrowLeft, ChevronDown, Plus, Minus, Check } from 'lucide-react';
import { getCakeById, getPaginatedCakes, getActiveFlavors } from '@/lib/api';
import { usePricing } from '@/context/PricingContext';
import pricingData from '@/data/pricing-data.json';
import type { Product } from '@/data/types';

const SIZE_LABELS: Record<string, string> = {
  bento: 'Bento (200g)',
  mini: 'Mini (350g)',
  half_kg: '1/2 kg',
  one_kg: '1 kg',
  onehalf: '1.5 kg',
  two: '2 kg',
  twoPlus: '2kg+ (Discuss)',
};

const CakeDetail = () => {
  const { id } = useParams<{ id: string }>();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  const initialFlavour = searchParams.get('flavour') || '';
  const initialSize = searchParams.get('size') || '';

  const [selectedFlavour, setSelectedFlavour] = useState(initialFlavour);
  const [selectedWeight, setSelectedWeight] = useState(initialSize);
  const [cakeMessage, setCakeMessage] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [addedToCart, setAddedToCart] = useState(false);

  const { location, pricingMap } = usePricing();

  const [activeFlavours, setActiveFlavours] = useState<{ id: string, name: string, group_name: string }[]>([]);
  const [calculatedPrices, setCalculatedPrices] = useState<Record<string, number | string>>({});

  // Fetch active flavours on mount
  useEffect(() => {
    // Combine flavours from Supabase and our new JSON pricing data
    getActiveFlavors().then(dbFlavours => {
      const dbList = (dbFlavours as { id: string, name: string, group_name: string }[]);
      
      // Extract unique flavours from pricingData JSON
      const jsonFlavours: { id: string, name: string, group_name: string }[] = [];
      Object.entries(pricingData.categories).forEach(([groupName, flavours]) => {
        Object.keys(flavours).forEach(name => {
          // Only add if not already in dbList by name
          if (!dbList.some(f => f.name.toLowerCase() === name.toLowerCase())) {
            jsonFlavours.push({ id: name, name, group_name: groupName });
          }
        });
      });
      
      setActiveFlavours([...dbList, ...jsonFlavours]);
    });
  }, []);

  const groupedFlavours = useMemo(() => {
    return activeFlavours.reduce((acc, f) => {
      if (!acc[f.group_name]) acc[f.group_name] = [];
      acc[f.group_name].push(f);
      return acc;
    }, {} as Record<string, { id: string, name: string, group_name: string }[]>);
  }, [activeFlavours]);

  useEffect(() => {
    const fetchProductDetails = async () => {
      if (!id) return;
      if (id === 'custom') {
        setProduct({
          id: 'custom',
          name: 'Custom Flavour Cake',
          price: 0,
          image: '/images/custom-cake-placeholder.jpg',
          category: 'cakes',
          subcategory: '',
          description: 'A beautiful cake customized with your favorite flavor and design.',
          is_active: true
        });
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const data = await getCakeById(id);
        setProduct(data);
        if (data && data.category) {
          // Fetch related
          const related = await getPaginatedCakes(data.category, null, 0, 8);
          // Filter out current product
          setRelatedProducts(related.filter(p => p.id !== id));
        }
      } catch (err) {
        console.error('Error fetching details:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchProductDetails();
    // Scroll to top when id changes
    window.scrollTo(0, 0);
  }, [id]);

  // Fetch and calculate prices when flavour/location changes
  useEffect(() => {
    if (selectedFlavour && location) {
      const normalize = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
      const pricesMap = pricingMap[selectedFlavour] || pricingMap[normalize(selectedFlavour)] || {};
      const prices = { ...pricesMap };
      const fullPrices: Record<string, number | string> = { ...prices };
      
      // Calculate missing weight prices based on half/one kg if available
      if (prices['half_kg']) {
         if (!fullPrices['one_kg']) fullPrices['one_kg'] = prices['half_kg'] * 2;
         fullPrices['onehalf'] = (fullPrices['one_kg'] as number) + prices['half_kg'];
         fullPrices['two'] = (fullPrices['one_kg'] as number) * 2;
         fullPrices['twoPlus'] = 'Price will be discussed';
      } else if (prices['one_kg']) {
         fullPrices['onehalf'] = prices['one_kg'] * 1.5;
         fullPrices['two'] = prices['one_kg'] * 2;
         fullPrices['twoPlus'] = 'Price will be discussed';
      }
      
      setCalculatedPrices(fullPrices);
    } else {
      setCalculatedPrices({});
    }
  }, [selectedFlavour, location, pricingMap]);

  useEffect(() => {
    if (initialFlavour) setSelectedFlavour(initialFlavour);
    if (initialSize) setSelectedWeight(initialSize);
  }, [initialFlavour, initialSize]);

  // Sync selected weight with subcategory if coming from a weight-based category
  useEffect(() => {
    if (product && product.category === 'cakes' && !selectedWeight && Object.keys(calculatedPrices).length > 0 && id !== 'custom') {
      const weightMap: Record<string, string> = {
        'bento-mini': 'bento',
        'standard': 'one_kg',
        'multi-tier': 'two'
      };
      const mappedWeight = weightMap[product.subcategory];
      if (mappedWeight && calculatedPrices[mappedWeight]) {
        setSelectedWeight(mappedWeight);
      }
    }
  }, [product, calculatedPrices, selectedWeight, id]);

  const CATEGORY_WEIGHTS: Record<string, string[]> = {
    'bento-mini': ['bento', 'mini', 'half_kg'],
    'standard': ['half_kg', 'one_kg', 'onehalf'],
    'multi-tier': ['onehalf', 'two', 'twoPlus']
  };

  const availableSizes = useMemo(() => {
    const allPrices = Object.keys(calculatedPrices);
    
    if (!product) return allPrices;

    if (product.category === 'regular-designs') {
       return allPrices;
    }

    // Theme Cakes start from 1 kg
    if (product.category === 'theme-cakes' || product.category === 'themes' || product.category === 'cakes') {
       // If there's an explicit subcategory weight configuration, use that instead
       if (product.subcategory && CATEGORY_WEIGHTS[product.subcategory]) {
          const allowed = CATEGORY_WEIGHTS[product.subcategory];
          return allPrices.filter(size => allowed.includes(size));
       }
       // Otherwise theme cakes default to 1 kg and above
       const allowed = ['one_kg', 'onehalf', 'two', 'twoPlus'];
       return allPrices.filter(size => allowed.includes(size));
    }

    if (product.subcategory) {
       const allowed = CATEGORY_WEIGHTS[product.subcategory];
       if (allowed) {
          return allPrices.filter(size => allowed.includes(size));
       }
    }
    return allPrices;
  }, [calculatedPrices, product]);
  
  const currentPrice = calculatedPrices[selectedWeight] || null;

  // Reset addedToCart state after 2 seconds
  useEffect(() => {
    if (addedToCart) {
      const timer = setTimeout(() => setAddedToCart(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [addedToCart]);

  const handleAddToCart = () => {
    if (!product || !selectedFlavour || !selectedWeight || typeof currentPrice !== 'number') return;

    // Use the flavor ID if it exists in activeFlavours, otherwise use the selectedFlavour string directly (for JSON data)
    const flavorObj = activeFlavours.find(f => f.id === selectedFlavour || f.name === selectedFlavour);
    const flavourName = flavorObj?.name || selectedFlavour;
    
    // For custom flavour cakes, we use the selected flavor name as the product name or detail
    const productName = id === 'custom' ? `${flavourName} Custom Cake` : product.name;

    addToCart({
      productId: product.id,
      productName: productName,
      productImage: product.image,
      flavour: flavourName,
      weight: selectedWeight,
      weightLabel: SIZE_LABELS[selectedWeight] || selectedWeight,
      quantity,
      cakeMessage,
      unitPrice: currentPrice,
      category: product.category,
      subcategory: product.subcategory,
    });

    setAddedToCart(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="w-10 h-10 border-4 border-[#FF4081] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-white gap-4">
        <p className="text-gray-500 text-lg">Cake not found</p>
        <button onClick={() => navigate('/')} className="text-[#FF4081] font-medium hover:underline">
          Go back to home
        </button>
      </div>
    );
  }

  const canAddToCart = selectedFlavour && selectedWeight && typeof currentPrice === 'number';

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top bar */}
      <div className="sticky top-0 z-40 bg-white border-b border-gray-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
            <span className="font-medium hidden sm:inline">Back</span>
          </button>
          <Link
            to="/cart"
            className="relative p-2 text-gray-600 hover:text-[#FF4081] transition-colors"
          >
            <ShoppingCart className="w-6 h-6" />
          </Link>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6 md:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">
          {/* Image Section */}
          <div className="space-y-4">
            <div className="aspect-square rounded-2xl overflow-hidden bg-white border border-gray-100 shadow-sm">
              <img
                src={fixImageUrl(product.image)}
                alt={product.name}
                className="w-full h-full object-cover"
                loading="eager"
              />
            </div>
            {/* Additional images if available */}
            {product.images && product.images.length > 0 && (
              <div className="grid grid-cols-4 gap-2">
                {product.images.slice(0, 4).map((img, idx) => (
                  <div key={idx} className="aspect-square rounded-lg overflow-hidden bg-white border border-gray-100">
                    <img src={fixImageUrl(img)} alt={`${product.name} ${idx + 1}`} className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Details Section */}
          <div className="space-y-6">
            <div>
              <p className="text-sm font-medium text-[#FF4081] uppercase tracking-wider mb-1">
                {product.category}
              </p>
              <h1 className="text-2xl md:text-3xl font-bold text-gray-900">{product.name}</h1>
              {product.description && (
                <p className="text-gray-500 mt-2">{product.description}</p>
              )}
            </div>

            {/* Starting price display */}
            <div>
              <div className="bg-gradient-to-r from-pink-50 to-orange-50 rounded-xl p-4 border border-pink-100">
                {typeof currentPrice === 'number' ? (
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-bold text-gray-900">₹{currentPrice * quantity}</span>
                    {quantity > 1 && (
                      <span className="text-sm text-gray-500">(₹{currentPrice} × {quantity})</span>
                    )}
                  </div>
                ) : typeof currentPrice === 'string' ? (
                  <span className="text-lg font-medium text-gray-700">{currentPrice}</span>
                ) : (
                  <span className="text-lg text-gray-500">
                    {product.price > 0 ? `Starting from ₹${product.price}` : 'Select flavour & size to see price'}
                  </span>
                )}
              </div>
              {(product.category === 'theme-cakes' || product.category === 'themes') && (
                <p className="text-sm text-gray-500 mt-2 italic px-1 font-medium">
                  * Note: This is the base price. Final cost may vary according to customization and design.
                </p>
              )}
            </div>

            {/* Flavour Selector */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Select Flavour <span className="text-red-500">*</span>
              </label>
              <div className="relative">
                <select
                  value={selectedFlavour}
                  onChange={e => setSelectedFlavour(e.target.value)}
                  className="w-full appearance-none px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#FF4081] focus:border-transparent outline-none bg-white text-gray-800 font-medium pr-10"
                >
                  <option value="">Choose a flavour...</option>
                  {Object.entries(groupedFlavours).map(([category, flavours]) => (
                    <optgroup key={category} label={category}>
                      {flavours.map(f => (
                        <option key={f.name} value={f.name}>{f.name}</option>
                      ))}
                    </optgroup>
                  ))}
                </select>
                <ChevronDown className="w-5 h-5 text-gray-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            {/* Weight Selector */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Select Weight <span className="text-red-500">*</span>
              </label>
              {selectedFlavour ? (
                availableSizes.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {availableSizes.map(size => {
                      const price = calculatedPrices[size];
                      const isSelected = selectedWeight === size;
                      return (
                        <button
                          key={size}
                          onClick={() => setSelectedWeight(size)}
                          className={`px-4 py-2.5 rounded-xl text-sm font-medium border-2 transition-all ${
                            isSelected
                              ? 'bg-[#FF4081] text-white border-[#FF4081] shadow-md shadow-pink-200'
                              : 'bg-white text-gray-700 border-gray-200 hover:border-[#FF4081] hover:text-[#FF4081]'
                          }`}
                        >
                          <span className="block">{SIZE_LABELS[size] || size}</span>
                          {typeof price === 'number' && (
                            <span className={`text-xs block mt-0.5 ${isSelected ? 'text-white/80' : 'text-gray-400'}`}>
                              ₹{price}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-sm text-amber-600 bg-amber-50 px-4 py-3 rounded-xl border border-amber-100">
                    This flavour doesn't have pricing set for your location. Please contact us via WhatsApp.
                  </p>
                )
              ) : (
                <p className="text-sm text-gray-400 italic px-4 py-3 bg-gray-50 rounded-xl border border-gray-100">
                  Please select a flavour first to see available sizes.
                </p>
              )}
            </div>

            {/* Cake Message */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Message on Cake <span className="text-gray-400 font-normal">(optional)</span>
              </label>
              <input
                type="text"
                value={cakeMessage}
                onChange={e => setCakeMessage(e.target.value)}
                placeholder="Happy Birthday Ananya..."
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#FF4081] focus:border-transparent outline-none"
              />
            </div>

            {/* Quantity */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Quantity</label>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setQuantity(q => Math.max(1, q - 1))}
                  className="w-10 h-10 rounded-xl border-2 border-gray-200 flex items-center justify-center hover:border-[#FF4081] hover:text-[#FF4081] transition-colors"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="text-xl font-bold text-gray-900 w-8 text-center">{quantity}</span>
                <button
                  onClick={() => setQuantity(q => q + 1)}
                  className="w-10 h-10 rounded-xl border-2 border-gray-200 flex items-center justify-center hover:border-[#FF4081] hover:text-[#FF4081] transition-colors"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Add to Cart Button */}
            <button
              onClick={handleAddToCart}
              disabled={!canAddToCart}
              className={`w-full py-4 rounded-xl font-bold text-lg transition-all flex items-center justify-center gap-2 ${
                addedToCart
                  ? 'bg-green-500 text-white shadow-lg shadow-green-200'
                  : canAddToCart
                    ? 'bg-[#FF4081] hover:bg-[#F50057] text-white shadow-lg shadow-pink-200 hover:scale-[1.02] active:scale-[0.98]'
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
              }`}
            >
              {addedToCart ? (
                <>
                  <Check className="w-5 h-5" />
                  Added to Cart!
                </>
              ) : (
                <>
                  <ShoppingCart className="w-5 h-5" />
                  Add to Cart
                  {typeof currentPrice === 'number' && ` — ₹${currentPrice * quantity}`}
                </>
              )}
            </button>

            {/* View Cart link */}
            {addedToCart && (
              <Link
                to="/cart"
                className="block text-center text-[#FF4081] font-medium hover:underline py-2"
              >
                View Cart →
              </Link>
            )}
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <div className="mt-12 md:mt-16">
            <h2 className="text-xl font-bold text-gray-900 mb-6">You May Also Like</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {relatedProducts.map(p => (
                <Link
                  key={p.id}
                  to={`/cake/${p.id}`}
                  className="group bg-white rounded-xl overflow-hidden border border-gray-100 shadow-sm hover:shadow-md transition-all hover:-translate-y-1"
                >
                  <div className="aspect-square overflow-hidden">
                    <img
                      src={fixImageUrl(p.image)}
                      alt={p.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      loading="lazy"
                    />
                  </div>
                  <div className="p-3">
                    <p className="text-sm font-medium text-gray-800 truncate">{p.name}</p>
                    {p.price > 0 && (
                      <p className="text-xs font-bold text-[#FF4081] mt-1">From ₹{p.price}</p>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CakeDetail;
