import { test, expect } from '@playwright/test';
import { geoDistance } from 'd3-geo';
import { centers, locatePoint, projections } from '../src/lib/geo';
import { chapters } from '../src/data/chapters';
import { borders, coastlines, countries, hemispheres } from '../src/lib/basemap';

test('all chapter IDs match the boundary source and locations have visible front faces', () => {
  expect(new Set(chapters.map((chapter) => chapter.id)).size).toBe(10);
  const countryIds = new Set(countries.features.map((country) => String(country.id).padStart(3, '0')));
  const sides = new Set<number>();
  for (const chapter of chapters) {
    expect(countryIds.has(chapter.countryId), chapter.title).toBe(true);
    expect(chapter.coordinates[0]).toBeGreaterThanOrEqual(-180);
    expect(chapter.coordinates[0]).toBeLessThanOrEqual(180);
    expect(Math.abs(chapter.coordinates[1])).toBeLessThanOrEqual(90);
    const marker = locatePoint(chapter.coordinates);
    expect(geoDistance(centers[marker.hemisphere], chapter.coordinates)).toBeLessThanOrEqual(Math.PI / 2 + 1e-10);
    expect(hemispheres[marker.hemisphere].countries.some((country) => country.id === chapter.countryId)).toBe(true);
    sides.add(marker.hemisphere);
  }
  expect([...sides].sort()).toEqual([0, 1]);
});

test('antipodal fixed views assign seam points once, including both poles', () => {
  expect(geoDistance(centers[0], centers[1])).toBeCloseTo(Math.PI, 10);
  for (const latitude of [-80, 0, 45, 90, -90]) {
    const marker = locatePoint([-10, latitude]);
    expect(marker.hemisphere).toBe(0);
    expect(Number.isFinite(marker.x) && Number.isFinite(marker.y)).toBe(true);
  }
  expect(locatePoint([-10.0001, 20]).hemisphere).toBe(0);
  expect(locatePoint([-9.9999, 20]).hemisphere).toBe(1);
  expect(locatePoint([169.9999, 20]).hemisphere).toBe(1);
  expect(locatePoint([170.0001, 20]).hemisphere).toBe(0);
  const original = projections.map((projection) => ({ rotate: projection.rotate(), scale: projection.scale(), translate: projection.translate() }));
  chapters.forEach((chapter) => locatePoint(chapter.coordinates));
  expect(projections.map((projection) => ({ rotate: projection.rotate(), scale: projection.scale(), translate: projection.translate() }))).toEqual(original);
});

test('countries crossing the seam retain a path in each visible hemisphere', () => {
  // Russia spans the Pacific-side seam at 170°E.
  expect(hemispheres.every((hemisphere) => hemisphere.countries.some((country) => country.id === '643'))).toBe(true);
});

test('island coastlines are separate from shared national borders', () => {
  const pointKey = (point: number[]) => point.join(',');
  const coastalPoints = new Set(coastlines.coordinates.flat().map(pointKey));
  const borderPoints = new Set(borders.coordinates.flat().map(pointKey));
  function countryPoints(id: string) {
    const geometry = countries.features.find((country) => String(country.id).padStart(3, '0') === id)!.geometry;
    if (geometry.type === 'Polygon') return geometry.coordinates.flat();
    if (geometry.type === 'MultiPolygon') return geometry.coordinates.flat(2);
    throw new Error('Expected country polygon');
  }
  for (const id of ['036', '608']) { // Australia and the Philippines.
    const points = countryPoints(id).map(pointKey);
    expect(points.every((point) => coastalPoints.has(point))).toBe(true);
    expect(points.some((point) => borderPoints.has(point))).toBe(false);
  }
  const malaysia = countryPoints('458').map(pointKey);
  expect(malaysia.some((point) => coastalPoints.has(point) && !borderPoints.has(point))).toBe(true);
  expect(malaysia.some((point) => borderPoints.has(point) && !coastalPoints.has(point))).toBe(true);
  expect(hemispheres.every((hemisphere) => hemisphere.coastlines.length > 0 && hemisphere.borders.length > 0)).toBe(true);
});
