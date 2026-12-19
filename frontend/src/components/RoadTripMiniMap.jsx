import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUp, Compass, MapPin, Minimize2, Navigation } from 'lucide-react';
import { desertSceneState } from './desert/sceneState';

// Map coordinates laid out as a sleek winding boulevard route on a 260x210 SVG canvas
const MAP_POINTS = [
  { id: 'welcome', x: 52, y: 182, labelPos: 'right' },
  { id: 'about', x: 86, y: 154, labelPos: 'right' },
  { id: 'skills', x: 74, y: 125, labelPos: 'left' },
  { id: 'experience', x: 124, y: 100, labelPos: 'right' },
  { id: 'projects', x: 158, y: 74, labelPos: 'right' },
  { id: 'education', x: 136, y: 46, labelPos: 'left' },
  { id: 'contact', x: 194, y: 24, labelPos: 'left' },
];

const ROUTE_PATH = MAP_POINTS.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');

function interpolateMapPos(z) {
  // z goes from 0 (index 0) to -450 (index 6)
  const clamped = Math.max(-450, Math.min(0, z));
  const exactIdx = (Math.abs(clamped) / 450) * (MAP_POINTS.length - 1);
  const i0 = Math.min(MAP_POINTS.length - 2, Math.floor(exactIdx));
  const i1 = i0 + 1;
  const frac = exactIdx - i0;
  const p0 = MAP_POINTS[i0];
  const p1 = MAP_POINTS[i1];
  return {
    x: p0.x + (p1.x - p0.x) * frac,
    y: p0.y + (p1.y - p0.y) * frac,
    angle: (Math.atan2(p1.y - p0.y, p1.x - p0.x) * 180) / Math.PI + 90,
  };
}

export default function RoadTripMiniMap({
  stops,
  activeStopId,
  targetStopId,
  isDriving,
  isOpen,
  onToggle,
  onSelectStop,
}) {
  const [livePos, setLivePos] = useState(() => interpolateMapPos(desertSceneState.vehicleZ));
  const [metersLeft, setMetersLeft] = useState(0);

  useEffect(() => {
    const destStop = stops.find((s) => s.id === targetStopId);
    const destZ = destStop ? destStop.stopZ : 0;

    if (!isDriving) {
      const currentStop = stops.find((s) => s.id === activeStopId);
      const id = requestAnimationFrame(() => {
        setLivePos(interpolateMapPos(currentStop ? currentStop.stopZ : 0));
        setMetersLeft(0);
      });
      return () => cancelAnimationFrame(id);
    }

    let rafId;
    const tick = () => {
      setLivePos(interpolateMapPos(desertSceneState.vehicleZ));
      setMetersLeft(Math.max(0, Math.round(Math.abs(destZ - desertSceneState.vehicleZ) * 2)));
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isDriving, activeStopId, targetStopId, stops]);

  const highlightedId = isDriving ? targetStopId : activeStopId;
  const destStop = stops.find((s) => s.id === highlightedId) || stops[0];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.aside
          initial={{ opacity: 0, y: -12, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -12, scale: 0.96 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          aria-label="Interactive Route Map"
          className="fixed top-[88px] right-4 md:right-8 z-30 w-[264px] rounded-2xl overflow-hidden bg-[#070d1c]/88 backdrop-blur-2xl border border-sky-400/30 shadow-[0_20px_55px_rgba(0,0,0,0.72)] pointer-events-auto"
        >
          {/* Google Maps Turn-by-Turn Style Top Banner */}
          <div
            className={`px-3.5 py-2.5 flex items-center justify-between gap-2 border-b transition-colors ${
              isDriving
                ? 'bg-emerald-600/90 border-emerald-400/40 text-white'
                : 'bg-[#0c162d]/95 border-sky-400/20 text-slate-100'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                  isDriving ? 'bg-white/20' : 'bg-sky-500/20 text-sky-400'
                }`}
              >
                {isDriving ? <ArrowUp size={16} /> : <Navigation size={14} />}
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-mono-tech font-bold uppercase tracking-wider truncate">
                  {isDriving ? `${metersLeft}m → ${destStop.label}` : destStop.label}
                </p>
                <p
                  className={`text-[10px] truncate ${
                    isDriving ? 'text-emerald-100' : 'text-slate-400'
                  }`}
                >
                  {isDriving ? `Heading to ${destStop.locationName}` : destStop.locationName}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onToggle}
              title="Minimize Map"
              className="p-1.5 rounded-lg hover:bg-white/10 text-slate-300 hover:text-white transition-colors shrink-0"
            >
              <Minimize2 size={14} />
            </button>
          </div>

          {/* Interactive Dark-Mode Map Canvas */}
          <div className="relative bg-[#060b17] p-1">
            <svg viewBox="0 0 250 202" className="w-full h-auto block select-none">
              <defs>
                <linearGradient id="routeGlow" x1="0%" y1="100%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#38bdf8" />
                  <stop offset="100%" stopColor="#818cf8" />
                </linearGradient>
              </defs>

              {/* City Blocks & Secondary Streets (Google Maps Dark Mode look) */}
              <g stroke="#131f3b" strokeWidth="1.2">
                <line x1="0" y1="38" x2="250" y2="38" />
                <line x1="0" y1="88" x2="250" y2="88" />
                <line x1="0" y1="140" x2="250" y2="140" />
                <line x1="42" y1="0" x2="42" y2="202" />
                <line x1="106" y1="0" x2="106" y2="202" />
                <line x1="176" y1="0" x2="176" y2="202" />
              </g>

              {/* Subtle Urban Parks & Building Blocks */}
              <rect x="12" y="48" width="24" height="32" rx="4" fill="#0c1a2e" />
              <rect x="184" y="96" width="52" height="36" rx="4" fill="#0c172b" />
              <rect x="14" y="102" width="22" height="28" rx="4" fill="#0b1d28" />
              <rect x="186" y="46" width="48" height="34" rx="4" fill="#0c1a2e" />

              {/* Highway Outer Casing + Active Blue Navigation Route */}
              <path
                d={ROUTE_PATH}
                fill="none"
                stroke="#162647"
                strokeWidth="10"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d={ROUTE_PATH}
                fill="none"
                stroke="url(#routeGlow)"
                strokeWidth="4.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0.9"
              />

              {/* Clickable Map Stop Pins */}
              {MAP_POINTS.map((pt, idx) => {
                const stop = stops[idx];
                if (!stop) return null;
                const isSelected = highlightedId === stop.id;
                const labelX = pt.labelPos === 'left' ? pt.x - 10 : pt.x + 10;
                const anchor = pt.labelPos === 'left' ? 'end' : 'start';

                return (
                  <g
                    key={stop.id}
                    onClick={() => onSelectStop(stop.id)}
                    className="cursor-pointer group"
                  >
                    {/* Invisible generous click hit target */}
                    <circle cx={pt.x} cy={pt.y} r="13" fill="transparent" />

                    {/* Outer Halo for Active Pin */}
                    {isSelected && (
                      <circle
                        cx={pt.x}
                        cy={pt.y}
                        r="10"
                        fill="#38bdf8"
                        opacity="0.24"
                      />
                    )}

                    {/* Map Marker Circle */}
                    <circle
                      cx={pt.x}
                      cy={pt.y}
                      r={isSelected ? 5.5 : 4.2}
                      fill={isSelected ? '#38bdf8' : '#0f172a'}
                      stroke={isSelected ? '#ffffff' : '#60a5fa'}
                      strokeWidth="1.8"
                    />

                    {/* Pin Label */}
                    <text
                      x={labelX}
                      y={pt.y + 3.5}
                      textAnchor={anchor}
                      fontSize="9.5"
                      fontFamily="JetBrains Mono, monospace"
                      fontWeight={isSelected ? '700' : '500'}
                      fill={isSelected ? '#f8fafc' : '#94a3b8'}
                    >
                      {stop.label}
                    </text>
                  </g>
                );
              })}

              {/* Live Moving Car GPS Arrow */}
              <g
                transform={`translate(${livePos.x}, ${livePos.y}) rotate(${livePos.angle})`}
              >
                <circle r="8" fill="#38bdf8" opacity="0.28" />
                <polygon
                  points="0,-7 5.5,5.5 0,2.5 -5.5,5.5"
                  fill="#ffffff"
                  stroke="#0284c7"
                  strokeWidth="1.5"
                />
              </g>
            </svg>

            {/* Bottom Map Legend Bar */}
            <div className="px-2.5 py-1.5 flex items-center justify-between text-[10px] font-mono-tech text-slate-400 border-t border-sky-400/10">
              <span className="inline-flex items-center gap-1 text-sky-300">
                <MapPin size={11} /> Tap any pin to drive
              </span>
              <span className="inline-flex items-center gap-1 text-slate-400">
                <Compass size={11} /> GPS Live
              </span>
            </div>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
