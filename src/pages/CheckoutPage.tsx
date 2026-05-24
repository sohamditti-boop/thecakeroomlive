import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useCart } from '@/context/CartContext';
import { db } from '@/lib/firebase';
import { collection, addDoc } from 'firebase/firestore';
import { fixImageUrl } from '@/lib/utils';
import { ArrowLeft, MapPin, Loader2, AlertCircle, Check } from 'lucide-react';
import { DecorativesModal, type SelectedDecorative } from '@/components/DecorativesModal';

// Pincodes for Bhubaneswar region
const BHUBANESWAR_PINCODES = [
  '751001','751002','751003','751004','751005','751006','751007','751008','751009','751010',
  '751011','751012','751013','751014','751015','751016','751017','751018','751019','751020',
  '751021','751022','751023','751024','751025','751026','751027','751028','751029','751030',
  '751031','752050','752054','752055','752101','752102','752103','752104','752105',
];

// Pincodes for Barbil, Joda, Koira, Jamda, Bolani region
const BARBIL_PINCODES = [
  '758035','758036','758037','758038','758040','758041','758043','758044','758045',
  '758001','758002','758013','758014','758015','758016','758017','758018','758019','758020',
  '758021','758022','758023','758025','758026','758027','758028','758029','758030',
  '758031','758032','758034','758046','758047','758048','758076','758078','758079','758080',
  '757002','757003',
];

const TIME_SLOTS = (() => {
  const slots: string[] = [];
  for (let i = 10; i <= 21; i++) {
    const suffix = i >= 12 ? 'PM' : 'AM';
    const hour = i > 12 ? i - 12 : i;
    const hourStr = hour === 0 ? 12 : hour;
    slots.push(`${hourStr}:00 ${suffix}`);
    slots.push(`${hourStr}:30 ${suffix}`);
  }
  return slots;
})();

type DeliveryLocation = 'barbil' | 'bhubaneswar';

const CheckoutPage = () => {
  const navigate = useNavigate();
  const { items, subtotal, clearCart } = useCart();

  // Step 1: Pincode, Step 2: Form
  const [step, setStep] = useState<'pincode' | 'form'>('pincode');
  const [pincode, setPincode] = useState('');
  const [pincodeError, setPincodeError] = useState('');
  const [deliveryLocation, setDeliveryLocation] = useState<DeliveryLocation | null>(null);

  // Form data
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    deliveryType: 'Pickup',
    address: '',
    date: '',
    time: '',
    specialInstructions: '',
    paymentOption: '50% Advance Payment',
  });

  const [showDecoratives, setShowDecoratives] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  // Validate pincode
  const handlePincodeSubmit = () => {
    const cleaned = pincode.trim();
    if (cleaned.length !== 6 || !/^\d{6}$/.test(cleaned)) {
      setPincodeError('Please enter a valid 6-digit pincode');
      return;
    }

    if (BHUBANESWAR_PINCODES.includes(cleaned)) {
      setDeliveryLocation('bhubaneswar');
      setPincodeError('');
      setStep('form');
      try { localStorage.setItem('cakeroom_location', 'bhubaneswar'); } catch { /* ignore */ }
    } else if (BARBIL_PINCODES.includes(cleaned)) {
      setDeliveryLocation('barbil');
      setPincodeError('');
      setStep('form');
      try { localStorage.setItem('cakeroom_location', 'barbil'); } catch { /* ignore */ }
    } else {
      setPincodeError('Sorry, we currently do not deliver to your location. We deliver in Bhubaneswar and Barbil/Joda/Koira/Jamda/Bolani areas only.');
    }
  };

  const handleInitialSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!deliveryLocation || items.length === 0) return;
    setShowDecoratives(true);
  };

  const finalizeOrder = async (selectedDecoratives: SelectedDecorative[]) => {
    setIsSubmitting(true);
    try {
      const extrasTotal = selectedDecoratives.reduce((acc, item) => acc + (item.price * item.quantity), 0);
      const finalTotal = subtotal + extrasTotal;

      let msg = `*New Order from The Cake Room Website!*\n\n`;
      msg += `*Customer Details*\n`;
      msg += `Name: ${formData.name}\n`;
      msg += `Phone: ${formData.phone}\n`;
      msg += `Pincode: ${pincode}\n\n`;

      msg += `*Order Items*\n`;
      items.forEach((item, idx) => {
        msg += `${idx + 1}. ${item.productName}\n`;
        msg += `   Flavour: ${item.flavour}\n`;
        msg += `   Weight: ${item.weightLabel}\n`;
        msg += `   Qty: ${item.quantity}\n`;
        msg += `   Price: ₹${item.unitPrice * item.quantity}\n`;
        if (item.cakeMessage) msg += `   Cake Message: "${item.cakeMessage}"\n`;
        msg += `\n`;
      });

      if (selectedDecoratives && selectedDecoratives.length > 0) {
        msg += `*Extras & Decoratives*\n`;
        selectedDecoratives.forEach(item => {
           msg += `- ${item.name} (x${item.quantity}) @ ₹${item.price} each = ₹${item.price * item.quantity}\n`;
        });
        msg += `*Decoratives Subtotal: ₹${extrasTotal}*\n\n`;
      }

      msg += `*Order Total: ₹${finalTotal}*\n\n`;

      msg += `*Delivery Details*\n`;
      msg += `Type: ${formData.deliveryType}\n`;
      msg += `Date: ${formData.date}\n`;
      msg += `Time: ${formData.time}\n`;
      if (formData.deliveryType === 'Home Delivery' && formData.address) {
        msg += `Address: ${formData.address}\n`;
      }
      msg += `Payment Option: ${formData.paymentOption}\n`;
      if (formData.specialInstructions) {
        msg += `\n*Special Instructions*\n${formData.specialInstructions}\n`;
      }

      // Save order to Firestore
      await addDoc(collection(db, 'orders'), {
        customer_name: formData.name,
        customer_contact: formData.phone,
        cake_details: {
          items: items.map(i => ({
            productName: i.productName,
            flavour: i.flavour,
            weight: i.weightLabel,
            quantity: i.quantity,
            unitPrice: i.unitPrice,
            cakeMessage: i.cakeMessage,
          })),
          specialInstructions: formData.specialInstructions,
          decoratives: selectedDecoratives,
        },
        delivery_details: {
          type: formData.deliveryType,
          date: formData.date,
          time: formData.time,
          address: formData.address,
          pincode: pincode,
          location: deliveryLocation,
          paymentOption: formData.paymentOption
        },
        total_amount: finalTotal,
        whatsapp_message: msg.trim(),
        image_url: items[0]?.productImage || null,
        status: 'new',
        created_at: new Date().toISOString()
      });

      // Redirect to WhatsApp
      const whatsappNumber = deliveryLocation === 'bhubaneswar' ? '917873078137' : '919078741321';
      const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(msg.trim())}`;
      
      setShowDecoratives(false);
      setOrderPlaced(true);
      clearCart();
      
      // Short delay to show success, then redirect
      setTimeout(() => {
        window.location.href = whatsappUrl;
      }, 1000);

    } catch (error) {
      console.error('Order failed:', error);
      alert('Failed to place order. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Redirect to home if cart is empty (and order not just placed)
  if (items.length === 0 && !orderPlaced) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center gap-4 p-8">
        <p className="text-gray-500 text-lg">Your cart is empty</p>
        <Link to="/" className="text-[#FF4081] font-medium hover:underline">
          Browse Cakes
        </Link>
      </div>
    );
  }

  // Order placed success
  if (orderPlaced) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center gap-4 p-8">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
          <Check className="w-8 h-8 text-green-600" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900">Order Placed!</h2>
        <p className="text-gray-500 text-center max-w-sm">
          Redirecting you to WhatsApp to confirm your order...
        </p>
      </div>
    );
  }

  // Get minimum delivery date (today)
  const today = new Date().toISOString().split('T')[0];

  return (
    <div className="min-h-screen bg-gray-50">
      {showDecoratives && (
        <DecorativesModal
          isOpen={true}
          onClose={() => setShowDecoratives(false)}
          onContinue={finalizeOrder}
          occasion={items[0]?.productName}
        />
      )}
      {/* Top Bar */}
      <div className="sticky top-0 z-40 bg-white border-b border-gray-100 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center gap-3">
          <button
            onClick={() => step === 'form' ? setStep('pincode') : navigate('/cart')}
            className="text-gray-600 hover:text-gray-900"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-lg font-bold text-gray-900">
            {step === 'pincode' ? 'Enter Delivery Pincode' : 'Checkout'}
          </h1>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-6 md:py-10">
        {/* Step 1: Pincode */}
        {step === 'pincode' && (
          <div className="max-w-md mx-auto">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 text-center">
              <div className="w-16 h-16 bg-pink-50 rounded-full flex items-center justify-center mx-auto mb-6">
                <MapPin className="w-8 h-8 text-[#FF4081]" />
              </div>
              <h2 className="text-xl font-bold text-gray-900 mb-2">Where should we deliver?</h2>
              <p className="text-gray-500 text-sm mb-6">
                Enter your pincode to check delivery availability
              </p>

              <div className="space-y-4">
                <input
                  type="text"
                  maxLength={6}
                  value={pincode}
                  onChange={e => {
                    setPincode(e.target.value.replace(/\D/g, ''));
                    setPincodeError('');
                  }}
                  onKeyDown={e => e.key === 'Enter' && handlePincodeSubmit()}
                  placeholder="Enter 6-digit pincode"
                  className="w-full px-4 py-4 border-2 border-gray-200 rounded-xl text-center text-xl font-bold tracking-widest focus:ring-2 focus:ring-[#FF4081] focus:border-transparent outline-none"
                  autoFocus
                />

                {pincodeError && (
                  <div className="flex items-start gap-2 text-left bg-red-50 border border-red-100 rounded-xl p-4">
                    <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                    <p className="text-sm text-red-700">{pincodeError}</p>
                  </div>
                )}

                <button
                  onClick={handlePincodeSubmit}
                  className="w-full bg-[#FF4081] hover:bg-[#F50057] text-white py-4 rounded-xl font-bold text-lg shadow-lg shadow-pink-200 transition-all hover:scale-[1.02] active:scale-[0.98]"
                >
                  Check Availability
                </button>
              </div>

              <div className="mt-8 text-left">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">We deliver in</p>
                <div className="flex flex-wrap gap-2">
                  {['Bhubaneswar', 'Barbil', 'Joda', 'Koira', 'Jamda', 'Bolani'].map(city => (
                    <span key={city} className="text-xs bg-gray-50 border border-gray-100 text-gray-500 px-3 py-1.5 rounded-full">
                      {city}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Checkout Form */}
        {step === 'form' && deliveryLocation && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Form */}
            <div className="lg:col-span-2">
              <form id="checkout-form" onSubmit={handleInitialSubmit} className="space-y-6">
                {/* Location badge */}
                <div className="bg-green-50 border border-green-100 rounded-xl px-4 py-3 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-green-600" />
                  <span className="text-sm text-green-700 font-medium">
                    Delivering to {deliveryLocation === 'bhubaneswar' ? 'Bhubaneswar' : 'Barbil'} area
                  </span>
                  <button
                    type="button"
                    onClick={() => { setStep('pincode'); setPincode(''); }}
                    className="ml-auto text-xs text-green-600 hover:underline"
                  >
                    Change
                  </button>
                </div>

                {/* Customer Details */}
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
                  <h3 className="font-bold text-gray-900 mb-4">Customer Details</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Full Name *</label>
                      <input
                        required
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="Your full name"
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#FF4081] focus:border-transparent outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number *</label>
                      <input
                        required
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder="10-digit number"
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#FF4081] focus:border-transparent outline-none"
                      />
                    </div>
                  </div>
                </div>

                {/* Delivery Details */}
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
                  <h3 className="font-bold text-gray-900 mb-4">Delivery Details</h3>

                  {/* Delivery / Pickup */}
                  <div className="flex gap-3 mb-4">
                    {['Pickup', 'Home Delivery'].map(type => (
                      <label key={type} className="flex-1 cursor-pointer">
                        <input
                          type="radio"
                          name="deliveryType"
                          value={type}
                          checked={formData.deliveryType === type}
                          onChange={handleChange}
                          className="hidden"
                        />
                        <div className={`p-4 rounded-xl border-2 text-center font-medium transition-all ${
                          formData.deliveryType === type
                            ? 'border-[#FF4081] bg-pink-50 text-[#FF4081]'
                            : 'border-gray-200 text-gray-600 hover:border-gray-300'
                        }`}>
                          {type}
                        </div>
                      </label>
                    ))}
                  </div>

                  {formData.deliveryType === 'Pickup' && (
                    <div className="bg-pink-50 rounded-xl p-4 border border-pink-100 text-sm text-pink-700 mb-4">
                      <strong>Pickup Location:</strong>{' '}
                      {deliveryLocation === 'barbil'
                        ? 'Near Adhar centre, Barbil, Odisha 758035'
                        : '257, Jayadev Vihar-Ekamra Kanana Rd, beside Mayfair Convention Road, Side Gate, Nayapalli, Bhubaneswar, Odisha 751013'}
                    </div>
                  )}

                  {formData.deliveryType === 'Home Delivery' && (
                    <div className="mb-4">
                      <label className="block text-sm font-medium text-gray-700 mb-1">Delivery Address *</label>
                      <textarea
                        required
                        name="address"
                        value={formData.address}
                        onChange={handleChange}
                        placeholder="Full delivery address..."
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#FF4081] focus:border-transparent outline-none min-h-[100px]"
                      />
                      <p className="text-xs text-red-500 font-bold mt-1">* Delivery charges extra</p>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Delivery Date *</label>
                      <input
                        required
                        type="date"
                        name="date"
                        min={today}
                        value={formData.date}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#FF4081] focus:border-transparent outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Time Slot *</label>
                      <select
                        required
                        name="time"
                        value={formData.time}
                        onChange={handleChange}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#FF4081] focus:border-transparent outline-none bg-white"
                      >
                        <option value="">Select time...</option>
                        {TIME_SLOTS.map(slot => (
                          <option key={slot} value={slot}>{slot}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Special Instructions */}
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Special Instructions (Optional)</label>
                  <textarea
                    name="specialInstructions"
                    value={formData.specialInstructions}
                    onChange={handleChange}
                    placeholder="e.g. Less sweet, extra chocolate, specific candle colours..."
                    className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#FF4081] focus:border-transparent outline-none min-h-[80px]"
                  />
                </div>

                {/* Payment Option */}
                <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6">
                  <h3 className="font-bold text-gray-900 mb-4">Payment Option *</h3>
                  <div className="flex flex-col gap-3">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="radio" name="paymentOption" value="50% Advance Payment" checked={formData.paymentOption === '50% Advance Payment'} onChange={handleChange} className="text-[#FF4081] focus:ring-[#FF4081] w-4 h-4" />
                      <span className="font-medium text-gray-700">50% Advance Payment</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="radio" name="paymentOption" value="Full Payment" checked={formData.paymentOption === 'Full Payment'} onChange={handleChange} className="text-[#FF4081] focus:ring-[#FF4081] w-4 h-4" />
                      <span className="font-medium text-gray-700">Full Payment</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input type="radio" name="paymentOption" value="Can't pay online, wanna discuss (if cash)" checked={formData.paymentOption === "Can't pay online, wanna discuss (if cash)"} onChange={handleChange} className="text-[#FF4081] focus:ring-[#FF4081] w-4 h-4" />
                      <span className="font-medium text-gray-700">Can't pay online, wanna discuss (if cash)</span>
                    </label>
                  </div>
                </div>

                {/* Submit - Mobile only */}
                <div className="lg:hidden">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full bg-[#FF4081] hover:bg-[#F50057] text-white py-4 rounded-xl font-bold text-lg shadow-lg shadow-pink-200 transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    {isSubmitting ? (
                      <><Loader2 className="w-5 h-5 animate-spin" /> Placing Order...</>
                    ) : (
                      `Place Order — ₹${subtotal}`
                    )}
                  </button>
                  <p className="text-xs text-gray-400 text-center mt-2">
                    You'll confirm via WhatsApp
                  </p>
                </div>
              </form>
            </div>

            {/* Order Summary Sidebar */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 sticky top-20">
                <h3 className="font-bold text-gray-900 text-lg mb-4">Order Summary</h3>

                <div className="space-y-3 max-h-[300px] overflow-y-auto">
                  {items.map(item => (
                    <div key={item.id} className="flex gap-3 pb-3 border-b border-gray-50 last:border-0">
                      <div className="w-14 h-14 rounded-lg overflow-hidden bg-gray-50 shrink-0">
                        <img src={fixImageUrl(item.productImage)} alt={item.productName} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-800 truncate">{item.productName}</p>
                        <p className="text-xs text-gray-400">{item.flavour} · {item.weightLabel} × {item.quantity}</p>
                      </div>
                      <span className="text-sm font-bold text-gray-800 shrink-0">₹{item.unitPrice * item.quantity}</span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-gray-100 pt-4 mt-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Subtotal</span>
                    <span className="font-medium text-gray-800">₹{subtotal}</span>
                  </div>
                  {formData.deliveryType === 'Home Delivery' && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500">Delivery</span>
                      <span className="text-gray-500 text-xs">Discussed on WhatsApp</span>
                    </div>
                  )}
                </div>

                <div className="flex justify-between border-t border-gray-100 pt-4 mt-4">
                  <span className="font-bold text-gray-900">Total</span>
                  <span className="font-bold text-xl text-gray-900">₹{subtotal}</span>
                </div>

                {/* Submit - Desktop */}
                <button
                  type="submit"
                  form="checkout-form"
                  disabled={isSubmitting || !formData.name || !formData.phone || !formData.date || !formData.time}
                  className="hidden lg:flex w-full mt-6 bg-[#FF4081] hover:bg-[#F50057] text-white py-4 rounded-xl font-bold text-lg shadow-lg shadow-pink-200 transition-all items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    <><Loader2 className="w-5 h-5 animate-spin" /> Placing Order...</>
                  ) : (
                    `Confirm via WhatsApp`
                  )}
                </button>
                <p className="text-xs text-gray-400 text-center mt-3 hidden lg:block">
                  Your order will be confirmed on WhatsApp
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CheckoutPage;
