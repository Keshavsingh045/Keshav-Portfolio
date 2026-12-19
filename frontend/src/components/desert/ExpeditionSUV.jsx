import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { desertSceneState } from './sceneState';
import { createCarEnvMap, createLicensePlateTexture } from './proceduralTextures';

const WHEEL_POSITIONS = [
  [-0.96, 0.43, -1.38],
  [0.96, 0.43, -1.38],
  [-0.96, 0.43, 1.34],
  [0.96, 0.43, 1.34],
];

const GRILLE_SLOTS = [-0.42, -0.28, -0.14, 0, 0.14, 0.28, 0.42];

function createHeadlightPoolTexture() {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createRadialGradient(
    size / 2,
    size * 0.85,
    4,
    size / 2,
    size * 0.5,
    size * 0.52
  );
  grad.addColorStop(0, 'rgba(224, 242, 254, 0.48)');
  grad.addColorStop(0.45, 'rgba(186, 230, 253, 0.18)');
  grad.addColorStop(1, 'rgba(186, 230, 253, 0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

// Sculpted automotive side silhouette extruded with smooth bevels (no blocky bricks)
function createSculptedBodyGeometry() {
  const s = new THREE.Shape();
  s.moveTo(-2.12, 0.42);
  s.quadraticCurveTo(-2.2, 0.68, -2.14, 0.9);
  s.quadraticCurveTo(-1.82, 1.0, -0.78, 1.04);
  // Sleek dip along the open-cabin door beltline so Keshav is clearly visible inside
  s.lineTo(-0.56, 0.94);
  s.lineTo(0.92, 0.94);
  s.lineTo(1.12, 1.06);
  s.quadraticCurveTo(1.78, 1.07, 2.08, 1.03);
  s.quadraticCurveTo(2.14, 0.72, 2.1, 0.42);

  // Rear wheel-arch cutout
  s.lineTo(1.88, 0.42);
  s.absarc(1.34, 0.44, 0.54, 0, Math.PI, false);

  // Rocker sill to front wheel-arch cutout
  s.lineTo(-0.84, 0.4);
  s.absarc(-1.38, 0.44, 0.54, 0, Math.PI, false);
  s.lineTo(-2.12, 0.42);

  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 1.72,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.065,
    bevelSegments: 4,
    curveSegments: 16,
  });
  geo.translate(0, 0, -0.86);
  return geo;
}

export default function ExpeditionSUV() {
  const rootRef = useRef();
  const bodyRef = useRef();
  const steerRefs = useRef([]);
  const wheelRefs = useRef([]);
  const tailMatRefs = useRef([]);
  const steeringWheelRef = useRef();
  const driverHeadRef = useRef();
  const prevSpeedRef = useRef(0);

  const [heroTex, setHeroTex] = useState(null);

  useEffect(() => {
    const loader = new THREE.TextureLoader();
    loader.load(
      '/hero-pic.jpg',
      (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace;
        setHeroTex(tex);
      },
      undefined,
      () => {
        // Optional texture fallback
      }
    );
  }, []);

  const { bodyGeo, headlightPoolTex, carEnvMap, plateTex } = useMemo(
    () => ({
      bodyGeo: createSculptedBodyGeometry(),
      headlightPoolTex: createHeadlightPoolTexture(),
      carEnvMap: createCarEnvMap(),
      plateTex: createLicensePlateTexture('KESHAV 0045'),
    }),
    []
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();

    if (!rootRef.current || !bodyRef.current) return;

    rootRef.current.position.set(
      desertSceneState.vehicleX,
      0,
      desertSceneState.vehicleZ
    );
    rootRef.current.rotation.y = desertSceneState.vehicleYaw;

    const speed = desertSceneState.vehicleSpeed;
    const accel = (speed - prevSpeedRef.current) / Math.max(dt, 0.001);
    prevSpeedRef.current = speed;

    // Spin wheels smoothly
    const wheelDelta = speed * dt * 2.35;
    for (let i = 0; i < wheelRefs.current.length; i++) {
      const wheel = wheelRefs.current[i];
      if (wheel) {
        wheel.rotation.x -= wheelDelta;
      }
    }

    // Front wheel steering
    for (let i = 0; i < 2; i++) {
      const steerGroup = steerRefs.current[i];
      if (steerGroup) {
        steerGroup.rotation.y = THREE.MathUtils.lerp(
          steerGroup.rotation.y,
          desertSceneState.steerAngle,
          dt * 7
        );
      }
    }

    // Steering wheel & Keshav subtle head turn when steering
    if (steeringWheelRef.current) {
      steeringWheelRef.current.rotation.z = THREE.MathUtils.lerp(
        steeringWheelRef.current.rotation.z,
        desertSceneState.steerAngle * 2.4,
        dt * 7
      );
    }
    if (driverHeadRef.current) {
      const idleLook = speed < 0.3 ? Math.sin(t * 0.9) * 0.08 : 0;
      driverHeadRef.current.rotation.y = THREE.MathUtils.lerp(
        driverHeadRef.current.rotation.y,
        desertSceneState.steerAngle * 0.55 + idleLook,
        dt * 5
      );
    }

    // Dynamic brake light intensity
    const isBraking = accel < -1.2 && speed > 0.4;
    const targetBrakeGlow = isBraking ? 4.8 : desertSceneState.tripStatus === 'arrived' ? 2.2 : 1.1;
    for (let i = 0; i < tailMatRefs.current.length; i++) {
      const mat = tailMatRefs.current[i];
      if (mat) {
        mat.emissiveIntensity = THREE.MathUtils.lerp(
          mat.emissiveIntensity,
          targetBrakeGlow,
          dt * 8
        );
      }
    }

    const roadRipple =
      speed > 0.25
        ? Math.sin(t * (7.5 + speed * 0.42)) * Math.min(0.025, speed * 0.0018)
        : Math.sin(t * 10) * 0.0016;

    const pitchFromAccel = THREE.MathUtils.clamp(-accel * 0.0015, -0.04, 0.04);

    bodyRef.current.position.y = roadRipple;
    bodyRef.current.rotation.x = THREE.MathUtils.lerp(
      bodyRef.current.rotation.x,
      pitchFromAccel,
      dt * 6
    );
    bodyRef.current.rotation.z =
      Math.sin(t * 2.4) * (speed > 0.25 ? 0.007 : 0.001) +
      desertSceneState.steerAngle * 0.08;
  });

  return (
    <group ref={rootRef} position={[4.15, 0, 0]}>
      {/* Soft Ground Contact Shadow */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <planeGeometry args={[2.7, 5.2]} />
        <meshBasicMaterial color="#030508" transparent opacity={0.62} depthWrite={false} />
      </mesh>

      {/* Feathered Headlight Pool on Road */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.036, -6.2]}>
        <planeGeometry args={[5.2, 8.6]} />
        <meshBasicMaterial
          map={headlightPoolTex}
          transparent
          opacity={0.78}
          depthWrite={false}
        />
      </mesh>

      {/* Studio/Streetlight Key Fill + Warm Cockpit Dome Light */}
      <pointLight position={[-2.4, 3.6, -2.2]} intensity={3.4} distance={11} color="#f8fafc" />
      <pointLight position={[2.2, 2.8, 2.4]} intensity={1.9} distance={9} color="#93c5fd" />

      <group ref={bodyRef}>
        {/* Warm Interior Cockpit Light illuminating Keshav & Dashboard */}
        <pointLight position={[-0.2, 1.45, -0.05]} intensity={2.4} distance={4.5} color="#fde68a" />

        {/* 1. SCULPTED GLOSSY AUTOMOTIVE BODY (Extruded with Rounded Bevels) */}
        <mesh
          geometry={bodyGeo}
          rotation={[0, -Math.PI / 2, 0]}
          castShadow
          receiveShadow
        >
          <meshPhysicalMaterial
            color="#d8e0ea"
            metalness={0.55}
            roughness={0.22}
            clearcoat={0.92}
            clearcoatRoughness={0.1}
            envMap={carEnvMap}
            envMapIntensity={1.25}
          />
        </mesh>

        {/* Sculpted Hood Power Dome & Side Body Accent Line */}
        <mesh position={[0, 1.04, -1.32]} castShadow>
          <boxGeometry args={[0.96, 0.06, 1.08]} />
          <meshPhysicalMaterial
            color="#94a3b8"
            metalness={0.6}
            roughness={0.24}
            clearcoat={0.85}
            envMap={carEnvMap}
          />
        </mesh>

        {/* Rounded Wheel Arch Flares (Half-Torus hugging each tire) */}
        {WHEEL_POSITIONS.map(([wx, wy, wz], idx) => (
          <mesh
            key={`arch-${idx}`}
            position={[wx * 0.93, wy + 0.02, wz]}
            rotation={[0, Math.PI / 2, 0]}
            castShadow
          >
            <torusGeometry args={[0.53, 0.075, 10, 22, Math.PI]} />
            <meshStandardMaterial color="#1e293b" roughness={0.55} metalness={0.35} />
          </mesh>
        ))}

        {/* Side Rock Sliders / Footboards */}
        {[-0.96, 0.96].map((sx, idx) => (
          <mesh key={`slider-${idx}`} position={[sx, 0.34, 0]} castShadow>
            <boxGeometry args={[0.14, 0.07, 1.72]} />
            <meshStandardMaterial color="#334155" roughness={0.5} metalness={0.6} />
          </mesh>
        ))}

        {/* 2. OPEN-COCKPIT ROLL-CAGE & TRANSPARENT PANORAMIC GLASS */}
        {/* Tilted A-Pillars */}
        {[-0.78, 0.78].map((px, idx) => (
          <mesh
            key={`apillar-${idx}`}
            position={[px, 1.32, -0.62]}
            rotation={[-0.44, 0, 0]}
            castShadow
          >
            <cylinderGeometry args={[0.042, 0.052, 0.72, 10]} />
            <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.35} />
          </mesh>
        ))}

        {/* Transparent Tinted Front Windshield (See-through into Cockpit!) */}
        <mesh position={[0, 1.31, -0.62]} rotation={[-0.44, 0, 0]}>
          <boxGeometry args={[1.5, 0.64, 0.03]} />
          <meshPhysicalMaterial
            color="#bae6fd"
            transparent
            opacity={0.22}
            roughness={0.08}
            metalness={0.2}
            clearcoat={1}
            envMap={carEnvMap}
            depthWrite={false}
          />
        </mesh>

        {/* Windshield Header Bar & Roof Lightbar */}
        <mesh position={[0, 1.63, -0.46]} castShadow>
          <boxGeometry args={[1.64, 0.075, 0.16]} />
          <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.35} />
        </mesh>
        <mesh position={[0, 1.69, -0.47]}>
          <boxGeometry args={[1.28, 0.055, 0.08]} />
          <meshStandardMaterial color="#f0f9ff" emissive="#bae6fd" emissiveIntensity={1.8} />
        </mesh>

        {/* Sport Roll-Cage Side Rails & Rear B/C Pillars (Leaves side windows wide open!) */}
        {[-0.78, 0.78].map((rx, idx) => (
          <group key={`cage-${idx}`}>
            <mesh position={[rx, 1.62, 0.42]} rotation={[Math.PI / 2, 0, 0]} castShadow>
              <cylinderGeometry args={[0.042, 0.042, 1.78, 10]} />
              <meshStandardMaterial color="#1e293b" metalness={0.65} roughness={0.35} />
            </mesh>
            <mesh position={[rx, 1.31, 0.44]} castShadow>
              <cylinderGeometry args={[0.04, 0.045, 0.66, 10]} />
              <meshStandardMaterial color="#1e293b" metalness={0.65} roughness={0.35} />
            </mesh>
            <mesh position={[rx, 1.31, 1.32]} rotation={[0.28, 0, 0]} castShadow>
              <cylinderGeometry args={[0.042, 0.048, 0.68, 10]} />
              <meshStandardMaterial color="#1e293b" metalness={0.65} roughness={0.35} />
            </mesh>
          </group>
        ))}

        {/* Rear Crossbar & Panoramic Tinted Glass Sunroof */}
        <mesh position={[0, 1.62, 1.24]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.042, 0.042, 1.56, 10]} />
          <meshStandardMaterial color="#1e293b" metalness={0.65} roughness={0.35} />
        </mesh>
        <mesh position={[0, 1.64, 0.38]}>
          <boxGeometry args={[1.52, 0.03, 1.68]} />
          <meshPhysicalMaterial
            color="#38bdf8"
            transparent
            opacity={0.24}
            roughness={0.08}
            clearcoat={1}
            envMap={carEnvMap}
            depthWrite={false}
          />
        </mesh>

        {/* Side Mirrors */}
        {[-0.95, 0.95].map((mx, idx) => (
          <mesh key={`mirror-${idx}`} position={[mx, 1.07, -0.58]} castShadow>
            <boxGeometry args={[0.16, 0.11, 0.09]} />
            <meshStandardMaterial color="#334155" roughness={0.35} metalness={0.55} />
          </mesh>
        ))}

        {/* 3. DETAILED COCKPIT INTERIOR & KESHAV DRIVING */}
        {/* Dark Interior Floor & Dashboard */}
        <mesh position={[0, 0.72, 0.1]}>
          <boxGeometry args={[1.52, 0.08, 1.6]} />
          <meshStandardMaterial color="#0f172a" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.97, -0.55]}>
          <boxGeometry args={[1.52, 0.28, 0.44]} />
          <meshStandardMaterial color="#1e293b" roughness={0.65} />
        </mesh>

        {/* Glowing Digital Instrument Gauge & Center Infotainment Screen */}
        <mesh position={[-0.42, 1.11, -0.49]} rotation={[-0.25, 0, 0]}>
          <boxGeometry args={[0.34, 0.14, 0.04]} />
          <meshStandardMaterial color="#e0f2fe" emissive="#38bdf8" emissiveIntensity={1.6} />
        </mesh>
        <mesh position={[0.02, 1.12, -0.48]} rotation={[-0.2, 0, 0]}>
          <boxGeometry args={[0.26, 0.18, 0.04]} />
          <meshStandardMaterial
            map={heroTex || undefined}
            color={heroTex ? '#ffffff' : '#38bdf8'}
            emissive="#0284c7"
            emissiveIntensity={heroTex ? 0.35 : 1.2}
          />
        </mesh>

        {/* Steering Column & Rotating 3-Spoke Steering Wheel */}
        <group position={[-0.42, 1.11, -0.3]} rotation={[-0.35, 0, 0]}>
          <group ref={steeringWheelRef}>
            <mesh>
              <torusGeometry args={[0.17, 0.024, 10, 24]} />
              <meshStandardMaterial color="#090d16" roughness={0.5} metalness={0.4} />
            </mesh>
            <mesh>
              <cylinderGeometry args={[0.055, 0.055, 0.03, 12]} />
              <meshStandardMaterial color="#64748b" metalness={0.7} />
            </mesh>
            <mesh>
              <boxGeometry args={[0.32, 0.025, 0.02]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.7} />
            </mesh>
          </group>
        </group>

        {/* Contoured Sport Bucket Seats (Driver Left + Passenger Right) */}
        {[-0.42, 0.42].map((sx, idx) => (
          <group key={`seat-${idx}`} position={[sx, 0.78, 0.22]}>
            {/* Seat Cushion */}
            <mesh position={[0, 0.06, -0.06]}>
              <boxGeometry args={[0.48, 0.12, 0.5]} />
              <meshStandardMaterial color="#334155" roughness={0.75} />
            </mesh>
            {/* Seat Backrest */}
            <mesh position={[0, 0.36, 0.18]} rotation={[0.18, 0, 0]}>
              <boxGeometry args={[0.46, 0.56, 0.12]} />
              <meshStandardMaterial color="#334155" roughness={0.75} />
            </mesh>
            {/* Headrest */}
            <mesh position={[0, 0.7, 0.23]} rotation={[0.12, 0, 0]}>
              <boxGeometry args={[0.24, 0.16, 0.1]} />
              <meshStandardMaterial color="#1e293b" roughness={0.7} />
            </mesh>
          </group>
        ))}

        {/* KESHAV (THE DRIVER) SEATED IN LEFT-FRONT SEAT GRIPPING THE WHEEL */}
        <group position={[-0.42, 0.85, 0.14]}>
          {/* Seated Torso (Sleek Denim/Tech Jacket + White Tee Collar) */}
          <mesh position={[0, 0.24, 0]} rotation={[-0.12, 0, 0]} scale={[1.0, 1.0, 0.68]} castShadow>
            <cylinderGeometry args={[0.165, 0.14, 0.44, 14]} />
            <meshStandardMaterial color="#1e3a5f" roughness={0.68} />
          </mesh>
          <mesh position={[0, 0.44, -0.02]}>
            <cylinderGeometry args={[0.072, 0.085, 0.06, 12]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.7} />
          </mesh>

          {/* Neck & Sculpted Head (Turns slightly when steering) */}
          <group ref={driverHeadRef} position={[0, 0.54, -0.03]}>
            <mesh position={[0, -0.04, 0]}>
              <cylinderGeometry args={[0.048, 0.056, 0.1, 10]} />
              <meshStandardMaterial color="#d49e78" roughness={0.7} />
            </mesh>
            <mesh position={[0, 0.08, 0]} scale={[0.9, 1.06, 0.96]} castShadow>
              <sphereGeometry args={[0.118, 16, 14]} />
              <meshStandardMaterial color="#d49e78" roughness={0.68} />
            </mesh>
            {/* Styled Dark Hair */}
            <mesh position={[0, 0.12, 0.015]} scale={[0.94, 1.0, 0.98]}>
              <sphereGeometry args={[0.12, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
              <meshStandardMaterial color="#181310" roughness={0.88} />
            </mesh>
            {/* Stylish Sunglasses */}
            <mesh position={[0, 0.09, -0.105]}>
              <boxGeometry args={[0.16, 0.038, 0.03]} />
              <meshStandardMaterial color="#090d16" metalness={0.8} roughness={0.15} />
            </mesh>
          </group>

          {/* Left & Right Arms Reaching Forward to Grip Steering Wheel */}
          {[-0.17, 0.17].map((ax, idx) => (
            <group key={`darm-${idx}`} position={[ax, 0.37, -0.02]}>
              <mesh position={[0, -0.06, -0.14]} rotation={[1.1, 0, 0]}>
                <capsuleGeometry args={[0.045, 0.24, 6, 10]} />
                <meshStandardMaterial color="#1e3a5f" roughness={0.68} />
              </mesh>
              <mesh position={[ax < 0 ? 0.04 : -0.04, -0.06, -0.34]} rotation={[1.35, 0, ax < 0 ? -0.25 : 0.25]}>
                <capsuleGeometry args={[0.038, 0.2, 6, 10]} />
                <meshStandardMaterial color="#1e3a5f" roughness={0.68} />
              </mesh>
              {/* Hand on Wheel */}
              <mesh position={[ax < 0 ? 0.05 : -0.05, -0.06, -0.44]}>
                <sphereGeometry args={[0.042, 8, 8]} />
                <meshStandardMaterial color="#d49e78" roughness={0.7} />
              </mesh>
            </group>
          ))}
        </group>

        {/* 4. FRONT GRILLE, BUMPERS, TAILLIGHTS & CUSTOM "KESHAV" PLATES */}
        {/* 7-Slot Front Grille */}
        <mesh position={[0, 0.72, -2.18]}>
          <boxGeometry args={[1.6, 0.42, 0.08]} />
          <meshStandardMaterial color="#1e293b" roughness={0.4} metalness={0.6} />
        </mesh>
        {GRILLE_SLOTS.map((gx, idx) => (
          <mesh key={`slot-${idx}`} position={[gx, 0.72, -2.22]}>
            <boxGeometry args={[0.075, 0.28, 0.03]} />
            <meshStandardMaterial color="#090d16" roughness={0.8} />
          </mesh>
        ))}

        {/* Contoured Front & Rear Bumpers */}
        <mesh position={[0, 0.44, -2.22]} castShadow>
          <boxGeometry args={[1.92, 0.2, 0.24]} />
          <meshStandardMaterial color="#1e293b" roughness={0.48} metalness={0.5} />
        </mesh>
        <mesh position={[0, 0.62, -2.3]} castShadow>
          <boxGeometry args={[1.1, 0.06, 0.06]} />
          <meshStandardMaterial color="#64748b" roughness={0.35} metalness={0.7} />
        </mesh>
        <mesh position={[0, 0.44, 2.18]} castShadow>
          <boxGeometry args={[1.92, 0.2, 0.22]} />
          <meshStandardMaterial color="#1e293b" roughness={0.48} metalness={0.5} />
        </mesh>

        {/* Custom "IND | KESHAV 0045" Front & Rear License Plates (Clear of Taillights) */}
        <mesh position={[0, 0.44, -2.35]} rotation={[0, Math.PI, 0]}>
          <planeGeometry args={[0.68, 0.17]} />
          <meshStandardMaterial map={plateTex} roughness={0.35} />
        </mesh>
        <mesh position={[-0.56, 0.44, 2.305]}>
          <planeGeometry args={[0.68, 0.17]} />
          <meshStandardMaterial map={plateTex} roughness={0.35} />
        </mesh>

        {/* Rear Spare Wheel with Keshav Portrait Emblem Center */}
        <group position={[0.06, 0.94, 2.24]} rotation={[Math.PI / 2, 0, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.41, 0.41, 0.24, 24]} />
            <meshStandardMaterial color="#181c24" roughness={0.82} />
          </mesh>
          <mesh>
            <cylinderGeometry args={[0.25, 0.25, 0.25, 20]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.3} metalness={0.7} />
          </mesh>
        </group>
        {/* Crisp Circular Portrait Badge on Rear Tire Cover */}
        {heroTex && (
          <mesh position={[0.06, 0.94, 2.375]}>
            <circleGeometry args={[0.2, 24]} />
            <meshBasicMaterial map={heroTex} />
          </mesh>
        )}

        {/* Round LED Projector Headlights */}
        {[-0.66, 0.66].map((hx, idx) => (
          <mesh key={`hl-${idx}`} position={[hx, 0.74, -2.21]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.13, 0.13, 0.04, 20]} />
            <meshStandardMaterial color="#f8fafc" emissive="#e0f2fe" emissiveIntensity={3.0} />
          </mesh>
        ))}

        {/* Realistic Multi-Element Recessed Taillights (Crimson LED + Amber Strip) */}
        {[-0.72, 0.72].map((tx, idx) => (
          <group key={`tl-${idx}`} position={[tx, 0.78, 2.17]}>
            <mesh>
              <boxGeometry args={[0.24, 0.22, 0.04]} />
              <meshStandardMaterial color="#111827" roughness={0.35} />
            </mesh>
            <mesh position={[0, 0.03, 0.022]}>
              <boxGeometry args={[0.2, 0.09, 0.02]} />
              <meshStandardMaterial
                ref={(el) => {
                  tailMatRefs.current[idx] = el;
                }}
                color="#dc2626"
                emissive="#ef4444"
                emissiveIntensity={2.2}
              />
            </mesh>
            <mesh position={[0, -0.055, 0.022]}>
              <boxGeometry args={[0.2, 0.045, 0.02]} />
              <meshStandardMaterial color="#f59e0b" emissive="#d97706" emissiveIntensity={1.2} />
            </mesh>
          </group>
        ))}
      </group>

      {/* 5. REALISTIC WHEELS: TREAD, BRAKE ROTOR, RED CALIPER & 5-SPOKE ALLOYS */}
      {WHEEL_POSITIONS.map((pos, idx) => (
        <group
          key={`steer-${idx}`}
          position={pos}
          ref={(el) => {
            steerRefs.current[idx] = el;
          }}
        >
          {/* Non-spinning Brake Caliper */}
          <mesh position={[pos[0] < 0 ? 0.04 : -0.04, 0.08, -0.1]}>
            <boxGeometry args={[0.1, 0.12, 0.1]} />
            <meshStandardMaterial color="#dc2626" roughness={0.4} />
          </mesh>

          <group
            ref={(el) => {
              wheelRefs.current[idx] = el;
            }}
          >
            {/* Tire Tread */}
            <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[0.43, 0.43, 0.31, 26]} />
              <meshStandardMaterial color="#141820" roughness={0.88} metalness={0.08} />
            </mesh>
            {/* Brake Rotor Disc */}
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.23, 0.23, 0.16, 18]} />
              <meshStandardMaterial color="#64748b" metalness={0.75} roughness={0.35} />
            </mesh>
            {/* Deep Alloy Rim Lip */}
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.27, 0.27, 0.32, 20, 1, true]} />
              <meshStandardMaterial
                color="#cbd5e1"
                metalness={0.8}
                roughness={0.22}
                side={THREE.DoubleSide}
              />
            </mesh>
            {/* 5 Thin Machined Spokes */}
            {[0, 1, 2, 3, 4].map((sIdx) => {
              const ang = (sIdx * Math.PI * 2) / 5;
              return (
                <mesh
                  key={sIdx}
                  position={[0, Math.cos(ang) * 0.13, Math.sin(ang) * 0.13]}
                  rotation={[ang, 0, 0]}
                >
                  <boxGeometry args={[0.32, 0.24, 0.045]} />
                  <meshStandardMaterial color="#e2e8f0" roughness={0.22} metalness={0.82} />
                </mesh>
              );
            })}
            {/* Center Cap */}
            <mesh rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.075, 0.075, 0.34, 14]} />
              <meshStandardMaterial color="#0284c7" roughness={0.28} metalness={0.75} />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  );
}
