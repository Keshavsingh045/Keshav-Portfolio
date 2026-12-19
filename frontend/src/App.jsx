import { lazy, Suspense, useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  Cpu,
  Download,
  Eye,
  EyeOff,
  ExternalLink,
  Navigation,
  Sparkles,
  X,
} from 'lucide-react';
import { FiGithub as Github, FiLinkedin as Linkedin } from 'react-icons/fi';
import { SiChessdotcom } from 'react-icons/si';

import { desertSceneState } from './components/desert/sceneState';
import { personalDetails } from './data';
import { useRoadTripController } from './controllers/useRoadTripController';
import DesertFallback from './components/desert/DesertFallback';
import RoadTripNav from './components/RoadTripNav';
import RoadTripMiniMap from './components/RoadTripMiniMap';
import AboutSection from './components/sections/AboutSection';
import SkillsSection from './components/sections/SkillsSection';
import ExperienceSection from './components/sections/ExperienceSection';
import ProjectsSection from './components/sections/ProjectsSection';
import EducationSection from './components/sections/EducationSection';
import ContactSection from './components/sections/ContactSection';
import Chatbot from './components/Chatbot';

const DesertCanvas = lazy(() => import('./components/desert/DesertCanvas'));

export default function App() {
  const {
    stops,
    activeStop,
    targetStop,
    activeStopId,
    targetStopId,
    isDriving,
    contentVisible,
    panelHiddenByUser,
    setPanelHiddenByUser,
    navigateTo,
    goNext,
    goPrev,
  } = useRoadTripController();

  const [selectedCert, setSelectedCert] = useState(null);
  const [isMapOpen, setIsMapOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 1100 : true
  );
  const [driveTelemetry, setDriveTelemetry] = useState({ kmh: 0, km: '0.00' });

  useEffect(() => {
    if (!isDriving) return;
    let rafId;
    const updateTelemetry = () => {
      const kmh = Math.round(desertSceneState.vehicleSpeed * 3.2);
      const km = (Math.abs(desertSceneState.vehicleZ) / 75).toFixed(2);
      setDriveTelemetry({ kmh, km });
      rafId = requestAnimationFrame(updateTelemetry);
    };
    rafId = requestAnimationFrame(updateTelemetry);
    return () => cancelAnimationFrame(rafId);
  }, [isDriving]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSelectedCert(null);
        return;
      }
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowRight') goNext();
      if (e.key === 'ArrowLeft') goPrev();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [goNext, goPrev]);

  const activeIndex = stops.findIndex((s) => s.id === activeStopId);
  const hasPrev = activeIndex > 0;
  const hasNext = activeIndex < stops.length - 1;

  const renderSectionBody = () => {
    switch (activeStopId) {
      case 'about':
        return <AboutSection />;
      case 'skills':
        return <SkillsSection />;
      case 'experience':
        return <ExperienceSection />;
      case 'projects':
        return <ProjectsSection />;
      case 'education':
        return <EducationSection onSelectCert={setSelectedCert} />;
      case 'contact':
        return <ContactSection />;
      default:
        return null;
    }
  };

  const isWidePanel =
    activeStopId === 'skills' ||
    activeStopId === 'projects' ||
    activeStopId === 'education' ||
    activeStopId === 'about';

  return (
    <div className="h-screen w-screen overflow-hidden bg-[#04070f] text-slate-200 font-sans selection:bg-sky-500/30 relative">
      {/* Continuous 3D Tech World Highway */}
      <Suspense fallback={<DesertFallback />}>
        <DesertCanvas />
      </Suspense>

      {/* Top Interactive Route Navigation */}
      <RoadTripNav
        stops={stops}
        activeStopId={activeStopId}
        targetStopId={targetStopId}
        isDriving={isDriving}
        isMapOpen={isMapOpen}
        onToggleMap={() => setIsMapOpen((v) => !v)}
        onSelectStop={navigateTo}
      />

      {/* Interactive Google Maps-Style Live Route Mini-Map */}
      <RoadTripMiniMap
        stops={stops}
        activeStopId={activeStopId}
        targetStopId={targetStopId}
        isDriving={isDriving}
        isOpen={isMapOpen}
        onToggle={() => setIsMapOpen(false)}
        onSelectStop={navigateTo}
      />

      {/* Mid-Drive Telemetry HUD */}
      <AnimatePresence>
        {isDriving && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.35 }}
            className="fixed bottom-7 left-1/2 -translate-x-1/2 z-30 pointer-events-none w-[calc(100%-2rem)] max-w-xl flex justify-center"
          >
            <div className="px-5 sm:px-6 py-3 rounded-full bg-[#060b16]/90 backdrop-blur-xl border border-sky-400/40 shadow-[0_18px_45px_rgba(0,0,0,0.75)] flex items-center gap-3.5">
              <span className="w-2.5 h-2.5 rounded-full bg-sky-400 animate-ping shrink-0" />
              <Navigation size={15} className="text-sky-300 shrink-0" />
              <div className="text-xs font-mono-tech uppercase tracking-widest truncate">
                <span className="text-slate-400">Driving to </span>
                <span className="text-white font-semibold">{targetStop.label}</span>
                <span className="text-sky-400 hidden sm:inline">
                  {' '}
                  &bull; {targetStop.locationName}
                </span>
              </div>
              <div className="pl-3 border-l border-sky-400/25 text-[11px] font-mono-tech text-sky-300 tabular-nums shrink-0 flex items-center gap-2">
                <span>{driveTelemetry.kmh} KM/H</span>
                <span className="text-slate-500 hidden sm:inline">&bull; NODE {driveTelemetry.km}</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* NODE 00: INITIAL WELCOME SCREEN */}
      <AnimatePresence mode="wait">
        {!isDriving && activeStopId === 'welcome' && contentVisible && (
          <motion.section
            key="welcome-panel"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -18 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-20 h-full w-full flex items-end md:items-center px-4 sm:px-6 md:px-14 pt-20 pb-6 md:pb-20 pointer-events-none"
          >
            <div className="max-w-xl pointer-events-auto bg-[#060b16]/72 backdrop-blur-2xl border border-sky-400/25 rounded-3xl p-7 sm:p-10 shadow-[0_24px_70px_rgba(0,0,0,0.7)]">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0b1326]/90 border border-sky-400/35 text-sky-300 text-[11px] font-mono-tech uppercase tracking-[0.2em] mb-5">
                <Cpu size={13} className="text-sky-400" />
                <span>NODE 00 &bull; Neural Launchpad Gate</span>
              </div>

              <h1 className="font-display text-5xl sm:text-6xl md:text-7xl font-bold text-white leading-[0.98] tracking-tight mb-3">
                {personalDetails.name.split(' ')[0]}{' '}
                <span className="text-gradient">
                  {personalDetails.name.split(' ')[1]}
                </span>
              </h1>

              <p className="text-xs sm:text-sm font-mono-tech uppercase tracking-[0.18em] text-sky-400 mb-5">
                MERN Stack Developer &bull; Full Stack Developer
              </p>

              <p className="text-slate-300 text-sm sm:text-base leading-relaxed font-light mb-8">
                Welcome to my interactive 3D Tech World. Select any node above or start the
                Cyber-SUV to drive along the digital highway and explore each milestone.
              </p>

              <div className="flex flex-wrap items-center gap-3.5 mb-7">
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  type="button"
                  onClick={() => navigateTo('about')}
                  className="px-7 py-3.5 bg-gradient-to-r from-sky-500 via-blue-500 to-indigo-500 text-white rounded-xl font-bold text-sm tracking-wide shadow-[0_14px_34px_rgba(56,189,248,0.3)] flex items-center gap-2.5"
                >
                  <Sparkles size={16} />
                  Start Journey
                  <ArrowRight size={16} />
                </motion.button>

                <a
                  href="/resume.pdf"
                  target="_blank"
                  rel="noreferrer"
                  className="px-6 py-3.5 bg-[#0b1326]/90 hover:bg-[#13203d] border border-sky-400/35 hover:border-sky-400 text-slate-100 rounded-xl font-semibold text-sm flex items-center gap-2 transition-colors"
                >
                  <Download size={16} className="text-sky-400" />
                  Resume
                </a>
              </div>

              <div className="flex items-center gap-3 text-xs font-mono-tech text-slate-400">
                <a
                  href={personalDetails.socials.github}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0b1326]/80 border border-sky-400/20 hover:border-sky-400/60 hover:text-white"
                >
                  <Github size={14} className="text-sky-400" /> GitHub
                </a>
                <a
                  href={personalDetails.socials.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0b1326]/80 border border-sky-400/20 hover:border-sky-400/60 hover:text-white"
                >
                  <Linkedin size={14} className="text-sky-400" /> LinkedIn
                </a>
                <a
                  href={personalDetails.socials.chess}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0b1326]/80 border border-sky-400/20 hover:border-sky-400/60 hover:text-white"
                >
                  <SiChessdotcom size={14} className="text-sky-400" /> Chess
                </a>
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* NODES 01-06: DESTINATION CONTENT OVERLAY */}
      <AnimatePresence mode="wait">
        {!isDriving && activeStopId !== 'welcome' && contentVisible && (
          <motion.section
            key={`stop-${activeStopId}`}
            initial={{ opacity: 0, y: 28, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className={`relative z-20 h-full w-full flex items-center px-4 md:px-10 pt-24 pb-20 pointer-events-none ${
              activeStop.panelSide === 'right' ? 'justify-end' : 'justify-start'
            }`}
          >
            <div
              className={`pointer-events-auto w-full ${
                isWidePanel ? 'max-w-2xl xl:max-w-3xl' : 'max-w-xl xl:max-w-2xl'
              } max-h-full flex flex-col glass-panel overflow-hidden`}
            >
              {/* Node Header */}
              <div className="px-6 md:px-8 py-5 border-b border-sky-400/20 flex flex-wrap items-center justify-between gap-3 shrink-0 bg-[#060b16]/85">
                <div>
                  <p className="text-[11px] font-mono-tech uppercase tracking-[0.25em] text-sky-400">
                    {activeStop.km} &bull; {activeStop.locationName}
                  </p>
                  <h2 className="font-display text-3xl md:text-4xl font-bold text-white mt-0.5">
                    {activeStop.label}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => setPanelHiddenByUser(true)}
                  className="px-3.5 py-2 rounded-xl bg-[#0c1428] border border-sky-400/25 hover:border-sky-400 text-xs font-mono-tech text-slate-200 flex items-center gap-1.5 transition-colors"
                >
                  <EyeOff size={14} className="text-sky-400" />
                  <span>View 3D Node</span>
                </button>
              </div>

              {/* Scrollable Section Body */}
              <div className="p-6 md:p-8 overflow-y-auto custom-scrollbar flex-1">
                {renderSectionBody()}
              </div>

              {/* Next / Previous Node Footer */}
              <div className="px-6 md:px-8 py-4 border-t border-sky-400/20 bg-[#060b16]/88 flex items-center justify-between gap-3 shrink-0">
                <button
                  type="button"
                  disabled={!hasPrev}
                  onClick={goPrev}
                  className="px-4 py-2 rounded-xl bg-[#0c1428] border border-sky-400/25 hover:border-sky-400 disabled:opacity-35 disabled:pointer-events-none text-xs font-mono-tech uppercase tracking-wider text-slate-200 flex items-center gap-2 transition-colors"
                >
                  <ArrowLeft size={14} className="text-sky-400" />
                  {hasPrev ? stops[activeIndex - 1].label : 'Start'}
                </button>

                <span className="hidden sm:inline text-[11px] font-mono-tech text-slate-400">
                  Node 0{activeIndex + 1} of 0{stops.length}
                </span>

                {hasNext ? (
                  <button
                    type="button"
                    onClick={goNext}
                    className="px-5 py-2 rounded-xl bg-gradient-to-r from-sky-500 to-indigo-500 text-white font-bold text-xs font-mono-tech uppercase tracking-wider flex items-center gap-2 hover:brightness-110 transition-all"
                  >
                    Drive to {stops[activeIndex + 1].label}
                    <ArrowRight size={14} />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => navigateTo('welcome')}
                    className="px-5 py-2 rounded-xl bg-[#0c1428] border border-sky-400/40 hover:border-sky-400 text-sky-300 font-semibold text-xs font-mono-tech uppercase tracking-wider flex items-center gap-2"
                  >
                    Back to Launchpad
                  </button>
                )}
              </div>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Reopen Panel Pill */}
      <AnimatePresence>
        {!isDriving && panelHiddenByUser && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="fixed bottom-7 left-6 z-30 flex items-center gap-3"
          >
            <button
              type="button"
              onClick={() => setPanelHiddenByUser(false)}
              className="px-5 py-3 rounded-full bg-[#060b16]/90 backdrop-blur-xl border border-sky-400/45 hover:border-sky-400 text-xs font-mono-tech uppercase tracking-wider text-white shadow-2xl flex items-center gap-2"
            >
              <Eye size={15} className="text-sky-400" />
              Show {activeStop.label} Details
            </button>
            {hasNext && (
              <button
                type="button"
                onClick={goNext}
                className="px-5 py-3 rounded-full bg-gradient-to-r from-sky-500 to-indigo-500 text-white font-bold text-xs font-mono-tech uppercase tracking-wider shadow-2xl flex items-center gap-2"
              >
                Next: {stops[activeIndex + 1].label}
                <ArrowRight size={14} />
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Certificate Lightbox Modal */}
      <AnimatePresence>
        {selectedCert && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedCert(null)}
            className="fixed inset-0 z-50 bg-[#04070f]/90 backdrop-blur-md flex items-center justify-center p-4 md:p-8"
          >
            <motion.div
              initial={{ scale: 0.94, y: 18, opacity: 0 }}
              animate={{ scale: 1, y: 0, opacity: 1 }}
              exit={{ scale: 0.94, y: 18, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-[#091122] border border-sky-400/35 rounded-3xl max-w-3xl w-full p-6 shadow-2xl flex flex-col gap-5"
            >
              <div className="flex items-center justify-between pb-4 border-b border-sky-400/20">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-sky-500/15 text-sky-400 rounded-xl border border-sky-400/30">
                    <Award size={20} />
                  </div>
                  <div>
                    <h3 className="font-display text-2xl font-semibold text-white leading-tight">
                      {selectedCert.title}
                    </h3>
                    <p className="text-xs font-mono-tech text-slate-400">
                      {selectedCert.issuer} &bull; {selectedCert.date}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedCert(null)}
                  className="p-2 bg-[#111c36] hover:bg-[#18284a] text-slate-400 hover:text-white rounded-xl transition-colors"
                  title="Close"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="rounded-2xl overflow-hidden border border-sky-400/20 bg-[#04070f] max-h-[60vh] flex items-center justify-center p-2">
                <img
                  src={selectedCert.image}
                  alt={selectedCert.title}
                  className="w-full h-auto max-h-[56vh] object-contain rounded-lg"
                />
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-sky-400/15">
                <span className="text-xs text-slate-400">
                  Press{' '}
                  <kbd className="px-2 py-0.5 bg-[#0f1830] border border-sky-400/25 rounded text-sky-300">
                    Esc
                  </kbd>{' '}
                  or click outside to close
                </span>
                <a
                  href={selectedCert.image}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-sky-500 to-indigo-500 text-white font-bold text-xs uppercase tracking-wider rounded-xl"
                >
                  <ExternalLink size={15} /> Open Full Resolution
                </a>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <Chatbot />
    </div>
  );
}
