import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import { useAppStore } from "../state/useAppStore";

/** Post-processing bertingkat sesuai kualitas perangkat. */
export function Effects() {
  const quality = useAppStore((s) => s.quality);

  if (quality === "low") return null;

  return (
    <EffectComposer enableNormalPass={false}>
      <Bloom
        intensity={quality === "high" ? 0.55 : 0.35}
        luminanceThreshold={0.75}
        luminanceSmoothing={0.25}
        mipmapBlur
      />
      <Vignette eskil={false} offset={0.24} darkness={0.78} />
    </EffectComposer>
  );
}
