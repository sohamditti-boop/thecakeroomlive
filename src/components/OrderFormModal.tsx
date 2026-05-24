import React, { useState, useRef } from 'react';
import { X, Upload, Loader2, Image as ImageIcon } from 'lucide-react';
import { db, storage } from '@/lib/firebase';
import { collection, addDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { getActiveFlavors } from '@/lib/api';
import { usePricing } from '@/context/PricingContext';
import { cn } from '@/lib/utils';
import { DecorativesModal, type SelectedDecorative } from './DecorativesModal';

interface OrderFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialImageSrc?: string; // If ordering an existing design
  location: 'barbil' | 'bhubaneswar' | null;
}

const SIZES = [
  'bento(200g)',
  'mini(350g)',
  'half kg',
  '1 kg',
  '1.5kg',
  '2kg',
  '*2kg and above'
];

const SIZE_LABELS: Record<string, string> = {
  bento: 'Bento (200g)',
  mini: 'Mini (350g)',
  half: '1/2 kg',
  one: '1 kg',
  onehalf: '1.5 kg',
  two: '2 kg',
  twoPlus: '*2kg and above (Discuss)'
};

export const OrderFormModal = ({ isOpen, onClose, initialImageSrc, location }: OrderFormModalProps) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [photoPreview, setPhotoPreview] = useState<string | null>(initialImageSrc || null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [showLocation, setShowLocation] = useState(false);
  const [showDecoratives, setShowDecoratives] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    contact: '',
    purpose: '',
    flavour: '',
    size: '',
    peopleCount: '',
    nameOnCake: '',
    date: '',
    time: '',
    deliveryType: 'Pickup',
    address: '',
    specialInstructions: '',
    paymentOption: '50% Advance Payment',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      const next = { ...prev, [name]: value };
      if (name === 'flavour') {
        next.size = ''; // Reset size when flavour changes
      }
      return next;
    });
  };

  const { pricingMap } = usePricing();

  const [activeFlavours, setActiveFlavours] = React.useState<{ id: string, name: string, group_name: string }[]>([]);

  React.useEffect(() => {
    if (isOpen) {
      getActiveFlavors().then(data => setActiveFlavours(data as { id: string, name: string, group_name: string }[]));
    }
  }, [isOpen]);

  const availableSizes = React.useMemo(() => {
    if (!location || !formData.flavour) return SIZES.map(s => s.split('(')[0].trim());
    
    // Fall back to all sizes if pricing hasn't loaded properly
    const flavorPrices = pricingMap[formData.flavour] || {};
    if (Object.keys(flavorPrices).length === 0) return SIZES.map(s => s.split('(')[0].trim());

    const sizes: string[] = [];
    Object.keys(flavorPrices).forEach(size => {
       if (size === 'bento') sizes.push('bento');
       if (size === 'mini') sizes.push('mini');
       if (size === 'half') {
          sizes.push('half');
          sizes.push('one');
          sizes.push('onehalf');
          sizes.push('two');
          sizes.push('twoPlus');
       }
       if (size === 'one' && !sizes.includes('one')) {
          sizes.push('one');
       }
    });
    return Array.from(new Set(sizes));
  }, [formData.flavour, location, pricingMap]);

  const groupedFlavours = React.useMemo(() => {
    return activeFlavours.reduce((acc, f) => {
      if (!acc[f.group_name]) acc[f.group_name] = [];
      acc[f.group_name].push(f);
      return acc;
    }, {} as Record<string, typeof activeFlavours>);
  }, [activeFlavours]);

  const generateTimeSlots = () => {
    const slots = [];
    for(let i=10; i<=21; i++) {
       const suffix = i >= 12 ? 'PM' : 'AM';
       const hour = i > 12 ? i - 12 : i;
       const hourStr = hour === 0 ? 12 : hour;
       slots.push(`${hourStr}:00 ${suffix}`);
       slots.push(`${hourStr}:30 ${suffix}`);
    }
    return slots;
  };



  const handlePhotoUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPhotoFile(file);
      const reader = new FileReader();
      reader.onload = (event) => {
        setPhotoPreview(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setShowDecoratives(true);
  };

  const finalizeOrderAndRedirect = async (items: SelectedDecorative[]) => {
    setIsSubmitting(true);
    
    try {
      let finalImageUrl = initialImageSrc || '';

      if (photoFile) {
        // Upload to Firebase Storage
        const fileName = `order-${Date.now()}-${photoFile.name.replace(/[^a-zA-Z0-9.\-_]/g, '')}`;
        const storageRef = ref(storage, `gallery/orders/${fileName}`);
        await uploadBytes(storageRef, photoFile);
        finalImageUrl = await getDownloadURL(storageRef);
      }

      // Format WhatsApp Message
      let decorativesText = '';
      if (items && items.length > 0) {
        decorativesText = '\n*Extras & Decoratives*\n';
        items.forEach(item => {
           decorativesText += `- ${item.name} (x${item.quantity}) @ ₹${item.price} each = ₹${item.price * item.quantity}\n`;
        });
        const extrasTotal = items.reduce((acc, item) => acc + (item.price * item.quantity), 0);
        decorativesText += `*Decoratives Subtotal: ₹${extrasTotal}*\n`;
      }

    const flavourName = activeFlavours.find(f => f.id === formData.flavour)?.name || formData.flavour;

    const message = `
*New Custom Order!*

*Customer Details*
Name: ${formData.name}
Contact: ${formData.contact}

*Cake Details*
Purpose: ${formData.purpose || 'Not specified'}
Flavour: ${flavourName}
Size: ${formData.size ? (SIZE_LABELS[formData.size] || formData.size) : 'Not specified'}
Need help with size?: ${formData.peopleCount ? `Feeding ${formData.peopleCount} people` : 'No'}
Name on Cake: ${formData.nameOnCake || 'None'}
Special Instructions: ${formData.specialInstructions || 'None'}

*Pickup/Delivery/Payment*
Date: ${formData.date}
Time: ${formData.time}
Type: ${formData.deliveryType}${formData.deliveryType === 'Home Delivery' ? `\nAddress: ${formData.address}` : ''}
Payment: ${formData.paymentOption}
${decorativesText}
*Design Image URL:*
${finalImageUrl || 'No image provided'}
`.trim();

      // Database Saving Logic (Sync format to match SQL table schema)
      const cakeDetailsParams = {
        purpose: formData.purpose,
        flavour: flavourName,
        size: formData.size,
        peopleCount: formData.peopleCount,
        nameOnCake: formData.nameOnCake,
        specialInstructions: formData.specialInstructions,
        decoratives: items
      };

      const deliveryDetailsParams = {
        date: formData.date,
        time: formData.time,
        type: formData.deliveryType,
        address: formData.address,
        payment: formData.paymentOption
      };

      const totalAmountPrice = (items && items.length > 0) ? items.reduce((acc, item) => acc + (item.price * item.quantity), 0) : 0;

      // Make Firebase Insertion Wait
      await addDoc(collection(db, 'orders'), {
        customer_name: formData.name,
        customer_contact: formData.contact,
        cake_details: cakeDetailsParams,
        delivery_details: deliveryDetailsParams,
        image_url: finalImageUrl || null,
        whatsapp_message: message,
        total_amount: totalAmountPrice,
        created_at: new Date().toISOString()
      });

      // Bhubneswar: 7873078137, Barbil: 9078741321
      const whatsappNumber = location === 'bhubaneswar' ? '917873078137' : '919078741321';
      const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
      window.location.href = whatsappUrl; // Replaced window.open to prevent Instagram block
      setShowDecoratives(false);
      onClose(); // Close modal after redirect

    } catch (error) {
      console.error("Order submission failed", error);
      alert(`Failed to submit order: ${(error as Error).message || "Unknown error"}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  if (showDecoratives) {
    return (
      <DecorativesModal
        isOpen={true}
        onClose={() => setShowDecoratives(false)}
        onContinue={finalizeOrderAndRedirect}
        occasion={formData.purpose}
      />
    );
  }

  return (
    <div className="fixed inset-0 z-[200] bg-black/60 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      <div 
        className="bg-white rounded-2xl w-full max-w-2xl shadow-xl relative mt-auto mb-auto md:my-8"
        onClick={(e) => e.stopPropagation()}
      >
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-full p-2 transition-colors z-10"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="p-6 sm:p-8 max-h-[90vh] overflow-y-auto scrollbar-hide">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Complete Your Order</h2>
            <p className="text-gray-500 text-sm">Fill in the details below and we'll take you to WhatsApp to confirm.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            
            {/* Design Image / Photo Upload */}
            {!initialImageSrc && (
              <div className="bg-pink-50 rounded-xl p-4 border border-pink-100 text-center">
                <label className="block text-sm font-semibold text-gray-800 mb-3">
                  Upload Custom Design Photo (Optional)
                </label>
                
                <div 
                  className={cn(
                    "relative group cursor-pointer border-2 border-dashed border-pink-300 bg-white rounded-xl overflow-hidden min-h-[160px] flex items-center justify-center transition-all",
                    !photoPreview && "hover:bg-pink-100/50"
                  )}
                  onClick={handlePhotoUploadClick}
                >
                  {photoPreview ? (
                    <>
                      <img src={photoPreview} alt="Order Design" className="w-full h-full object-contain max-h-[300px]" />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                        <span className="text-white font-medium flex items-center gap-2"><Upload className="w-4 h-4" /> Change Image</span>
                      </div>
                    </>
                  ) : (
                    <div className="text-pink-500 font-medium flex flex-col items-center gap-2">
                      <div className="w-12 h-12 bg-pink-100 rounded-full flex items-center justify-center">
                        <ImageIcon className="w-6 h-6" />
                      </div>
                      <span>Click to attach photo from gallery</span>
                    </div>
                  )}
                </div>
                <input 
                  type="file"
                  ref={fileInputRef}
                  className="hidden"
                  accept="image/*"
                  onChange={handleFileChange}
                />
              </div>
            )}

            {/* Customer Details */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-600 mb-1">Name *</label>
                <input required type="text" name="name" value={formData.name} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#FF4081] outline-none" placeholder="Your Name" />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">Contact No *</label>
                <input required type="tel" name="contact" value={formData.contact} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#FF4081] outline-none" placeholder="10-digit number" />
              </div>
            </div>

            {/* Cake Details */}
            <div>
              <label className="block text-sm text-gray-600 mb-1">Purpose / Occasion</label>
              <input type="text" name="purpose" value={formData.purpose} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#FF4081] outline-none" placeholder="e.g. Birthday, Anniversary" />
            </div>

            <div>
              <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between mb-1 gap-1">
                <label className="block text-sm text-gray-600">Flavour *</label>
                {location && (
                  <div className="flex flex-col items-end sm:items-end mt-2 sm:mt-0">
                    <a 
                      href={location === 'bhubaneswar' ? 'https://pdflink.to/44210f84/' : 'https://pdflink.to/92e1c0d1/'} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="bg-red-500 hover:bg-red-600 text-white font-bold py-1 px-3 rounded text-sm transition-colors whitespace-nowrap"
                    >
                      View Menu
                    </a>
                    <span className="text-xs text-red-600 font-bold mt-1">
                      customizations charge extra
                    </span>
                  </div>
                )}
              </div>
              <select required name="flavour" value={formData.flavour} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#FF4081] outline-none bg-white">
                <option value="">Select a flavour...</option>
                {Object.entries(groupedFlavours).map(([category, flavours]) => (
                  <optgroup key={category} label={category}>
                    {flavours.map(f => (
                      <option key={f.id} value={f.id}>{f.name}</option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>

            <div className="bg-gray-50 rounded-lg p-4 border border-gray-100 space-y-4">
              <div>
                <label className="block text-sm text-gray-600 mb-2">Size (Select size OR specify people count below) *</label>
                {formData.flavour ? (
                  <div className="flex flex-wrap gap-2">
                    {availableSizes.map(s => (
                      <label key={s} className="cursor-pointer">
                        <input type="radio" name="size" value={s} required={!formData.peopleCount} checked={formData.size === s} onChange={handleChange} className="hidden" />
                        <span className={cn(
                          "px-3 py-1.5 rounded-full text-sm font-medium border transition-colors inline-block",
                          formData.size === s ? "bg-[#FF4081] text-white border-[#FF4081]" : "bg-white text-gray-600 border-gray-200 hover:bg-gray-100"
                        )}>
                          {SIZE_LABELS[s] || s}
                        </span>
                      </label>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500 italic">Please select a flavour first to see available sizes.</p>
                )}
                {/* Base price display removed */}
              </div>
              <div className="pt-2 border-t border-gray-200">
                  <label className="block text-sm text-gray-600 mb-1">Need help deciding size? (Tell us how many people)</label>
                  <input type="number" name="peopleCount" required={!formData.size} value={formData.peopleCount} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#FF4081] outline-none bg-white" placeholder="e.g. 15" />
              </div>
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-1">Name to be written on the cake</label>
              <input type="text" name="nameOnCake" value={formData.nameOnCake} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#FF4081] outline-none" placeholder="Happy Birthday ..." />
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-1">Special Instructions (Optional)</label>
              <textarea name="specialInstructions" value={formData.specialInstructions} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#FF4081] outline-none min-h-[80px]" placeholder="e.g. Less sweet, extra chocolate, etc." />
            </div>

            {/* Pickup / Delivery Date & Time */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm text-gray-600 mb-1">Date *</label>
                <input required type="date" name="date" value={formData.date} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#FF4081] outline-none" />
              </div>
              <div>
                <label className="block text-sm text-gray-600 mb-1">Time *</label>
                <select required name="time" value={formData.time} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#FF4081] outline-none bg-white">
                    <option value="">Select a time...</option>
                    {generateTimeSlots().map(slot => (
                        <option key={slot} value={slot}>{slot}</option>
                    ))}
                </select>
              </div>
            </div>

            <div className="pt-2">
               <label className="block text-sm text-gray-600 mb-2">Order Type *</label>
               <div className="flex gap-4 mb-4 items-center">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" name="deliveryType" value="Pickup" checked={formData.deliveryType === 'Pickup'} onChange={handleChange} className="text-[#FF4081] focus:ring-[#FF4081] w-4 h-4" />
                    <span className="font-medium text-gray-700">Pickup</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" name="deliveryType" value="Home Delivery" checked={formData.deliveryType === 'Home Delivery'} onChange={handleChange} className="text-[#FF4081] focus:ring-[#FF4081] w-4 h-4" />
                    <span className="font-medium text-gray-700">Home Delivery</span>
                  </label>
               </div>
               {formData.deliveryType === 'Pickup' && (
                  <div className="mb-4 pl-6">
                    <button 
                      type="button"
                      onClick={() => setShowLocation(!showLocation)}
                      className="text-[#FF4081] hover:underline text-sm font-medium"
                    >
                      {showLocation ? 'Hide Location' : 'See Location'}
                    </button>
                    {showLocation && (
                      <div className="mt-2 text-sm text-gray-600 bg-pink-50 p-3 rounded-lg border border-pink-100 italic">
                        {location === 'barbil' 
                          ? "Near Adhar centre, Barbil, Odisha 758035" 
                          : "257, Jayadev Vihar-Ekamra Kanana Rd, beside Mayfair Convention Road, Side Gate, Nayapalli, Bhubaneswar, Odisha 751013"}
                      </div>
                    )}
                  </div>
               )}
               {formData.deliveryType === 'Home Delivery' && (
                  <div className="mb-4 bg-pink-50/50 p-4 rounded-xl border border-pink-100">
                    <label className="block text-sm font-semibold text-gray-800 mb-1">Enter Address *</label>
                    <textarea required name="address" value={formData.address} onChange={handleChange} className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-[#FF4081] outline-none min-h-[80px]" placeholder="Full delivery address..."></textarea>
                    <p className="text-sm font-bold text-red-500 mt-2 flex items-center gap-1">
                      <span>*</span> Delivery charges extra
                    </p>
                  </div>
               )}

               <label className="block text-sm text-gray-600 mb-2 mt-4">Payment Option *</label>
               <div className="flex flex-col gap-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input type="radio" name="paymentOption" value="50% Advance" checked={formData.paymentOption === '50% Advance'} onChange={handleChange} className="text-[#FF4081] focus:ring-[#FF4081] w-4 h-4" />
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

            <button 
              type="submit" 
              disabled={isSubmitting}
              className="w-full bg-[#FF4081] hover:bg-[#F50057] text-white font-bold text-lg py-4 rounded-xl transition-colors shadow-lg shadow-pink-200 mt-6 flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <><Loader2 className="w-5 h-5 animate-spin" /> Processing...</>
              ) : (
                "Proceed to WhatsApp"
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
