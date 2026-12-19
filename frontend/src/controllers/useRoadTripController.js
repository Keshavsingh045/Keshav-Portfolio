import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ROAD_TRIP_STOPS, STOP_MAP } from '../config/roadTripStops';
import { desertSceneState } from '../components/desert/sceneState';

const TOTAL_ROAD_SPAN = Math.abs(
  ROAD_TRIP_STOPS[ROAD_TRIP_STOPS.length - 1].stopZ - ROAD_TRIP_STOPS[0].stopZ
);

export function useRoadTripController() {
  const [activeStopId, setActiveStopId] = useState('welcome');
  const [targetStopId, setTargetStopId] = useState('welcome');
  const [tripStatus, setTripStatus] = useState('arrived'); // 'driving' | 'arrived'
  const [contentVisible, setContentVisible] = useState(true);
  const [panelHiddenByUser, setPanelHiddenByUser] = useState(false);

  const timelineRef = useRef(null);
  const tripTokenRef = useRef(0);
  const activeStopRef = useRef('welcome');
  const tripStatusRef = useRef('arrived');

  useEffect(() => {
    activeStopRef.current = activeStopId;
  }, [activeStopId]);

  useEffect(() => {
    tripStatusRef.current = tripStatus;
  }, [tripStatus]);

  useEffect(() => {
    return () => {
      timelineRef.current?.kill();
    };
  }, []);

  const navigateTo = useCallback((stopId) => {
    const destination = STOP_MAP[stopId];
    if (!destination) return;

    // If already parked at this stop, just ensure content panel is visible
    if (
      activeStopRef.current === stopId &&
      tripStatusRef.current === 'arrived'
    ) {
      setPanelHiddenByUser(false);
      setContentVisible(true);
      return;
    }

    // Prevent animation conflicts: cancel any in-flight GSAP journey immediately
    tripTokenRef.current += 1;
    const myToken = tripTokenRef.current;
    timelineRef.current?.kill();

    // Hide current section content strictly before departure
    setContentVisible(false);
    setPanelHiddenByUser(false);
    setTargetStopId(stopId);
    setTripStatus('driving');
    tripStatusRef.current = 'driving';

    desertSceneState.tripStatus = 'driving';
    desertSceneState.targetStopId = stopId;
    desertSceneState.camPos = [...destination.camPos];
    desertSceneState.lookAt = [...destination.lookAt];

    const prefersReduced =
      window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ?? false;
    desertSceneState.reducedMotion = prefersReduced;

    if (prefersReduced) {
      desertSceneState.vehicleX = destination.parkX;
      desertSceneState.vehicleZ = destination.stopZ;
      desertSceneState.vehicleYaw = destination.parkYaw;
      desertSceneState.vehicleSpeed = 0;
      desertSceneState.steerAngle = 0;
      desertSceneState.journeyProgress = Math.abs(destination.stopZ) / TOTAL_ROAD_SPAN;
      desertSceneState.tripStatus = 'arrived';
      desertSceneState.activeStopId = stopId;

      setActiveStopId(stopId);
      setTripStatus('arrived');
      setContentVisible(true);
      return;
    }

    const startX = desertSceneState.vehicleX;
    const startZ = desertSceneState.vehicleZ;
    const startYaw = desertSceneState.vehicleYaw;
    const endZ = destination.stopZ;
    const endX = destination.parkX;
    const endYaw = destination.parkYaw;

    const deltaZ = endZ - startZ;
    const distance = Math.abs(deltaZ);

    // Direction on road: heading down -Z (yaw=0) vs returning +Z (yaw=Math.PI)
    const headingBack = deltaZ > 0.5;
    const cruiseYaw = headingBack ? Math.PI : 0;
    const cruiseLaneX = headingBack ? -1.7 : 1.7;

    // Shortest angular path for clean U-turn / steering
    const wrapAngleDiff = (from, to) => {
      let diff = (to - from) % (Math.PI * 2);
      if (diff > Math.PI) diff -= Math.PI * 2;
      if (diff < -Math.PI) diff += Math.PI * 2;
      return from + diff;
    };

    const departYawTarget = wrapAngleDiff(startYaw, cruiseYaw);
    const arriveYawTarget = wrapAngleDiff(departYawTarget, endYaw);

    const departDur = Math.abs(startX - cruiseLaneX) > 0.25 ? 0.52 : 0.28;
    const cruiseDur = Math.min(3.1, Math.max(1.05, distance / 46));
    const arriveDur = 0.65;

    const proxy = {
      x: startX,
      z: startZ,
      yaw: startYaw,
      speed: desertSceneState.vehicleSpeed,
    };

    let prevZ = startZ;
    let prevTime = performance.now();

    const syncPhysics = () => {
      const now = performance.now();
      const dt = Math.max((now - prevTime) / 1000, 0.008);
      prevTime = now;

      const instantSpeed = Math.abs(proxy.z - prevZ) / dt;
      prevZ = proxy.z;

      desertSceneState.vehicleX = proxy.x;
      desertSceneState.vehicleZ = proxy.z;
      desertSceneState.vehicleYaw = proxy.yaw;
      desertSceneState.vehicleSpeed = Math.min(28, instantSpeed);
      desertSceneState.journeyProgress = Math.min(
        1,
        Math.max(0, Math.abs(proxy.z) / TOTAL_ROAD_SPAN)
      );
    };

    const tl = gsap.timeline({
      onUpdate: syncPhysics,
      onComplete: () => {
        if (tripTokenRef.current !== myToken) return;
        desertSceneState.vehicleX = endX;
        desertSceneState.vehicleZ = endZ;
        desertSceneState.vehicleYaw = endYaw;
        desertSceneState.vehicleSpeed = 0;
        desertSceneState.steerAngle = 0;
        desertSceneState.journeyProgress = Math.abs(endZ) / TOTAL_ROAD_SPAN;
        desertSceneState.tripStatus = 'arrived';
        desertSceneState.activeStopId = stopId;

        activeStopRef.current = stopId;
        tripStatusRef.current = 'arrived';
        setActiveStopId(stopId);
        setTripStatus('arrived');
        setContentVisible(true);
      },
    });

    // Stage 1: Pull out from roadside bay into proper traffic lane
    tl.to(proxy, {
      x: cruiseLaneX,
      yaw: departYawTarget,
      duration: departDur,
      ease: 'power2.in',
      onStart: () => {
        desertSceneState.steerAngle = startX > cruiseLaneX ? -0.25 : 0.25;
      },
    });

    // Stage 2: Smooth desert highway acceleration -> cruise -> braking approach
    tl.to(proxy, {
      z: endZ,
      duration: cruiseDur,
      ease: 'power2.inOut',
      onStart: () => {
        desertSceneState.steerAngle = 0;
      },
    });

    // Stage 3: Pull smoothly into destination roadside bay & stop cleanly
    tl.to(proxy, {
      x: endX,
      yaw: arriveYawTarget,
      duration: arriveDur,
      ease: 'power3.out',
      onStart: () => {
        desertSceneState.steerAngle = endX > 0 ? 0.22 : -0.22;
      },
    });

    timelineRef.current = tl;
  }, []);

  const currentStop = STOP_MAP[activeStopId] || ROAD_TRIP_STOPS[0];
  const targetStop = STOP_MAP[targetStopId] || currentStop;

  const goNext = useCallback(() => {
    const idx = ROAD_TRIP_STOPS.findIndex((s) => s.id === targetStopId);
    if (idx < ROAD_TRIP_STOPS.length - 1) {
      navigateTo(ROAD_TRIP_STOPS[idx + 1].id);
    }
  }, [navigateTo, targetStopId]);

  const goPrev = useCallback(() => {
    const idx = ROAD_TRIP_STOPS.findIndex((s) => s.id === targetStopId);
    if (idx > 0) {
      navigateTo(ROAD_TRIP_STOPS[idx - 1].id);
    }
  }, [navigateTo, targetStopId]);

  return {
    stops: ROAD_TRIP_STOPS,
    activeStop: currentStop,
    targetStop,
    activeStopId,
    targetStopId,
    tripStatus,
    isDriving: tripStatus === 'driving',
    contentVisible: contentVisible && !panelHiddenByUser,
    panelHiddenByUser,
    setPanelHiddenByUser,
    navigateTo,
    goNext,
    goPrev,
  };
}
