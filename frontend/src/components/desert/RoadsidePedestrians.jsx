import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { desertSceneState } from './sceneState';

const PEDESTRIAN_CONFIGS = [
  // Left Sidewalk
  { x: -6.9, z: 10, dir: -1, speed: 1.52, coat: '#2b3a4f', pants: '#172030', skin: '#d8a47f', hair: '#1c1613', bag: true, phase: 0.2 },
  { x: -7.6, z: -16, dir: 1, speed: 1.35, coat: '#9a5b32', pants: '#1e2430', skin: '#c4875e', hair: '#261b14', bag: false, phase: 1.4 },
  { x: -6.8, z: -52, dir: -1, speed: 1.58, coat: '#d6dce5', pants: '#273244', skin: '#e6b896', hair: '#2c221c', bag: true, phase: 2.3 },
  { x: -7.5, z: -86, dir: 1, speed: 1.44, coat: '#23426e', pants: '#141b29', skin: '#b97c54', hair: '#151210', bag: false, phase: 0.8 },
  { x: -6.9, z: -132, dir: -1, speed: 1.48, coat: '#7c2d36', pants: '#1c2331', skin: '#d9a682', hair: '#1d1714', bag: true, phase: 3.1 },
  { x: -7.6, z: -174, dir: 1, speed: 1.4, coat: '#1e524a', pants: '#141a26', skin: '#c78c64', hair: '#191411', bag: false, phase: 1.9 },
  { x: -6.8, z: -218, dir: -1, speed: 1.62, coat: '#3c4657', pants: '#171e2b', skin: '#e2b490', hair: '#2b2019', bag: false, phase: 2.7 },
  { x: -7.5, z: -264, dir: 1, speed: 1.38, coat: '#926139', pants: '#1d2432', skin: '#b67850', hair: '#14110f', bag: true, phase: 0.5 },
  { x: -6.9, z: -314, dir: -1, speed: 1.52, coat: '#c8d0dc', pants: '#1f2937', skin: '#d7a27c', hair: '#211915', bag: false, phase: 1.1 },
  { x: -7.6, z: -362, dir: 1, speed: 1.44, coat: '#2b4a78', pants: '#151c29', skin: '#c98e67', hair: '#171310', bag: true, phase: 2.0 },
  { x: -6.9, z: -422, dir: -1, speed: 1.5, coat: '#5c382c', pants: '#1c2432', skin: '#dfb08c', hair: '#231a15', bag: false, phase: 3.5 },

  // Right Sidewalk (beside parked SUV & buildings)
  { x: 6.75, z: 14, dir: -1, speed: 1.46, coat: '#d1d8e2', pants: '#1e2636', skin: '#d8a47f', hair: '#1a1512', bag: true, phase: 0.7 },
  { x: 7.45, z: -6, dir: 1, speed: 1.4, coat: '#243b61', pants: '#141b28', skin: '#c2865d', hair: '#181310', bag: false, phase: 2.2 },
  { x: 6.8, z: -62, dir: -1, speed: 1.54, coat: '#7a452d', pants: '#1d2431', skin: '#e5b794', hair: '#2a1f18', bag: true, phase: 1.3 },
  { x: 7.5, z: -90, dir: 1, speed: 1.36, coat: '#334155', pants: '#121824', skin: '#b87b53', hair: '#14110f', bag: false, phase: 2.8 },
  { x: 6.75, z: -140, dir: -1, speed: 1.5, coat: '#dfe5ed', pants: '#273244', skin: '#d7a27c', hair: '#201814', bag: false, phase: 0.4 },
  { x: 7.5, z: -166, dir: 1, speed: 1.44, coat: '#1e4d42', pants: '#151c29', skin: '#c88d65', hair: '#171310', bag: true, phase: 1.7 },
  { x: 6.8, z: -214, dir: -1, speed: 1.56, coat: '#313a63', pants: '#1a2230', skin: '#e1b28e', hair: '#251c17', bag: false, phase: 2.9 },
  { x: 7.45, z: -244, dir: 1, speed: 1.4, coat: '#8a5634', pants: '#171e2b', skin: '#be8159', hair: '#151210', bag: true, phase: 0.9 },
  { x: 6.8, z: -290, dir: -1, speed: 1.48, coat: '#ced6e0', pants: '#1e2736', skin: '#d8a47f', hair: '#1d1713', bag: false, phase: 1.6 },
  { x: 7.45, z: -360, dir: 1, speed: 1.44, coat: '#7d2837', pants: '#141b28', skin: '#c68a62', hair: '#171310', bag: true, phase: 2.5 },
  { x: 6.8, z: -438, dir: -1, speed: 1.46, coat: '#3f4b5e', pants: '#161e2b', skin: '#dfb08c', hair: '#231a15', bag: false, phase: 3.2 },
];

const Z_MIN = -495;
const Z_MAX = 38;

export default function RoadsidePedestrians({ isLowPower = false }) {
  const personRefs = useRef([]);
  const bodyGroupRefs = useRef([]);
  const leftHipRefs = useRef([]);
  const rightHipRefs = useRef([]);
  const leftKneeRefs = useRef([]);
  const rightKneeRefs = useRef([]);
  const leftShoulderRefs = useRef([]);
  const rightShoulderRefs = useRef([]);
  const leftElbowRefs = useRef([]);
  const rightElbowRefs = useRef([]);
  const zPosRef = useRef(PEDESTRIAN_CONFIGS.map((p) => p.z));

  const list = useMemo(
    () => (isLowPower ? PEDESTRIAN_CONFIGS.slice(0, 12) : PEDESTRIAN_CONFIGS),
    [isLowPower]
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();
    if (desertSceneState.reducedMotion) return;

    const zArr = zPosRef.current;

    for (let i = 0; i < list.length; i++) {
      const p = list[i];
      let z = zArr[i] + p.dir * p.speed * dt;
      if (p.dir === 1 && z > Z_MAX) z = Z_MIN;
      if (p.dir === -1 && z < Z_MIN) z = Z_MAX;
      zArr[i] = z;

      const root = personRefs.current[i];
      if (root) {
        root.position.set(p.x, 0.14, z);
      }

      // Natural human double-jointed gait cycle
      const cycle = t * p.speed * 4.4 + p.phase;
      const stride = Math.sin(cycle);
      const liftL = Math.max(0, -Math.cos(cycle));
      const liftR = Math.max(0, Math.cos(cycle));

      if (leftHipRefs.current[i]) leftHipRefs.current[i].rotation.x = stride * 0.46;
      if (rightHipRefs.current[i]) rightHipRefs.current[i].rotation.x = -stride * 0.46;

      // Realistic knee flexion on swing phase
      if (leftKneeRefs.current[i]) leftKneeRefs.current[i].rotation.x = liftL * 0.68;
      if (rightKneeRefs.current[i]) rightKneeRefs.current[i].rotation.x = liftR * 0.68;

      // Opposite arm swing + natural elbow bend
      if (leftShoulderRefs.current[i]) leftShoulderRefs.current[i].rotation.x = -stride * 0.36;
      if (rightShoulderRefs.current[i]) rightShoulderRefs.current[i].rotation.x = stride * 0.36;
      if (leftElbowRefs.current[i]) leftElbowRefs.current[i].rotation.x = -0.35 - Math.max(0, stride) * 0.25;
      if (rightElbowRefs.current[i]) rightElbowRefs.current[i].rotation.x = -0.35 - Math.max(0, -stride) * 0.25;

      // Subtle vertical bounce & shoulder counter-twist
      if (bodyGroupRefs.current[i]) {
        bodyGroupRefs.current[i].position.y = Math.abs(Math.cos(cycle)) * 0.035;
        bodyGroupRefs.current[i].rotation.y = stride * 0.06;
      }
    }
  });

  return (
    <>
      {list.map((p, idx) => (
        <group
          key={idx}
          ref={(el) => {
            personRefs.current[idx] = el;
          }}
          position={[p.x, 0.14, p.z]}
          rotation={[0, p.dir === 1 ? Math.PI : 0, 0]}
        >
          {/* Ground Contact Shadow */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
            <circleGeometry args={[0.28, 12]} />
            <meshBasicMaterial color="#02040a" transparent opacity={0.45} depthWrite={false} />
          </mesh>

          <group
            ref={(el) => {
              bodyGroupRefs.current[idx] = el;
            }}
          >
            {/* Sculpted Head, Neck & Face Features */}
            <mesh position={[0, 1.48, 0]}>
              <cylinderGeometry args={[0.048, 0.056, 0.1, 10]} />
              <meshStandardMaterial color={p.skin} roughness={0.72} />
            </mesh>
            <mesh position={[0, 1.62, 0]} scale={[0.88, 1.06, 0.94]} castShadow>
              <sphereGeometry args={[0.115, 16, 14]} />
              <meshStandardMaterial color={p.skin} roughness={0.68} />
            </mesh>
            {/* Natural Hair Volume */}
            <mesh position={[0, 1.66, 0.015]} scale={[0.92, 0.98, 0.98]}>
              <sphereGeometry args={[0.118, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
              <meshStandardMaterial color={p.hair} roughness={0.88} />
            </mesh>

            {/* Anatomical Tapered Torso & Rounded Shoulder Yoke */}
            <mesh position={[0, 1.18, 0]} scale={[1.0, 1.0, 0.64]} castShadow>
              <cylinderGeometry args={[0.175, 0.135, 0.52, 14]} />
              <meshStandardMaterial color={p.coat} roughness={0.76} />
            </mesh>
            <mesh position={[0, 1.4, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.68, 1.0, 0.68]}>
              <capsuleGeometry args={[0.09, 0.24, 6, 12]} />
              <meshStandardMaterial color={p.coat} roughness={0.76} />
            </mesh>
            {/* Shirt Collar */}
            <mesh position={[0, 1.44, -0.02]}>
              <cylinderGeometry args={[0.072, 0.085, 0.05, 12]} />
              <meshStandardMaterial color="#f1f5f9" roughness={0.7} />
            </mesh>

            {/* Optional Backpack / Commuter Bag */}
            {p.bag && (
              <mesh position={[0, 1.2, 0.15]} castShadow>
                <capsuleGeometry args={[0.1, 0.22, 6, 10]} />
                <meshStandardMaterial color="#18181b" roughness={0.8} />
              </mesh>
            )}

            {/* Pelvis / Hip Joint Area */}
            <mesh position={[0, 0.89, 0]} scale={[1.0, 0.72, 0.7]}>
              <sphereGeometry args={[0.145, 12, 10]} />
              <meshStandardMaterial color={p.pants} roughness={0.84} />
            </mesh>

            {/* Left Articulated Arm (Upper Arm + Elbow + Forearm + Hand) */}
            <group
              position={[-0.22, 1.38, 0]}
              ref={(el) => {
                leftShoulderRefs.current[idx] = el;
              }}
            >
              <mesh position={[0, -0.14, 0]} castShadow>
                <capsuleGeometry args={[0.048, 0.22, 6, 10]} />
                <meshStandardMaterial color={p.coat} roughness={0.76} />
              </mesh>
              <group
                position={[0, -0.28, 0]}
                ref={(el) => {
                  leftElbowRefs.current[idx] = el;
                }}
              >
                <mesh position={[0, -0.13, 0]} castShadow>
                  <capsuleGeometry args={[0.04, 0.2, 6, 10]} />
                  <meshStandardMaterial color={p.coat} roughness={0.76} />
                </mesh>
                <mesh position={[0, -0.27, 0]}>
                  <sphereGeometry args={[0.042, 8, 8]} />
                  <meshStandardMaterial color={p.skin} roughness={0.72} />
                </mesh>
              </group>
            </group>

            {/* Right Articulated Arm */}
            <group
              position={[0.22, 1.38, 0]}
              ref={(el) => {
                rightShoulderRefs.current[idx] = el;
              }}
            >
              <mesh position={[0, -0.14, 0]} castShadow>
                <capsuleGeometry args={[0.048, 0.22, 6, 10]} />
                <meshStandardMaterial color={p.coat} roughness={0.76} />
              </mesh>
              <group
                position={[0, -0.28, 0]}
                ref={(el) => {
                  rightElbowRefs.current[idx] = el;
                }}
              >
                <mesh position={[0, -0.13, 0]} castShadow>
                  <capsuleGeometry args={[0.04, 0.2, 6, 10]} />
                  <meshStandardMaterial color={p.coat} roughness={0.76} />
                </mesh>
                <mesh position={[0, -0.27, 0]}>
                  <sphereGeometry args={[0.042, 8, 8]} />
                  <meshStandardMaterial color={p.skin} roughness={0.72} />
                </mesh>
              </group>
            </group>

            {/* Left Articulated Leg (Thigh + Knee + Shin + Shoe) */}
            <group
              position={[-0.088, 0.86, 0]}
              ref={(el) => {
                leftHipRefs.current[idx] = el;
              }}
            >
              <mesh position={[0, -0.21, 0]} castShadow>
                <capsuleGeometry args={[0.068, 0.3, 6, 10]} />
                <meshStandardMaterial color={p.pants} roughness={0.85} />
              </mesh>
              <group
                position={[0, -0.42, 0]}
                ref={(el) => {
                  leftKneeRefs.current[idx] = el;
                }}
              >
                <mesh position={[0, -0.2, 0]} castShadow>
                  <capsuleGeometry args={[0.054, 0.29, 6, 10]} />
                  <meshStandardMaterial color={p.pants} roughness={0.85} />
                </mesh>
                {/* Sculpted Shoe */}
                <mesh position={[0, -0.4, -0.04]} rotation={[Math.PI / 2, 0, 0]} castShadow>
                  <capsuleGeometry args={[0.05, 0.11, 6, 8]} />
                  <meshStandardMaterial color="#111827" roughness={0.6} />
                </mesh>
              </group>
            </group>

            {/* Right Articulated Leg */}
            <group
              position={[0.088, 0.86, 0]}
              ref={(el) => {
                rightHipRefs.current[idx] = el;
              }}
            >
              <mesh position={[0, -0.21, 0]} castShadow>
                <capsuleGeometry args={[0.068, 0.3, 6, 10]} />
                <meshStandardMaterial color={p.pants} roughness={0.85} />
              </mesh>
              <group
                position={[0, -0.42, 0]}
                ref={(el) => {
                  rightKneeRefs.current[idx] = el;
                }}
              >
                <mesh position={[0, -0.2, 0]} castShadow>
                  <capsuleGeometry args={[0.054, 0.29, 6, 10]} />
                  <meshStandardMaterial color={p.pants} roughness={0.85} />
                </mesh>
                <mesh position={[0, -0.4, -0.04]} rotation={[Math.PI / 2, 0, 0]} castShadow>
                  <capsuleGeometry args={[0.05, 0.11, 6, 8]} />
                  <meshStandardMaterial color="#111827" roughness={0.6} />
                </mesh>
              </group>
            </group>
          </group>
        </group>
      ))}
    </>
  );
}
