import { useAppStore } from "../state/useAppStore";
import { playInteract } from "../audio/audio";
import { RECRUITMENT_URL } from "../config";

/** Pesan penutup emosional di ruang THE NEXT GENERATION. */
export function FutureOverlay() {
  const open = useAppStore((s) => s.futureOpen);
  const setOpen = useAppStore((s) => s.setFutureOpen);

  if (!open) return null;

  return (
    <div
      className="overlay inspect"
      onClick={() => {
        playInteract("close");
        setOpen(false);
      }}
    >
      <div className="inspect-card future-card" onClick={(e) => e.stopPropagation()}>
        <div className="inspect-body center">
          <p className="eyebrow">THE NEXT GENERATION</p>
          <h2>Will you be part of it?</h2>
          <p className="inspect-desc">
            Bingkai-bingkai di ruangan ini masih kosong — bab berikutnya belum
            ditulis. Sejarah KMH selanjutnya akan diisi oleh mereka yang datang
            hari ini.
          </p>
          <p className="inspect-desc muted">Become part of the legacy.</p>
          <div className="future-actions">
            {RECRUITMENT_URL && (
              <a className="btn-gold" href={RECRUITMENT_URL} target="_blank" rel="noreferrer">
                ENTER THE FUTURE
              </a>
            )}
            <button
              className="btn-ghost"
              onClick={() => {
                playInteract("close");
                setOpen(false);
              }}
            >
              KEMBALI KE MUSEUM
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
