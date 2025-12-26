
import React from 'react';
import { Transaction } from '../types';
import { FileText, Clock, CreditCard, Banknote, QrCode } from 'lucide-react';

interface HistoryViewProps {
  transactions: Transaction[];
}

const HistoryView: React.FC<HistoryViewProps> = ({ transactions }) => {
  return (
    <div className="p-8">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-slate-800">Riwayat Penjualan</h2>
        <p className="text-slate-500">Daftar lengkap transaksi yang telah berhasil</p>
      </div>

      <div className="space-y-4">
        {transactions.length === 0 ? (
          <div className="bg-white p-20 rounded-3xl border border-dashed border-slate-300 flex flex-col items-center text-slate-400">
            <Clock size={48} className="mb-4" />
            <p className="font-medium">Belum ada transaksi hari ini</p>
          </div>
        ) : (
          transactions.map(tx => (
            <div key={tx.id} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-6">
                <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400">
                  <FileText size={24} />
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-bold text-slate-800">{tx.id}</span>
                    <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-600">Berhasil</span>
                  </div>
                  <p className="text-sm text-slate-500">{new Date(tx.timestamp).toLocaleString('id-ID')}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-4 flex-wrap">
                <div className="flex items-center gap-2 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-100">
                  {tx.paymentMethod === 'CASH' && <Banknote size={16} className="text-emerald-500" />}
                  {tx.paymentMethod === 'DEBIT' && <CreditCard size={16} className="text-indigo-500" />}
                  {tx.paymentMethod === 'QRIS' && <QrCode size={16} className="text-amber-500" />}
                  <span className="text-xs font-bold text-slate-600">{tx.paymentMethod}</span>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-400 mb-0.5">Total Bayar</p>
                  <p className="text-lg font-bold text-slate-800">Rp {tx.total.toLocaleString()}</p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default HistoryView;
