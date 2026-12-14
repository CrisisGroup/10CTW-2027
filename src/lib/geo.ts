import { geoDistance, geoOrthographic } from 'd3-geo';

export const MAP_WIDTH = 1440;
export const MAP_HEIGHT = 760;
export const centers: [number, number][] = [[-100, 0], [80, 0]];

// Antipodal, untilted views share one great-circle seam. Never change on entry.
export const projections = centers.map((center, index) => geoOrthographic()
  .rotate([-center[0], -center[1], 0])
  .translate([index === 0 ? 365 : 1075, 370])
  .scale(342)
  .clipAngle(90)
  .precision(0.25));

export function locatePoint(coordinates: [number, number]) {
  const distances = centers.map((center) => geoDistance(center, coordinates));
  // Closest front face wins; ties belong to the first face, including the seam.
  const hemisphere = distances[0] <= distances[1] + 1e-12 ? 0 : 1;
  const point = projections[hemisphere](coordinates);
  if (!point) throw new Error('Unable to project chapter location.');
  return { x: point[0], y: point[1], hemisphere };
}
