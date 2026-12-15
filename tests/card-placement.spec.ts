import { test, expect } from '@playwright/test';
import { placeCard } from '../src/lib/card-placement';

const bounds = { left: 16, top: 80, right: 1008, bottom: 720 };
const size = { width: 300, height: 220 };

test('cards use each of the four corners when the point is near a viewport corner', () => {
  for (const [point, anchor] of [
    [{ x: 40, y: 100 }, 'top-left'],
    [{ x: 980, y: 100 }, 'top-right'],
    [{ x: 40, y: 700 }, 'bottom-left'],
    [{ x: 980, y: 700 }, 'bottom-right'],
  ] as const) {
    const placement = placeCard(point, size, bounds, 18);
    expect(placement.anchor).toBe(anchor);
    expect(placement.x).toBeGreaterThanOrEqual(bounds.left);
    expect(placement.x + size.width).toBeLessThanOrEqual(bounds.right);
    expect(placement.y).toBeGreaterThanOrEqual(bounds.top);
    expect(placement.y + size.height).toBeLessThanOrEqual(bounds.bottom);
  }
});

test('cards slide within bounds and leave the point clear when neither vertical corner fits', () => {
  const tall = { width: 300, height: bounds.bottom - bounds.top };
  for (const x of [20, 400, 700, 1000]) {
    const point = { x, y: 360 };
    const placement = placeCard(point, tall, bounds, 18);
    expect(placement.y).toBe(bounds.top);
    expect(placement.x).toBeGreaterThanOrEqual(bounds.left);
    expect(placement.x + tall.width).toBeLessThanOrEqual(bounds.right);
    expect(placement.x >= x + 18 || placement.x + tall.width <= x - 18).toBe(true);
  }
});
