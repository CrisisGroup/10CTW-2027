import { test, expect } from '@playwright/test';
import { geoCentroid, geoPath } from 'd3-geo';
import { MAP_HEIGHT, MAP_WIDTH, locatePoint, projection } from '../src/lib/geo';
import { chapters } from '../src/data/chapters';
import { basemap, borders, coastlines, countries, disputedBorders } from '../src/lib/basemap';

test('all chapter countries and locations appear on the interrupted Boggs map', () => {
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

test('country locations match the geographic centroid of each highlighted geometry', () => {
  for (const chapter of chapters) {
    const country = countries.features.find((country) => String(country.id).padStart(3, '0') === chapter.countryId)!;
    const centroid = geoCentroid(country);
    expect(chapter.coordinates[0], chapter.title).toBeCloseTo(centroid[0], 7);
    expect(chapter.coordinates[1], chapter.title).toBeCloseTo(centroid[1], 7);
  }
});

test('interrupted Boggs fits the map and stays fixed between chapters', () => {
  const bounds = geoPath(projection).bounds({ type: 'Sphere' });
  expect(bounds[0][0]).toBeGreaterThanOrEqual(23.99);
  expect(bounds[0][1]).toBeGreaterThanOrEqual(23.99);
  expect(bounds[1][0]).toBeLessThanOrEqual(MAP_WIDTH - 23.99);
  expect(bounds[1][1]).toBeLessThanOrEqual(MAP_HEIGHT - 23.99);
  expect(projection.rotate()).toEqual([0, 0, 0]);
  const original = { rotate: projection.rotate(), scale: projection.scale(), translate: projection.translate() };
  chapters.forEach((chapter) => locatePoint(chapter.coordinates));
  expect({ rotate: projection.rotate(), scale: projection.scale(), translate: projection.translate() }).toEqual(original);
});

test('the northern and southern interruptions leave genuine ocean gaps', () => {
  for (const [longitude, latitude] of [[-40, 55], [-100, -55], [-20, -55], [80, -55]]) {
    const left = locatePoint([longitude - .000001, latitude]);
    const right = locatePoint([longitude + .000001, latitude]);
    expect(Math.abs(right.x - left.x)).toBeGreaterThan(20);
    expect(projection.invert!([(left.x + right.x) / 2, (left.y + right.y) / 2])).toBeNull();
  }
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

test('only the Morocco–Western Sahara divider moves from solid to dashed borders', () => {
  function segments(lines: number[][][]) {
    return new Set(lines.flatMap(line => line.slice(1).map((point, index) =>
      [line[index].join(','), point.join(',')].sort().join('|'))));
  }
  function countrySegments(id: string) {
    const geometry = countries.features.find(country => String(country.id).padStart(3, '0') === id)!.geometry;
    if (geometry.type === 'Polygon') return segments(geometry.coordinates);
    if (geometry.type === 'MultiPolygon') return segments(geometry.coordinates.flat());
    throw new Error('Expected country polygon');
  }
  const westernSahara = countrySegments('732');
  const morocco = countrySegments('504');
  const expectedDivider = new Set([...westernSahara].filter(segment => morocco.has(segment)));
  const dashed = segments(disputedBorders.coordinates);
  const solid = segments(borders.coordinates);
  const coastal = segments(coastlines.coordinates);
  expect(expectedDivider.size).toBeGreaterThan(0);
  expect(dashed).toEqual(expectedDivider);
  for (const segment of dashed) {
    expect(solid.has(segment)).toBe(false);
    expect(coastal.has(segment)).toBe(false);
  }
  for (const neighbour of ['012', '478']) { // Algeria and Mauritania remain solid.
    const shared = [...countrySegments(neighbour)].filter(segment => westernSahara.has(segment));
    expect(shared.length).toBeGreaterThan(0);
    expect(shared.every(segment => solid.has(segment))).toBe(true);
  }
  expect(basemap.disputedBorders).toBe(geoPath(projection)(disputedBorders));
});
