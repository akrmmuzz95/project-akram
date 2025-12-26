
import React, { useState, useEffect } from 'react';
import { View, Product, Transaction, UserAccount } from './types';
import { store } from './services/mockStore';
import { authService } from './services/authService';
import { 
  LayoutDashboard, 
  ShoppingCart, 
  Package, 
  History, 
  BrainCircuit, 
  LogOut,
  ChevronRight,
  ShieldCheck
} from 'lucide-react';

import POSView from './components/POSView';
import InventoryView from './components/InventoryView';
import DashboardView from './components/DashboardView';
import HistoryView from './components/HistoryView';
import AIInsightsView from './components/AIInsightsView';
import LoginView from './components/LoginView';

const App: React.FC = () => {
  const [user, setUser] = useState<UserAccount | null>(null);
  const [initializing, setInitializing] = useState(true);
  const [currentView, setCurrentView] = useState<View>('POS');
  const [products, setProducts] = useState<Product[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isSidebarOpen, setSidebarOpen] = useState(true);

  useEffect(() => {
    const unsubscribe = authService.onAuthUpdate((u) => {
      setUser(u);
      setInitializing(false);
      if (u) {
        setCurrentView(u.role === 'ADMIN' ? 'DASHBOARD' : 'POS');
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (user) {
      refreshData();
    }
  }, [user]);

  const refreshData = async () => {
    try {
      const [p, t] = await Promise.all([
        store.getProducts(),
        store.getTransactions()
      ]);
      setProducts(p);
      setTransactions(t);
    } catch (e) {
      console.error("Error fetching data:", e);
    }
  };

  const handleLogout = async () => {
    await authService.logout();
    setUser(null);
  };

  if (initializing) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-emerald-500 border-t-transparent"></div>
      </div>
    );
  }

  if (!user) {
    return <LoginView onLogin={setUser} />;
  }

  const menuItems = [
    { id: 'DASHBOARD', icon: LayoutDashboard, label: 'Dashboard', roles: ['ADMIN'] },
    { id: 'POS', icon: ShoppingCart, label: 'Kasir / Belanja', roles: ['ADMIN', 'USER'] },
    { id: 'INVENTORY', icon: Package, label: 'Inventaris', roles: ['ADMIN'] },
    { id: 'HISTORY', icon: History, label: 'Riwayat', roles: ['ADMIN'] },
    { id: 'AI_INSIGHTS', icon: BrainCircuit, label: 'AI Analisis', roles: ['ADMIN'] },
  ];

  const filteredMenu = menuItems.filter(item => item.roles.includes(user.role));

  const renderView = () => {
    switch (currentView) {
      case 'DASHBOARD': return <DashboardView transactions={transactions} products={products} />;
      case 'POS': return <POSView products={products} onComplete={refreshData} />;
      case 'INVENTORY': return <InventoryView products={products} onUpdate={refreshData} />;
      case 'HISTORY': return <HistoryView transactions={transactions} />;
      case 'AI_INSIGHTS': return <AIInsightsView transactions={transactions} products={products} />;
      default: return <POSView products={products} onComplete={refreshData} />;
    }
  };

  return (
    <div className="flex h-screen bg-slate-50 font-inter overflow-hidden">
      <aside className={`bg-slate-900 text-white transition-all duration-300 flex flex-col ${isSidebarOpen ? 'w-64' : 'w-20'}`}>
        <div className="p-6 flex items-center gap-3">
          <div className={`${user.role === 'ADMIN' ? 'bg-indigo-500' : 'bg-emerald-500'} p-2 rounded-lg`}>
            <ShoppingCart size={24} className="text-white" />
          </div>
          {isSidebarOpen && <span className="font-bold text-xl tracking-tight">GEMINI POS</span>}
        </div>

        <nav className="flex-1 px-4 mt-4 space-y-2">
          {filteredMenu.map((item) => (
            <button
              key={item.id}
              onClick={() => setCurrentView(item.id as View)}
              className={`w-full flex items-center gap-4 p-3 rounded-xl transition-all ${
                currentView === item.id 
                ? `${user.role === 'ADMIN' ? 'bg-indigo-500 shadow-indigo-500/20' : 'bg-emerald-500 shadow-emerald-500/20'} text-white shadow-lg` 
                : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <item.icon size={22} />
              {isSidebarOpen && <span className="font-medium">{item.label}</span>}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800 space-y-2">
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-4 p-3 text-slate-400 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-all"
          >
            <LogOut size={22} />
            {isSidebarOpen && <span className="font-medium">Keluar</span>}
          </button>
        </div>
      </aside>

      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 shrink-0">
          <div className="flex items-center gap-4">
            <button onClick={() => setSidebarOpen(!isSidebarOpen)} className="p-2 hover:bg-slate-100 rounded-lg text-slate-500">
              <ChevronRight className={`transition-transform ${isSidebarOpen ? 'rotate-180' : ''}`} />
            </button>
            <h1 className="text-xl font-semibold text-slate-800">
              {menuItems.find(m => m.id === currentView)?.label}
            </h1>
            <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${user.role === 'ADMIN' ? 'bg-indigo-100 text-indigo-700' : 'bg-emerald-100 text-emerald-700'}`}>
              {user.role} MODE
            </span>
          </div>

          <div className="flex items-center gap-6">
            <div className="hidden md:flex flex-col items-end">
              <span className="text-sm font-semibold">{user.name}</span>
              <span className="text-xs text-slate-400">{user.email}</span>
            </div>
            <img 
              src={user.avatar} 
              alt="avatar" 
              className={`w-10 h-10 rounded-full border-2 ${user.role === 'ADMIN' ? 'border-indigo-100' : 'border-emerald-100'}`}
            />
          </div>
        </header>

        <div className="flex-1 overflow-auto bg-slate-50">
          {renderView()}
        </div>
      </main>
    </div>
  );
};

export default App;
