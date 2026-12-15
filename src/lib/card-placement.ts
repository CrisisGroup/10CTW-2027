interface Point { x: number; y: number }
interface Size { width: number; height: number }
interface Bounds { left: number; top: number; right: number; bottom: number }

// Try all four corners, keeping the dot clear before minimizing any movement
// needed to fit the card between the toolbar, map credit and viewport edges.
export function placeCard(point: Point, size: Size, bounds: Bounds, clearance: number) {
  const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max));
  const candidates = [
    { anchor: 'top-left', x: point.x + clearance, y: point.y + clearance },
    { anchor: 'top-right', x: point.x - size.width - clearance, y: point.y + clearance },
    { anchor: 'bottom-left', x: point.x + clearance, y: point.y - size.height - clearance },
    { anchor: 'bottom-right', x: point.x - size.width - clearance, y: point.y - size.height - clearance },
  ].map((candidate) => {
    const x = clamp(candidate.x, bounds.left, bounds.right - size.width);
    const y = clamp(candidate.y, bounds.top, bounds.bottom - size.height);
    const coversMarker = x < point.x + clearance && x + size.width > point.x - clearance
      && y < point.y + clearance && y + size.height > point.y - clearance;
    return { anchor: candidate.anchor, x, y, coversMarker, shift: Math.abs(x - candidate.x) + Math.abs(y - candidate.y) };
  });
  candidates.sort((a, b) => Number(a.coversMarker) - Number(b.coversMarker) || a.shift - b.shift);
  const { anchor, x, y } = candidates[0];
  return { anchor, x, y };
}
