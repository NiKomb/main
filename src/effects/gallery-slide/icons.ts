const chevronColumns = [0, 1, 2, 3, 2, 1, 0];
const icons = {
  previous: chevronColumns.map((column) => [3 - column]),
  next: chevronColumns.map((column) => [column]),
  close: [[0, 6], [1, 5], [2, 4], [3], [2, 4], [1, 5], [0, 6]],
};

export function trackGalleryIconScale(viewer: HTMLDialogElement) {
  if (!CSS.supports('cursor', 'image-set(url("") 1x) 14 14, auto')) return;

  let resolution: MediaQueryList;
  function clearImages() {
    for (const name of Object.keys(icons)) viewer.style.removeProperty(`--gallery-${name}-raster`);
  }

  function update() {
    resolution?.removeEventListener('change', update);
    const scale = window.devicePixelRatio;
    resolution = matchMedia(`(resolution: ${scale}dppx)`);
    resolution.addEventListener('change', update);

    // Prepare the cursor at its device-pixel size so the browser doesn't round each square separately.
    const canvas = document.createElement('canvas');
    const size = Math.round(28 * scale);
    const cell = Math.max(1, Math.round(2 * scale));
    canvas.width = canvas.height = size;
    const context = canvas.getContext('2d');
    if (!context) return;

    for (const [name, rows] of Object.entries(icons)) {
      context.clearRect(0, 0, size, size);
      context.beginPath();
      context.roundRect(0, 0, size, size, 6 * scale);
      context.fillStyle = '#1d1d1d';
      context.fill();
      context.fillStyle = '#f2f2f2';
      const pixels = rows.flat();
      const centerX = pixels.reduce((sum, column) => sum + column + 0.5, 0) / pixels.length;
      const left = Math.round(size / 2 - centerX * cell);
      const top = Math.round((size - rows.length * cell) / 2);
      rows.forEach((columns, row) => {
        for (const column of columns) context.fillRect(left + column * cell, top + row * cell, cell, cell);
      });
      viewer.style.setProperty(`--gallery-${name}-raster`, `image-set(url("${canvas.toDataURL()}") ${scale}x)`);
    }
  }

  update();
  return () => {
    resolution.removeEventListener('change', update);
    clearImages();
  };
}
