const WORLD_TILE_SIZE = 256;
const MIN_ZOOM = 2;
const MAX_ZOOM = 10;

// At each zoom level, a Web Mercator world is 256 * 2^zoom pixels square.
export function minimumWorldZoom(width: number, height: number): number {
  const largestSide = Math.max(width, height, 1);
  return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.ceil(Math.log2(largestSide / WORLD_TILE_SIZE))));
}
