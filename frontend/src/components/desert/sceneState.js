import { ROAD_TRIP_STOPS } from '../../config/roadTripStops';

const initialStop = ROAD_TRIP_STOPS[0];

// Mutable shared physics & camera state read at 60fps inside Three.js useFrame
export const desertSceneState = {
  vehicleX: initialStop.parkX,
  vehicleZ: initialStop.stopZ,
  vehicleYaw: initialStop.parkYaw,
  vehicleSpeed: 0,
  steerAngle: 0,

  tripStatus: 'arrived', // 'driving' | 'arrived'
  activeStopId: initialStop.id,
  targetStopId: initialStop.id,

  camPos: [...initialStop.camPos],
  lookAt: [...initialStop.lookAt],

  journeyProgress: 0,
  reducedMotion: false,
};
