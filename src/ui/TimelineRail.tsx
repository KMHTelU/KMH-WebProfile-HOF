import { useAppStore } from "../state/useAppStore";
import { dataset } from "../data/queries";
import { goToAtrium, goToFuture, goToGeneration } from "./navigation";

/**
 * Rel waktu di tepi kiri layar — peta sejarah sekaligus navigasi cepat:
 * ATRIUM → generasi-generasi → FUTURE. Posisi pengunjung ditandai; klik
 * simpul mana pun untuk berpindah generasi (kebutuhan "jump between
 * generations" tanpa membuka menu).
 */
export function TimelineRail() {
  const mode = useAppStore((s) => s.mode);
  const isTouch = useAppStore((s) => s.isTouch);
  const currentZoneId = useAppStore((s) => s.currentZoneId);

  // Di perangkat sentuh, lompatan antar generasi lewat ARCHIVE agar layar
  // tetap lapang dan tidak bentrok dengan area drag kamera.
  if (mode !== "explore" || isTouch) return null;

  const nodes: { id: string; label: string; onGo: () => void }[] = [
    { id: "atrium", label: "ATRIUM", onGo: goToAtrium },
    ...dataset.generations.map((g) => ({
      id: g.id,
      label: String(g.yearStart),
      onGo: () => goToGeneration(g.id),
    })),
    { id: "future", label: "FUTURE", onGo: goToFuture },
  ];

  return (
    <nav className="timeline-rail" aria-label="Navigasi generasi">
      {nodes.map((node) => (
        <button
          key={node.id}
          className={`rail-node ${currentZoneId === node.id ? "active" : ""}`}
          onClick={node.onGo}
        >
          <span className="rail-dot" />
          <span className="rail-label">{node.label}</span>
        </button>
      ))}
    </nav>
  );
}
