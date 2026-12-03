import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { OrbitControls } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { CELESTIAL_BODIES, getBodyById } from '@/data/solarSystemBodies';
import {
  computeBodyScenePosition,
  computeComparisonLineupPositions,
  getBodyVisualRadiusUnits,
} from '@/simulation/scale/scaleEngine';
import { simulationClock } from '@/simulation/simulationClock';
import { useCosmosStore } from '@/stores/useCosmosStore';

interface FlightState {
  active: boolean;
  elapsed: number;
  duration: number;
  startCamPos: THREE.Vector3;
  startTarget: THREE.Vector3;
  relativeOffset: THREE.Vector3;
  targetYOffset: number;
  fixedEndTarget: THREE.Vector3 | null;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function CameraRig() {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera, gl, scene, size } = useThree();
  const sizeRef = useRef(size);
  sizeRef.current = size;

  const selectedBodyId = useCosmosStore((s) => s.selectedBodyId);
  const scaleMode = useCosmosStore((s) => s.scaleMode);
  const comparisonBodyIds = useCosmosStore((s) => s.comparisonBodyIds);
  const cameraMode = useCosmosStore((s) => s.cameraMode);
  const cameraFlightNonce = useCosmosStore((s) => s.cameraFlightNonce);
  const cameraZoomDeltaRequest = useCosmosStore((s) => s.cameraZoomDeltaRequest);
  const cameraResetNonce = useCosmosStore((s) => s.cameraResetNonce);
  const cameraFov = useCosmosStore((s) => s.cameraFov);
  const cameraSensitivity = useCosmosStore((s) => s.cameraSensitivity);
  const cinematicMode = useCosmosStore((s) => s.cinematicMode);
  const reducedMotion = useCosmosStore((s) => s.reducedMotion);
  const captureScreenshotNonce = useCosmosStore((s) => s.captureScreenshotNonce);

  const flightRef = useRef<FlightState>({
    active: false,
    elapsed: 0,
    duration: 1.35,
    startCamPos: new THREE.Vector3(0, 75, 140),
    startTarget: new THREE.Vector3(0, 0, 0),
    relativeOffset: new THREE.Vector3(0, 1.5, 4.5),
    targetYOffset: 0,
    fixedEndTarget: null,
  });

  const prevTrackedBodyPosRef = useRef<THREE.Vector3 | null>(null);
  const prevZoomRequestRef = useRef<number>(cameraZoomDeltaRequest);
  const keysPressedRef = useRef<Set<string>>(new Set());

  // Apply FOV changes smoothly
  useEffect(() => {
    if (camera instanceof THREE.PerspectiveCamera) {
      camera.fov = cameraFov;
      camera.updateProjectionMatrix();
    }
  }, [camera, cameraFov]);

  // High-resolution PNG capture handler
  useEffect(() => {
    if (captureScreenshotNonce === 0) return;
    gl.render(scene, camera);
    const dataUrl = gl.domElement.toDataURL('image/png');
    const link = document.createElement('a');
    const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
    link.download = `cosmos-explorer-${stamp}.png`;
    link.href = dataUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [captureScreenshotNonce, gl, scene, camera]);

  // Discrete +/- button zoom requests
  useEffect(() => {
    const diff = cameraZoomDeltaRequest - prevZoomRequestRef.current;
    prevZoomRequestRef.current = cameraZoomDeltaRequest;
    if (diff === 0 || !controlsRef.current) return;

    flightRef.current.active = false;
    const target = controlsRef.current.target;
    const offset = camera.position.clone().sub(target);
    const factor = diff > 0 ? 0.74 : 1.34;
    offset.multiplyScalar(factor);
    const minDist = controlsRef.current.minDistance || 0.2;
    if (offset.length() < minDist) {
      offset.setLength(minDist);
    }
    camera.position.copy(target).add(offset);
    controlsRef.current.update();
  }, [cameraZoomDeltaRequest, camera]);

  // Reset to home overview
  useEffect(() => {
    if (cameraResetNonce === 0 || !controlsRef.current) return;
    prevTrackedBodyPosRef.current = null;
    const { width, height } = sizeRef.current;
    const aspect = height > 0 ? width / height : 1.6;
    const portraitScale = aspect < 1 ? Math.min(1.48, 0.88 / Math.max(aspect, 0.45)) : 1;
    const overviewDist = (scaleMode === 'true-scale' ? 3800 : 255) * portraitScale;
    const destOffset = new THREE.Vector3(0, overviewDist * 0.58, overviewDist);

    if (reducedMotion) {
      controlsRef.current.target.set(0, 0, 0);
      camera.position.copy(destOffset);
      controlsRef.current.update();
      flightRef.current.active = false;
      return;
    }

    flightRef.current = {
      active: true,
      elapsed: 0,
      duration: 1.25,
      startCamPos: camera.position.clone(),
      startTarget: controlsRef.current.target.clone(),
      relativeOffset: destOffset,
      targetYOffset: 0,
      fixedEndTarget: new THREE.Vector3(0, 0, 0),
    };
  }, [cameraResetNonce, scaleMode, reducedMotion, camera]);

  // Launch camera flight when target selection or scale mode changes
  useEffect(() => {
    if (!controlsRef.current) return;
    prevTrackedBodyPosRef.current = null;

    const { width, height } = sizeRef.current;
    const aspect = height > 0 ? width / height : 1.6;
    const isMobilePortrait = width < 768 && aspect < 1;
    const panelOpen = useCosmosStore.getState().infoPanelOpen;

    if (scaleMode === 'comparison') {
      const lineup = computeComparisonLineupPositions(comparisonBodyIds);
      let span = 18;
      if (lineup.size > 0) {
        const xs = Array.from(lineup.values()).map((v) => Math.abs(v.position.x) + v.radius * 2);
        span = Math.max(12, Math.max(...xs) * 2.15);
      }
      const portraitLineupScale = aspect < 1 ? Math.min(2.15, 0.96 / Math.max(aspect, 0.43)) : 1;
      const effectiveSpan = span * portraitLineupScale;
      const endTarget = new THREE.Vector3(0, isMobilePortrait ? -effectiveSpan * 0.16 : 0, 0);
      const offset = new THREE.Vector3(0, effectiveSpan * 0.22, effectiveSpan * 1.25);
      if (reducedMotion) {
        controlsRef.current.target.copy(endTarget);
        camera.position.copy(endTarget).add(offset);
        controlsRef.current.update();
        flightRef.current.active = false;
        return;
      }
      flightRef.current = {
        active: true,
        elapsed: 0,
        duration: 1.15,
        startCamPos: camera.position.clone(),
        startTarget: controlsRef.current.target.clone(),
        relativeOffset: offset,
        targetYOffset: 0,
        fixedEndTarget: endTarget,
      };
      return;
    }

    const body = selectedBodyId ? getBodyById(selectedBodyId) : undefined;
    if (!body || cameraMode === 'overview') {
      const portraitScale = aspect < 1 ? Math.min(1.48, 0.88 / Math.max(aspect, 0.45)) : 1;
      const overviewDist = (scaleMode === 'true-scale' ? 3800 : 255) * portraitScale;
      const offset = new THREE.Vector3(0, overviewDist * 0.58, overviewDist);
      if (reducedMotion) {
        controlsRef.current.target.set(0, 0, 0);
        camera.position.copy(offset);
        controlsRef.current.update();
        flightRef.current.active = false;
        return;
      }
      flightRef.current = {
        active: true,
        elapsed: 0,
        duration: 1.25,
        startCamPos: camera.position.clone(),
        startTarget: controlsRef.current.target.clone(),
        relativeOffset: offset,
        targetYOffset: 0,
        fixedEndTarget: new THREE.Vector3(0, 0, 0),
      };
      return;
    }

    const r = getBodyVisualRadiusUnits(body, scaleMode);
    const mult =
      body.category === 'comet'
        ? 18.0
        : body.category === 'spacecraft'
        ? 4.8
        : body.category === 'exoplanet-system'
        ? 4.6
        : body.category === 'black-hole'
        ? 5.6
        : body.category === 'star-cluster' ||
          body.category === 'nebula' ||
          body.category === 'galaxy' ||
          body.category === 'cosmology'
        ? 4.6
        : body.visual.ringOuterRatio
        ? 5.1
        : body.id === 'sun' || body.id === 'betelgeuse'
        ? 4.4
        : 3.85;
    const isWideBody = Boolean(
      body.visual.ringOuterRatio ||
        body.category === 'comet' ||
        body.category === 'exoplanet-system' ||
        body.category === 'galaxy'
    );
    const portraitFocusMult =
      aspect < 1
        ? isWideBody
          ? Math.min(1.88, 0.96 / Math.max(aspect, 0.44))
          : Math.min(1.42, 0.9 / Math.max(aspect, 0.46))
        : 1;
    const dist = Math.max(
      r * mult * portraitFocusMult,
      scaleMode === 'true-scale' ? r * 4.2 * portraitFocusMult : 1.35
    );
    const targetYOffset = isMobilePortrait && panelOpen ? -dist * 0.17 : 0;

    // Approach from sunlit-angled hemisphere so day/night terminator looks dramatic!
    const bodyPos = computeBodyScenePosition(body.id, simulationClock.getTimeMs(), scaleMode);
    const radialFromSun = new THREE.Vector3(bodyPos.x, 0, bodyPos.z);
    if (radialFromSun.lengthSq() < 0.001) {
      radialFromSun.set(0.35, 0, 1);
    } else {
      radialFromSun.normalize();
    }
    // Offset rotated ~48 deg around Y so we see 3/4 sunlit crescent + terminator
    const cosA = Math.cos(0.82);
    const sinA = Math.sin(0.82);
    const viewDir = new THREE.Vector3(
      -(radialFromSun.x * cosA - radialFromSun.z * sinA),
      0.34,
      -(radialFromSun.x * sinA + radialFromSun.z * cosA)
    ).normalize();

    const relativeOffset = viewDir.multiplyScalar(dist);

    if (reducedMotion) {
      controlsRef.current.target.set(bodyPos.x, bodyPos.y + targetYOffset, bodyPos.z);
      camera.position.set(
        bodyPos.x + relativeOffset.x,
        bodyPos.y + targetYOffset + relativeOffset.y,
        bodyPos.z + relativeOffset.z
      );
      controlsRef.current.update();
      flightRef.current.active = false;
      prevTrackedBodyPosRef.current = new THREE.Vector3(bodyPos.x, bodyPos.y, bodyPos.z);
      return;
    }

    flightRef.current = {
      active: true,
      elapsed: 0,
      duration: 1.35,
      startCamPos: camera.position.clone(),
      startTarget: controlsRef.current.target.clone(),
      relativeOffset,
      targetYOffset,
      fixedEndTarget: null,
    };
  }, [
    selectedBodyId,
    scaleMode,
    comparisonBodyIds,
    cameraMode,
    cameraFlightNonce,
    reducedMotion,
    camera,
  ]);

  // Cancel flight cleanly if user interacts directly with pointer/wheel, plus keyboard navigation
  useEffect(() => {
    const dom = gl.domElement;
    const cancelFlight = () => {
      if (flightRef.current.active) {
        flightRef.current.active = false;
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        useCosmosStore.getState().setSearchModalOpen(true);
        return;
      }

      const key = e.key.toLowerCase();
      keysPressedRef.current.add(key);

      if (e.key === 'Escape') {
        cancelFlight();
        const st = useCosmosStore.getState();
        if (st.cinematicMode) st.setCinematicMode(false);
        else if (st.photoMode) st.setPhotoMode(false);
        else if (st.searchModalOpen) st.setSearchModalOpen(false);
        else if (st.settingsModalOpen) st.setSettingsModalOpen(false);
        else if (st.controlsGuideOpen) st.setControlsGuideOpen(false);
        else if (st.infoPanelOpen) st.setInfoPanelOpen(false);
      } else if (e.code === 'Space') {
        e.preventDefault();
        useCosmosStore.getState().togglePlay();
      } else if (key === 'r') {
        useCosmosStore.getState().requestCameraReset();
      } else if (key === 'o') {
        const st = useCosmosStore.getState();
        st.updatePreferences({ showOrbits: !st.showOrbits });
      } else if (key === 'l') {
        const st = useCosmosStore.getState();
        st.updatePreferences({ showLabels: !st.showLabels });
      } else if (key === 'h') {
        const st = useCosmosStore.getState();
        st.setCinematicMode(!st.cinematicMode);
      } else if (e.key === '?') {
        const st = useCosmosStore.getState();
        st.setControlsGuideOpen(!st.controlsGuideOpen);
      } else if (e.key === '+' || e.key === '=') {
        useCosmosStore.getState().requestCameraZoom(1);
      } else if (e.key === '-' || e.key === '_') {
        useCosmosStore.getState().requestCameraZoom(-1);
      } else if (/^[1-9]$/.test(e.key)) {
        const quickIds = [
          'sun',
          'mercury',
          'venus',
          'earth',
          'mars',
          'jupiter',
          'saturn',
          'uranus',
          'neptune',
        ];
        const idx = Number(e.key) - 1;
        if (quickIds[idx]) {
          useCosmosStore.getState().selectBody(quickIds[idx], true);
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysPressedRef.current.delete(e.key.toLowerCase());
    };

    dom.addEventListener('pointerdown', cancelFlight);
    dom.addEventListener('wheel', cancelFlight, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      dom.removeEventListener('pointerdown', cancelFlight);
      dom.removeEventListener('wheel', cancelFlight);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [gl]);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;

    const simMs = simulationClock.getTimeMs();
    const activeBody = selectedBodyId ? getBodyById(selectedBodyId) : undefined;

    // Update dynamic minDistance & near plane to prevent ever clipping inside a planet
    let minSafeDist = 0.5;
    if (activeBody && scaleMode !== 'comparison') {
      const r = getBodyVisualRadiusUnits(activeBody, scaleMode);
      minSafeDist = Math.max(r * 1.48, 0.04);
    }
    controls.minDistance = minSafeDist;
    controls.maxDistance = scaleMode === 'true-scale' ? 95000 : 1800;

    if (camera instanceof THREE.PerspectiveCamera) {
      const desiredNear = Math.max(0.002, Math.min(0.25, minSafeDist * 0.12));
      if (Math.abs(camera.near - desiredNear) > 0.005) {
        camera.near = desiredNear;
        camera.far = 160000;
        camera.updateProjectionMatrix();
      }
    }

    // Handle active smooth camera flight
    const flight = flightRef.current;
    if (flight.active) {
      flight.elapsed += Math.min(delta, 0.1);
      const t = Math.min(1, flight.elapsed / flight.duration);
      const eased = easeInOutCubic(t);

      const rawBodyVec = activeBody
        ? (() => {
            const p = computeBodyScenePosition(activeBody.id, simMs, scaleMode, comparisonBodyIds);
            return new THREE.Vector3(p.x, p.y, p.z);
          })()
        : new THREE.Vector3(0, 0, 0);

      const destTarget =
        flight.fixedEndTarget ??
        new THREE.Vector3(rawBodyVec.x, rawBodyVec.y + flight.targetYOffset, rawBodyVec.z);

      const destCam = destTarget.clone().add(flight.relativeOffset);

      controls.target.lerpVectors(flight.startTarget, destTarget, eased);
      camera.position.lerpVectors(flight.startCamPos, destCam, eased);

      if (t >= 1) {
        flight.active = false;
        prevTrackedBodyPosRef.current = flight.fixedEndTarget ? null : rawBodyVec.clone();
      }
      controls.update();
      return;
    }

    // Track moving target smoothly when focused/following in orbital modes
    if (
      activeBody &&
      scaleMode !== 'comparison' &&
      (cameraMode === 'focus' || cameraMode === 'follow')
    ) {
      const cur = computeBodyScenePosition(activeBody.id, simMs, scaleMode, comparisonBodyIds);
      const curVec = new THREE.Vector3(cur.x, cur.y, cur.z);
      if (prevTrackedBodyPosRef.current) {
        const deltaMove = curVec.clone().sub(prevTrackedBodyPosRef.current);
        controls.target.add(deltaMove);
        camera.position.add(deltaMove);
      }
      prevTrackedBodyPosRef.current = curVec;
    } else {
      prevTrackedBodyPosRef.current = null;
    }

    // Keyboard WASD / Arrow smooth orbital rotation
    const keys = keysPressedRef.current;
    if (keys.size > 0) {
      const rotSpeed = 1.35 * delta * cameraSensitivity;
      const offset = camera.position.clone().sub(controls.target);
      const spherical = new THREE.Spherical().setFromVector3(offset);

      if (keys.has('a') || keys.has('arrowleft')) spherical.theta -= rotSpeed;
      if (keys.has('d') || keys.has('arrowright')) spherical.theta += rotSpeed;
      if (keys.has('w') || keys.has('arrowup')) {
        spherical.phi = Math.max(0.08, spherical.phi - rotSpeed * 0.8);
      }
      if (keys.has('s') || keys.has('arrowdown')) {
        spherical.phi = Math.min(Math.PI - 0.08, spherical.phi + rotSpeed * 0.8);
      }
      offset.setFromSpherical(spherical);
      camera.position.copy(controls.target).add(offset);
    }

    // Sphere collision guard against all visible bodies
    if (scaleMode !== 'comparison') {
      for (const b of CELESTIAL_BODIES) {
        const bPos = computeBodyScenePosition(b.id, simMs, scaleMode);
        const r = getBodyVisualRadiusUnits(b, scaleMode) * 1.32;
        const dx = camera.position.x - bPos.x;
        const dy = camera.position.y - bPos.y;
        const dz = camera.position.z - bPos.z;
        const dSq = dx * dx + dy * dy + dz * dz;
        if (dSq < r * r && dSq > 1e-9) {
          const d = Math.sqrt(dSq);
          const push = r / d;
          camera.position.set(bPos.x + dx * push, bPos.y + dy * push, bPos.z + dz * push);
        }
      }
    }

    controls.update();
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping={!reducedMotion}
      dampingFactor={0.075}
      rotateSpeed={0.75 * cameraSensitivity}
      zoomSpeed={0.95 * cameraSensitivity}
      panSpeed={0.8 * cameraSensitivity}
      autoRotate={cinematicMode && !reducedMotion}
      autoRotateSpeed={0.55}
    />
  );
}
