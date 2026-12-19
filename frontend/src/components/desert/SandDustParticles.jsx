import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { desertSceneState } from './sceneState';
import { createDustSpriteTexture } from './proceduralTextures';

function seeded(index, salt) {
  const x = Math.sin(index * 12.9898 + salt * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export default function SandDustParticles({ isLowPower = false }) {
  const trailRef = useRef();
  const ambientRef = useRef();
  const agesRef = useRef(null);

  const dustTex = useMemo(() => createDustSpriteTexture(), []);

  const trailCount = isLowPower ? 90 : 180;
  const ambientCount = isLowPower ? 80 : 160;

  const trailData = useMemo(() => {
    const positions = new Float32Array(trailCount * 3);
    const velocities = new Float32Array(trailCount * 3);
    const initialAges = new Float32Array(trailCount);
    const lifetimes = new Float32Array(trailCount);

    for (let i = 0; i < trailCount; i++) {
      const side = i % 2 === 0 ? -0.95 : 0.95;
      positions[i * 3] = side + (seeded(i, 1) - 0.5) * 0.45;
      positions[i * 3 + 1] = 0.14 + seeded(i, 2) * 0.35;
      positions[i * 3 + 2] = 1.6 + seeded(i, 3) * 7.0;

      velocities[i * 3] = (seeded(i, 4) - 0.5) * 1.15 + side * 0.22;
      velocities[i * 3 + 1] = 0.45 + seeded(i, 5) * 0.75;
      velocities[i * 3 + 2] = (seeded(i, 6) - 0.5) * 0.9;

      lifetimes[i] = 0.95 + seeded(i, 7) * 1.2;
      initialAges[i] = seeded(i, 8) * lifetimes[i];
    }

    return { positions, velocities, initialAges, lifetimes };
  }, [trailCount]);

  useEffect(() => {
    agesRef.current = new Float32Array(trailData.initialAges);
  }, [trailData]);

  const ambientData = useMemo(() => {
    const positions = new Float32Array(ambientCount * 3);
    for (let i = 0; i < ambientCount; i++) {
      positions[i * 3] = (seeded(i, 11) - 0.5) * 48;
      positions[i * 3 + 1] = 0.4 + seeded(i, 12) * 8.5;
      positions[i * 3 + 2] = (seeded(i, 13) - 0.5) * 60;
    }
    return positions;
  }, [ambientCount]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const speed = desertSceneState.vehicleSpeed;
    const activeFactor = THREE.MathUtils.clamp(speed / 12, 0, 1);

    const vx = desertSceneState.vehicleX;
    const vz = desertSceneState.vehicleZ;
    const yaw = desertSceneState.vehicleYaw;

    const rearX = Math.sin(yaw);
    const rearZ = Math.cos(yaw);
    const rightX = Math.cos(yaw);
    const rightZ = -Math.sin(yaw);

    // Realistic billowing road dust plumes behind rear tires
    if (trailRef.current && agesRef.current) {
      const posAttr = trailRef.current.geometry.attributes.position;
      const arr = posAttr.array;
      const ages = agesRef.current;

      for (let i = 0; i < trailCount; i++) {
        ages[i] += dt * (0.4 + activeFactor * 1.35);

        if (ages[i] >= trailData.lifetimes[i]) {
          ages[i] = 0;
          const side = i % 2 === 0 ? -0.92 : 0.92;
          const jitter = (seeded(i + state.clock.elapsedTime, 1) - 0.5) * 0.38;
          arr[i * 3] = vx + rearX * 1.65 + rightX * (side + jitter);
          arr[i * 3 + 1] = 0.16 + seeded(i, 2) * 0.18;
          arr[i * 3 + 2] = vz + rearZ * 1.65 + rightZ * (side + jitter);
        } else {
          arr[i * 3] +=
            (trailData.velocities[i * 3] + rearX * (1.2 + speed * 0.22)) * dt;
          arr[i * 3 + 1] +=
            trailData.velocities[i * 3 + 1] * dt * (0.3 + activeFactor * 0.9);
          arr[i * 3 + 2] +=
            (trailData.velocities[i * 3 + 2] + rearZ * (1.2 + speed * 0.22)) * dt;
        }
      }

      posAttr.needsUpdate = true;
      trailRef.current.material.opacity = THREE.MathUtils.lerp(
        trailRef.current.material.opacity,
        activeFactor > 0.05 ? 0.16 + activeFactor * 0.36 : 0.0,
        dt * 5
      );
    }

    if (ambientRef.current) {
      const posAttr = ambientRef.current.geometry.attributes.position;
      const arr = posAttr.array;

      for (let i = 0; i < ambientCount; i++) {
        arr[i * 3 + 1] += Math.sin(state.clock.elapsedTime * 0.7 + i) * dt * 0.14;
        const relZ = arr[i * 3 + 2] - vz;
        if (relZ > 30) arr[i * 3 + 2] -= 60;
        else if (relZ < -30) arr[i * 3 + 2] += 60;
      }
      posAttr.needsUpdate = true;
    }
  });

  return (
    <>
      <points ref={trailRef} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={trailCount}
            array={trailData.positions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          map={dustTex}
          size={1.65}
          color="#d4cdc2"
          transparent
          opacity={0}
          alphaTest={0.01}
          depthWrite={false}
          sizeAttenuation
        />
      </points>

      <points ref={ambientRef} frustumCulled={false}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={ambientCount}
            array={ambientData}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          map={dustTex}
          size={0.22}
          color="#e2e8f0"
          transparent
          opacity={0.28}
          alphaTest={0.01}
          depthWrite={false}
          sizeAttenuation
        />
      </points>
    </>
  );
}
