import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { desertSceneState } from './sceneState';

export default function CinematicCamera() {
  const targetPos = useRef(new THREE.Vector3(...desertSceneState.camPos));
  const targetLook = useRef(new THREE.Vector3(...desertSceneState.lookAt));
  const currentLook = useRef(new THREE.Vector3(...desertSceneState.lookAt));

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();
    const cam = state.camera;
    const {
      tripStatus,
      vehicleX,
      vehicleZ,
      vehicleYaw,
      vehicleSpeed,
      camPos,
      lookAt,
      reducedMotion,
    } = desertSceneState;

    if (reducedMotion) {
      cam.position.set(camPos[0], camPos[1], camPos[2]);
      cam.lookAt(lookAt[0], lookAt[1], lookAt[2]);
      return;
    }

    if (tripStatus === 'driving') {
      // Smooth chase camera trailing behind-left of the Jeep along its travel heading
      const forwardX = -Math.sin(vehicleYaw);
      const forwardZ = -Math.cos(vehicleYaw);
      const rightX = Math.cos(vehicleYaw);
      const rightZ = -Math.sin(vehicleYaw);

      const speedPullback = Math.min(2.8, vehicleSpeed * 0.11);
      const chaseDist = 8.4 + speedPullback;

      targetPos.current.set(
        vehicleX - forwardX * chaseDist - rightX * 2.35,
        2.65 + Math.min(0.5, vehicleSpeed * 0.022),
        vehicleZ - forwardZ * chaseDist - rightZ * 2.35
      );

      targetLook.current.set(
        vehicleX + forwardX * 4.8,
        1.28,
        vehicleZ + forwardZ * 4.8
      );
    } else {
      targetPos.current.set(
        camPos[0] + Math.sin(t * 0.35) * 0.14,
        camPos[1] + Math.cos(t * 0.4) * 0.06,
        camPos[2] + Math.cos(t * 0.28) * 0.12
      );
      targetLook.current.set(lookAt[0], lookAt[1], lookAt[2]);
    }

    const posDamp = tripStatus === 'driving' ? 5.2 : 3.4;
    const lookDamp = tripStatus === 'driving' ? 6.0 : 4.2;

    cam.position.lerp(targetPos.current, 1 - Math.exp(-dt * posDamp));
    currentLook.current.lerp(targetLook.current, 1 - Math.exp(-dt * lookDamp));
    cam.lookAt(currentLook.current);

    // Subtle automotive FOV push during acceleration
    const targetFov =
      tripStatus === 'driving' ? 46 + Math.min(7.5, vehicleSpeed * 0.28) : 46;
    if (Math.abs(cam.fov - targetFov) > 0.05) {
      cam.fov = THREE.MathUtils.lerp(cam.fov, targetFov, 1 - Math.exp(-dt * 4));
      cam.updateProjectionMatrix();
    }
  });

  return null;
}
