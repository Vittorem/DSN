'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase/client';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const useRouter_ = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setError('Credenciales inválidas. Por favor intente de nuevo.');
      setLoading(false);
      return;
    }

    useRouter_.push('/');
    useRouter_.refresh();
  };

  return (
    <div className="flex min-h-screen items-center justify-center p-4 bg-dsn-bg">
      <div className="w-full max-w-sm rounded-rl bg-surface p-8 shadow-xl border border-black/5 animate-in fade-in zoom-in duration-300">
        <div className="text-center mb-8">
          <div className="font-syne text-3xl font-bold text-accent mb-1 tracking-tight">DSN ✦</div>
          <div className="text-[11px] text-muted font-semibold tracking-[0.15em] uppercase">Clínica Dental · Sistema</div>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">
          <div className="space-y-1.5">
            <label className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground ml-1">Usuario / Email</label>
            <input
              type="text"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 rounded-r bg-dsn-bg border border-black/10 focus:border-accent focus:ring-1 focus:ring-accent outline-none transition-all placeholder:text-muted/50"
              placeholder="usuario@clinica.com"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground ml-1">Contraseña</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-r bg-dsn-bg border border-black/10 focus:border-accent focus:ring-1 focus:ring-accent outline-none transition-all placeholder:text-muted/50"
              placeholder="••••••••"
              required
            />
          </div>

          {error && (
            <div className="text-xs text-red-600 bg-red-50 border border-red-100 p-3 rounded-r text-center">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 bg-accent hover:bg-black text-white rounded-r font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-accent/20 active:scale-[0.98]"
          >
            {loading ? 'Ingresando...' : 'Iniciar Sesión'}
          </button>
        </form>

        <div className="mt-8 text-center">
          <p className="text-[10px] text-muted uppercase tracking-wider">Acceso restringido — Personal autorizado</p>
        </div>
      </div>
    </div>
  );
}
