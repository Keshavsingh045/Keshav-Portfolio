import { MapPin, Cpu } from 'lucide-react';
import { personalDetails } from '../../data';
import TiltCard from '../TiltCard';

export default function AboutSection() {
  return (
    <div className="space-y-8">
      <div className="grid lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7 space-y-5">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-950/60 text-emerald-300 text-xs font-mono-tech border border-emerald-500/30">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
            </span>
            Available for Full Stack &amp; MERN Opportunities
          </div>

          <h3 className="font-display text-3xl md:text-4xl font-semibold text-white leading-snug">
            Crafting high-performance web products with architectural clarity.
          </h3>

          <p className="text-slate-300 text-sm md:text-base leading-relaxed font-light">
            I&apos;m <strong className="text-white font-semibold">{personalDetails.name}</strong>,
            a {personalDetails.title} based in{' '}
            <span className="text-sky-300 inline-flex items-center gap-1">
              <MapPin size={14} /> {personalDetails.location}
            </span>
            . Across internships at Taxmann Technologies and Hexadecimal Software—plus AI work
            at Outlier—I&apos;ve built end-to-end MERN apps, TypeScript frontends, REST APIs,
            and AI-powered document tools.
          </p>

          <div className="grid grid-cols-3 gap-3 pt-2">
            <div className="p-3.5 rounded-xl bg-[#080e1e]/85 border border-sky-400/20">
              <p className="font-display text-2xl font-bold text-sky-400">300+</p>
              <p className="text-[11px] text-slate-400 mt-0.5">Coding Problems</p>
            </div>
            <div className="p-3.5 rounded-xl bg-[#080e1e]/85 border border-sky-400/20">
              <p className="font-display text-2xl font-bold text-sky-400">3</p>
              <p className="text-[11px] text-slate-400 mt-0.5">Industry Roles</p>
            </div>
            <div className="p-3.5 rounded-xl bg-[#080e1e]/85 border border-sky-400/20">
              <p className="font-display text-2xl font-bold text-sky-400">5★ SQL</p>
              <p className="text-[11px] text-slate-400 mt-0.5">HackerRank</p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5">
          <TiltCard className="w-full h-64 lg:h-full min-h-[260px]">
            <div className="w-full h-full rounded-2xl overflow-hidden border border-sky-400/30 relative">
              <img
                src="/hero-pic.jpg"
                alt="Keshav Kundan"
                className="w-full h-full object-cover"
                onError={(e) => {
                  if (!e.target.src.endsWith('hero-pic.jpg.png')) {
                    e.target.src = '/hero-pic.jpg.png';
                  }
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#04070f] via-transparent to-transparent opacity-80" />
              <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between">
                <span className="text-[11px] font-mono-tech uppercase tracking-widest text-sky-300 flex items-center gap-1">
                  <Cpu size={12} /> {personalDetails.location}
                </span>
              </div>
            </div>
          </TiltCard>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        {[
          { src: '/bw-pic.jpg', fallback: '/bw-pic.png', alt: 'Keshav Monochrome' },
          { src: '/desk-pic.jpg', fallback: '/desk-pic.png', alt: 'Keshav Workspace' },
          { src: '/moody-pic.jpg', fallback: '/moody-pic.png', alt: 'Keshav Portrait' },
        ].map((photo, idx) => (
          <div
            key={idx}
            className="h-32 sm:h-40 rounded-xl overflow-hidden border border-sky-400/25 relative group"
          >
            <img
              src={photo.src}
              alt={photo.alt}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              onError={(e) => {
                if (!e.target.src.endsWith(photo.fallback.slice(1))) {
                  e.target.src = photo.fallback;
                }
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#04070f]/60 via-transparent to-transparent" />
          </div>
        ))}
      </div>
    </div>
  );
}
