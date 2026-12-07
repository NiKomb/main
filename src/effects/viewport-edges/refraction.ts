const cellSizes = [10, 6, 4];
const joinDepth = 8;
// Each cell size divides the tile width so the pattern repeats at cell boundaries.
export const glassTileWidth = 60;
export const glassDepth = cellSizes.reduce((depth, size) => depth + size, 0);
export const refractionScale = 16;

function encodeOffset(offset: number) {
  return Math.round((.5 + offset / refractionScale) * 255);
}

export function createRefractionTile(data: Uint8ClampedArray, edge: 'top' | 'bottom') {
  const direction = edge === 'top' ? 1 : -1;
  const neutral = encodeOffset(0);
  let rowStart = 0;
  for (const cellSize of cellSizes) {
    const rowEnd = rowStart + cellSize;
    for (let y = rowStart; y < rowEnd; y++) {
      const tileY = edge === 'top' ? y : glassDepth - y - 1;
      const toCenterY = rowStart + cellSize / 2 - y - .5;
      const compression = 1.3 * toCenterY;
      // Bring the displacement back to zero where the glass meets the clear viewport.
      const progress = Math.min(1, (glassDepth - y - .5) / joinDepth);
      const strength = progress ** 2 * (3 - 2 * progress);

      for (let x = 0; x < glassTileWidth; x++) {
        const toCenterX = cellSize / 2 - (x % cellSize) - .5;
        const rim = 2 * Math.max(Math.abs(toCenterX), Math.abs(toCenterY)) / cellSize;
        const offsetY = strength * rim ** 2 * compression;
        const index = (tileY * glassTileWidth + x) * 4;
        data[index] = neutral;
        data[index + 1] = encodeOffset(direction * offsetY);
        data[index + 3] = 255;
      }
    }
    rowStart = rowEnd;
  }
}
