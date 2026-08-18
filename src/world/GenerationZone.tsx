import { useMemo } from "react";
import * as THREE from "three";
import type { Generation } from "../data/types";
import { achievementsOfPerson, peopleOfGeneration } from "../data/queries";
import type { GenerationZoneLayout } from "./layout";
import { exhibitLayouts, ZONE_LENGTH } from "./layout";
import { PersonExhibit } from "./PersonExhibit";
import { ArtifactObject } from "./ArtifactObject";
import { makeParagraphTexture, makeTextTexture } from "../utils/canvasTextures";
import { bronzeMaterial, wallMaterial, IVORY } from "./materials";
import { useAppStore } from "../state/useAppStore";
import { useRef } from "react";
import { useFrame } from "@react-three/fiber";

interface Props {
  generation: Generation;
  zone: GenerationZoneLayout;
}

/** Gerbang masuk zona: dua pilar + ambang bertuliskan nama generasi. */
function ZoneGate({ generation, z }: { generation: Generation; z: number }) {
  // Judul gerbang: ivory (bukan emas) — aksen generasi hanya garis tipis.
  const titleTexture = useMemo(
    () =>
      makeTextTexture({
        width: 1024,
        height: 176,
        lines: [
          {
            text: generation.name,
            size: 60,
            color: IVORY,
            letterSpacing: 10,
            weight: "600",
          },
          {
            text: `${generation.yearStart} — ${generation.yearEnd}`,
            size: 26,
            color: "#8d8268",
            font: "mono",
            weight: "400",
            letterSpacing: 4,
            marginTop: 4,
          },
        ],
      }),
    [generation]
  );

  return (
    <group position={[0, 0, z]}>
      <mesh position={[-5.2, 2.4, 0]} material={wallMaterial} castShadow>
        <boxGeometry args={[0.5, 4.8, 0.5]} />
      </mesh>
      <mesh position={[5.2, 2.4, 0]} material={wallMaterial} castShadow>
        <boxGeometry args={[0.5, 4.8, 0.5]} />
      </mesh>
      <mesh position={[-5.2, 4.85, 0]} material={bronzeMaterial}>
        <boxGeometry args={[0.6, 0.12, 0.6]} />
      </mesh>
      <mesh position={[5.2, 4.85, 0]} material={bronzeMaterial}>
        <boxGeometry args={[0.6, 0.12, 0.6]} />
      </mesh>
      <mesh position={[0, 5.1, 0]} material={wallMaterial}>
        <boxGeometry args={[10.9, 0.5, 0.5]} />
      </mesh>
      {/* Undakan meru kecil di puncak gerbang (motif Sacred Modernism) */}
      <mesh position={[0, 5.42, 0]} material={wallMaterial}>
        <boxGeometry args={[2.4, 0.16, 0.5]} />
      </mesh>
      <mesh position={[0, 5.56, 0]} material={bronzeMaterial}>
        <boxGeometry args={[1.5, 0.12, 0.5]} />
      </mesh>
      <mesh position={[0, 4.32, 0.05]}>
        <planeGeometry args={[9.2, 1.35]} />
        <meshBasicMaterial map={titleTexture} transparent toneMapped={false} />
      </mesh>
      {/* Garis aksen generasi — satu-satunya sentuhan warna khas di gerbang */}
      <mesh position={[0, 3.52, 0.05]}>
        <planeGeometry args={[3.4, 0.035]} />
        <meshStandardMaterial
          color="#231c10"
          emissive={new THREE.Color(generation.accent)}
          emissiveIntensity={1.1}
        />
      </mesh>
    </group>
  );
}

/**
 * Angka tahun arsitektural di lantai: nyaris tak terlihat dari jauh, perlahan
 * menjadi jelas saat pengunjung berada di dalam zonanya.
 */
function YearFloor({ generation, centerZ }: { generation: Generation; centerZ: number }) {
  const matRef = useRef<THREE.MeshBasicMaterial>(null);
  const texture = useMemo(
    () =>
      makeTextTexture({
        width: 512,
        height: 256,
        lines: [
          {
            text: String(generation.yearStart),
            size: 150,
            color: IVORY,
            weight: "600",
            letterSpacing: 14,
          },
        ],
      }),
    [generation]
  );

  useFrame(({ camera }) => {
    if (!matRef.current) return;
    const dist = Math.abs(camera.position.z - centerZ);
    const presence = THREE.MathUtils.clamp(1 - dist / (ZONE_LENGTH * 0.62), 0, 1);
    const target = 0.02 + presence * 0.11;
    matRef.current.opacity = THREE.MathUtils.lerp(matRef.current.opacity, target, 0.045);
  });

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.014, centerZ + 1]}>
      <planeGeometry args={[7.5, 3.75]} />
      <meshBasicMaterial ref={matRef} map={texture} transparent opacity={0.02} toneMapped={false} />
    </mesh>
  );
}

/**
 * Satu zona generasi di koridor sejarah: gerbang, panel milestone, exhibit
 * orang, artefak prestasi unggulan, dan pencahayaan aksen khas generasi.
 */
export function GenerationZone({ generation, zone }: Props) {
  const quality = useAppStore((s) => s.quality);
  const people = useMemo(() => peopleOfGeneration(generation.id), [generation.id]);
  const exhibits = useMemo(
    () => exhibitLayouts.filter((e) => people.some((p) => p.id === e.personId)),
    [people]
  );

  const milestoneTexture = useMemo(
    () =>
      makeParagraphTexture({
        width: 640,
        height: 512,
        title: "MILESTONES",
        titleColor: generation.accent,
        body: [
          ...generation.milestones.map((m) => `• ${m}`),
          "",
          generation.description,
        ],
      }),
    [generation]
  );

  // Artefak: prestasi pertama tiap orang ditampilkan sebagai objek fisik.
  const artifacts = useMemo(() => {
    return exhibits.flatMap((exhibit) => {
      const top = achievementsOfPerson(exhibit.personId)[0];
      if (!top) return [];
      const x = exhibit.position[0] > 0 ? 3.9 : -3.9;
      return [{ achievement: top, position: [x, 0, exhibit.position[2] + 2.1] as [number, number, number] }];
    });
  }, [exhibits]);

  return (
    <group>
      <ZoneGate generation={generation} z={zone.entranceZ} />

      {/* Panel milestone di dinding ujung zona */}
      <mesh
        position={[-5.62, 2.6, zone.centerZ - ZONE_LENGTH / 2 + 2.2]}
        rotation={[0, Math.PI / 2, 0]}
      >
        <planeGeometry args={[2.6, 2.1]} />
        <meshBasicMaterial map={milestoneTexture} toneMapped={false} />
      </mesh>

      {/* Cahaya aksen zona (identitas visual per generasi) */}
      <pointLight
        position={[0, 4.6, zone.centerZ]}
        intensity={quality === "low" ? 10 : 16}
        distance={13}
        color={generation.accent}
      />
      {/* Strip cahaya lantai khas zona */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.011, zone.centerZ]}>
        <planeGeometry args={[9.5, ZONE_LENGTH - 2]} />
        <meshStandardMaterial
          color="#0e0b08"
          emissive={new THREE.Color(generation.accent)}
          emissiveIntensity={0.03}
          roughness={0.5}
          transparent
          opacity={0.9}
        />
      </mesh>

      {/* Angka tahun arsitektural di lantai — muncul perlahan saat dimasuki */}
      <YearFloor generation={generation} centerZ={zone.centerZ} />

      {people.map((person) => {
        const layout = exhibits.find((e) => e.personId === person.id);
        if (!layout) return null;
        return <PersonExhibit key={person.id} person={person} layout={layout} />;
      })}

      {artifacts.map(({ achievement, position }) => (
        <ArtifactObject key={achievement.id} achievement={achievement} position={position} />
      ))}
    </group>
  );
}
