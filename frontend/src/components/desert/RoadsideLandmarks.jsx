import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { ROAD_TRIP_STOPS } from '../../config/roadTripStops';
import { createLandmarkSignTexture, createSkylineTexture } from './proceduralTextures';

function LandmarkSignboard({ position, title, subtitle }) {
  const signTex = useMemo(
    () => createLandmarkSignTexture(title, subtitle),
    [title, subtitle]
  );

  return (
    <group position={position} rotation={[0, -Math.PI / 2, 0]}>
      <mesh position={[0, 0, -0.05]}>
        <boxGeometry args={[2.9, 0.92, 0.08]} />
        <meshStandardMaterial color="#0f172a" metalness={0.75} roughness={0.3} />
      </mesh>
      <mesh position={[0, 0, 0.01]}>
        <planeGeometry args={[2.76, 0.82]} />
        <meshStandardMaterial
          map={signTex}
          emissiveMap={signTex}
          emissive="#ffffff"
          emissiveIntensity={0.45}
          roughness={0.3}
        />
      </mesh>
    </group>
  );
}

function ArchitecturalPillar({ position, height = 3.0 }) {
  return (
    <group position={position}>
      <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.34, height, 0.34]} />
        <meshStandardMaterial color="#475569" metalness={0.55} roughness={0.35} />
      </mesh>
      <mesh position={[0, height / 2, 0.18]}>
        <boxGeometry args={[0.06, height * 0.85, 0.03]} />
        <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={1.5} />
      </mesh>
    </group>
  );
}

// Node 0: Neural Launchpad Gate (Welcome)
function NeuralPortal({ x, z }) {
  const ringRef = useRef();

  useFrame((_, delta) => {
    if (ringRef.current) {
      ringRef.current.rotation.z += delta * 0.45;
    }
  });

  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 0.16, 0]} receiveShadow>
        <boxGeometry args={[4.4, 0.32, 2.4]} />
        <meshStandardMaterial color="#334155" metalness={0.45} roughness={0.45} />
      </mesh>
      <ArchitecturalPillar position={[-1.5, 0.32, 0]} height={3.4} />
      <ArchitecturalPillar position={[1.5, 0.32, 0]} height={3.4} />
      <mesh position={[0, 3.85, 0]} castShadow>
        <boxGeometry args={[3.9, 0.38, 0.68]} />
        <meshStandardMaterial color="#64748b" metalness={0.6} roughness={0.3} />
      </mesh>
      <LandmarkSignboard
        position={[-0.4, 3.85, 0]}
        title="Welcome"
        subtitle="00 • Keshav Kundan"
      />
      <mesh ref={ringRef} position={[0, 2.2, 0]}>
        <torusGeometry args={[0.92, 0.06, 12, 32]} />
        <meshStandardMaterial color="#7dd3fc" emissive="#38bdf8" emissiveIntensity={2.0} />
      </mesh>
      <pointLight position={[0, 2.5, 1.0]} color="#bae6fd" intensity={3.4} distance={14} />
    </group>
  );
}

// Node 1: Architect Core Lounge (About Me)
function ArchitectLounge({ x, z }) {
  const coreRef = useRef();

  useFrame((state, delta) => {
    if (coreRef.current) {
      coreRef.current.rotation.y += delta * 0.7;
      coreRef.current.position.y = 2.0 + Math.sin(state.clock.getElapsedTime() * 1.8) * 0.12;
    }
  });

  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 0.2, 0]} receiveShadow>
        <boxGeometry args={[5.6, 0.4, 5.6]} />
        <meshStandardMaterial color="#334155" metalness={0.4} roughness={0.5} />
      </mesh>
      <ArchitecturalPillar position={[-1.8, 0.4, -1.8]} height={3.1} />
      <ArchitecturalPillar position={[1.8, 0.4, -1.8]} height={3.1} />
      <ArchitecturalPillar position={[-1.8, 0.4, 1.8]} height={3.1} />
      <ArchitecturalPillar position={[1.8, 0.4, 1.8]} height={3.1} />

      <mesh position={[0, 3.65, 0]} castShadow>
        <boxGeometry args={[5.1, 0.24, 5.1]} />
        <meshStandardMaterial color="#475569" metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh position={[0, 3.65, 0]}>
        <boxGeometry args={[5.18, 0.06, 5.18]} />
        <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={1.5} />
      </mesh>
      <LandmarkSignboard
        position={[-2.62, 3.65, 0]}
        title="About Me"
        subtitle="Stop 01 • Lounge"
      />

      <mesh ref={coreRef} position={[0, 2.0, 0]}>
        <octahedronGeometry args={[0.68, 0]} />
        <meshStandardMaterial color="#e0f2fe" emissive="#38bdf8" emissiveIntensity={1.6} wireframe />
      </mesh>
      <pointLight position={[0, 2.5, 0]} color="#bae6fd" intensity={4.0} distance={15} />
    </group>
  );
}

// Node 2: Hyper-Charge Compute Hub (Skills)
function ComputeHub({ x, z }) {
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 0.1, 0]} receiveShadow>
        <boxGeometry args={[6.6, 0.2, 6.4]} />
        <meshStandardMaterial color="#334155" metalness={0.35} roughness={0.55} />
      </mesh>
      <ArchitecturalPillar position={[-2.1, 0.2, -1.8]} height={4.1} />
      <ArchitecturalPillar position={[-2.1, 0.2, 1.8]} height={4.1} />
      <mesh position={[-0.6, 4.35, 0]} castShadow>
        <boxGeometry args={[5.5, 0.3, 5.8]} />
        <meshStandardMaterial color="#475569" metalness={0.65} roughness={0.3} />
      </mesh>
      <mesh position={[-0.6, 4.35, 0]}>
        <boxGeometry args={[5.58, 0.08, 5.88]} />
        <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={1.6} />
      </mesh>
      <LandmarkSignboard
        position={[-3.42, 4.35, 0]}
        title="Tech Skills"
        subtitle="Stop 02 • Compute Hub"
      />
      {[-1.15, 1.15].map((pz, idx) => (
        <group key={idx} position={[0.45, 0.2, pz]}>
          <mesh position={[0, 0.95, 0]} castShadow>
            <boxGeometry args={[0.65, 1.75, 0.5]} />
            <meshStandardMaterial color="#64748b" metalness={0.55} roughness={0.35} />
          </mesh>
          <mesh position={[0, 1.25, 0.27]}>
            <boxGeometry args={[0.38, 0.65, 0.04]} />
            <meshStandardMaterial color="#e0f2fe" emissive="#38bdf8" emissiveIntensity={1.8} />
          </mesh>
        </group>
      ))}
      <group position={[2.8, 0, -2.6]}>
        <mesh position={[0, 1.85, 0]} castShadow>
          <boxGeometry args={[0.85, 3.7, 0.35]} />
          <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.35} />
        </mesh>
        <mesh position={[0, 2.5, 0.19]}>
          <boxGeometry args={[0.55, 1.4, 0.04]} />
          <meshStandardMaterial color="#c7d2fe" emissive="#6366f1" emissiveIntensity={1.6} />
        </mesh>
      </group>
      <pointLight position={[-0.2, 3.8, 0]} color="#bae6fd" intensity={4.2} distance={16} />
    </group>
  );
}

// Node 3: Tech Enterprise Tower (Experience)
function TechEnterpriseTower({ x, z }) {
  const facadeTex = useMemo(() => createSkylineTexture(), []);

  return (
    <group position={[x, 0, z]}>
      <mesh position={[1.1, 3.1, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.4, 6.2, 7.2]} />
        <meshStandardMaterial
          map={facadeTex}
          emissiveMap={facadeTex}
          emissive="#bae6fd"
          emissiveIntensity={0.45}
          metalness={0.55}
          roughness={0.3}
        />
      </mesh>
      {[1.3, 2.5, 3.7, 4.9].map((fy, idx) => (
        <mesh key={idx} position={[-1.12, fy, 0]}>
          <boxGeometry args={[0.08, 0.1, 6.9]} />
          <meshStandardMaterial color="#7dd3fc" emissive="#0ea5e9" emissiveIntensity={1.4} />
        </mesh>
      ))}
      <mesh position={[-1.15, 0.95, 0]}>
        <boxGeometry args={[0.35, 1.8, 2.4]} />
        <meshStandardMaterial color="#e0f2fe" emissive="#38bdf8" emissiveIntensity={1.1} />
      </mesh>
      <LandmarkSignboard
        position={[-1.25, 2.85, 0]}
        title="Experience"
        subtitle="Stop 03 • Tech Tower"
      />
      <mesh position={[1.1, 6.9, 0]}>
        <cylinderGeometry args={[0.06, 0.14, 1.8, 8]} />
        <meshStandardMaterial color="#38bdf8" emissive="#38bdf8" emissiveIntensity={1.8} />
      </mesh>
      <pointLight position={[-1.8, 3.0, 0]} color="#bae6fd" intensity={4.0} distance={16} />
    </group>
  );
}

// Node 4: Holographic Build Lab (Projects)
function HolographicBuildLab({ x, z }) {
  const polyRef = useRef();

  useFrame((_, delta) => {
    if (polyRef.current) {
      polyRef.current.rotation.x += delta * 0.4;
      polyRef.current.rotation.y += delta * 0.65;
    }
  });

  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 0.14, 0]} receiveShadow>
        <boxGeometry args={[5.8, 0.28, 7.8]} />
        <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.4} />
      </mesh>
      {[
        { z: -2.2, rotY: 0.25, h: 3.1 },
        { z: 0.0, rotY: 0.05, h: 3.8 },
        { z: 2.2, rotY: -0.25, h: 3.1 },
      ].map((m, idx) => (
        <group key={idx} position={[0, 0.28, m.z]} rotation={[0, m.rotY, 0]}>
          <mesh position={[0, m.h / 2, 0]} castShadow>
            <boxGeometry args={[0.3, m.h, 1.85]} />
            <meshStandardMaterial color="#475569" metalness={0.6} roughness={0.3} />
          </mesh>
          <mesh position={[-0.17, m.h * 0.54, 0]}>
            <boxGeometry args={[0.04, m.h * 0.64, 1.48]} />
            <meshStandardMaterial
              color="#e0f2fe"
              emissive={idx === 1 ? '#818cf8' : '#38bdf8'}
              emissiveIntensity={1.45}
            />
          </mesh>
        </group>
      ))}
      <mesh ref={polyRef} position={[-1.4, 2.2, 0]}>
        <icosahedronGeometry args={[0.58, 0]} />
        <meshStandardMaterial color="#7dd3fc" emissive="#38bdf8" emissiveIntensity={1.7} wireframe />
      </mesh>
      <LandmarkSignboard
        position={[-1.4, 3.85, 0]}
        title="Projects"
        subtitle="Stop 04 • Build Lab"
      />
      <pointLight position={[-1.4, 3.4, 0]} color="#bae6fd" intensity={4.0} distance={16} />
    </group>
  );
}

// Node 5: Quantum Research Campus Gate (Education)
function QuantumCampusGate({ x, z }) {
  const ringRef = useRef();

  useFrame((_, delta) => {
    if (ringRef.current) {
      ringRef.current.rotation.y += delta * 0.55;
    }
  });

  return (
    <group position={[x, 0, z]}>
      {[-2.3, 2.3].map((tz, idx) => (
        <group key={idx} position={[0, 0, tz]}>
          <mesh position={[0, 2.3, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.4, 4.6, 1.4]} />
            <meshStandardMaterial color="#475569" metalness={0.55} roughness={0.35} />
          </mesh>
          <mesh position={[-0.72, 2.3, 0]}>
            <boxGeometry args={[0.05, 4.0, 0.16]} />
            <meshStandardMaterial color="#818cf8" emissive="#6366f1" emissiveIntensity={1.6} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, 4.0, 0]} castShadow>
        <boxGeometry args={[1.25, 0.75, 5.4]} />
        <meshStandardMaterial color="#64748b" metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh ref={ringRef} position={[-0.9, 4.0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <torusGeometry args={[0.68, 0.05, 10, 28]} />
        <meshStandardMaterial color="#bae6fd" emissive="#38bdf8" emissiveIntensity={1.8} />
      </mesh>
      <LandmarkSignboard
        position={[-0.9, 5.15, 0]}
        title="Education"
        subtitle="Stop 05 • Campus"
      />
      <pointLight position={[-1.4, 3.2, 0]} color="#c7d2fe" intensity={3.8} distance={16} />
    </group>
  );
}

// Node 6: Orbital Uplink Observatory (Contact)
function OrbitalUplink({ x, z }) {
  const beaconRef = useRef();

  useFrame((state) => {
    if (beaconRef.current) {
      beaconRef.current.intensity = 3.8 + Math.sin(state.clock.getElapsedTime() * 3.5) * 0.9;
    }
  });

  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 0.35, 0]} castShadow receiveShadow>
        <boxGeometry args={[5.4, 0.7, 7.2]} />
        <meshStandardMaterial color="#334155" metalness={0.5} roughness={0.4} />
      </mesh>
      <mesh position={[-2.45, 1.35, 0]}>
        <boxGeometry args={[0.12, 0.08, 6.8]} />
        <meshStandardMaterial color="#38bdf8" emissive="#0ea5e9" emissiveIntensity={1.7} />
      </mesh>
      <LandmarkSignboard
        position={[-2.45, 2.25, 0]}
        title="Contact Me"
        subtitle="Stop 06 • Uplink"
      />
      <mesh position={[0.4, 1.4, 0]} castShadow>
        <cylinderGeometry args={[0.35, 0.55, 1.6, 12]} />
        <meshStandardMaterial color="#475569" metalness={0.65} roughness={0.35} />
      </mesh>
      <group position={[0.4, 2.45, 0]} rotation={[-0.65, -0.4, 0]}>
        <mesh castShadow>
          <cylinderGeometry args={[1.45, 0.22, 0.55, 20]} />
          <meshStandardMaterial color="#94a3b8" metalness={0.7} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0.6, 0]}>
          <sphereGeometry args={[0.16, 12, 12]} />
          <meshStandardMaterial color="#e0f2fe" emissive="#38bdf8" emissiveIntensity={2.6} />
        </mesh>
      </group>
      <pointLight ref={beaconRef} position={[0, 2.8, 0]} color="#bae6fd" intensity={4.0} distance={18} />
    </group>
  );
}

export default function RoadsideLandmarks() {
  return (
    <>
      {ROAD_TRIP_STOPS.map((stop) => {
        switch (stop.landmarkType) {
          case 'portal':
            return <NeuralPortal key={stop.id} x={stop.landmarkX} z={stop.stopZ} />;
          case 'lounge':
            return <ArchitectLounge key={stop.id} x={stop.landmarkX} z={stop.stopZ} />;
          case 'computeHub':
            return <ComputeHub key={stop.id} x={stop.landmarkX} z={stop.stopZ} />;
          case 'techTower':
            return <TechEnterpriseTower key={stop.id} x={stop.landmarkX} z={stop.stopZ} />;
          case 'buildLab':
            return <HolographicBuildLab key={stop.id} x={stop.landmarkX} z={stop.stopZ} />;
          case 'campusGate':
            return <QuantumCampusGate key={stop.id} x={stop.landmarkX} z={stop.stopZ} />;
          case 'uplink':
            return <OrbitalUplink key={stop.id} x={stop.landmarkX} z={stop.stopZ} />;
          default:
            return null;
        }
      })}
    </>
  );
}
