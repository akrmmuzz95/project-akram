
import React, { useState } from 'react';
import { authService } from '../services/authService';
import { UserAccount } from '../types';
import { ShoppingCart, Mail, Lock, User as UserIcon, ChevronRight } from 'lucide-react';

interface LoginViewProps {
  onLogin: (user: UserAccount) => void;
}

const LoginView: React.FC<LoginViewProps> = ({ onLogin }) => {
  const [isRegistering, setIsRegistering] = useState(false);
  const [isAdminMode, setIsAdminMode] = useState(false);
  const [loading, setLoading] = useState(false);
  
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [adminId, setAdminId] = useState('');

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Validasi kredensial admin sesuai permintaan
      if (adminId === 'admin@gmail.com' && password === 'admin123') {
        const user = await authService.login('admin@gmail.com', 'admin123');
        onLogin(user);
      } else {
        alert('Kredensial Admin salah! Gunakan admin@gmail.com / admin123');
      }
    } catch (err: any) {
      alert(err.message || 'Gagal login admin. Pastikan akun sudah terdaftar di Firebase.');
    } finally {
      setLoading(false);
    }
  };

  const handleUserAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (isRegistering) {
        const user = await authService.register(name, email, password);
        onLogin(user);
      } else {
        const user = await authService.login(email, password);
        onLogin(user);
      }
    } catch (err: any) {
      alert(err.message || 'Gagal login. Periksa email dan password Anda.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setLoading(true);
    try {
      const user = await authService.googleLogin();
      onLogin(user);
    } catch (err: any) {
      alert(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
      <div className="max-w-5xl w-full bg-white rounded-[3rem] shadow-2xl shadow-slate-200/50 flex overflow-hidden min-h-[600px]">
        
        <div className={`hidden lg:flex flex-col justify-between p-12 w-1/2 transition-all duration-500 ${isAdminMode ? 'bg-indigo-600' : 'bg-emerald-600'} text-white relative`}>
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-12">
              <div className="bg-white/20 p-2 rounded-xl backdrop-blur-md">
                <ShoppingCart size={32} />
              </div>
              <span className="text-2xl font-black tracking-tighter">GEMINI POS</span>
            </div>
            <h1 className="text-5xl font-bold leading-tight mb-6">
              {isAdminMode ? 'Mode Administrator' : 'Mode Kasir User'}
            </h1>
            <p className="text-white/70 text-lg leading-relaxed max-w-sm">
              Sistem POS terintegrasi dengan Firebase Akram Project.
            </p>
          </div>
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-96 h-96 bg-black/5 rounded-full translate-y-1/2 -translate-x-1/2 blur-3xl"></div>
        </div>

        <div className="flex-1 p-12 lg:p-16 flex flex-col justify-center">
          <div className="mb-8">
            <div className="flex gap-4 mb-8 bg-slate-100 p-1.5 rounded-2xl w-fit">
              <button 
                onClick={() => { setIsAdminMode(false); setIsRegistering(false); }}
                className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${!isAdminMode ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
              >
                User Login
              </button>
              <button 
                onClick={() => { setIsAdminMode(true); setIsRegistering(false); }}
                className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${isAdminMode ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
              >
                Admin Login
              </button>
            </div>
            <h2 className="text-3xl font-black text-slate-800 mb-2">
              {isAdminMode ? 'Login Admin' : isRegistering ? 'Daftar Akun Baru' : 'Login Kasir'}
            </h2>
            <p className="text-slate-500 text-sm">
              {isAdminMode ? 'Gunakan admin@gmail.com / admin123' : 'Gunakan user@gmail.com / user123'}
            </p>
          </div>

          {isAdminMode ? (
            <form onSubmit={handleAdminLogin} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Email Admin</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                  <input 
                    type="email" 
                    placeholder="admin@gmail.com"
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 pl-12 pr-4 outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all"
                    value={adminId}
                    onChange={(e) => setAdminId(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Password</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                  <input 
                    type="password" 
                    placeholder="••••••••"
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 pl-12 pr-4 outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>
              </div>
              <button disabled={loading} type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-2xl shadow-xl shadow-indigo-500/20 flex items-center justify-center gap-2 transition-all">
                {loading ? 'Logging in...' : 'Login Admin'} <ChevronRight size={18} />
              </button>
            </form>
          ) : (
            <div className="space-y-6">
              <form onSubmit={handleUserAuth} className="space-y-4">
                {isRegistering && (
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Nama Lengkap</label>
                    <div className="relative">
                      <UserIcon className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                      <input 
                        type="text" 
                        placeholder="Nama Anda"
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 pl-12 pr-4 outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                      />
                    </div>
                  </div>
                )}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Email</label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                    <input 
                      type="email" 
                      placeholder="user@gmail.com"
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 pl-12 pr-4 outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-400 uppercase tracking-widest ml-1">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
                    <input 
                      type="password" 
                      placeholder="user123"
                      className="w-full bg-slate-50 border border-slate-200 rounded-2xl py-4 pl-12 pr-4 outline-none focus:ring-4 focus:ring-emerald-500/10 focus:border-emerald-500 transition-all"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <button disabled={loading} type="submit" className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-2xl shadow-xl shadow-emerald-500/20 flex items-center justify-center gap-2 transition-all">
                  {loading ? 'Memproses...' : isRegistering ? 'Daftar Sekarang' : 'Masuk'} <ChevronRight size={18} />
                </button>
              </form>

              {!isRegistering && (
                <>
                  <div className="relative py-2">
                    <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-slate-100"></div></div>
                    <div className="relative flex justify-center text-xs uppercase"><span className="bg-white px-4 text-slate-400 font-bold">Atau</span></div>
                  </div>

                  <button onClick={handleGoogleLogin} disabled={loading} className="w-full bg-white border border-slate-200 text-slate-700 font-bold py-4 rounded-2xl flex items-center justify-center gap-3 hover:bg-slate-50 transition-all">
                    <svg viewBox="0 0 24 24" width="24" height="24">
                      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/>
                      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                    </svg>
                    Masuk dengan Google
                  </button>
                </>
              )}

              <p className="text-center text-sm text-slate-500">
                {isRegistering ? 'Sudah punya akun?' : 'Belum memiliki akun?'} {' '}
                <button onClick={() => setIsRegistering(!isRegistering)} className="text-emerald-600 font-bold hover:underline">
                  {isRegistering ? 'Masuk di sini' : 'Daftar sekarang'}
                </button>
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LoginView;
