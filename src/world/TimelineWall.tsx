import { useMemo } from "react";
import { dataset } from "../data/queries";
import { makeParagraphTexture, makeTextTexture } from "../utils/canvasTextures";
import { goldMaterial, GOLD, IVORY } from "./materials";

const WALL_X = 13.55;

/**
 * ORGANIZATION TIMELINE — dinding timur atrium: evolusi KMH dari pendirian
 * hingga era berjalan, dihubungkan garis emas tunggal (kesinambungan).
 */
export function TimelineWall() {
  const title = useMemo(
    () =>
      makeTextTexture({
        width: 1024,
        height: 160,
        lines: [
          { text: "THE JOURNEY OF KMH", size: 68, color: IVORY, letterSpacing: 14, weight: "600" },
          {
            text: "Evolusi organisasi — setiap era menyerahkan tongkat ke era berikutnya",
            size: 26,
            color: "#8d8268",
            font: "sans",
            marginTop: 4,
          },
        ],
      }),
    []
  );

  const events = dataset.organizationTimeline;

  const panels = useMemo(
    () =>
      events.map((event) =>
        makeParagraphTexture({
          width: 512,
          height: 300,
          title: `${event.year} — ${event.title}`,
          body: [event.description],
        })
      ),
    [events]
  );

  return (
    <group>
      <mesh position={[WALL_X, 5.4, 11]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[12, 1.9]} />
        <meshBasicMaterial map={title} transparent toneMapped={false} />
      </mesh>

      {/* Garis kesinambungan */}
      <mesh position={[WALL_X + 0.02, 2.9, 11]} rotation={[0, -Math.PI / 2, 0]} material={goldMaterial}>
        <planeGeometry args={[14.5, 0.03]} />
      </mesh>

      {events.map((event, i) => {
        const z = 4.6 + i * 3.2;
        const up = i % 2 === 0;
        return (
          <group key={`${event.year}-${i}`}>
            {/* Simpul pada garis */}
            <mesh position={[WALL_X - 0.05, 2.9, z]} material={goldMaterial}>
              <sphereGeometry args={[0.07, 10, 10]} />
            </mesh>
            <mesh
              position={[WALL_X, up ? 4.0 : 1.8, z]}
              rotation={[0, -Math.PI / 2, 0]}
            >
              <planeGeometry args={[2.5, 1.45]} />
              <meshBasicMaterial map={panels[i]} toneMapped={false} />
            </mesh>
          </group>
        );
      })}

      <pointLight position={[11, 4.5, 11]} intensity={10} distance={10} color={GOLD} />
    </group>
  );
}
