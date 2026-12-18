import type { APIRoute } from 'astro';
import { basemap } from '../../lib/basemap';
import { MAP_WIDTH, MAP_HEIGHT } from '../../lib/geo';

export const prerender = true;

// The decorative intro uses the same map as the story, emitted as a static SVG.
export const GET: APIRoute = () => new Response(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${MAP_WIDTH} ${MAP_HEIGHT}">
  <defs><clipPath id="background-map-clip"><path d="${basemap.sphere}"/></clipPath></defs>
  <path fill="none" stroke="#c9c7c0" stroke-width="14.4" stroke-linejoin="round" vector-effect="non-scaling-stroke" d="${basemap.sphere}"/>
  <path fill="none" stroke="#f3f3f1" stroke-width="12" stroke-linejoin="round" vector-effect="non-scaling-stroke" d="${basemap.sphere}"/>
  <path fill="#fafbf9" d="${basemap.sphere}"/>
  <g clip-path="url(#background-map-clip)">
    <g fill="#f0f0ec">${basemap.countries.map((country) => `<path d="${country.d}"/>`).join('')}</g>
    <g fill="none" stroke-linejoin="round">
      <path stroke="#b6b9b1" stroke-width=".5" opacity=".35" d="${basemap.graticule}"/>
      <path stroke="#b6b9b1" stroke-width=".8" d="${basemap.borders}"/>
      <path stroke="#b6b9b1" stroke-width=".8" stroke-dasharray="3 2" d="${basemap.disputedBorders}"/>
      <path stroke="#bd4f34" stroke-width=".8" d="${basemap.coastlines}"/>
    </g>
  </g>
  <path fill="none" stroke="#b7b9b0" stroke-width=".8" d="${basemap.sphere}"/>
</svg>`, { headers: { 'Content-Type': 'image/svg+xml; charset=utf-8' } });
