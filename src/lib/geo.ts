import { geoInterruptedBoggs } from 'd3-geo-projection';

export const MAP_WIDTH = 1440;
export const MAP_HEIGHT = 760;

// One interrupted Boggs world view. Orientation and scale stay fixed on entry.
export const projection = geoInterruptedBoggs()
  .rotate([0, 0, 0])
  .precision(0.25)
  .fitExtent([[24, 24], [MAP_WIDTH - 24, MAP_HEIGHT - 24]], { type: 'Sphere' });

export function locatePoint(coordinates: [number, number]) {
  const [longitude, latitude] = coordinates;
  if (!Number.isFinite(longitude) || !Number.isFinite(latitude) || Math.abs(latitude) > 90) {
    throw new Error('Invalid chapter coordinates.');
  }
  // Canonicalize the antimeridian to its western edge: one location, one dot.
  const normalizedLongitude = ((longitude + 180) % 360 + 360) % 360 - 180;
  const point = projection([normalizedLongitude, latitude]);
  if (!point) throw new Error('Unable to project chapter location.');
  return { x: point[0], y: point[1] };
}
