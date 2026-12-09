'use client';

import { FormEvent, useEffect, useState } from 'react';
import type { Session } from '@supabase/supabase-js';
import { Lock, Mail, ShieldCheck } from 'lucide-react';

import AdminPanel from '../../components/AdminPanel';
import { supabase } from '../../lib/supabase';

export default function AdminPage() {
  const [session, setSession] = useState<Session | null>(null);
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [isSuperAdmin, setIsSuperAdmin] = useState(false);
  const [isCheckingAdmin, setIsCheckingAdmin] = useState(false);

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      setSession(data.session);
      setIsCheckingSession(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!mounted) return;
      setSession(nextSession);
      setIsCheckingSession(false);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!session) {
      setIsAdmin(null);
      setIsSuperAdmin(false);
      setIsCheckingAdmin(false);
      return;
    }

    let mounted = true;
    setIsCheckingAdmin(true);

    (async () => {
      try {
        const { data, error: rpcError } = await supabase.rpc('is_admin');
        if (!mounted) return;
        setIsAdmin(!rpcError && data === true);

        const { data: superData, error: superError } = await supabase.rpc('is_super_admin');
        if (!mounted) return;
        setIsSuperAdmin(!superError && superData === true);
      } catch {
        if (!mounted) return;
        setIsAdmin(false);
      } finally {
        if (mounted) setIsCheckingAdmin(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [session]);

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoggingIn(true);
    setError('');

    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (authError) {
        setError(authError.message || 'No se pudo iniciar sesión');
        setIsLoggingIn(false);
        return;
      }

      setSession(data.session);
    } catch {
      setError('No se pudo conectar con Supabase. Revisa la URL y la clave del proyecto.');
    } finally {
      setPassword('');
      setIsLoggingIn(false);
    }
  };

  const handleBack = async () => {
    await supabase.auth.signOut();
    window.location.href = '/';
  };

  if (isCheckingSession) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="w-14 h-14 border-4 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-[#fcfcfc] flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-white border-2 border-accent shadow-2xl p-10">
          <div className="flex items-center gap-4 mb-10 border-b border-gray-100 pb-6">
            <div className="bg-accent p-2">
              <ShieldCheck className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-accent tracking-tighter uppercase">
                Acceso Administrador
              </h1>
              <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">
                Solo personal autorizado
              </p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-3">
                Correo electrónico
              </label>
              <div className="relative">
                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="w-full px-5 py-4 bg-gray-50 border border-gray-200 focus:outline-none focus:border-brand transition-all font-bold text-accent"
                  placeholder="admin@tudominio.com"
                  autoComplete="email"
                  required
                />
                <Mail className="absolute right-4 top-4 h-5 w-5 text-gray-300" />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-3">
                Contraseña
              </label>
              <div className="relative">
                <input
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="w-full px-5 py-4 bg-gray-50 border border-gray-200 focus:outline-none focus:border-brand transition-all font-bold text-accent"
                  placeholder="••••••••"
                  autoComplete="current-password"
                  required
                />
                <Lock className="absolute right-4 top-4 h-5 w-5 text-gray-300" />
              </div>
            </div>

            {error && (
              <div className="p-4 bg-brand/5 border-l-4 border-brand text-brand text-[10px] font-black uppercase tracking-widest">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={isLoggingIn}
              className="w-full py-4 bg-accent text-white font-black text-xs uppercase tracking-[0.3em] hover:bg-brand transition-all disabled:opacity-50"
            >
              {isLoggingIn ? 'Verificando...' : 'Entrar al panel'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (isCheckingAdmin || isAdmin === null) {
    return (
      <div className="min-h-screen bg-white flex items-center justify-center">
        <div className="w-14 h-14 border-4 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#fcfcfc] flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-white border-2 border-accent shadow-2xl p-10 text-center">
          <ShieldCheck className="h-10 w-10 text-brand mx-auto mb-6" />
          <h1 className="text-2xl font-black text-accent tracking-tighter uppercase mb-3">
            Sin permisos de administrador
          </h1>
          <p className="text-sm text-gray-500 mb-8">
            Tu usuario está autenticado, pero no está autorizado para acceder al panel.
          </p>
          <button
            onClick={handleBack}
            className="w-full py-4 bg-accent text-white font-black text-xs uppercase tracking-[0.3em] hover:bg-brand transition-all"
          >
            Cerrar sesión
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminPanel onBack={handleBack} isSuperAdmin={isSuperAdmin} />
    </div>
  );
}
