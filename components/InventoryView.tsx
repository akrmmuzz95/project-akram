
import React, { useState } from 'react';
import { Product } from '../types';
import { store } from '../services/mockStore';
import { Plus, Edit2, Trash2, Package, TrendingDown, TrendingUp, Sparkles, X } from 'lucide-react';

interface InventoryViewProps {
  products: Product[];
  onUpdate: () => void;
}

const InventoryView: React.FC<InventoryViewProps> = ({ products, onUpdate }) => {
  const [isModalOpen, setModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);

  const handleDelete = (id: string) => {
    if (confirm('Hapus produk ini secara permanen?')) {
      store.deleteProduct(id);
      onUpdate();
    }
  };

  const adjustStock = (id: string, delta: number) => {
    const product = products.find(p => p.id === id);
    if (product) {
      const newStock = Math.max(0, product.stock + delta);
      store.saveProduct({ ...product, stock: newStock });
      onUpdate();
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingProduct) {
      const productToSave = {
        ...editingProduct,
        id: editingProduct.id || Date.now().toString(),
        // Calculate price if promo
        price: editingProduct.isPromo && editingProduct.originalPrice 
               ? editingProduct.price 
               : (editingProduct.price || 0)
      } as Product;
      store.saveProduct(productToSave);
      setModalOpen(false);
      setEditingProduct(null);
      onUpdate();
    }
  };

  return (
    <div className="p-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Manajemen Inventaris (Admin)</h2>
          <p className="text-slate-500">Tambah barang, atur promo, dan kontrol stok</p>
        </div>
        <button 
          onClick={() => {
            setEditingProduct({ name: '', price: 0, stock: 0, sku: '', category: 'Makanan', isPromo: false });
            setModalOpen(true);
          }}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-2xl flex items-center gap-2 font-bold shadow-lg shadow-indigo-500/20 transition-all"
        >
          <Plus size={20} />
          Tambah Produk Baru
        </button>
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Produk</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">SKU</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Harga & Promo</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest">Kontrol Stok</th>
              <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-widest text-right">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {products.map(product => (
              <tr key={product.id} className="hover:bg-slate-50 transition-colors group">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center shrink-0">
                      <Package size={20} className="text-slate-400" />
                    </div>
                    <div>
                        <span className="font-semibold text-slate-700 block">{product.name}</span>
                        <span className="text-[10px] text-slate-400 uppercase font-bold">{product.category}</span>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 text-slate-500 font-mono text-sm">{product.sku}</td>
                <td className="px-6 py-4">
                  <div className="flex flex-col">
                    <span className="font-bold text-emerald-600">Rp {product.price.toLocaleString()}</span>
                    {product.isPromo && (
                        <div className="flex items-center gap-1 mt-1">
                            <Sparkles size={10} className="text-amber-500" />
                            <span className="text-[10px] bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded font-bold uppercase">Promo Active</span>
                        </div>
                    )}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <button onClick={() => adjustStock(product.id, -1)} className="p-1.5 bg-rose-50 text-rose-600 rounded-lg hover:bg-rose-100"><TrendingDown size={14}/></button>
                    <span className={`font-bold w-8 text-center ${product.stock < 5 ? 'text-rose-600 animate-pulse' : 'text-slate-700'}`}>
                      {product.stock}
                    </span>
                    <button onClick={() => adjustStock(product.id, 1)} className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg hover:bg-emerald-100"><TrendingUp size={14}/></button>
                  </div>
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={() => { setEditingProduct(product); setModalOpen(true); }}
                      className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                    >
                      <Edit2 size={18} />
                    </button>
                    <button 
                      onClick={() => handleDelete(product.id)}
                      className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[150] flex items-center justify-center p-4">
          <div className="bg-white rounded-[2.5rem] w-full max-w-lg overflow-hidden shadow-2xl">
            <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h3 className="text-xl font-bold">{editingProduct?.id ? 'Edit Produk' : 'Tambah Produk'}</h3>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-600"><X size={24}/></button>
            </div>
            <form onSubmit={handleSave} className="p-8 space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div className="col-span-2">
                    <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Nama Produk</label>
                    <input 
                    required
                    type="text" 
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-4 outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500"
                    value={editingProduct?.name || ''}
                    onChange={e => setEditingProduct({ ...editingProduct, name: e.target.value })}
                    />
                </div>
                <div>
                  <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">SKU</label>
                  <input 
                    required
                    type="text" 
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-4 outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500"
                    value={editingProduct?.sku || ''}
                    onChange={e => setEditingProduct({ ...editingProduct, sku: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Kategori</label>
                  <select 
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-4 outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500"
                    value={editingProduct?.category || 'Makanan'}
                    onChange={e => setEditingProduct({ ...editingProduct, category: e.target.value })}
                  >
                    <option>Makanan</option>
                    <option>Minuman</option>
                    <option>Snack</option>
                    <option>Lainnya</option>
                  </select>
                </div>
              </div>

              <div className="bg-indigo-50/50 p-6 rounded-[2rem] border border-indigo-100 space-y-4">
                <div className="flex items-center justify-between">
                    <label className="text-sm font-bold text-indigo-900">Aktifkan Harga Promo?</label>
                    <input 
                        type="checkbox" 
                        className="w-6 h-6 rounded-lg text-indigo-600 focus:ring-indigo-500 border-slate-300"
                        checked={editingProduct?.isPromo || false}
                        onChange={e => setEditingProduct({ ...editingProduct, isPromo: e.target.checked })}
                    />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-[10px] font-black text-indigo-400 uppercase mb-1">Harga Normal</label>
                        <input 
                            required
                            type="number" 
                            className="w-full bg-white border border-indigo-100 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-indigo-500"
                            value={editingProduct?.originalPrice || editingProduct?.price || 0}
                            onChange={e => setEditingProduct({ ...editingProduct, originalPrice: Number(e.target.value), price: editingProduct?.isPromo ? (editingProduct.price || 0) : Number(e.target.value) })}
                        />
                    </div>
                    {editingProduct?.isPromo && (
                        <div>
                            <label className="block text-[10px] font-black text-rose-400 uppercase mb-1">Harga Diskon</label>
                            <input 
                                required
                                type="number" 
                                className="w-full bg-white border border-rose-100 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-rose-500"
                                value={editingProduct?.price || 0}
                                onChange={e => setEditingProduct({ ...editingProduct, price: Number(e.target.value) })}
                            />
                        </div>
                    )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-black text-slate-400 uppercase tracking-widest mb-2">Stok Awal</label>
                <input 
                  required
                  type="number" 
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-4 outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500"
                  value={editingProduct?.stock || 0}
                  onChange={e => setEditingProduct({ ...editingProduct, stock: Number(e.target.value) })}
                />
              </div>

              <div className="flex gap-4 pt-4">
                <button 
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold py-4 rounded-[1.5rem] transition-all"
                >
                  Batal
                </button>
                <button 
                  type="submit"
                  className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-[1.5rem] shadow-xl shadow-indigo-500/20 transition-all"
                >
                  Simpan Produk
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default InventoryView;
