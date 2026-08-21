import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { PointerLockControls } from "@react-three/drei";
import * as THREE from "three";
import { useAppStore } from "../state/useAppStore";
import { EYE_HEIGHT, SPAWN, WALK_RECTS, zoneAt } from "../world/layout";
import { findBestInteractable, getInteractable } from "./interactables";
import { consumeLookDelta, touchInput } from "./touchInput";
import { playInteract } from "../audio/audio";

const WALK_SPEED = 4.2;
const SPRINT_MULTIPLIER = 1.8;
const JUMP_SPEED = 4.6;
const GRAVITY = 13;

/** Abaikan input game saat pengguna sedang mengetik di kolom teks. */
function isTypingTarget(target: EventTarget | null): boolean {
  const el = target as HTMLElement | null;
  return (
    !!el &&
    (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable)
  );
}

function insideWalkable(x: number, z: number): boolean {
  return WALK_RECTS.some((r) => x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1);
}

export function PlayerController() {
  const { camera, gl } = useThree();
  const keys = useRef<Record<string, boolean>>({});
  const velocity = useRef(new THREE.Vector3());
  const verticalVelocity = useRef(0);
  const yawPitch = useRef({ yaw: SPAWN.yaw, pitch: 0 });
  const moved = useRef(false);

  const isTouch = useAppStore((s) => s.isTouch);
  const mode = useAppStore((s) => s.mode);

  // ID di-set saat render (sebelum efek anak berjalan) supaya selector
  // PointerLockControls hanya menangkap klik pada kanvas, bukan tombol UI.
  gl.domElement.id = "gl-canvas";

  const tmp = useMemo(
    () => ({
      dir: new THREE.Vector3(),
      forward: new THREE.Vector3(),
      right: new THREE.Vector3(),
      camDir: new THREE.Vector3(),
      focusPos: new THREE.Vector3(),
      lookTarget: new THREE.Vector3(),
      lookMatrix: new THREE.Matrix4(),
      targetQuat: new THREE.Quaternion(),
    }),
    []
  );

  // Posisi awal
  useEffect(() => {
    camera.position.set(...SPAWN.position);
    camera.rotation.set(0, SPAWN.yaw, 0);
    camera.rotation.order = "YXZ";
  }, [camera]);

  // Keyboard
  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if (isTypingTarget(e.target)) return; // jangan bergerak saat mengetik di search dsb.
      keys.current[e.code] = true;
      const s = useAppStore.getState();
      if (e.code === "KeyE" && s.mode === "explore" && s.activeInteractableId) {
        getInteractable(s.activeInteractableId)?.onInteract();
      }
    };
    const up = (e: KeyboardEvent) => {
      keys.current[e.code] = false;
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, []);

  // Klik kiri pada kanvas = interaksi. Tidak perlu memeriksa pointer lock:
  // saat terkunci, browser me-retarget event ke elemen kanvas juga; saat
  // tidak terkunci, klik memang jatuh di kanvas. Klik pada tombol UI aman
  // karena target-nya bukan kanvas.
  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      const s = useAppStore.getState();
      if (s.mode !== "explore") return;
      if (s.activeInteractableId) {
        getInteractable(s.activeInteractableId)?.onInteract();
      }
    };
    gl.domElement.addEventListener("pointerdown", onPointerDown);
    return () => gl.domElement.removeEventListener("pointerdown", onPointerDown);
  }, [gl]);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const s = useAppStore.getState();

    // Teleport (dari search/archive)
    if (s.teleportTarget) {
      const t = s.teleportTarget;
      camera.position.set(t.position[0], EYE_HEIGHT, t.position[2]);
      yawPitch.current.yaw = t.yaw;
      yawPitch.current.pitch = 0;
      camera.rotation.set(0, t.yaw, 0);
      s.consumeTeleport();
      return;
    }

    // Fokus sinematik (exhibition / inspect)
    if (s.cameraFocus && (s.mode === "exhibition" || s.mode === "inspect")) {
      const f = s.cameraFocus;
      tmp.focusPos.set(f.position[0], f.position[1], f.position[2]);
      tmp.lookTarget.set(f.lookAt[0], f.lookAt[1], f.lookAt[2]);
      const alpha = s.reducedMotion ? 1 : 1 - Math.exp(-4.5 * dt);
      camera.position.lerp(tmp.focusPos, alpha);
      tmp.lookMatrix.lookAt(camera.position, tmp.lookTarget, camera.up);
      tmp.targetQuat.setFromRotationMatrix(tmp.lookMatrix);
      camera.quaternion.slerp(tmp.targetQuat, alpha);
      // Sinkronkan yaw/pitch agar kembali ke explore tidak melompat
      const e = new THREE.Euler().setFromQuaternion(camera.quaternion, "YXZ");
      yawPitch.current.yaw = e.y;
      yawPitch.current.pitch = e.x;
      return;
    }

    if (s.mode !== "explore") return;

    // Look via sentuhan
    if (s.isTouch) {
      const { dx, dy } = consumeLookDelta();
      yawPitch.current.yaw -= dx * 0.0042;
      yawPitch.current.pitch = THREE.MathUtils.clamp(
        yawPitch.current.pitch - dy * 0.0042,
        -1.2,
        1.2
      );
      camera.rotation.set(yawPitch.current.pitch, yawPitch.current.yaw, 0);
    }

    // Input gerak
    let ix = 0;
    let iz = 0;
    if (s.isTouch) {
      ix = touchInput.moveX;
      iz = touchInput.moveY;
    } else {
      if (keys.current.KeyW || keys.current.ArrowUp) iz += 1;
      if (keys.current.KeyS || keys.current.ArrowDown) iz -= 1;
      if (keys.current.KeyA || keys.current.ArrowLeft) ix -= 1;
      if (keys.current.KeyD || keys.current.ArrowRight) ix += 1;
    }

    const sprint = keys.current.ShiftLeft || keys.current.ShiftRight;
    const speed = WALK_SPEED * (sprint ? SPRINT_MULTIPLIER : 1);

    tmp.forward.set(0, 0, -1).applyQuaternion(camera.quaternion);
    tmp.forward.y = 0;
    tmp.forward.normalize();
    tmp.right.crossVectors(tmp.forward, camera.up).normalize();

    tmp.dir.set(0, 0, 0);
    tmp.dir.addScaledVector(tmp.forward, iz);
    tmp.dir.addScaledVector(tmp.right, ix);
    if (tmp.dir.lengthSq() > 1) tmp.dir.normalize();

    // Damping halus
    velocity.current.lerp(tmp.dir.multiplyScalar(speed), 1 - Math.exp(-12 * dt));

    if (velocity.current.lengthSq() > 0.0001) {
      if (!moved.current && (Math.abs(ix) > 0.05 || Math.abs(iz) > 0.05)) {
        moved.current = true;
        s.hideHint();
      }
      // Gerak per-sumbu agar bisa menyusur dinding
      const nx = camera.position.x + velocity.current.x * dt;
      if (insideWalkable(nx, camera.position.z)) camera.position.x = nx;
      const nz = camera.position.z + velocity.current.z * dt;
      if (insideWalkable(camera.position.x, nz)) camera.position.z = nz;
    }

    // ── Lompatan kecil (Space) + gravitasi ──
    const grounded = camera.position.y <= EYE_HEIGHT + 0.001;
    if (keys.current.Space && grounded) {
      verticalVelocity.current = JUMP_SPEED;
      s.hideHint();
    }
    if (!grounded || verticalVelocity.current > 0) {
      verticalVelocity.current -= GRAVITY * dt;
      camera.position.y += verticalVelocity.current * dt;
      if (camera.position.y <= EYE_HEIGHT) {
        camera.position.y = EYE_HEIGHT;
        verticalVelocity.current = 0;
      }
    } else {
      camera.position.y = EYE_HEIGHT;
    }

    // Prompt interaksi
    camera.getWorldDirection(tmp.camDir);
    const best = findBestInteractable(camera.position, tmp.camDir);
    s.setPrompt(best?.id ?? null, best?.label ?? null);

    // Zona saat ini (judul + ambience)
    const zone = zoneAt(camera.position.z, camera.position.x);
    s.setZone(zone?.id ?? null, zone?.title || null);
  });

  const setLocked = useAppStore((s) => s.setPointerLocked);

  if (isTouch) return null;
  return (
    <PointerLockControls
      makeDefault
      selector="#gl-canvas"
      enabled={mode === "explore"}
      onLock={() => {
        setLocked(true);
        playInteract("hover");
      }}
      onUnlock={() => setLocked(false)}
    />
  );
}
