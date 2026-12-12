'use client';

import { Youtube, Facebook, Instagram } from 'lucide-react';
import AppLink from './AppLink';
import XIcon from './XIcon';

const SOCIALS = [
  { Icon: Facebook, label: 'Facebook' },
  { Icon: Youtube, label: 'YouTube' },
  { Icon: Instagram, label: 'Instagram' },
  { Icon: XIcon, label: 'X' },
];

export default function Footer() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'noticias24h.pe';
  const displayUrl = siteUrl.replace(/^https?:\/\//, '').replace(/\/$/, '');

  return (
    <footer className="mt-12">
      {/* Franja principal */}
      <div className="relative bg-brand overflow-hidden">
        {/* Formas diagonales naranjas */}
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          <div className="absolute -top-10 -right-16 w-56 h-56 bg-executive-gold/15 rotate-45 translate-x-1/4" />
          <div className="absolute top-1/2 -right-8 w-40 h-40 bg-executive-gold/10 -rotate-12" />
          <div className="absolute -bottom-16 right-24 w-64 h-16 bg-executive-gold/10 -rotate-6" />
          <div className="absolute top-0 left-1/3 w-px h-full bg-white/10" />
        </div>

        <div className="relative max-w-7xl mx-auto px-6 min-h-[110px] md:min-h-[120px] flex flex-col md:flex-row md:items-center md:justify-between gap-6 py-8">
          {/* Bloque izquierdo: logotipo */}
          <AppLink
            to="/"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-5 shrink-0 group"
          >
            <img
              src="/Logo_NoticiasRegion_Horizontal.png"
              alt="Noticias 24H"
              className="h-16 md:h-20 w-auto max-w-[280px] object-contain brightness-0 invert"
            />
            <span className="hidden sm:block h-12 w-px bg-white/40 group-hover:bg-executive-gold transition-colors" />
          </AppLink>

          {/* Bloque central: eslogan */}
          <div className="flex flex-col items-center md:items-start gap-1 order-first md:order-none">
            <span className="text-xl md:text-2xl font-serif italic text-white tracking-wide">
              Información continua
            </span>
            <span className="block w-16 h-0.5 bg-executive-gold" />
          </div>

          {/* Bloque derecho: web + redes */}
          <div className="flex items-center justify-center md:justify-end gap-5 shrink-0">
            <a
              href={siteUrl.startsWith('http') ? siteUrl : `https://${siteUrl}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[10px] md:text-[11px] font-black uppercase tracking-[0.2em] text-white/80 hover:text-executive-gold transition-colors whitespace-nowrap"
            >
              {displayUrl}
            </a>
            <span className="h-6 w-px bg-white/40" />
            <div className="flex items-center gap-3">
              {SOCIALS.map(({ Icon, label }) => (
                <a
                  key={label}
                  href="#"
                  aria-label={label}
                  className="text-white/70 hover:text-executive-gold transition-colors"
                >
                  <Icon size={18} />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Franja inferior legal */}
      <div className="bg-brand-dark">
        <div className="max-w-7xl mx-auto px-6 py-3 flex flex-col sm:flex-row items-center justify-between gap-3">
          <span className="text-[9px] font-black uppercase tracking-[0.25em] text-white/50">
            © {new Date().getFullYear()} NOTICIAS 24H. Todos los derechos reservados.
          </span>
          <div className="flex items-center gap-5 text-[9px] font-black uppercase tracking-[0.25em] text-white/60">
            <AppLink to="/privacidad" className="hover:text-executive-gold transition-colors">Política de Privacidad</AppLink>
            <AppLink to="/terminos" className="hover:text-executive-gold transition-colors">Términos y Condiciones</AppLink>
          </div>
        </div>
      </div>
    </footer>
  );
}
