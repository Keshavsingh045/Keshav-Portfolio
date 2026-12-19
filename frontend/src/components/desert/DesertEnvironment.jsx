import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ROAD_TRIP_STOPS } from '../../config/roadTripStops';
import { desertSceneState } from './sceneState';
import {
  createAsphaltTexture,
  createSkylineTexture,
  createTerrainTexture,
} from './proceduralTextures';

const ROAD_CENTER_Z = -230;
const ROAD_LENGTH = 580;

function pseudoNoise(x, z) {
  return (
    Math.sin(x * 0.07 + z * 0.03) * 2.2 +
    Math.cos(x * 0.042 - z * 0.055) * 2.8 +
    Math.sin((x + z) * 0.12) * 0.55
  );
}

function createBoulevardTerrainGeometry(width, length, segW, segL) {
  const geo = new THREE.PlaneGeometry(width, length, segW, segL);
  geo.rotateX(-Math.PI / 2);

  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const localZ = pos.getZ(i);
    const worldZ = localZ + ROAD_CENTER_Z;
    const absX = Math.abs(x);

    // Keep urban building corridor flat (|x| < 24), then rise into distant hills
    const corridorMask = THREE.MathUtils.smoothstep(absX, 23, 38);
    const height = (pseudoNoise(x, worldZ) + 2.8) * corridorMask;
    pos.setY(i, height - 0.06);
  }

  geo.computeVertexNormals();
  return geo;
}

const SKY_VERTEX_SHADER = `
  varying vec3 vLocalPos;
  void main() {
    vLocalPos = position;
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const SKY_FRAGMENT_SHADER = `
  uniform float uJourney;
  uniform vec3 uCoreDir;
  varying vec3 vLocalPos;

  float starHash(vec3 p) {
    p = fract(p * 0.3183099 + 0.1);
    p *= 17.0;
    return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
  }

  void main() {
    vec3 dir = normalize(vLocalPos);
    float h = clamp(dir.y, -0.15, 1.0);

    vec3 startZenith = vec3(0.04, 0.085, 0.19);
    vec3 startMid = vec3(0.11, 0.23, 0.43);
    vec3 startHorizon = vec3(0.28, 0.44, 0.62);

    vec3 endZenith = vec3(0.03, 0.05, 0.14);
    vec3 endMid = vec3(0.15, 0.16, 0.38);
    vec3 endHorizon = vec3(0.42, 0.32, 0.48);

    vec3 zenith = mix(startZenith, endZenith, uJourney);
    vec3 mid = mix(startMid, endMid, uJourney);
    vec3 horizon = mix(startHorizon, endHorizon, uJourney);

    vec3 col = mix(horizon, mid, smoothstep(0.0, 0.28, h));
    col = mix(col, zenith, smoothstep(0.24, 0.85, h));

    float coreAmt = max(dot(dir, normalize(uCoreDir)), 0.0);
    col += vec3(0.55, 0.72, 0.92) * pow(coreAmt, 8.0) * 0.35;

    if (h > 0.18) {
      float starCell = starHash(floor(dir * 260.0));
      if (starCell > 0.9968) {
        float starIntensity = smoothstep(0.18, 0.65, h);
        col += vec3(0.9, 0.95, 1.0) * starIntensity * 0.75;
      }
    }

    gl_FragColor = vec4(col, 1.0);
  }
`;

export default function DesertEnvironment({ isLowPower = false }) {
  const skyAnchorRef = useRef();
  const skyMatRef = useRef();
  const keyLightRef = useRef();
  const fogRef = useRef();

  const coreDir = useMemo(() => new THREE.Vector3(-0.24, 0.14, -0.96).normalize(), []);

  const skyUniforms = useMemo(
    () => ({
      uJourney: { value: 0 },
      uCoreDir: { value: coreDir },
    }),
    [coreDir]
  );

  const asphaltTex = useMemo(() => createAsphaltTexture(), []);
  const terrainTex = useMemo(() => createTerrainTexture(), []);
  const skylineTex = useMemo(() => createSkylineTexture(), []);

  const terrainGeo = useMemo(
    () =>
      createBoulevardTerrainGeometry(
        210,
        ROAD_LENGTH,
        isLowPower ? 52 : 84,
        isLowPower ? 120 : 210
      ),
    [isLowPower]
  );

  const dashPositions = useMemo(() => {
    const dashes = [];
    for (let z = 36; z >= -500; z -= 8) {
      dashes.push(z);
    }
    return dashes;
  }, []);

  const lightPylons = useMemo(() => {
    const pylons = [];
    for (let z = 20; z >= -485; z -= 28) {
      pylons.push({ z, side: -6.3 });
      pylons.push({ z, side: 6.3 });
    }
    return pylons;
  }, []);

  const skylineTowers = useMemo(
    () => [
      { pos: [-60, 18, -165], scale: [14, 36, 14] },
      { pos: [-76, 24, -205], scale: [16, 48, 16] },
      { pos: [62, 20, -218], scale: [15, 40, 15] },
      { pos: [78, 26, -268], scale: [18, 52, 16] },
      { pos: [-66, 21, -352], scale: [15, 42, 15] },
      { pos: [64, 19, -396], scale: [14, 38, 14] },
      { pos: [-34, 22, -545], scale: [18, 44, 14] },
      { pos: [36, 25, -560], scale: [18, 50, 14] },
    ],
    []
  );

  // Sidewalk boulevard trees
  const trees = useMemo(() => {
    const arr = [];
    for (let z = 24; z >= -476; z -= 22) {
      for (const side of [-8.2, 8.2]) {
        const nearLandmark =
          side > 0 && ROAD_TRIP_STOPS.some((s) => Math.abs(z - s.stopZ) < 6.5);
        if (nearLandmark) continue;
        arr.push({ x: side, z });
      }
    }
    return arr;
  }, []);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const journey = THREE.MathUtils.smoothstep(desertSceneState.journeyProgress, 0.1, 1.0);

    if (skyAnchorRef.current) {
      skyAnchorRef.current.position.z = state.camera.position.z;
    }

    if (skyMatRef.current) {
      skyMatRef.current.uniforms.uJourney.value = THREE.MathUtils.lerp(
        skyMatRef.current.uniforms.uJourney.value,
        journey,
        dt * 3.5
      );
    }

    if (keyLightRef.current) {
      const vz = desertSceneState.vehicleZ;
      keyLightRef.current.position.set(-22, 26, vz - 28);
      keyLightRef.current.target.position.set(0, 0, vz);
      keyLightRef.current.target.updateMatrixWorld();
    }

    if (fogRef.current) {
      fogRef.current.color.setRGB(
        THREE.MathUtils.lerp(0.11, 0.16, journey),
        THREE.MathUtils.lerp(0.18, 0.16, journey),
        THREE.MathUtils.lerp(0.28, 0.28, journey)
      );
    }
  });

  return (
    <>
      <fog ref={fogRef} attach="fog" args={['#1c2e47', 42, 210]} />

      <hemisphereLight args={['#bae6fd', '#1e293b', 1.2]} />

      <directionalLight
        ref={keyLightRef}
        position={[-22, 26, -28]}
        intensity={2.95}
        color="#e2e8f0"
        castShadow={!isLowPower}
        shadow-mapSize-width={isLowPower ? 512 : 1024}
        shadow-mapSize-height={isLowPower ? 512 : 1024}
        shadow-camera-near={1}
        shadow-camera-far={130}
        shadow-camera-left={-26}
        shadow-camera-right={26}
        shadow-camera-top={26}
        shadow-camera-bottom={-26}
        shadow-bias={-0.0005}
      />

      <directionalLight position={[18, 12, 22]} intensity={0.95} color="#93c5fd" />

      {/* Sky Dome */}
      <group ref={skyAnchorRef}>
        <mesh scale={[280, 280, 280]}>
          <sphereGeometry args={[1, 24, 16]} />
          <shaderMaterial
            ref={skyMatRef}
            side={THREE.BackSide}
            depthWrite={false}
            vertexShader={SKY_VERTEX_SHADER}
            fragmentShader={SKY_FRAGMENT_SHADER}
            uniforms={skyUniforms}
          />
        </mesh>
      </group>

      {/* Distant Lit Skyscraper Skyline */}
      {skylineTowers.map((sp, idx) => (
        <group key={`tower-${idx}`} position={sp.pos}>
          <mesh scale={sp.scale}>
            <boxGeometry args={[1, 1, 1]} />
            <meshStandardMaterial
              map={skylineTex}
              emissiveMap={skylineTex}
              emissive="#bae6fd"
              emissiveIntensity={0.48}
              roughness={0.45}
              metalness={0.5}
            />
          </mesh>
          <mesh position={[0, sp.scale[1] * 0.5 + 0.6, 0]}>
            <cylinderGeometry args={[0.15, 0.25, 1.2, 8]} />
            <meshStandardMaterial color="#f87171" emissive="#ef4444" emissiveIntensity={2.0} />
          </mesh>
        </group>
      ))}

      {/* Urban Ground & Distant Hills */}
      <mesh geometry={terrainGeo} position={[0, 0, ROAD_CENTER_Z]} receiveShadow>
        <meshStandardMaterial
          map={terrainTex}
          color="#334155"
          roughness={0.92}
          metalness={0.05}
        />
      </mesh>

      {/* 4-Lane Asphalt Boulevard (11.6 units wide: x = -5.8 to +5.8) */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.015, ROAD_CENTER_Z]}
        receiveShadow
      >
        <planeGeometry args={[11.6, ROAD_LENGTH]} />
        <meshStandardMaterial
          map={asphaltTex}
          color="#64748b"
          roughness={0.82}
          metalness={0.08}
        />
      </mesh>

      {/* Double Amber Center Divider Lines */}
      {[-0.12, 0.12].map((cx, idx) => (
        <mesh
          key={`center-${idx}`}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[cx, 0.026, ROAD_CENTER_Z]}
        >
          <planeGeometry args={[0.1, ROAD_LENGTH]} />
          <meshStandardMaterial color="#f59e0b" roughness={0.5} />
        </mesh>
      ))}

      {/* Dashed Lane Dividers (Oncoming x=-2.9 & Forward x=+2.9) */}
      {dashPositions.map((zPos, idx) => (
        <group key={idx}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-2.9, 0.026, zPos]}>
            <planeGeometry args={[0.11, 3.2]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.55} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[2.9, 0.026, zPos]}>
            <planeGeometry args={[0.11, 3.2]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.55} />
          </mesh>
        </group>
      ))}

      {/* Crisp Outer Road Edge Lines */}
      {[-5.55, 5.55].map((ex, idx) => (
        <mesh
          key={`edge-${idx}`}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[ex, 0.025, ROAD_CENTER_Z]}
        >
          <planeGeometry args={[0.12, ROAD_LENGTH]} />
          <meshStandardMaterial color="#cbd5e1" roughness={0.6} />
        </mesh>
      ))}

      {/* Raised Concrete Sidewalks on Both Sides */}
      {[-7.25, 7.25].map((sx, idx) => (
        <mesh
          key={`sidewalk-${idx}`}
          position={[sx, 0.07, ROAD_CENTER_Z]}
          receiveShadow
        >
          <boxGeometry args={[2.9, 0.14, ROAD_LENGTH]} />
          <meshStandardMaterial color="#475569" roughness={0.88} />
        </mesh>
      ))}

      {/* Zebra Crosswalks & Roadside Stop Highlight Strips */}
      {ROAD_TRIP_STOPS.map((stop) => (
        <group key={`crosswalk-${stop.id}`} position={[0, 0.028, stop.stopZ + 6.5]}>
          {[-4.5, -3.2, -1.9, -0.6, 0.7, 2.0, 3.3, 4.6].map((zx, zIdx) => (
            <mesh
              key={zIdx}
              rotation={[-Math.PI / 2, 0, 0]}
              position={[zx, 0, 0]}
            >
              <planeGeometry args={[0.62, 2.2]} />
              <meshStandardMaterial color="#e2e8f0" roughness={0.65} />
            </mesh>
          ))}
        </group>
      ))}

      {/* Double-Sided Boulevard Streetlights */}
      {lightPylons.map((p, idx) => {
        const inward = p.side > 0 ? -0.75 : 0.75;
        return (
          <group key={`pylon-${idx}`} position={[p.side, 0.14, p.z]}>
            <mesh position={[0, 2.5, 0]} castShadow={!isLowPower}>
              <cylinderGeometry args={[0.07, 0.11, 5.0, 10]} />
              <meshStandardMaterial color="#64748b" metalness={0.7} roughness={0.35} />
            </mesh>
            <mesh position={[inward, 4.92, 0]}>
              <boxGeometry args={[1.6, 0.09, 0.16]} />
              <meshStandardMaterial color="#64748b" metalness={0.7} />
            </mesh>
            <mesh position={[inward * 1.15, 4.85, 0]}>
              <boxGeometry args={[0.7, 0.06, 0.22]} />
              <meshStandardMaterial
                color="#fef3c7"
                emissive="#fde68a"
                emissiveIntensity={2.5}
              />
            </mesh>
          </group>
        );
      })}

      {/* Natural Multi-Cluster Boulevard Trees Along Sidewalk */}
      {trees.map((tree, idx) => (
        <group key={`tree-${idx}`} position={[tree.x, 0.14, tree.z]}>
          {/* Concrete Sidewalk Planter Curb */}
          <mesh position={[0, 0.06, 0]} receiveShadow>
            <cylinderGeometry args={[0.48, 0.52, 0.12, 12]} />
            <meshStandardMaterial color="#334155" roughness={0.9} />
          </mesh>
          {/* Trunk */}
          <mesh position={[0, 1.05, 0]} castShadow={!isLowPower}>
            <cylinderGeometry args={[0.09, 0.16, 2.0, 8]} />
            <meshStandardMaterial color="#423022" roughness={0.92} />
          </mesh>
          {/* 3-Cluster Organic Foliage Crown */}
          <mesh position={[0, 2.45, 0]} scale={[1.15, 0.92, 1.15]} castShadow={!isLowPower}>
            <dodecahedronGeometry args={[0.92, 1]} />
            <meshStandardMaterial color="#1f422f" roughness={0.88} />
          </mesh>
          <mesh position={[-0.45, 2.1, 0.28]} scale={[0.85, 0.78, 0.85]}>
            <dodecahedronGeometry args={[0.78, 1]} />
            <meshStandardMaterial color="#28523b" roughness={0.88} />
          </mesh>
          <mesh position={[0.42, 2.18, -0.25]} scale={[0.82, 0.75, 0.82]}>
            <dodecahedronGeometry args={[0.76, 1]} />
            <meshStandardMaterial color="#1b3929" roughness={0.88} />
          </mesh>
        </group>
      ))}
    </>
  );
}
