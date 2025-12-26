
import React, { useMemo } from 'react';
import { Transaction, Product } from '../types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { DollarSign, ShoppingBag, TrendingUp, PackageCheck } from 'lucide-react';

interface DashboardViewProps {
  transactions: Transaction[];
  products: Product[];
}

const DashboardView: React.FC<DashboardViewProps> = ({ transactions, products }) => {
  const stats = useMemo(() => {
    const totalRevenue = transactions.reduce((acc, tx) => acc + tx.total, 0);
    const totalOrders = transactions.length;
    const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
    const lowStockCount = products.filter(p => p.stock < 10).length;

    return [
      { label: 'Total Penjualan', value: `Rp ${totalRevenue.toLocaleString()}`, icon: DollarSign, color: 'emerald' },
      { label: 'Total Pesanan', value: totalOrders, icon: ShoppingBag, color: 'indigo' },
      { label: 'Rata-rata Pesanan', value: `Rp ${Math.round(avgOrderValue).toLocaleString()}`, icon: TrendingUp, color: 'amber' },
      { label: 'Stok Menipis', value: lowStockCount, icon: PackageCheck, color: 'rose' },
    ];
  }, [transactions, products]);

  const chartData = useMemo(() => {
    // Group transactions by date
    const groups: Record<string, number> = {};
    const last7Days = Array.from({length: 7}).map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      return d.toLocaleDateString('id-ID', { weekday: 'short' });
    });

    last7Days.forEach(day => groups[day] = 0);

    transactions.forEach(tx => {
      const day = new Date(tx.timestamp).toLocaleDateString('id-ID', { weekday: 'short' });
      if (groups[day] !== undefined) {
        groups[day] += tx.total;
      }
    });

    return Object.entries(groups).map(([name, total]) => ({ name, total }));
  }, [transactions]);

  return (
    <div className="p-8 space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex items-center gap-6">
            <div className={`p-4 rounded-2xl bg-${stat.color}-50 text-${stat.color}-600`}>
              <stat.icon size={28} />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">{stat.label}</p>
              <h3 className="text-2xl font-bold text-slate-800 mt-1">{stat.value}</h3>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm h-96 flex flex-col">
          <h3 className="text-lg font-bold mb-6">Tren Penjualan (7 Hari Terakhir)</h3>
          <div className="flex-1">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={10} />
                <YAxis hide />
                <Tooltip 
                  contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 15px -3px rgba(0,0,0,0.1)'}}
                  formatter={(value: any) => [`Rp ${value.toLocaleString()}`, 'Total']}
                />
                <Area type="monotone" dataKey="total" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorTotal)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm h-96 flex flex-col">
          <h3 className="text-lg font-bold mb-6">Penjualan per Produk</h3>
          <div className="flex-1 overflow-auto">
            <div className="space-y-4">
              {products.slice(0, 5).map((p, i) => (
                <div key={i} className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center shrink-0">
                    <ShoppingBag size={20} className="text-slate-400" />
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between items-center mb-1">
                      <span className="font-semibold text-slate-700">{p.name}</span>
                      <span className="text-sm font-bold text-emerald-600">Rp {p.price.toLocaleString()}</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${Math.min(100, (p.stock/100)*100)}%` }}></div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardView;
