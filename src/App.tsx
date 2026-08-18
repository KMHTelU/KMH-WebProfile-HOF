import { useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { useAppStore } from "./state/useAppStore";
import { World } from "./world/World";
import { IntroOverlay } from "./ui/IntroOverlay";
import { Hud } from "./ui/Hud";
import { ExhibitionOverlay } from "./ui/ExhibitionOverlay";
import { InspectOverlay } from "./ui/InspectOverlay";
import { SearchOverlay } from "./ui/SearchOverlay";
import { ArchiveView } from "./ui/ArchiveView";
import { SettingsPanel } from "./ui/SettingsPanel";
import { FutureOverlay } from "./ui/FutureOverlay";
import { FutureNarrative } from "./ui/FutureNarrative";
import { TimelineRail } from "./ui/TimelineRail";
import { TouchControls } from "./ui/TouchControls";
import { initHallData } from "./data/queries";
import { rebuildLayout } from "./world/layout";

export default function App() {
  const quality = useAppStore((s) => s.quality);
  const [fontsReady, setFontsReady] = useState(false);
  const [dataReady, setDataReady] = useState(false);

  // Muat arsip dari API (fallback ke data demo bila kosong/gagal), lalu bangun
  // ulang denah museum SEBELUM scene dirender — panjang koridor mengikuti
  // jumlah generasi pada data.
  useEffect(() => {
    let alive = true;
    initHallData()
      .catch(() => undefined)
      .then(() => {
        rebuildLayout();
        if (alive) setDataReady(true);
      });
    return () => {
      alive = false;
    };
  }, []);

  // Tekstur teks 3D digambar ke canvas, jadi font harus siap SEBELUM scene
  // dibangun — kalau tidak, fallback font ikut terpanggang ke tekstur.
  useEffect(() => {
    let alive = true;
    const guard = setTimeout(() => alive && setFontsReady(true), 3000);
    Promise.all([
      document.fonts.load('700 64px "Cormorant Garamond"'),
      document.fonts.load('400 16px "Manrope"'),
      document.fonts.load('400 16px "IBM Plex Mono"'),
    ])
      .catch(() => undefined)
      .then(() => {
        if (alive) setFontsReady(true);
      });
    return () => {
      alive = false;
      clearTimeout(guard);
    };
  }, []);

  // Lepas layar boot begitu font & data siap.
  const ready = fontsReady && dataReady;
  useEffect(() => {
    if (!ready) return;
    const boot = document.getElementById("boot");
    if (boot) {
      boot.style.opacity = "0";
      setTimeout(() => boot.remove(), 700);
    }
  }, [ready]);

  if (!ready) return null;

  return (
    <div className="app">
      <Canvas
        // id dipakai selector PointerLockControls agar klik pada overlay UI
        // tidak ikut mengunci pointer.
        onCreated={({ gl }) => {
          gl.domElement.id = "gl-canvas";
        }}
        shadows={quality === "high"}
        dpr={quality === "high" ? [1, 2] : quality === "medium" ? [1, 1.5] : [0.8, 1]}
        camera={{ fov: 68, near: 0.1, far: 120 }}
        gl={{ antialias: quality !== "low", powerPreference: "high-performance" }}
      >
        <World />
      </Canvas>

      {/* Lapisan UI 2D */}
      <IntroOverlay />
      <Hud />
      <TimelineRail />
      <TouchControls />
      <ExhibitionOverlay />
      <InspectOverlay />
      <SearchOverlay />
      <ArchiveView />
      <SettingsPanel />
      <FutureNarrative />
      <FutureOverlay />
    </div>
  );
}
