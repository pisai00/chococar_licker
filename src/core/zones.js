// Map a normalized click position on the character image to a body zone.
export function detectZone(normX, normY) {
  if (normY < 0.36) return "hair";
  if (normY >= 0.36 && normY <= 0.52) {
    if (normX >= 0.24 && normX <= 0.45) return "leftEye";
    if (normX >= 0.55 && normX <= 0.76) return "rightEye";
    return "face";
  }
  if (normY > 0.72) return "suit";
  return "face";
}
