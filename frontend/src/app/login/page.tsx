"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Cpu, Mail, Lock, LogIn, ArrowRight, AlertCircle } from 'lucide-react';
import Link from 'next/link';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // Simulate network delay
    setTimeout(() => {
      if (email && password) {
        document.cookie = "mock_auth=true; path=/";
        router.push('/');
        router.refresh();
      } else {
        setError("Invalid credentials");
        setLoading(false);
      }
    }, 800);
  };

  return (
    <div className="min-h-screen bg-transparent text-slate-200 font-sans selection:bg-cyan-500/30 flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background Glows */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-[100px] pointer-events-none"></div>

      <div className="w-full max-w-md bg-white/5 backdrop-blur-xl p-8 rounded-2xl shadow-2xl border border-white/10 relative z-10">
        <div className="flex flex-col items-center mb-8">
          <div className="p-3 bg-indigo-500/20 rounded-xl border border-indigo-500/30 shadow-[0_0_20px_rgba(99,102,241,0.5)] mb-4">
            <Cpu className="w-8 h-8 text-indigo-400" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white mb-1">SYSTEM AUTHENTICATION</h1>
          <p className="text-sm text-slate-400">Enter your credentials to access the command center.</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div>
            <label className="block text-xs font-semibold text-cyan-300 uppercase tracking-widest mb-2">
              Secure Email
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Mail className="h-5 w-5 text-slate-500" />
              </div>
              <input
                type="email"
                required
                className="block w-full pl-10 pr-3 py-3 border border-white/10 rounded-lg bg-black/40 text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-transparent transition-all sm:text-sm"
                placeholder="operative@cloudops.net"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-cyan-300 uppercase tracking-widest mb-2">
              Access Key
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Lock className="h-5 w-5 text-slate-500" />
              </div>
              <input
                type="password"
                required
                className="block w-full pl-10 pr-3 py-3 border border-white/10 rounded-lg bg-black/40 text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/50 focus:border-transparent transition-all sm:text-sm"
                placeholder="••••••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          {error && (
             <div className="p-3 bg-rose-500/10 text-rose-400 border border-rose-500/30 rounded-lg flex items-start text-sm shadow-[0_0_10px_rgba(244,63,94,0.1)]">
                <AlertCircle className="w-4 h-4 mr-2 flex-shrink-0 mt-0.5 text-rose-500" />
                <p>{error}</p>
             </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className={`w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-bold uppercase tracking-widest text-white transition-all duration-300 ${
              loading ? 'bg-indigo-600/50 cursor-not-allowed' : 'bg-indigo-600 hover:bg-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.5)] hover:shadow-[0_0_25px_rgba(99,102,241,0.7)]'
            }`}
          >
            {loading ? 'Authenticating...' : (
              <>
                Initiate Uplink <LogIn className="ml-2 w-4 h-4" />
              </>
            )}
          </button>
        </form>
        
        <div className="mt-6 text-center text-sm text-slate-400 border-t border-white/10 pt-6">
          No authorized access yet?{' '}
          <Link href="/signup" className="text-cyan-400 font-medium hover:text-cyan-300 transition-colors flex inline-flex items-center">
            Request Clearance <ArrowRight className="w-3 h-3 ml-1" />
          </Link>
        </div>
      </div>
    </div>
  );
}
