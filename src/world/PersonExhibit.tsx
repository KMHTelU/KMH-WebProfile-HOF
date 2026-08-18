import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { Person } from "../data/types";
import { achievementsOfPerson, getGeneration } from "../data/queries";
import type { ExhibitLayout } from "./layout";
import { registerInteractable } from "../systems/interactables";
import { useAppStore } from "../state/useAppStore";
import { makePortraitTexture, makeTextTexture } from "../utils/canvasTextures";
import { bronzeMaterial, pedestalMaterial, IVORY } from "./materials";
import { playInteract } from "../audio/audio";

interface Props {
  person: Person;
  layout: ExhibitLayout;
}

const STONE = "#221c14";
const STONE_DEEP = "#161209";

/**
 * Exhibit orang sebagai ARTEFAK MUSEUM, bukan kartu web:
 * ceruk batu dalam berisi potret, lampu sorot di atas, nama terukir langsung
 * pada batu di bawah ceruk, dan metadata arsip bergaya mono.
 *
 * Pengungkapan bertahap saat didekati:
 *   potret menyala → nama terbaca → metadata muncul → prompt interaksi.
 */
export function PersonExhibit({ person, layout }: Props) {
  const generation = getGeneration(person.generationId);
  const accent = generation?.accent ?? "#a9803e";
  const achievementCount = achievementsOfPerson(person.id).length;

  const beamRef = useRef<THREE.MeshBasicMaterial>(null);
  const lampRef = useRef<THREE.MeshStandardMaterial>(null);
  const nameRef = useRef<THREE.MeshBasicMaterial>(null);
  const metaRef = useRef<THREE.MeshBasicMaterial>(null);
  const portraitRef = useRef<THREE.MeshBasicMaterial>(null);

  const worldPos = useMemo(
    () => new THREE.Vector3(layout.position[0], 1.9, layout.position[2]),
    [layout]
  );

  // Potret: mulai dari tekstur prosedural, ditimpa foto asli bila tersedia.
  const fallbackPortrait = useMemo(
    () => makePortraitTexture(person.name, accent),
    [person, accent]
  );
  const [portrait, setPortrait] = useState<THREE.Texture>(fallbackPortrait);
  useEffect(() => {
    setPortrait(fallbackPortrait);
    if (!person.photoUrl) return;
    let disposed = false;
    const loader = new THREE.TextureLoader();
    loader.setCrossOrigin("anonymous");
    loader.load(
      person.photoUrl,
      (texture) => {
        if (disposed) {
          texture.dispose();
          return;
        }
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = 4;
        setPortrait(texture);
      },
      undefined,
      () => undefined // gagal memuat → tetap potret prosedural
    );
    return () => {
      disposed = true;
    };
  }, [person.photoUrl, fallbackPortrait]);

  // Nama terukir: tanpa latar, tanpa border — seolah dipahat pada batu.
  const nameTexture = useMemo(
    () =>
      makeTextTexture({
        width: 768,
        height: 176,
        lines: [
          {
            text: person.name.toUpperCase(),
            size: 52,
            color: IVORY,
            letterSpacing: 6,
            weight: "600",
          },
          { text: person.role, size: 27, color: "#b5a988", font: "serif", weight: "500", marginTop: 6 },
        ],
      }),
    [person]
  );

  // Metadata arsip bergaya mono.
  const metaTexture = useMemo(
    () =>
      makeTextTexture({
        width: 768,
        height: 80,
        lines: [
          {
            text: `${generation?.name ?? ""} · ${achievementCount} ACHIEVEMENT${achievementCount === 1 ? "" : "S"}`,
            size: 24,
            color: "#8d8268",
            font: "mono",
            weight: "400",
            letterSpacing: 2,
          },
        ],
      }),
    [generation, achievementCount]
  );

  useEffect(() => {
    return registerInteractable({
      id: `person-${person.id}`,
      label: `[ INSPECT EXHIBITION ] ${person.name}`,
      position: worldPos.clone(),
      radius: 4.2,
      onInteract: () => {
        playInteract("open");
        useAppStore.getState().openExhibition(person.id, {
          position: layout.standPoint,
          lookAt: [layout.position[0], 2.0, layout.position[2]],
        });
      },
    });
  }, [person, layout, worldPos]);

  // Pengungkapan bertahap berdasarkan jarak pengunjung.
  useFrame(({ camera }) => {
    const dist = camera.position.distanceTo(worldPos);
    const stage = (from: number, to: number) =>
      THREE.MathUtils.clamp((from - dist) / (from - to), 0, 1);

    const light = stage(8, 4); // potret & lampu menyala lebih dulu
    const name = stage(6.5, 3.5); // lalu nama terbaca
    const meta = stage(5, 3); // metadata paling akhir

    if (beamRef.current) {
      beamRef.current.opacity = THREE.MathUtils.lerp(beamRef.current.opacity, 0.05 + light * 0.16, 0.08);
    }
    if (lampRef.current) {
      lampRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        lampRef.current.emissiveIntensity,
        0.25 + light * 1.6,
        0.08
      );
    }
    if (portraitRef.current) {
      const c = 0.45 + light * 0.55;
      portraitRef.current.color.setRGB(c, c, c);
    }
    if (nameRef.current) {
      nameRef.current.opacity = THREE.MathUtils.lerp(nameRef.current.opacity, 0.15 + name * 0.85, 0.08);
    }
    if (metaRef.current) {
      metaRef.current.opacity = THREE.MathUtils.lerp(metaRef.current.opacity, meta * 0.9, 0.08);
    }
  });

  return (
    <group position={layout.position} rotation={[0, layout.rotationY, 0]}>
      {/* ── Plinth batu rendah ── */}
      <mesh position={[0, 0.3, 0]} material={pedestalMaterial} castShadow>
        <boxGeometry args={[2.15, 0.6, 0.85]} />
      </mesh>
      <mesh position={[0, 0.62, 0]} material={bronzeMaterial}>
        <boxGeometry args={[2.2, 0.04, 0.9]} />
      </mesh>

      {/* ── Monolit batu dengan ceruk potret ── */}
      <group position={[0, 2.5, 0]}>
        {/* Badan monolit */}
        <mesh castShadow>
          <boxGeometry args={[2.05, 3.15, 0.42]} />
          <meshStandardMaterial color={STONE} roughness={0.75} metalness={0.08} />
        </mesh>
        {/* Ceruk dalam (recess) */}
        <mesh position={[0, 0.62, 0.13]}>
          <boxGeometry args={[1.5, 1.72, 0.2]} />
          <meshStandardMaterial color={STONE_DEEP} roughness={0.9} />
        </mesh>
        {/* Trim perunggu tipis di bibir ceruk */}
        <mesh position={[0, 0.62, 0.225]} material={bronzeMaterial}>
          <boxGeometry args={[1.56, 1.78, 0.015]} />
        </mesh>
        {/* Potret, tenggelam di dalam ceruk */}
        <mesh position={[0, 0.62, 0.235]}>
          <planeGeometry args={[1.42, 1.64]} />
          <meshBasicMaterial ref={portraitRef} map={portrait} toneMapped={false} />
        </mesh>

        {/* Nama terukir pada batu, di bawah ceruk */}
        <mesh position={[0, -0.72, 0.222]}>
          <planeGeometry args={[1.9, 0.44]} />
          <meshBasicMaterial ref={nameRef} map={nameTexture} transparent opacity={0.15} toneMapped={false} />
        </mesh>
        {/* Garis pemisah perunggu halus */}
        <mesh position={[0, -1.02, 0.222]} material={bronzeMaterial}>
          <boxGeometry args={[1.1, 0.012, 0.01]} />
        </mesh>
        {/* Metadata arsip (mono) */}
        <mesh position={[0, -1.22, 0.222]}>
          <planeGeometry args={[1.9, 0.2]} />
          <meshBasicMaterial ref={metaRef} map={metaTexture} transparent opacity={0} toneMapped={false} />
        </mesh>
      </group>

      {/* ── Lampu sorot di atas ── */}
      <group position={[0, 4.35, 0.55]}>
        <mesh rotation={[Math.PI / 5, 0, 0]}>
          <cylinderGeometry args={[0.07, 0.1, 0.24, 10]} />
          <meshStandardMaterial color="#171310" roughness={0.4} metalness={0.6} />
        </mesh>
        <mesh position={[0, -0.11, 0.06]} rotation={[Math.PI / 5, 0, 0]}>
          <cylinderGeometry args={[0.055, 0.055, 0.02, 10]} />
          <meshStandardMaterial
            ref={lampRef}
            color="#3a3222"
            emissive={new THREE.Color("#f0e2bd")}
            emissiveIntensity={0.25}
            roughness={0.5}
          />
        </mesh>
      </group>
      {/* Berkas cahaya palsu (murah, tanpa light nyata) */}
      <mesh position={[0, 3.1, 0.42]} rotation={[Math.PI / 12, 0, 0]}>
        <coneGeometry args={[0.85, 2.4, 16, 1, true]} />
        <meshBasicMaterial
          ref={beamRef}
          color="#f0e2bd"
          transparent
          opacity={0.05}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}
