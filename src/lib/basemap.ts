import { geoGraticule10, geoPath } from 'd3-geo';
import { feature, mesh } from 'topojson-client';
import type { FeatureCollection, Geometry } from 'geojson';
import type { GeometryCollection, Topology } from 'topojson-specification';
import world from 'world-atlas/countries-110m.json' with { type: 'json' };
import { projections } from './geo';

const topology = world as unknown as Topology<{ countries: GeometryCollection }>;
export const countries = feature(topology, topology.objects.countries) as FeatureCollection<Geometry, { name: string }>;
export const coastlines = mesh(topology, topology.objects.countries, (a, b) => a === b);
export const borders = mesh(topology, topology.objects.countries, (a, b) => a !== b);

// This runs at build time. The browser only changes classes and one marker.
export const hemispheres = projections.map((projection) => {
  const path = geoPath(projection);
  return {
    sphere: path({ type: 'Sphere' })!,
    graticule: path(geoGraticule10())!,
    coastlines: path(coastlines)!,
    borders: path(borders)!,
    countries: countries.features.flatMap((country) => {
      const d = path(country);
      return d ? [{ id: String(country.id).padStart(3, '0'), name: country.properties.name, d }] : [];
    }),
  };
});
