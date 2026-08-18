import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { dataset, getPerson, generationOfPerson } from "../data/queries";
import { registerInteractable } from "../systems/interactables";
import { useAppStore } from "../state/useAppStore";
import { makeTextTexture } from "../utils/canvasTextures";
import { GOLD, IVORY } from "./materials";
import { playInteract } from "../audio/audio";

const WALL_X = -13.55;

interface PlaqueProps {
  achievementId: string;
  position: [number, number, number];
}

/** Satu plakat prestasi di Legacy Wall — terhubung ke orang & generasinya. */
function Plaque({ achievementId, position }: PlaqueProps) {
  const achievement = dataset.achievements.find((a) => a.id === achievementId)!;
  const person = getPerson(achievement.personId);
  const generation = generationOfPerson(achievement.personId);

  const texture = useMemo(
    () =>
      makeTextTexture({
        width: 512,
        height: 288,
        background: "rgba(14,11,8,0.96)",
        border: "rgba(232,221,192,0.16)",
        lines: [
          {
            text: achievement.category.toUpperCase(),
            size: 20,
            color: generation?.accent ?? GOLD,
            font: "mono",
            letterSpacing: 3,
          },
          {
            text:
              achievement.title.length > 46
                ? achievement.title.slice(0, 45) + "…"
                : achievement.title,
            size: 27,
            color: IVORY,
            marginTop: 8,
          },
          {
            text: `${person?.name ?? ""} · ${achievement.year}`,
            size: 20,
            color: "#8d8268",
            font: "mono",
            weight: "400",
            marginTop: 10,
          },
        ],
      }),
    [achievement, person, generation]
  );

  useEffect(() => {
    return registerInteractable({
      id: `legacy-${achievement.id}`,
      label: "[ CLICK TO INSPECT ]",
      position: new THREE.Vector3(position[0], position[1], position[2]),
      radius: 4.5,
      onInteract: () => {
        playInteract("open");
        useAppStore.getState().openInspect(achievement.id);
      },
    });
  }, [achievement.id, position]);

  return (
    <mesh position={position} rotation={[0, Math.PI / 2, 0]}>
      <planeGeometry args={[1.7, 0.95]} />
      <meshBasicMaterial map={texture} toneMapped={false} />
    </mesh>
  );
}

/**
 * LEGACY WALL — dinding barat atrium berisi akumulasi prestasi lintas
 * generasi. Setiap plakat dapat diinspeksi dan menunjuk ke orang & generasi
 * yang bertanggung jawab.
 */
export function LegacyWall() {
  const title = useMemo(
    () =>
      makeTextTexture({
        width: 1024,
        height: 160,
        lines: [
          { text: "LEGACY WALL", size: 72, color: IVORY, letterSpacing: 16, weight: "600" },
          {
            text: "Prestasi lintas generasi — didedikasikan oleh mereka yang menorehkannya",
            size: 26,
            color: "#8d8268",
            font: "sans",
            marginTop: 4,
          },
        ],
      }),
    []
  );

  // Maksimal 18 plakat terbaru di dinding; selebihnya lewat Archive.
  const shown = useMemo(
    () => [...dataset.achievements].sort((a, b) => b.year - a.year).slice(0, 18),
    []
  );

  return (
    <group>
      <mesh position={[WALL_X, 5.4, 11]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[12, 1.9]} />
        <meshBasicMaterial map={title} transparent toneMapped={false} />
      </mesh>

      {shown.map((achievement, i) => {
        const col = i % 6;
        const row = Math.floor(i / 6);
        return (
          <Plaque
            key={achievement.id}
            achievementId={achievement.id}
            position={[WALL_X, 3.7 - row * 1.15, 5.6 + col * 2.15]}
          />
        );
      })}

      <pointLight position={[-11, 4.5, 11]} intensity={10} distance={10} color={GOLD} />
    </group>
  );
}
