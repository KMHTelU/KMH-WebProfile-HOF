import { Suspense, useMemo } from "react";
import * as THREE from "three";
import { dataset } from "../data/queries";
import { generationZones } from "./layout";
import { Hall } from "./Hall";
import { Monument } from "./Monument";
import { GenerationZone } from "./GenerationZone";
import { LegacyWall } from "./LegacyWall";
import { TimelineWall } from "./TimelineWall";
import { FutureZone } from "./FutureZone";
import { Lighting } from "./Lighting";
import { Particles } from "./Particles";
import { Effects } from "./Effects";
import { AdaptiveQuality } from "./AdaptiveQuality";
import { Confetti } from "./Confetti";
import { PlayerController } from "../systems/PlayerController";

/**
 * Komposisi dunia 3D. Data-driven: zona generasi dan exhibit dihasilkan dari
 * dataset, bukan di-hardcode ke scene.
 */
export function World() {
  const fog = useMemo(() => new THREE.FogExp2("#0b0a08", 0.022), []);

  return (
    <>
      <primitive object={fog} attach="fog" />
      <color attach="background" args={["#0b0a08"]} />

      <Suspense fallback={null}>
        <Lighting />
        <Hall />
        <Monument />
        <LegacyWall />
        <TimelineWall />

        {generationZones.map((zone) => {
          const generation = dataset.generations[zone.index];
          return <GenerationZone key={zone.generationId} generation={generation} zone={zone} />;
        })}

        <FutureZone />
        <Particles />
        <Confetti />
        <Effects />
      </Suspense>

      <AdaptiveQuality />
      <PlayerController />
    </>
  );
}
