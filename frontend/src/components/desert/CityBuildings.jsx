import { useMemo } from 'react';
import { ROAD_TRIP_STOPS } from '../../config/roadTripStops';
import { createSkylineTexture } from './proceduralTextures';

function hash(n) {
  const x = Math.sin(n * 91.7 + 17.3) * 43758.5453;
  return x - Math.floor(x);
}

const BUILDING_PALETTES = [
  { wall: '#334155', trim: '#64748b', glow: '#bae6fd' },
  { wall: '#3f3f46', trim: '#71717a', glow: '#fde68a' },
  { wall: '#1e293b', trim: '#475569', glow: '#7dd3fc' },
  { wall: '#475569', trim: '#94a3b8', glow: '#fef3c7' },
];

export default function CityBuildings({ isLowPower = false }) {
  const windowTex = useMemo(() => createSkylineTexture(), []);

  const buildings = useMemo(() => {
    const items = [];
    let idx = 0;

    for (let z = 24; z >= -485; z -= 15) {
      // Left side of boulevard (continuous city block)
      const hL = 8 + hash(idx * 3.1) * 18;
      const wL = 6.5 + hash(idx * 5.2) * 3.5;
      const dL = 10 + hash(idx * 7.4) * 3.2;
      const palL = BUILDING_PALETTES[idx % BUILDING_PALETTES.length];
      items.push({
        x: -10.8 - wL / 2,
        z,
        w: wL,
        h: hL,
        d: dL,
        ...palL,
        storefront: hash(idx * 11.1) > 0.35,
      });

      // Right side of boulevard (skip exact Landmark footprints so stops stay clear)
      const nearLandmark = ROAD_TRIP_STOPS.some((s) => Math.abs(z - s.stopZ) < 11.5);
      if (!nearLandmark) {
        const hR = 7 + hash(idx * 4.7 + 9) * 17;
        const wR = 6.5 + hash(idx * 6.3 + 4) * 3.5;
        const dR = 10 + hash(idx * 8.1 + 2) * 3.2;
        const palR = BUILDING_PALETTES[(idx + 2) % BUILDING_PALETTES.length];
        items.push({
          x: 10.8 + wR / 2,
          z,
          w: wR,
          h: hR,
          d: dR,
          ...palR,
          storefront: hash(idx * 13.7) > 0.35,
        });
      }

      idx += 1;
    }

    return items;
  }, []);

  return (
    <>
      {buildings.map((b, idx) => {
        const facingSign = b.x < 0 ? 1 : -1;
        return (
          <group key={idx} position={[b.x, 0, b.z]}>
            {/* Main Building Body */}
            <mesh position={[0, b.h / 2, 0]} castShadow={!isLowPower} receiveShadow>
              <boxGeometry args={[b.w, b.h, b.d]} />
              <meshStandardMaterial
                map={windowTex}
                emissiveMap={windowTex}
                emissive={b.glow}
                emissiveIntensity={0.38}
                color={b.wall}
                roughness={0.55}
                metalness={0.35}
              />
            </mesh>

            {/* Roof Parapet & Mechanical Penthouse */}
            <mesh position={[0, b.h + 0.2, 0]}>
              <boxGeometry args={[b.w + 0.2, 0.4, b.d + 0.2]} />
              <meshStandardMaterial color={b.trim} roughness={0.6} />
            </mesh>
            <mesh position={[0, b.h + 0.75, 0]}>
              <boxGeometry args={[b.w * 0.45, 0.8, b.d * 0.45]} />
              <meshStandardMaterial color="#1e293b" roughness={0.7} />
            </mesh>

            {/* Framed Ground-Floor Glass Storefront with Awning & Mullions */}
            {b.storefront && (
              <group position={[facingSign * (b.w / 2 + 0.03), 0, 0]}>
                {/* Warm Recessed Lobby Glow */}
                <mesh position={[0, 1.28, 0]}>
                  <boxGeometry args={[0.06, 2.1, b.d * 0.7]} />
                  <meshStandardMaterial
                    color="#fde68a"
                    emissive="#d97706"
                    emissiveIntensity={0.35}
                    roughness={0.25}
                  />
                </mesh>
                {/* Dark Vertical Mullions */}
                {[-0.28, -0.09, 0.09, 0.28].map((frac, mIdx) => (
                  <mesh
                    key={mIdx}
                    position={[facingSign * 0.03, 1.28, b.d * frac]}
                  >
                    <boxGeometry args={[0.04, 2.15, 0.12]} />
                    <meshStandardMaterial color="#0f172a" roughness={0.5} metalness={0.6} />
                  </mesh>
                ))}
                {/* Architectural Awning / Canopy */}
                <mesh position={[facingSign * 0.42, 2.42, 0]} castShadow>
                  <boxGeometry args={[0.9, 0.12, b.d * 0.74]} />
                  <meshStandardMaterial color="#1e293b" roughness={0.5} metalness={0.6} />
                </mesh>
              </group>
            )}
          </group>
        );
      })}
    </>
  );
}
