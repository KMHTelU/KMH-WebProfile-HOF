import { useAppStore } from "../state/useAppStore";
import { GOLD, IVORY } from "./materials";

/**
 * Pencahayaan dasar museum. Cahaya aksen per-zona ada di masing-masing
 * komponen zona; di sini hanya cahaya global yang selalu dibutuhkan.
 */
export function Lighting() {
  const quality = useAppStore((s) => s.quality);

  return (
    <group>
      {/* Cahaya dasar: cukup untuk keterbacaan, tetap sinematik-gelap */}
      <hemisphereLight args={["#57503f", "#100d0a", 0.55]} />
      <ambientLight intensity={0.22} color={IVORY} />

      {/* Fill lembut ivory di koridor agar exhibit terbaca tanpa banjir emas */}
      <pointLight position={[0, 4.6, -18]} intensity={7} distance={20} color="#e8dcbc" />
      <pointLight position={[0, 4.6, -46]} intensity={7} distance={20} color="#e8dcbc" />

      {/* Atrium: cahaya arsitektural hangat */}
      <pointLight
        position={[0, 6.8, 16]}
        intensity={quality === "low" ? 16 : 24}
        distance={22}
        color="#e6c37a"
      />
      <pointLight position={[-9, 5.5, 6]} intensity={9} distance={13} color={GOLD} />
      <pointLight position={[9, 5.5, 6]} intensity={9} distance={13} color={GOLD} />

      {/* Cahaya gerbang koridor */}
      <pointLight position={[0, 4.8, -2]} intensity={8} distance={10} color={GOLD} />
    </group>
  );
}
