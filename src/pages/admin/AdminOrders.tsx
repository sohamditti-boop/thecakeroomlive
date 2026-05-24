import { useState, useEffect } from 'react';
import { db } from '@/lib/firebase';
import { collection, getDocs, doc, updateDoc, deleteDoc, query, orderBy } from 'firebase/firestore';
import { Trash2, ExternalLink, Printer, ChevronDown } from 'lucide-react';
import { format } from 'date-fns';
import { fixImageUrl } from '@/lib/utils';
import type { OrderStatus } from '@/data/types';

interface CakeDetails {
  purpose?: string;
  flavour?: string;
  size?: string;
  peopleCount?: number;
  nameOnCake?: string;
  specialInstructions?: string;
  decoratives?: Array<{ name: string; quantity: number }>;
  items?: Array<{
    productName: string;
    flavour: string;
    weight: string;
    quantity: number;
    unitPrice: number;
    cakeMessage?: string;
  }>;
}

interface DeliveryDetails {
  type?: string;
  date?: string;
  time?: string;
  payment?: string;
  address?: string;
  pincode?: string;
  location?: string;
}

interface OrderRow {
  id: string;
  created_at: string;
  customer_name: string;
  customer_contact: string;
  cake_details: CakeDetails;
  delivery_details: DeliveryDetails;
  total_amount: number;
  image_url: string;
  whatsapp_message: string;
  status?: OrderStatus;
}

const STATUS_OPTIONS: { value: OrderStatus; label: string; color: string; bg: string }[] = [
  { value: 'new', label: 'New', color: 'text-blue-700', bg: 'bg-blue-50 border-blue-200' },
  { value: 'accepted', label: 'Accepted', color: 'text-purple-700', bg: 'bg-purple-50 border-purple-200' },
  { value: 'baking', label: 'Baking', color: 'text-orange-700', bg: 'bg-orange-50 border-orange-200' },
  { value: 'out_for_delivery', label: 'Out for Delivery', color: 'text-cyan-700', bg: 'bg-cyan-50 border-cyan-200' },
  { value: 'delivered', label: 'Delivered', color: 'text-green-700', bg: 'bg-green-50 border-green-200' },
  { value: 'cancelled', label: 'Cancelled', color: 'text-red-700', bg: 'bg-red-50 border-red-200' },
];

const getStatusInfo = (status: string) => {
  return STATUS_OPTIONS.find(s => s.value === status) || STATUS_OPTIONS[0];
};

const AdminOrders = () => {
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('all');

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const q = query(collection(db, 'orders'), orderBy('created_at', 'desc'));
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(docSnap => ({ id: docSnap.id, ...docSnap.data() }));

      setOrders(data as OrderRow[] || []);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (orderId: string, newStatus: OrderStatus) => {
    try {
      await updateDoc(doc(db, 'orders', orderId), { status: newStatus });
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Failed to update order status.');
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to delete the order from ${name}?`)) return;
    
    try {
      await deleteDoc(doc(db, 'orders', id));
      setOrders(orders.filter(o => o.id !== id));
    } catch (error) {
      console.error('Error deleting order:', error);
      alert('Failed to delete order.');
    }
  };

  const handlePrint = (order: OrderRow) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const itemsHtml = order.cake_details?.items?.map((item, i) => `
      <tr>
        <td style="padding:6px;border-bottom:1px solid #eee">${i + 1}</td>
        <td style="padding:6px;border-bottom:1px solid #eee">${item.productName}</td>
        <td style="padding:6px;border-bottom:1px solid #eee">${item.flavour}</td>
        <td style="padding:6px;border-bottom:1px solid #eee">${item.weight}</td>
        <td style="padding:6px;border-bottom:1px solid #eee">${item.quantity || 1}</td>
        <td style="padding:6px;border-bottom:1px solid #eee">₹${(item.unitPrice * (item.quantity || 1))}</td>
      </tr>
    `).join('') || `
      <tr>
        <td colspan="6" style="padding:6px">
          Flavour: ${order.cake_details?.flavour || 'N/A'} | 
          Size: ${order.cake_details?.size || 'N/A'}
        </td>
      </tr>
    `;

    printWindow.document.write(`
      <html><head><title>Order Receipt - ${order.customer_name}</title>
      <style>body{font-family:Arial,sans-serif;padding:20px;max-width:600px;margin:0 auto}h2{color:#FF4081;margin-bottom:4px}table{width:100%;border-collapse:collapse;margin:12px 0}th{background:#f8f8f8;text-align:left;padding:8px;border-bottom:2px solid #ddd;font-size:13px}td{font-size:13px}.total{font-size:18px;font-weight:bold;text-align:right;padding-top:12px}</style>
      </head><body>
      <h2>The Cake Room</h2>
      <p style="color:#666;font-size:12px">Order Receipt</p>
      <hr/>
      <p><strong>Customer:</strong> ${order.customer_name}<br/>
      <strong>Phone:</strong> ${order.customer_contact}<br/>
      <strong>Date:</strong> ${format(new Date(order.created_at), 'PPP h:mm a')}</p>
      <table>
        <thead><tr><th>#</th><th>Item</th><th>Flavour</th><th>Size</th><th>Qty</th><th>Price</th></tr></thead>
        <tbody>${itemsHtml}</tbody>
      </table>
      <p class="total">Total: ₹${order.total_amount}</p>
      <hr/>
      <p><strong>Delivery:</strong> ${order.delivery_details?.type || 'N/A'}<br/>
      <strong>When:</strong> ${order.delivery_details?.date || 'N/A'} at ${order.delivery_details?.time || 'N/A'}</p>
      ${order.delivery_details?.address ? `<p><strong>Address:</strong> ${order.delivery_details.address}</p>` : ''}
      ${order.cake_details?.specialInstructions ? `<p><strong>Instructions:</strong> ${order.cake_details.specialInstructions}</p>` : ''}
      </body></html>
    `);
    printWindow.document.close();
    printWindow.print();
  };

  const filteredOrders = statusFilter === 'all'
    ? orders
    : orders.filter(o => (o.status || 'new') === statusFilter);

  return (
    <div className="flex flex-col h-full bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="p-6 border-b border-gray-100 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-gray-50/50">
        <div>
          <h2 className="text-xl font-bold text-gray-900">Order Management</h2>
          <p className="text-sm text-gray-500 mt-1">View, manage and track all customer orders.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="appearance-none pl-3 pr-8 py-2 border border-gray-200 rounded-lg text-sm font-medium bg-white focus:ring-2 focus:ring-[#FF4081] outline-none"
            >
              <option value="all">All Orders ({orders.length})</option>
              {STATUS_OPTIONS.map(opt => (
                <option key={opt.value} value={opt.value}>
                  {opt.label} ({orders.filter(o => (o.status || 'new') === opt.value).length})
                </option>
              ))}
            </select>
            <ChevronDown className="w-4 h-4 text-gray-400 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
          <div className="text-sm font-medium text-gray-500 bg-white px-4 py-2 rounded-lg border border-gray-100 shadow-sm">
            Showing: <span className="text-gray-900">{filteredOrders.length}</span>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6 bg-gray-50/20">
        {loading ? (
          <div className="h-full flex items-center justify-center text-[#FF4081]">
            <div className="w-8 h-8 border-4 border-[#FF4081] border-t-transparent rounded-full animate-spin"></div>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-xl border border-gray-100 border-dashed">
            <h3 className="text-lg font-medium text-gray-900 mt-4">No orders found</h3>
            <p className="text-gray-500 mt-1">
              {statusFilter === 'all' ? 'When customers place orders, they will appear here.' : 'No orders with this status.'}
            </p>
          </div>
        ) : (
          <div className="grid gap-4">
            {filteredOrders.map((order) => {
              const statusInfo = getStatusInfo(order.status || 'new');

              return (
                <div key={order.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 hover:shadow-md transition-shadow">
                  <div className="flex flex-col lg:flex-row gap-6">
                    {/* Left: Image */}
                    <div className="w-full lg:w-48 h-48 bg-gray-50 rounded-lg overflow-hidden shrink-0 border border-gray-100">
                      {order.image_url ? (
                        <img src={fixImageUrl(order.image_url)} alt="Cake Design" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm">
                          No Image
                        </div>
                      )}
                    </div>
                    
                    {/* Middle: Details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between mb-2 flex-wrap gap-2">
                         <div>
                           <h3 className="text-lg font-bold text-gray-900 truncate">{order.customer_name}</h3>
                           <p className="text-sm text-gray-500">{order.customer_contact}</p>
                         </div>
                         <div className="flex items-center gap-2 flex-wrap">
                           {/* Status Badge / Dropdown */}
                           <select
                             value={order.status || 'new'}
                             onChange={e => handleStatusChange(order.id, e.target.value as OrderStatus)}
                             className={`appearance-none px-3 py-1.5 rounded-full text-xs font-bold border cursor-pointer ${statusInfo.bg} ${statusInfo.color}`}
                           >
                             {STATUS_OPTIONS.map(opt => (
                               <option key={opt.value} value={opt.value}>{opt.label}</option>
                             ))}
                           </select>
                           <span className="inline-block px-2.5 py-1 bg-gray-100 text-gray-700 font-medium text-xs rounded-full">
                             {format(new Date(order.created_at), 'PPP h:mm a')}
                           </span>
                         </div>
                      </div>
                      
                      {/* Cart Items (new format) */}
                      {order.cake_details?.items && order.cake_details.items.length > 0 ? (
                        <div className="mt-4 bg-gray-50 rounded-lg p-3 border border-gray-100">
                          <strong className="text-xs text-gray-500 uppercase tracking-wider block mb-2">Order Items</strong>
                          <div className="space-y-2">
                            {order.cake_details.items.map((item, idx) => (
                              <div key={idx} className="flex items-center justify-between text-sm">
                                <div>
                                  <span className="font-medium text-gray-800">{item.productName}</span>
                                  <span className="text-gray-400 ml-2">{item.flavour} · {item.weight} × {item.quantity}</span>
                                  {item.cakeMessage && (
                                    <span className="text-gray-400 ml-2 italic">"{item.cakeMessage}"</span>
                                  )}
                                </div>
                                <span className="font-bold text-gray-800">₹{item.unitPrice * (item.quantity || 1)}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                          <div className="space-y-1.5 text-sm">
                            <strong className="text-gray-700 block mb-2">Cake Details</strong>
                            <p className="text-gray-600"><span className="text-gray-400">Occasion:</span> {order.cake_details?.purpose || 'N/A'}</p>
                            <p className="text-gray-600"><span className="text-gray-400">Flavour:</span> {order.cake_details?.flavour}</p>
                            <p className="text-gray-600"><span className="text-gray-400">Size:</span> {order.cake_details?.size || `${order.cake_details?.peopleCount} people`}</p>
                            {order.cake_details?.nameOnCake && <p className="text-gray-600"><span className="text-gray-400">Name on Cake:</span> {order.cake_details?.nameOnCake}</p>}
                          </div>
                          <div className="space-y-1.5 text-sm">
                             <strong className="text-gray-700 block mb-2">Delivery Details</strong>
                             <p className="text-gray-600"><span className="text-gray-400">Type:</span> {order.delivery_details?.type}</p>
                             <p className="text-gray-600"><span className="text-gray-400">When:</span> {order.delivery_details?.date} at {order.delivery_details?.time}</p>
                             <p className="text-gray-600"><span className="text-gray-400">Payment:</span> {order.delivery_details?.payment}</p>
                             {order.total_amount > 0 && <p className="text-gray-600"><span className="text-gray-400">Total:</span> ₹{order.total_amount}</p>}
                          </div>
                        </div>
                      )}
                      
                      {/* Delivery info for cart orders */}
                      {order.delivery_details?.pincode && (
                        <div className="mt-3 space-y-1.5 text-sm">
                          <p className="text-gray-600"><span className="text-gray-400">Delivery:</span> {order.delivery_details?.type} · {order.delivery_details?.date} at {order.delivery_details?.time}</p>
                          {order.delivery_details?.address && (
                            <p className="text-gray-600"><span className="text-gray-400">Address:</span> {order.delivery_details.address}</p>
                          )}
                          <p className="text-gray-600"><span className="text-gray-400">Pincode:</span> {order.delivery_details.pincode} ({order.delivery_details?.location})</p>
                        </div>
                      )}

                      {order.cake_details?.specialInstructions && (
                        <div className="mt-4 p-3 bg-yellow-50/50 rounded-lg text-sm text-yellow-800 border border-yellow-100">
                          <span className="font-semibold block mb-1">Instructions:</span>
                          {order.cake_details.specialInstructions}
                        </div>
                      )}

                      {order.cake_details?.decoratives && order.cake_details.decoratives.length > 0 && (
                        <div className="mt-4 text-sm text-gray-600">
                          <span className="font-semibold text-gray-700">Decoratives: </span>
                          {order.cake_details.decoratives.map((d: { name: string; quantity: number }) => `${d.name} (x${d.quantity})`).join(', ')}
                        </div>
                      )}

                      {order.total_amount > 0 && (
                        <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between">
                          <span className="text-sm text-gray-500">Order Total</span>
                          <span className="text-lg font-bold text-gray-900">₹{order.total_amount}</span>
                        </div>
                      )}
                    </div>

                    {/* Right: Actions */}
                    <div className="flex flex-row lg:flex-col items-center lg:items-end justify-between lg:justify-start gap-2 shrink-0 border-t lg:border-t-0 border-gray-100 pt-4 lg:pt-0">
                      <button
                        onClick={() => handlePrint(order)}
                        className="text-gray-500 hover:bg-gray-100 p-2 rounded-lg transition-colors flex items-center justify-center"
                        title="Print Receipt"
                      >
                        <Printer className="w-5 h-5" />
                      </button>
                      <a 
                        href={`https://wa.me/?text=${encodeURIComponent(order.whatsapp_message)}`} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-[#FF4081] hover:bg-pink-50 p-2 rounded-lg transition-colors flex items-center justify-center"
                        title="Open generated WhatsApp message"
                      >
                        <ExternalLink className="w-5 h-5" />
                      </a>
                      <button
                        onClick={() => handleDelete(order.id, order.customer_name)}
                        className="text-red-500 hover:bg-red-50 p-2 rounded-lg transition-colors flex items-center justify-center"
                        title="Delete Order"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>

                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminOrders;
