import { test, expect } from '@playwright/test';
import { MAP_HEIGHT, MAP_WIDTH, locatePoint, projection } from '../src/lib/geo';
import { chapters } from '../src/data/chapters';
import { basemap, borders, coastlines, countries } from '../src/lib/basemap';

test('all chapter countries and locations appear on the single Hammer map', () => {
  expect(new Set(chapters.map((chapter) => chapter.id)).size).toBe(10);
  const countryIds = new Set(countries.features.map((country) => String(country.id).padStart(3, '0')));
  expect(basemap.countries).toHaveLength(countries.features.length);
  for (const chapter of chapters) {
    expect(countryIds.has(chapter.countryId), chapter.title).toBe(true);
    expect(chapter.coordinates[0]).toBeGreaterThanOrEqual(-180);
    expect(chapter.coordinates[0]).toBeLessThanOrEqual(180);
    expect(Math.abs(chapter.coordinates[1])).toBeLessThanOrEqual(90);
    const marker = locatePoint(chapter.coordinates);
    expect(marker.x).toBeGreaterThanOrEqual(0);
    expect(marker.x).toBeLessThanOrEqual(MAP_WIDTH);
    expect(marker.y).toBeGreaterThanOrEqual(0);
    expect(marker.y).toBeLessThanOrEqual(MAP_HEIGHT);
    expect(basemap.countries.filter((country) => country.id === chapter.countryId)).toHaveLength(1);
    const inverted = projection.invert!([marker.x, marker.y])!;
    expect(inverted[0]).toBeCloseTo(chapter.coordinates[0], 8);
    expect(inverted[1]).toBeCloseTo(chapter.coordinates[1], 8);
  }
});

test('Hammer has its standard elliptical aspect and stays fixed between chapters', () => {
  expect(projection.coefficient()).toBe(2);
  const center = locatePoint([0, 0]);
  const west = locatePoint([-180, 0]);
  const north = locatePoint([0, 90]);
  expect(center.x).toBeCloseTo(MAP_WIDTH / 2, 8);
  expect(center.y).toBeCloseTo(MAP_HEIGHT / 2, 8);
  expect((center.x - west.x) / (center.y - north.y)).toBeCloseTo(2, 6);
  const original = { rotate: projection.rotate(), scale: projection.scale(), translate: projection.translate() };
  chapters.forEach((chapter) => locatePoint(chapter.coordinates));
  expect({ rotate: projection.rotate(), scale: projection.scale(), translate: projection.translate() }).toEqual(original);
});

test('antimeridian locations are canonicalized once and poles remain finite', () => {
  for (const latitude of [-90, -45, 0, 45, 90]) {
    expect(locatePoint([180, latitude])).toEqual(locatePoint([-180, latitude]));
    expect(locatePoint([540, latitude])).toEqual(locatePoint([-180, latitude]));
    const marker = locatePoint([180, latitude]);
    expect(Number.isFinite(marker.x) && Number.isFinite(marker.y)).toBe(true);
  }
  expect(locatePoint([179.9999, 20]).x).toBeGreaterThan(MAP_WIDTH / 2);
  expect(locatePoint([-179.9999, 20]).x).toBeLessThan(MAP_WIDTH / 2);
  expect(locatePoint([180.0001, 20]).x).toBeLessThan(MAP_WIDTH / 2);
  expect(basemap.countries.filter((country) => country.id === '643')).toHaveLength(1);
  expect(() => locatePoint([0, 91])).toThrow('Invalid chapter coordinates');
  expect(() => locatePoint([NaN, 0])).toThrow('Invalid chapter coordinates');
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
  expect(basemap.coastlines.length > 0 && basemap.borders.length > 0).toBe(true);
});
