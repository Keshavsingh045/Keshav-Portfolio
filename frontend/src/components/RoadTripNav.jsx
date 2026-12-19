import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Map, Menu, X } from 'lucide-react';

export default function RoadTripNav({
  stops,
  activeStopId,
  targetStopId,
  isDriving,
  isMapOpen,
  onToggleMap,
  onSelectStop,
}) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const currentHighlightedId = isDriving ? targetStopId : activeStopId;
  const activeIdx = Math.max(
    0,
    stops.findIndex((s) => s.id === currentHighlightedId)
  );
  const progressPct = (activeIdx / Math.max(1, stops.length - 1)) * 100;

  return (
    <header className="fixed top-0 left-0 right-0 z-40 px-4 md:px-8 pt-4 pointer-events-none">
      <div className="max-w-7xl mx-auto pointer-events-auto">
        <div className="bg-[#060b16]/82 backdrop-blur-2xl border border-sky-400/25 rounded-2xl px-4 md:px-6 py-3 shadow-[0_18px_50px_rgba(0,0,0,0.7)]">
          <div className="flex items-center justify-between gap-4">
            {/* Brand */}
            <button
              type="button"
              onClick={() => onSelectStop('welcome')}
              className="flex items-center gap-3 text-left group shrink-0"
            >
              <div className="w-10 h-10 rounded-xl bg-[#0c1428] border border-sky-400/35 p-1.5 flex items-center justify-center group-hover:border-sky-400 transition-colors">
                <img
                  src="/logo.png"
                  alt="Keshav Kundan"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="hidden sm:block">
                <p className="font-display text-base font-semibold text-slate-50 leading-none">
                  Keshav Kundan
                </p>
                <p className="text-[10px] font-mono-tech uppercase tracking-[0.22em] text-sky-400 mt-1">
                  Tech World Route
                </p>
              </div>
            </button>

            {/* Desktop 7-Node Interactive Route */}
            <nav
              aria-label="Portfolio Route Nodes"
              className="hidden lg:flex flex-col flex-1 max-w-3xl px-2"
            >
              <div className="relative flex items-center justify-between">
                <div className="absolute left-4 right-4 top-[11px] h-[2px] bg-slate-800 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-blue-600 via-sky-400 to-indigo-400"
                    animate={{ width: `${progressPct}%` }}
                    transition={{ duration: 0.7, ease: 'easeOut' }}
                  />
                </div>

                {stops.map((stop, idx) => {
                  const isTarget = currentHighlightedId === stop.id;
                  const isPassed = idx < activeIdx;

                  return (
                    <button
                      key={stop.id}
                      type="button"
                      onClick={() => onSelectStop(stop.id)}
                      className="relative z-10 flex flex-col items-center gap-1.5 group px-1.5 py-0.5"
                    >
                      <span
                        className={`w-[22px] h-[22px] rounded-full flex items-center justify-center text-[10px] font-mono-tech transition-all border ${
                          isTarget
                            ? 'bg-sky-400 text-slate-950 border-white font-bold scale-110 shadow-[0_0_16px_rgba(56,189,248,0.9)]'
                            : isPassed
                            ? 'bg-sky-900/80 text-sky-100 border-sky-400/60'
                            : 'bg-[#0b1224] text-slate-300 border-sky-400/25 group-hover:border-sky-400'
                        }`}
                      >
                        {idx + 1}
                      </span>
                      <span
                        className={`text-[11px] font-mono-tech uppercase tracking-wider transition-colors ${
                          isTarget
                            ? 'text-sky-300 font-semibold'
                            : 'text-slate-400 group-hover:text-slate-200'
                        }`}
                      >
                        {stop.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </nav>

            {/* GPS Mini-Map Toggle & Mobile Menu Toggle */}
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={onToggleMap}
                className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-[11px] font-mono-tech transition-all ${
                  isMapOpen
                    ? 'bg-sky-500/20 border-sky-400 text-sky-200 shadow-[0_0_16px_rgba(56,189,248,0.25)]'
                    : 'bg-[#0b1224] border-sky-400/25 hover:border-sky-400 text-slate-300'
                }`}
              >
                <Map size={13} className="text-sky-400" />
                <span>{isMapOpen ? 'GPS Map On' : 'GPS Map'}</span>
              </button>

              <button
                type="button"
                onClick={() => setMobileOpen(!mobileOpen)}
                aria-label="Toggle Stops Menu"
                className="lg:hidden p-2 rounded-xl bg-[#0b1224] border border-sky-400/30 text-slate-200"
              >
                {mobileOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </div>

          <AnimatePresence>
            {mobileOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="lg:hidden overflow-hidden pt-3 mt-3 border-t border-sky-400/15"
              >
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pb-1">
                  {stops.map((stop, idx) => {
                    const isCurrent = currentHighlightedId === stop.id;
                    return (
                      <button
                        key={stop.id}
                        type="button"
                        onClick={() => {
                          onSelectStop(stop.id);
                          setMobileOpen(false);
                        }}
                        className={`px-3 py-2 rounded-xl text-left text-xs font-mono-tech border transition-all ${
                          isCurrent
                            ? 'bg-sky-400 text-slate-950 border-white font-bold'
                            : 'bg-[#0b1224] text-slate-300 border-sky-400/20 hover:border-sky-400/60'
                        }`}
                      >
                        <span className="opacity-70 mr-1">0{idx + 1}.</span>
                        {stop.label}
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
}
