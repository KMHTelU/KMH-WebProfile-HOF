// Kanal komunikasi ringan antara overlay kontrol sentuh (DOM) dan
// PlayerController (loop render R3F). Sengaja berupa objek mutable agar tidak
// memicu re-render React setiap frame.

export const touchInput = {
  /** Vektor joystick kiri, ternormalisasi -1..1 (x: kanan, y: maju). */
  moveX: 0,
  moveY: 0,
  /** Delta drag look (piksel) yang belum dikonsumsi. */
  lookDX: 0,
  lookDY: 0,
};

export function consumeLookDelta(): { dx: number; dy: number } {
  const dx = touchInput.lookDX;
  const dy = touchInput.lookDY;
  touchInput.lookDX = 0;
  touchInput.lookDY = 0;
  return { dx, dy };
}
