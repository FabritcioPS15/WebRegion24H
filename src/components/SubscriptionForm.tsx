  'use client';

import { useState } from 'react';
import { Loader2, Mail, CheckCircle2, AlertCircle, ArrowRight } from 'lucide-react';

interface SubscriptionFormProps {
  className?: string;
  variant?: 'footer' | 'article';
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function SubscriptionForm({ className = '', variant = 'footer' }: SubscriptionFormProps) {
  const [email, setEmail] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'duplicate' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const isFooter = variant === 'footer';

  const handleEmailChange = (value: string) => {
    setEmail(value);
    if (status === 'error' || status === 'duplicate') {
      setStatus('idle');
      setMessage('');
    }
  };

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || !EMAIL_REGEX.test(normalizedEmail)) {
      setStatus('error');
      setMessage('Por favor, ingresa un correo electrónico válido.');
      return;
    }

    setStatus('loading');
    setMessage('');

    try {
      const response = await fetch('/api/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: normalizedEmail, company: honeypot }),
      });

      const data = (await response.json().catch(() => ({}))) as { error?: string; code?: string };

      if (response.status === 409 || data.code === '23505') {
        setStatus('duplicate');
        setMessage(data.error || 'Este correo ya está suscrito a nuestro boletín.');
        return;
      }

      if (!response.ok) {
        setStatus('error');
        setMessage(data.error || 'No pudimos completar tu suscripción. Inténtalo de nuevo.');
        return;
      }

      setStatus('success');
      setEmail('');
      setHoneypot('');
      setMessage('¡Suscripción confirmada! Revisa tu bandeja para recibir nuestras próximas ediciones.');
    } catch (err) {
      console.error('Subscription error:', err);
      setStatus('error');
      setMessage('No pudimos completar tu suscripción. Inténtalo de nuevo en unos momentos.');
    }
  };

  const handleReset = () => {
    setStatus('idle');
    setMessage('');
    setEmail('');
  };

  if (status === 'success') {
    return (
      <div className={className}>
        <div
          role="status"
          className="flex items-start gap-3 p-4 bg-emerald-500/15 border border-emerald-400/30 text-emerald-200"
        >
          <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-white leading-snug">{message}</p>
            <button
              type="button"
              onClick={handleReset}
              className="mt-2 text-[11px] font-bold uppercase tracking-wider text-emerald-300 hover:text-white underline underline-offset-4 transition-colors"
            >
              Suscribir otro correo
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={className}>
      <form
        onSubmit={handleSubscribe}
        noValidate
        className={isFooter ? 'flex flex-col gap-3' : 'flex flex-col sm:flex-row gap-3'}
      >
        {/* Campo honeypot oculto para filtrar bots */}
        <input
          type="text"
          name="company"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="hidden"
        />

        <div className="relative flex-1">
          <Mail
            className="h-4 w-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="email"
            inputMode="email"
            autoComplete="email"
            aria-label="Correo electrónico"
            placeholder={isFooter ? 'Email corporativo' : 'tu@email.com'}
            value={email}
            onChange={(e) => handleEmailChange(e.target.value)}
            disabled={status === 'loading'}
            className={`w-full pl-11 pr-4 py-3.5 bg-white/10 border text-sm font-medium text-white placeholder:text-gray-400 focus:outline-none focus:bg-white/15 transition-colors disabled:opacity-60 ${
              status === 'error'
                ? 'border-red-400/70 focus:border-red-400'
                : 'border-white/20 focus:border-executive-gold'
            }`}
            required
          />
        </div>

        <button
          type="submit"
          disabled={status === 'loading'}
          className={`inline-flex items-center justify-center gap-2 px-7 py-3.5 text-xs font-black uppercase tracking-[0.18em] text-white transition-all active:scale-[0.98] shadow-lg disabled:opacity-60 disabled:cursor-not-allowed shrink-0 ${
            isFooter
              ? 'bg-brand hover:bg-brand-dark'
              : 'bg-brand hover:bg-executive-gold'
          }`}
        >
          {status === 'loading' ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>ENVIANDO...</span>
            </>
          ) : (
            <>
              <span>SUSCRIBIRME</span>
              {!isFooter && <ArrowRight className="h-4 w-4" />}
            </>
          )}
        </button>
      </form>

      {message && (
        <div
          role="alert"
          className={`mt-3 flex items-center gap-2 px-3.5 py-2.5 text-xs font-semibold border ${
            status === 'duplicate'
              ? 'bg-amber-500/15 border-amber-400/30 text-amber-200'
              : 'bg-red-500/15 border-red-400/30 text-red-200'
          }`}
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{message}</span>
        </div>
      )}
    </div>
  );
}
