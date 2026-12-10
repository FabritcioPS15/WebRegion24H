import { Newspaper } from 'lucide-react';
import SubscriptionForm from './SubscriptionForm';

export default function NewsletterCard() {
  return (
    <section
      aria-label="Suscripción al boletín diario"
      className="mt-16 md:mt-20 p-7 sm:p-10 bg-accent text-white border border-white/10 border-t-4 border-t-brand relative overflow-hidden group"
    >
      <div className="relative z-10 max-w-2xl">
        <div className="inline-flex items-center gap-2 text-executive-gold text-[11px] font-black uppercase tracking-[0.22em] mb-3">
          <Newspaper className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Boletín Diario</span>
        </div>

        <h3 className="text-2xl sm:text-3xl font-serif font-black tracking-tight text-white mb-3">
          ¿Te gustó lo que leíste?
        </h3>

        <p className="text-gray-300 text-sm sm:text-base leading-relaxed mb-7 max-w-xl">
          Suscríbete a nuestro boletín diario y recibe las noticias más importantes de la región directamente en tu correo.
        </p>

        <SubscriptionForm variant="article" className="max-w-xl" />

        <p className="mt-4 text-[11px] text-gray-400 tracking-wide">
          Sin spam. Solo la información más relevante de la región.
        </p>
      </div>

      {/* Acento decorativo sutil */}
      <div
        className="absolute -right-24 -bottom-24 w-72 h-72 bg-brand/15 rounded-full blur-3xl pointer-events-none group-hover:scale-125 transition-transform duration-700"
        aria-hidden="true"
      />
      <div
        className="absolute -right-12 -top-12 w-40 h-40 bg-executive-gold/10 rounded-full blur-2xl pointer-events-none"
        aria-hidden="true"
      />
    </section>
  );
}
