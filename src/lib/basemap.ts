import { geoGraticule10, geoPath } from 'd3-geo';
import { feature, mesh } from 'topojson-client';
import type { FeatureCollection, Geometry } from 'geojson';
import type { GeometryCollection, Topology } from 'topojson-specification';
import world from 'world-atlas/countries-110m.json' with { type: 'json' };
import { projection } from './geo';

const topology = world as unknown as Topology<{ countries: GeometryCollection }>;
export const countries = feature(topology, topology.objects.countries) as FeatureCollection<Geometry, { name: string }>;
export const coastlines = mesh(topology, topology.objects.countries, (a, b) => a === b);

// Omit only the Somalia/Somaliland divider in both the story and intro maps.
// Somaliland has no country ID in this dataset, so identify it by source name.
const somalia = world.objects.countries.geometries.find((country) => country.id === '706');
const somaliland = world.objects.countries.geometries.find((country) => country.properties.name === 'Somaliland');
// Draw the Morocco/Western Sahara divider separately so it can be dashed.
function isWesternSaharaBorder(a: { id?: string | number }, b: { id?: string | number }) {
  return (a.id === '504' && b.id === '732') || (a.id === '732' && b.id === '504');
}
export const disputedBorders = mesh(topology, topology.objects.countries, isWesternSaharaBorder);
export const borders = mesh(topology, topology.objects.countries, (a, b) => a !== b
  && !isWesternSaharaBorder(a, b)
  && !(a === somalia && b === somaliland)
  && !(a === somaliland && b === somalia));

// This runs at build time. The browser only changes classes and one marker.
const path = geoPath(projection);
export const basemap = {
  sphere: path({ type: 'Sphere' })!,
  graticule: path(geoGraticule10())!,
  coastlines: path(coastlines)!,
  borders: path(borders)!,
  disputedBorders: path(disputedBorders)!,
  countries: countries.features.flatMap((country) => {
    const d = path(country);
    return d ? [{ id: String(country.id).padStart(3, '0'), name: country.properties.name, d }] : [];
  }),
};
