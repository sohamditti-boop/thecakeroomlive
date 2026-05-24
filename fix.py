with open('c:/Users/soham/Downloads/Kimi_Agent_CakeRoom/app/src/pages/admin/Dashboard.tsx', 'r', encoding='utf-8') as f:
    lines = f.readlines()
        
start_idx = -1
end_idx = -1
for i, line in enumerate(lines):
    if '{editingPriceId === product.id ? (' in line:
        start_idx = i
    if '{pendingImages.length > 0 && (' in line and start_idx != -1:
        end_idx = i - 1
        break
        
if start_idx == -1 or end_idx == -1:
    print('Could not find boundaries', start_idx, end_idx)
    exit(1)

replacement = '''                                {editingPriceId === product.id ? (
                                 <div className="flex items-center gap-1">
                                   <input 
                                     type="number"
                                     value={tempPrice}
                                     onChange={(e) => setTempPrice(parseInt(e.target.value) || 0)}
                                     className="w-16 px-1 py-0.5 text-[10px] border border-pink-300 rounded focus:ring-1 focus:ring-pink-500 outline-none"
                                     autoFocus
                                     onKeyDown={(e) => {
                                         if (e.key === 'Enter') {
                                             updateProduct(product.id, { price: tempPrice });
                                             setEditingPriceId(null);
                                         } else if (e.key === 'Escape') {
                                             setEditingPriceId(null);
                                         }
                                     }}
                                   />
                                   <button 
                                     onClick={() => {
                                         updateProduct(product.id, { price: tempPrice });
                                         setEditingPriceId(null);
                                     }}
                                     className="p-1 bg-green-500 text-white rounded hover:bg-green-600"
                                   >
                                     <Save className="w-3 h-3" />
                                   </button>
                                 </div>
                               ) : (
                                 <div className="flex items-center">
                                   <span className="text-[10px] font-bold text-pink-500 bg-pink-50 px-1.5 py-0.5 rounded">₹{product.price}</span>
                                   {!product.is_active && <span className="text-[10px] bg-red-100 text-red-600 px-1.5 py-0.5 rounded font-bold ml-1">Hidden</span>}
                                 </div>
                               )}
                               <span className="text-[9px] text-gray-400 truncate max-w-[60px]">{activeTab === 'flavour-designs' ? flavours.find(f => f.id === product.subcategory)?.name || product.subcategory : product.subcategory}</span>
                             </div>
                        </div>
                     </div>
                   ))}
                 </div>
                 
                 {filteredProducts.length === 0 && (
                     <div className="text-center py-12 text-gray-400">
                         <p>No images in this category yet.</p>
                     </div>
                 )}
             </>
         )}
      </main>

      {/* Add Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl p-6 h-[80vh] flex flex-col">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-xl font-bold text-gray-900">Add New Images</h3>
              <button onClick={() => setIsAddModalOpen(false)} className="text-gray-400 hover:text-gray-600"><X className="w-5 h-5" /></button>
            </div>
            
            <form onSubmit={handleAddImages} className="flex-1 flex flex-col min-h-0 space-y-4">

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Paste Images Here</label>
                <div 
                    className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:bg-gray-50 focus-within:ring-2 focus-within:ring-[#FF4081] focus-within:border-transparent transition-all cursor-text"
                    tabIndex={0}
                    onPaste={handlePaste}
                >
                    <p className="text-gray-500 font-medium">Click here and press <span className="text-gray-800 border px-1 rounded">Ctrl + V</span> to paste images</p>
                    <p className="text-xs text-gray-400 mt-2">You can paste multiple images at once from your clipboard</p>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Cake Name / Title Prefix (Optional)</label>
                <input 
                  type="text" 
                  value={newImageName}
                  onChange={(e) => setNewImageName(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF4081] focus:border-transparent outline-none"
                  placeholder="e.g. Blue Cricket Theme Cake"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Price (₹)</label>
                  <input 
                    type="number" 
                    value={newImagePrice}
                    onChange={(e) => setNewImagePrice(parseInt(e.target.value) || 0)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF4081] focus:border-transparent outline-none"
                    placeholder="e.g. 450"
                  />
                </div>
                <div>
                   <label className="block text-sm font-medium text-gray-700 mb-1">
                      {activeTab === 'flavour-designs' ? 'Target Flavour' : 'Target Subcategory'}
                   </label>
                   {activeTab === 'flavour-designs' ? (
                       <select 
                          value={activeSubcategory || ''}
                          onChange={e => setActiveSubcategory(e.target.value)}
                          className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 outline-none focus:ring-2 focus:ring-[#FF4081] cursor-pointer"
                          required
                       >
                          <option value="" disabled>Select a Flavour</option>
                          {flavours.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
                       </select>
                   ) : (
                       <div className="px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm font-medium text-gray-600 flex items-center h-[42px]">
                          {activeSubcategory ? categories.find(c => c.id === activeTab)?.subcategories.flatMap(g => g.items).find(i => i.id === activeSubcategory)?.label || activeSubcategory : 'None selected'}
                       </div>
                   )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description (Optional)</label>
                <textarea 
                  value={newImageDescription}
                  onChange={(e) => setNewImageDescription(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF4081] focus:border-transparent outline-none max-h-24"
                  placeholder="e.g. A beautiful two-tier cake perfect for..."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Available Weights (Comma separated)</label>
                    <input 
                      type="text" 
                      value={newImageWeights.join(', ')}
                      onChange={(e) => setNewImageWeights(e.target.value.split(',').map(w => w.trim()).filter(Boolean))}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#FF4081] focus:border-transparent outline-none"
                      placeholder="e.g. 0.5kg, 1kg, 2kg"
                    />
                  </div>
                  <div className="flex items-center mt-6">
                    <label className="flex items-center gap-3 cursor-pointer">
                      <span className="text-sm font-medium text-gray-700 select-none">Show to Customers</span>
                      <div className="relative">
                        <input type="checkbox" className="sr-only" checked={newImageActive} onChange={e => setNewImageActive(e.target.checked)} />
                        <div className={`block w-12 h-6 rounded-full transition-colors ${newImageActive ? 'bg-green-500' : 'bg-gray-300'}`}></div>
                        <div className={`dot absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform ${newImageActive ? 'transform translate-x-6' : ''}`}></div>
                      </div>
                    </label>
                  </div>
              </div>\n'''

lines = lines[:start_idx] + [replacement] + lines[end_idx+1:]  # type: ignore[index]
    
with open('c:/Users/soham/Downloads/Kimi_Agent_CakeRoom/app/src/pages/admin/Dashboard.tsx', 'w', encoding='utf-8') as f:
    f.writelines(lines)
    
print("Successfully fixed!")
