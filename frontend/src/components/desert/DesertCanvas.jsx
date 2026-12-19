import { Suspense, useEffect, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import DesertEnvironment from './DesertEnvironment';
import CityBuildings from './CityBuildings';
import RoadsideLandmarks from './RoadsideLandmarks';
import RoadTraffic from './RoadTraffic';
import RoadsidePedestrians from './RoadsidePedestrians';
import ExpeditionSUV from './ExpeditionSUV';
import SandDustParticles from './SandDustParticles';
import CinematicCamera from './CinematicCamera';
import DesertFallback from './DesertFallback';
import { desertSceneState } from './sceneState';

function checkWebGLAvailable() {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

export default function DesertCanvas() {
  const { webglOk, isLowPower, reducedMotion } = useMemo(() => {
    if (typeof window === 'undefined') {
      return { webglOk: false, isLowPower: true, reducedMotion: false };
    }
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ?? false;
    const isMobile = window.innerWidth < 768;
    const cores = navigator.hardwareConcurrency || 4;
    return {
      webglOk: checkWebGLAvailable(),
      isLowPower: isMobile || cores <= 4,
      reducedMotion: reduced,
    };
  }, []);

  useEffect(() => {
    desertSceneState.reducedMotion = reducedMotion;
  }, [reducedMotion]);

  if (!webglOk) {
    return <DesertFallback />;
  }

  return (
    <div className="fixed inset-0 z-0 bg-[#04070f] pointer-events-none">
      <Suspense fallback={<DesertFallback />}>
        <Canvas
          shadows={!isLowPower}
          dpr={isLowPower ? [1, 1.25] : [1, 1.75]}
          camera={{ position: [-1.4, 2.05, 5.4], fov: 46, near: 0.2, far: 360 }}
          gl={{ antialias: !isLowPower, powerPreference: 'high-performance' }}
        >
          <DesertEnvironment isLowPower={isLowPower} />
          <CityBuildings isLowPower={isLowPower} />
          <RoadsideLandmarks />
          <RoadTraffic isLowPower={isLowPower} />
          <RoadsidePedestrians isLowPower={isLowPower} />
          <ExpeditionSUV />
          <SandDustParticles isLowPower={isLowPower} />
          <CinematicCamera />
        </Canvas>
      </Suspense>

      {/* Subtle vignette so overlay text stays crisp without darkening the road */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(circle at 60% 50%, transparent 45%, rgba(4, 7, 15, 0.32) 100%)',
        }}
      />
    </div>
  );
}
