import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { desertSceneState } from './desert/sceneState';

const CINEMATIC_EASE = [0.76, 0, 0.24, 1];

export default function WelcomeScreen({ onIntroComplete }) {
  const [stage, setStage] = useState('loading'); // 'loading' | 'driving' | 'done'
  const [progress, setProgress] = useState(0);
  const onCompleteRef = useRef(onIntroComplete);
  const finishedRef = useRef(false);

  useEffect(() => {
    onCompleteRef.current = onIntroComplete;
  }, [onIntroComplete]);

  const finishIntro = () => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    desertSceneState.loadProgress = 1;
    desertSceneState.vehicleZ = 0;
    desertSceneState.vehicleSpeed = 0;
    desertSceneState.phase = 'parked';
    document.body.style.overflow = 'unset';
    setStage('done');
    onCompleteRef.current?.();
  };

  useEffect(() => {
    const prefersReduced =
      window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ?? false;

    if (prefersReduced) {
      finishIntro();
      return;
    }

    document.body.style.overflow = 'hidden';
    desertSceneState.phase = 'loading';
    desertSceneState.loadProgress = 0;
    desertSceneState.vehicleZ = 34;

    const startTime = performance.now();
    const loadDuration = 1450;
    let rafId;
    let driveTimer;
    let parkTimer;

    const tick = (now) => {
      if (finishedRef.current) return;
      const elapsed = now - startTime;
      const t = Math.min(elapsed / loadDuration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      desertSceneState.loadProgress = eased;
      setProgress(Math.round(eased * 100));

      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);

    // Scene 2: Reveal desert and drive SUV forward along Thar road
    driveTimer = setTimeout(() => {
      if (finishedRef.current) return;
      desertSceneState.phase = 'driving';
      setStage('driving');
    }, 1500);

    // Scene 3: SUV slows to a stop, reveal Portfolio Hero
    parkTimer = setTimeout(() => {
      if (finishedRef.current) return;
      desertSceneState.phase = 'parked';
      document.body.style.overflow = 'unset';
      setStage('done');
      finishedRef.current = true;
      onCompleteRef.current?.();
    }, 4150);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(driveTimer);
      clearTimeout(parkTimer);
      document.body.style.overflow = 'unset';
    };
  }, []);

  if (stage === 'done') return null;

  return (
    <div
      className={`fixed inset-0 z-[9999] select-none ${
        stage === 'driving' ? 'pointer-events-none' : 'pointer-events-auto'
      }`}
    >
      {/* Scene 1: Minimal Dark-Sand Veil dissolving into the Thar Desert */}
      <motion.div
        initial={{ opacity: 0.96 }}
        animate={{ opacity: stage === 'loading' ? 0.92 - (progress / 100) * 0.32 : 0 }}
        transition={{ duration: 0.9, ease: CINEMATIC_EASE }}
        className="absolute inset-0 bg-[#090705]"
      />

      {/* Skip Intro Button */}
      <button
        type="button"
        onClick={finishIntro}
        className="pointer-events-auto fixed top-6 right-6 z-30 px-4 py-2 rounded-full text-xs font-mono-tech tracking-wider uppercase text-[#d6c7b2] hover:text-[#faf6ee] bg-[#16100b]/80 border border-[#d4a353]/30 hover:border-[#d4a353] backdrop-blur-md transition-all cursor-pointer flex items-center gap-2 group"
      >
        <span>Skip Intro</span>
        <span className="text-[#d4a353] group-hover:translate-x-0.5 transition-transform">→</span>
      </button>

      {/* Scene 1 Center Title & Golden Hairline Loader */}
      <AnimatePresence>
        {stage === 'loading' && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14, filter: 'blur(6px)' }}
            transition={{ duration: 0.65, ease: CINEMATIC_EASE }}
            className="relative z-20 h-full w-full flex flex-col items-center justify-center text-center px-6"
          >
            <p className="text-[11px] font-mono-tech tracking-[0.35em] uppercase text-[#d4a353]/90 mb-4">
              26.9124° N • 70.9083° E • THAR DESERT
            </p>
            <h1 className="font-display text-4xl sm:text-6xl md:text-7xl font-semibold tracking-tight text-[#faf6ee] mb-3">
              Keshav Kundan
            </h1>
            <p className="text-xs sm:text-sm tracking-[0.22em] uppercase text-[#cbb89d] mb-10">
              Full Stack Developer • Cinematic Portfolio
            </p>

            <div className="w-full max-w-xs space-y-2.5">
              <div className="w-full h-[2px] bg-[#2a1c10] overflow-hidden rounded-full">
                <div
                  className="h-full bg-gradient-to-r from-[#8f5f22] via-[#e6be78] to-[#faf3e5] transition-[width] duration-75"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <div className="flex justify-between items-center text-[11px] font-mono-tech text-[#cbb89d]">
                <span>AWAKENING HORIZON</span>
                <span className="text-[#e6be78] tabular-nums">
                  {String(progress).padStart(3, '0')}%
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Scene 2 Subtle Film Caption while SUV drives down the desert road */}
      <AnimatePresence>
        {stage === 'driving' && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="fixed bottom-10 left-6 md:left-12 z-20 pointer-events-none"
          >
            <div className="flex items-center gap-3">
              <span className="w-8 h-[1px] bg-[#d4a353]" />
              <span className="text-xs font-mono-tech tracking-[0.28em] uppercase text-[#e8d5b7]">
                Entering the Thar • Rajasthan
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
