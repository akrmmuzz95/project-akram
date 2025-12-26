
import React, { useState, useEffect } from 'react';
import { Transaction, Product } from '../types';
import { getSalesInsights } from '../services/geminiService';
import { BrainCircuit, Sparkles, RefreshCcw } from 'lucide-react';

interface AIInsightsViewProps {
  transactions: Transaction[];
  products: Product[];
}

const AIInsightsView: React.FC<AIInsightsViewProps> = ({ transactions, products }) => {
  const [insight, setInsight] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const fetchInsights = async () => {
    setLoading(true);
    const result = await getSalesInsights(transactions, products);
    setInsight(result);
    setLoading(false);
  };

  useEffect(() => {
    fetchInsights();
  }, []);

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="bg-gradient-to-br from-emerald-600 to-indigo-700 rounded-[2.5rem] p-12 text-white shadow-2xl relative overflow-hidden mb-12">
        <div className="relative z-10">
          <div className="flex items-center gap-4 mb-6">
            <div className="bg-white/20 p-3 rounded-2xl backdrop-blur-md">
              <BrainCircuit size={32} />
            </div>
            <h2 className="text-3xl font-bold">Asisten AI Toko</h2>
          </div>
          <p className="text-emerald-100 text-lg max-w-2xl leading-relaxed">
            Menganalisis data penjualan Anda secara real-time untuk memberikan rekomendasi stok, strategi harga, dan tren pasar.
          </p>
        </div>
        <div className="absolute right-[-5%] top-[-10%] opacity-10">
          <Sparkles size={300} />
        </div>
      </div>

      <div className="bg-white rounded-[2.5rem] border border-slate-200 shadow-sm overflow-hidden min-h-[400px] relative">
        <div className="p-8 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-bold text-lg flex items-center gap-2">
            <Sparkles size={20} className="text-amber-500" />
            Laporan Analisis
          </h3>
          <button 
            onClick={fetchInsights}
            disabled={loading}
            className="p-2 hover:bg-slate-100 rounded-xl transition-all disabled:opacity-50"
          >
            <RefreshCcw size={20} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>

        <div className="p-10">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 space-y-6">
              <div className="relative">
                <div className="w-20 h-20 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <BrainCircuit size={32} className="text-emerald-600 animate-pulse" />
                </div>
              </div>
              <div className="text-center">
                <p className="font-bold text-lg text-slate-800">Sedang Menganalisis...</p>
                <p className="text-slate-500">Gemini sedang memproses data transaksi Anda</p>
              </div>
            </div>
          ) : (
            <div className="prose prose-slate max-w-none prose-p:leading-relaxed prose-li:my-2 whitespace-pre-wrap text-slate-700 font-medium">
              {insight || 'Gunakan tombol refresh untuk memulai analisis baru.'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AIInsightsView;
