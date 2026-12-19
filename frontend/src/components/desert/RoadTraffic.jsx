import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { desertSceneState } from './sceneState';

const Z_MIN = -505;
const Z_MAX = 48;
const Z_SPAN = Z_MAX - Z_MIN; // 553

const CAR_CONFIGS = [
  // Outer Oncoming Lane (x = -4.2, +Z direction, >= 95 units spacing)
  { laneX: -4.2, z: -450, speed: 12.2, dir: 1, type: 'truck', color: '#f1f5f9' },
  { laneX: -4.2, z: -340, speed: 11.8, dir: 1, type: 'sedan', color: '#64748b' },
  { laneX: -4.2, z: -225, speed: 12.0, dir: 1, type: 'truck', color: '#e2e8f0' },
  { laneX: -4.2, z: -115, speed: 11.6, dir: 1, type: 'sedan', color: '#991b1b' },
  { laneX: -4.2, z: -5, speed: 12.0, dir: 1, type: 'cab', color: '#eab308' },

  // Inner Oncoming Lane (x = -1.65, +Z direction, >= 95 units spacing)
  { laneX: -1.65, z: -475, speed: 15.2, dir: 1, type: 'sedan', color: '#e2e8f0' },
  { laneX: -1.65, z: -365, speed: 15.6, dir: 1, type: 'cab', color: '#eab308' },
  { laneX: -1.65, z: -255, speed: 15.0, dir: 1, type: 'sedan', color: '#1d4ed8' },
  { laneX: -1.65, z: -145, speed: 15.4, dir: 1, type: 'sedan', color: '#cbd5e1' },
  { laneX: -1.65, z: -35, speed: 15.2, dir: 1, type: 'sedan', color: '#334155' },

  // Forward Express Lane (x = +1.65, -Z direction, >= 85 units spacing)
  { laneX: 1.65, z: -465, speed: 14.5, dir: -1, type: 'sedan', color: '#cbd5e1' },
  { laneX: 1.65, z: -375, speed: 14.6, dir: -1, type: 'cab', color: '#eab308' },
  { laneX: 1.65, z: -285, speed: 14.0, dir: -1, type: 'truck', color: '#f8fafc' },
  { laneX: 1.65, z: -195, speed: 14.4, dir: -1, type: 'sedan', color: '#2563eb' },
  { laneX: 1.65, z: -108, speed: 14.2, dir: -1, type: 'sedan', color: '#94a3b8' },
  { laneX: 1.65, z: -24, speed: 14.5, dir: -1, type: 'cab', color: '#eab308' },
];

function TrafficVehicle({ type, color }) {
  const isTruck = type === 'truck';
  const isCab = type === 'cab';

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.03, 0]}>
        <planeGeometry args={[2.1, isTruck ? 5.2 : 4.2]} />
        <meshBasicMaterial color="#02040a" transparent opacity={0.55} depthWrite={false} />
      </mesh>

      {isTruck ? (
        <>
          <mesh position={[0, 0.95, -1.55]} castShadow>
            <boxGeometry args={[1.82, 1.35, 1.25]} />
            <meshStandardMaterial color="#334155" roughness={0.4} metalness={0.45} />
          </mesh>
          <mesh position={[0, 1.18, -2.19]}>
            <boxGeometry args={[1.55, 0.6, 0.05]} />
            <meshStandardMaterial color="#0f172a" roughness={0.15} metalness={0.8} />
          </mesh>
          <mesh position={[0, 1.35, 0.72]} castShadow>
            <boxGeometry args={[1.95, 2.05, 3.25]} />
            <meshStandardMaterial color={color} roughness={0.55} metalness={0.15} />
          </mesh>
        </>
      ) : (
        <>
          <mesh position={[0, 0.56, 0]} castShadow>
            <boxGeometry args={[1.76, 0.52, 3.85]} />
            <meshStandardMaterial color={color} roughness={0.32} metalness={0.45} />
          </mesh>
          <mesh position={[0, 1.02, 0.15]} castShadow>
            <boxGeometry args={[1.52, 0.48, 2.05]} />
            <meshStandardMaterial color={color} roughness={0.32} metalness={0.45} />
          </mesh>
          <mesh position={[0, 1.02, 0.15]}>
            <boxGeometry args={[1.55, 0.34, 1.82]} />
            <meshStandardMaterial color="#0f172a" roughness={0.12} metalness={0.85} />
          </mesh>
          {isCab && (
            <mesh position={[0, 1.34, 0.05]}>
              <boxGeometry args={[0.45, 0.14, 0.2]} />
              <meshStandardMaterial
                color="#fef08a"
                emissive="#facc15"
                emissiveIntensity={1.6}
              />
            </mesh>
          )}
        </>
      )}

      {[-0.6, 0.6].map((hx, idx) => (
        <mesh key={`hl-${idx}`} position={[hx, 0.6, isTruck ? -2.2 : -1.94]}>
          <boxGeometry args={[0.24, 0.12, 0.04]} />
          <meshStandardMaterial color="#fffbeb" emissive="#fef3c7" emissiveIntensity={2.8} />
        </mesh>
      ))}

      {[-0.6, 0.6].map((tx, idx) => (
        <mesh key={`tl-${idx}`} position={[tx, 0.62, isTruck ? 2.36 : 1.94]}>
          <boxGeometry args={[0.24, 0.12, 0.04]} />
          <meshStandardMaterial color="#ff2e43" emissive="#e11d48" emissiveIntensity={2.4} />
        </mesh>
      ))}

      {[
        [-0.86, 0.32, -1.2],
        [0.86, 0.32, -1.2],
        [-0.86, 0.32, 1.2],
        [0.86, 0.32, 1.2],
      ].map(([wx, wy, wz], idx) => (
        <mesh key={`w-${idx}`} position={[wx, wy, wz]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.32, 0.32, 0.24, 14]} />
          <meshStandardMaterial color="#111827" roughness={0.85} />
        </mesh>
      ))}
    </group>
  );
}

export default function RoadTraffic({ isLowPower = false }) {
  const carRefs = useRef([]);
  const carZRef = useRef(CAR_CONFIGS.map((c) => c.z));
  const carXRef = useRef(CAR_CONFIGS.map((c) => c.laneX));
  const carSpeedRef = useRef(CAR_CONFIGS.map((c) => c.speed));

  const visibleConfigs = useMemo(
    () => (isLowPower ? CAR_CONFIGS.slice(0, 10) : CAR_CONFIGS),
    [isLowPower]
  );

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    if (desertSceneState.reducedMotion) return;

    const zArr = carZRef.current;
    const xArr = carXRef.current;
    const speedArr = carSpeedRef.current;

    const playerX = desertSceneState.vehicleX;
    const playerZ = desertSceneState.vehicleZ;
    const playerSpeed = desertSceneState.vehicleSpeed;

    for (let i = 0; i < visibleConfigs.length; i++) {
      const cfg = visibleConfigs[i];
      let targetSpeed = cfg.speed;
      let targetX = cfg.laneX;

      // 1. Enforce minimum headway distance to nearest car ahead in same lane (no car-to-car overlap)
      let minAheadGap = Infinity;
      for (let j = 0; j < visibleConfigs.length; j++) {
        if (i === j) continue;
        if (Math.abs(visibleConfigs[j].laneX - cfg.laneX) > 0.5) continue;

        let aheadDist = (zArr[j] - zArr[i]) * cfg.dir;
        if (aheadDist < 0) aheadDist += Z_SPAN;
        if (aheadDist > 0 && aheadDist < minAheadGap) {
          minAheadGap = aheadDist;
        }
      }

      if (minAheadGap < 18) {
        const factor = Math.max(0, (minAheadGap - 8.5) / 9.5);
        targetSpeed = Math.min(targetSpeed, cfg.speed * factor);
      }

      // 2. Prevent any collision with Keshav's SUV when driving or merging across lanes
      const lateralDistToPlayer = Math.abs(xArr[i] - playerX);
      if (lateralDistToPlayer < 2.65) {
        // Positive relPlayer means player SUV is AHEAD along this traffic car's direction
        const relPlayer = (playerZ - zArr[i]) * cfg.dir;

        if (relPlayer > 0 && relPlayer < 22) {
          // Brake smoothly behind player SUV
          const safeFactor = Math.max(0, (relPlayer - 9.5) / 12.5);
          targetSpeed = Math.min(targetSpeed, Math.max(0, playerSpeed * 0.65) * safeFactor);
        } else if (relPlayer <= 0 && relPlayer > -22) {
          // Traffic car is ahead of player SUV: pull ahead smoothly & shift slightly out of path
          targetSpeed = Math.max(targetSpeed, playerSpeed + 10);
          if (cfg.laneX > 0 && playerX < 2.8) {
            targetX = 3.55;
          }
        }
      }

      // Smoothly update speed and lateral lane offset
      speedArr[i] += (targetSpeed - speedArr[i]) * Math.min(1, dt * 8);
      xArr[i] += (targetX - xArr[i]) * Math.min(1, dt * 4.5);

      let nextZ = zArr[i] + cfg.dir * speedArr[i] * dt;

      // Hard non-overlapping safety clamp when player is actively driving near this car
      if (Math.abs(xArr[i] - playerX) < 2.15) {
        const dz = nextZ - playerZ;
        if (Math.abs(dz) < 7.2) {
          const pushSign = dz === 0 ? cfg.dir : Math.sign(dz);
          nextZ = playerZ + pushSign * 7.2;
        }
      }

      // Seamless loop preserving lane spacing
      if (cfg.dir === 1 && nextZ > Z_MAX) nextZ -= Z_SPAN;
      if (cfg.dir === -1 && nextZ < Z_MIN) nextZ += Z_SPAN;

      zArr[i] = nextZ;

      const mesh = carRefs.current[i];
      if (mesh) {
        mesh.position.set(xArr[i], 0, nextZ);
      }
    }
  });

  return (
    <>
      {visibleConfigs.map((cfg, idx) => (
        <group
          key={idx}
          ref={(el) => {
            carRefs.current[idx] = el;
          }}
          position={[cfg.laneX, 0, cfg.z]}
          rotation={[0, cfg.dir === 1 ? Math.PI : 0, 0]}
        >
          <TrafficVehicle type={cfg.type} color={cfg.color} />
        </group>
      ))}
    </>
  );
}
