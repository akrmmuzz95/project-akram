
import React, { useState, useMemo } from 'react';
import { Product, CartItem, Transaction } from '../types';
import { store } from '../services/mockStore';
import { Search, Plus, Minus, Trash2, ShoppingBag, CreditCard, Banknote, QrCode, X } from 'lucide-react';

interface POSViewProps {
  products: Product[];
  onComplete: () => void;
}

const POSView: React.FC<POSViewProps> = ({ products, onComplete }) => {
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<Transaction['paymentMethod']>('QRIS');
  const [showQRModal, setShowQRModal] = useState(false);

  const filteredProducts = useMemo(() => {
    return products.filter(p => 
      p.name.toLowerCase().includes(search.toLowerCase()) || 
      p.sku.toLowerCase().includes(search.toLowerCase())
    );
  }, [products, search]);

  const addToCart = (product: Product) => {
    if (product.stock <= 0) return;
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) return prev;
        return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (id: string) => setCart(prev => prev.filter(item => item.id !== id));
  const updateQuantity = (id: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === id) {
        const newQty = Math.max(1, item.quantity + delta);
        const p = products.find(prod => prod.id === id);
        if (p && newQty > p.stock) return item;
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const subtotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const tax = subtotal * 0.1;
  const total = subtotal + tax;

  const handleCheckout = () => {
    if (cart.length === 0) return;
    if (paymentMethod === 'QRIS') {
      setShowQRModal(true);
    } else {
      finalizeTransaction();
    }
  };

  const finalizeTransaction = () => {
    const newTx: Transaction = {
      id: `TX-${Date.now()}`,
      items: cart,
      total,
      timestamp: Date.now(),
      paymentMethod
    };
    store.addTransaction(newTx);
    setCart([]);
    setShowQRModal(false);
    onComplete();
    alert('Pembayaran Berhasil!');
  };

  return (
    <div className="h-full flex flex-col lg:flex-row p-6 gap-6">
      <div className="flex-1 flex flex-col gap-6">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          <input 
            type="text" 
            placeholder="Cari produk atau SKU..."
            className="w-full bg-white border border-slate-200 rounded-xl py-3 pl-12 pr-4 focus:ring-2 focus:ring-emerald-500 outline-none transition-all shadow-sm"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 overflow-auto max-h-[calc(100vh-14rem)] pb-4">
          {filteredProducts.map(product => (
            <button 
              key={product.id}
              onClick={() => addToCart(product)}
              disabled={product.stock <= 0}
              className={`bg-white border border-slate-200 rounded-2xl p-4 text-left hover:border-emerald-500 hover:shadow-md transition-all group relative overflow-hidden ${product.stock <= 0 ? 'opacity-60 grayscale' : ''}`}
            >
              {product.isPromo && (
                <div className="absolute top-2 right-2 bg-rose-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full z-10 animate-pulse">
                  PROMO
                </div>
              )}
              <div className="mb-3 bg-slate-50 rounded-xl aspect-square flex items-center justify-center relative">
                <ShoppingBag className="text-slate-300 group-hover:text-emerald-500 transition-colors" size={32} />
              </div>
              <h3 className="font-semibold text-slate-800 line-clamp-1">{product.name}</h3>
              <p className="text-sm text-slate-500 mb-1">{product.category}</p>
              <div className="flex flex-col">
                <div className="flex items-center gap-2">
                   <span className="text-emerald-600 font-bold">Rp {product.price.toLocaleString()}</span>
                   {product.originalPrice && product.originalPrice > product.price && (
                     <span className="text-[10px] text-slate-400 line-through">Rp {product.originalPrice.toLocaleString()}</span>
                   )}
                </div>
                <span className={`text-[10px] font-medium mt-1 ${product.stock > 10 ? 'text-slate-400' : 'text-red-500'}`}>
                  Stok: {product.stock}
                </span>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div className="w-full lg:w-96 bg-white border border-slate-200 rounded-3xl shadow-sm flex flex-col overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <h2 className="font-bold text-lg">Keranjang Belanja</h2>
          <span className="bg-emerald-100 text-emerald-700 text-xs font-bold px-3 py-1 rounded-full">{cart.length} Item</span>
        </div>

        <div className="flex-1 overflow-auto p-6 space-y-4">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-slate-400 gap-4 opacity-60">
              <ShoppingBag size={48} />
              <p className="text-center font-medium">Klik produk untuk<br/>menambah barang</p>
            </div>
          ) : (
            cart.map(item => (
              <div key={item.id} className="flex gap-4">
                <div className="flex-1">
                  <h4 className="font-medium text-slate-800 text-sm">{item.name}</h4>
                  <p className="text-xs text-emerald-600 font-bold">Rp {item.price.toLocaleString()}</p>
                </div>
                <div className="flex items-center gap-2 bg-slate-50 px-2 py-1 rounded-lg">
                  <button onClick={() => updateQuantity(item.id, -1)} className="p-1 hover:bg-white rounded-md transition-colors"><Minus size={12}/></button>
                  <span className="text-xs font-bold w-4 text-center">{item.quantity}</span>
                  <button onClick={() => updateQuantity(item.id, 1)} className="p-1 hover:bg-white rounded-md transition-colors"><Plus size={12}/></button>
                </div>
                <button onClick={() => removeFromCart(item.id)} className="text-slate-300 hover:text-red-500 transition-colors">
                  <Trash2 size={16} />
                </button>
              </div>
            ))
          )}
        </div>

        <div className="p-6 bg-slate-50 border-t border-slate-200">
          <div className="space-y-2 mb-6 text-sm">
            <div className="flex justify-between text-slate-500">
              <span>Subtotal</span>
              <span>Rp {subtotal.toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-slate-800 font-bold text-lg pt-2 border-t border-slate-200">
              <span>Total</span>
              <span>Rp {total.toLocaleString()}</span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 mb-6">
            {[
              { id: 'QRIS', icon: QrCode, label: 'QRIS' },
              { id: 'CASH', icon: Banknote, label: 'Tunai' },
              { id: 'DEBIT', icon: CreditCard, label: 'Debit' },
            ].map(method => (
              <button
                key={method.id}
                onClick={() => setPaymentMethod(method.id as any)}
                className={`flex flex-col items-center p-2 rounded-xl border transition-all ${
                  paymentMethod === method.id 
                  ? 'border-emerald-500 bg-emerald-50 text-emerald-600 ring-2 ring-emerald-500/20' 
                  : 'border-slate-200 bg-white text-slate-400 hover:border-slate-300'
                }`}
              >
                <method.icon size={20} />
                <span className="text-[10px] font-bold mt-1">{method.label}</span>
              </button>
            ))}
          </div>

          <button 
            onClick={handleCheckout}
            disabled={cart.length === 0}
            className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white font-bold py-4 rounded-2xl shadow-lg shadow-emerald-500/30 transition-all flex items-center justify-center gap-3"
          >
            Selesaikan Pembayaran
          </button>
        </div>
      </div>

      {/* QRIS Modal */}
      {showQRModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
          <div className="bg-white rounded-[2.5rem] p-8 max-w-sm w-full text-center relative">
            <button onClick={() => setShowQRModal(false)} className="absolute right-6 top-6 p-2 hover:bg-slate-100 rounded-full text-slate-400">
                <X size={20} />
            </button>
            <div className="flex justify-center mb-6">
                <div className="bg-white p-4 rounded-3xl border-4 border-emerald-500">
                    <QrCode size={180} className="text-slate-800" />
                </div>
            </div>
            <h3 className="text-xl font-bold mb-2">Pindai QRIS</h3>
            <p className="text-slate-500 text-sm mb-6">Silakan pindai kode di atas menggunakan dompet digital Anda.</p>
            <div className="bg-slate-50 p-4 rounded-2xl mb-8">
                <p className="text-xs text-slate-400 uppercase font-bold mb-1">Total Pembayaran</p>
                <p className="text-2xl font-black text-emerald-600">Rp {total.toLocaleString()}</p>
            </div>
            <button 
              onClick={finalizeTransaction}
              className="w-full bg-slate-900 text-white font-bold py-4 rounded-2xl hover:bg-slate-800 transition-all"
            >
              Saya Sudah Bayar
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default POSView;
