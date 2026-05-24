import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '@/context/CartContext';
import { fixImageUrl } from '@/lib/utils';
import { Trash2, Plus, Minus, ShoppingBag, ArrowLeft } from 'lucide-react';

const CartPage = () => {
  const { items, removeFromCart, updateQuantity, subtotal, itemCount } = useCart();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col">
        <div className="sticky top-0 z-40 bg-white border-b border-gray-100 shadow-sm">
          <div className="max-w-5xl mx-auto px-4 py-3 flex items-center gap-3">
            <button onClick={() => navigate('/')} className="text-gray-600 hover:text-gray-900">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-lg font-bold text-gray-900">Your Cart</h1>
          </div>
        </div>
        <div className="flex-1 flex flex-col items-center justify-center gap-4 p-8">
          <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center">
            <ShoppingBag className="w-10 h-10 text-gray-300" />
          </div>
          <h2 className="text-xl font-bold text-gray-800">Your cart is empty</h2>
          <p className="text-gray-500 text-center max-w-sm">
            Browse our delicious collection of cakes and add your favorites to get started!
          </p>
          <Link
            to="/"
            className="mt-4 bg-[#FF4081] hover:bg-[#F50057] text-white px-8 py-3 rounded-xl font-bold shadow-lg shadow-pink-200 transition-all hover:scale-105 active:scale-95"
          >
            Browse Cakes
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Bar */}
      <div className="sticky top-0 z-40 bg-white border-b border-gray-100 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate(-1)} className="text-gray-600 hover:text-gray-900">
              <ArrowLeft className="w-5 h-5" />
            </button>
            <h1 className="text-lg font-bold text-gray-900">Your Cart ({itemCount} items)</h1>
          </div>
          <Link to="/" className="text-[#FF4081] font-medium text-sm hover:underline">
            Continue Shopping
          </Link>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-6 md:py-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {items.map(item => (
              <div
                key={item.id}
                className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex gap-4"
              >
                {/* Image */}
                <Link to={`/cake/${item.productId}`} className="shrink-0">
                  <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-lg overflow-hidden bg-gray-50 border border-gray-100">
                    <img
                      src={fixImageUrl(item.productImage)}
                      alt={item.productName}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  </div>
                </Link>

                {/* Details */}
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div>
                    <Link to={`/cake/${item.productId}`} className="hover:text-[#FF4081] transition-colors">
                      <h3 className="font-bold text-gray-900 truncate">{item.productName}</h3>
                    </Link>
                    <div className="flex flex-wrap gap-2 mt-1.5">
                      <span className="text-xs bg-pink-50 text-pink-600 px-2 py-0.5 rounded-full font-medium">
                        {item.flavour}
                      </span>
                      <span className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full font-medium">
                        {item.weightLabel}
                      </span>
                    </div>
                    {item.cakeMessage && (
                      <p className="text-xs text-gray-400 mt-1 italic">"{item.cakeMessage}"</p>
                    )}
                  </div>

                  <div className="flex items-center justify-between mt-3">
                    {/* Quantity Controls */}
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                        className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center hover:border-[#FF4081] hover:text-[#FF4081] transition-colors disabled:opacity-40 disabled:hover:border-gray-200 disabled:hover:text-gray-400"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-base font-bold text-gray-800 w-6 text-center">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center hover:border-[#FF4081] hover:text-[#FF4081] transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Price & Delete */}
                    <div className="flex items-center gap-3">
                      <span className="font-bold text-gray-900">₹{item.unitPrice * item.quantity}</span>
                      <button
                        onClick={() => removeFromCart(item.id)}
                        className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 sticky top-20">
              <h3 className="font-bold text-gray-900 text-lg mb-4">Order Summary</h3>

              <div className="space-y-3 border-b border-gray-100 pb-4 mb-4">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Subtotal ({itemCount} items)</span>
                  <span className="font-medium text-gray-800">₹{subtotal}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Delivery</span>
                  <span className="text-green-600 font-medium">Calculated at checkout</span>
                </div>
              </div>

              <div className="flex justify-between mb-6">
                <span className="font-bold text-gray-900">Total</span>
                <span className="font-bold text-xl text-gray-900">₹{subtotal}</span>
              </div>

              <Link
                to="/checkout"
                className="block w-full bg-[#FF4081] hover:bg-[#F50057] text-white text-center py-4 rounded-xl font-bold text-lg shadow-lg shadow-pink-200 transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                Proceed to Checkout
              </Link>

              <p className="text-xs text-gray-400 text-center mt-4">
                You'll confirm your order via WhatsApp
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
