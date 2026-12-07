import type { Stop } from './mascot-movement';

type RouteCandidate = {
  tile: Element;
  group: Element;
  top: number;
  hasOwnComment?: boolean;
};

export type CaseSurface = RouteCandidate & {
  kind: 'screen' | 'card';
  left: number;
  right: number;
};

export type ParkingSide = 'left' | 'right';
export type CaseScrollStep = { time: number; delta: number };

const scrollSpeedWindow = 100;
const galleryBlinkDelay = 100;
const caseRunGap = 12;
export const caseJumpGap = 80;

export function recordCaseScrollStep(steps: CaseScrollStep[], delta: number, time: number, viewportSize: number) {
  if (!delta) return false;
  const previous = steps.at(-1);
  if (previous && Math.sign(previous.delta) !== Math.sign(delta)) steps.length = 0;
  while (steps[0] && time - steps[0].time > scrollSpeedWindow) steps.shift();
  steps.push({ time, delta });
  return Math.abs(steps.reduce((distance, step) => distance + step.delta, 0)) > viewportSize / 2;
}

export function trackCaseGalleryScroll(gallery: Pick<Element, 'scrollLeft' | 'clientWidth' | 'hasAttribute'>) {
  const steps: CaseScrollStep[] = [];
  let offset = gallery.scrollLeft;
  let width = gallery.clientWidth;
  let lastScroll = -Infinity;

  return {
    measure() {
      width = gallery.clientWidth;
    },
    reset() {
      offset = gallery.scrollLeft;
      lastScroll = -Infinity;
      steps.length = 0;
    },
    read(now: number) {
      const delta = gallery.scrollLeft - offset;
      offset = gallery.scrollLeft;
      if (delta) lastScroll = now;
      const fast = recordCaseScrollStep(steps, delta, now, width);
      const dragging = gallery.hasAttribute('data-dragging');
      return { offset, delta, fast, dragging, settled: !dragging && now - lastScroll >= galleryBlinkDelay };
    },
  };
}

export function caseGalleryRideX(x: number, scroll: number, tile: { left: number; right: number },
  clip: { left: number; right: number }, spriteSize: number) {
  const nextX = x - scroll;
  const center = nextX + spriteSize / 2;
  const visibleWidth = Math.min(tile.right - scroll, clip.right) - Math.max(tile.left - scroll, clip.left);
  if (center < clip.left || center > clip.right || visibleWidth < Math.min(tile.right - tile.left, spriteSize)) return;
  return nextX;
}

type JumpSurface = { left: number; right: number; y: number };

export function caseSurfacesInJumpRange(from: JumpSurface, into: JumpSurface, viewportHeight: number) {
  const rise = Math.abs(from.y - into.y);
  const gap = Math.max(0, from.left - into.right, into.left - from.right);
  return rise <= Math.min(400, viewportHeight / 2) && gap <= caseJumpGap;
}

export function caseCrossingRoute(from: JumpSurface, into: JumpSurface, startX: number, viewportHeight: number) {
  if (!caseSurfacesInJumpRange(from, into, viewportHeight)) return;
  const landingX = Math.max(into.left, Math.min(into.right, startX));
  const takeoffX = Math.max(from.left, Math.min(from.right, landingX));
  const runAcross = from.y === into.y && Math.abs(landingX - takeoffX) <= caseRunGap;
  return { takeoffX, landingX, runAcross };
}

export function caseMascotDropZone(x: number, y: number, column: Pick<DOMRect, 'left' | 'right' | 'top' | 'bottom'>) {
  if (x < column.left) return 'left';
  if (x > column.right) return 'right';
  if (y >= column.top && y <= column.bottom) return 'route';
}

export function caseMascotParking(side: ParkingSide, column: Pick<DOMRect, 'left' | 'right'>, width: number, height: number,
  size: number, hitInset: number, contacts?: Pick<DOMRect, 'left' | 'top' | 'right' | 'bottom'>) {
  const left = side === 'left' ? 0 : Math.min(width, Math.max(0, column.right));
  const right = side === 'right' ? width : Math.min(width, Math.max(0, column.left));
  const fits = right - left >= size;
  let x = fits ? Math.round((left + right - size) / 2) : side === 'left' ? 0 : Math.max(0, width - size);
  let y = Math.max(0, height - size);
  let contactClearance = Infinity;
  if (contacts && contacts.bottom > contacts.top && y + size + hitInset > contacts.top && y - hitInset < contacts.bottom) {
    const before = Math.floor(contacts.left - size - hitInset);
    const after = Math.ceil(contacts.right + hitInset);
    if (x > before && x < after) {
      const canFitBefore = fits && before >= left;
      const canFitAfter = fits && after <= right - size;
      if (canFitBefore && (!canFitAfter || x - before <= after - x)) x = before;
      else if (canFitAfter) x = after;
      else y = Math.max(0, Math.floor(contacts.top - size - hitInset));
    }
    if (y + size + hitInset > contacts.top) contactClearance = x <= before ? before - x : x - after;
  }
  const room = fits ? Math.min(x - left, right - x - size, contactClearance) : 0;
  return { point: { x, y }, step: room >= 4 ? Math.min(8, Math.floor(room)) : 0 };
}

export function routeViewportLimits(viewportHeight: number, contentsBottom = 0) {
  const edgeInset = viewportHeight * .15;
  return {
    top: Math.max(edgeInset, contentsBottom),
    bottom: viewportHeight - edgeInset,
  };
}

export function selectRouteSurface<T extends RouteCandidate>(surfaces: readonly T[], limits: { top: number; bottom: number }, current?: T): T | undefined {
  let best: T | undefined;
  for (const surface of surfaces) {
    if (surface.top < limits.top || surface.top > limits.bottom) continue;
    if (!best || (sameCaseRow(surface, best)
      ? surface.hasOwnComment && !best.hasOwnComment
      : surface.top < best.top)) best = surface;
  }
  if (!best) return current;
  return current && current.top >= limits.top && current.top <= limits.bottom && sameCaseRow(current, best) &&
    (!best.hasOwnComment || current.hasOwnComment) ? current : best;
}

export function homeGalleryWaypoint<T extends RouteCandidate & { clip: Element | null }>(covers: readonly T[],
  currentTile: Element | undefined, reappearing: boolean) {
  const visible = covers.filter(({ clip }) => clip);
  return visible.find(({ tile }) => tile === currentTile) ?? (reappearing ? visible.at(-1) : visible[0]);
}

export function selectHomeRoute<T extends RouteCandidate & { waypoint?: boolean }>(covers: readonly T[], viewportHeight: number,
  scrollY: number, scrollLimit: number, currentTile?: Element, reachedCurrent = true) {
  const atBottom = scrollLimit > 0 && scrollY > 0 && scrollY >= scrollLimit - 1;
  if (scrollY <= 0) return { cover: covers[0], atBottom };

  const visible = covers.filter(({ top }) => top >= 0 && top < viewportHeight);
  const current = visible.find(({ tile }) => tile === currentTile);
  const destination = atBottom ? visible.at(-1) ?? covers.at(-1)
    : selectRouteSurface(visible, routeViewportLimits(viewportHeight), current) ?? visible[0];
  if (!destination) return { cover: destination, atBottom };

  const currentIndex = covers.findIndex(({ tile }) => tile === currentTile);
  if (currentIndex < 0) return { cover: destination, atBottom };
  if (current?.waypoint && !reachedCurrent) {
    return { cover: current, atBottom: atBottom && current === destination };
  }

  const destinationIndex = covers.indexOf(destination);
  const direction = Math.sign(destinationIndex - currentIndex);
  for (let index = currentIndex + direction; index !== destinationIndex; index += direction) {
    const waypoint = covers[index];
    if (waypoint.waypoint && visible.includes(waypoint)) return { cover: waypoint, atBottom: false };
  }

  // Two signs can share a top edge and enter the scroll band together.
  const next = covers[currentIndex + 1];
  if (current === destination && reachedCurrent && next?.waypoint && sameCaseRow(current, next)) {
    return { cover: next, atBottom: false };
  }
  return { cover: destination, atBottom };
}

export type HomeHover = { entryX: number; landing?: Stop['edge']; afterLanding?: Stop['edge'] };

export function sameStop(a: Stop | undefined, b: Stop) {
  return a?.surface.tile === b.surface.tile && a.edge === b.edge;
}

export function selectHomeHoverStop(hover: HomeHover, visible: readonly Stop[], screenX: (stop: Stop) => number,
  standing?: Stop) {
  if (hover.landing === undefined) {
    const occupied = visible.find((stop) => sameStop(standing, stop));
    if (occupied) {
      hover.landing = occupied.edge;
      hover.afterLanding = occupied.edge;
      return occupied;
    }

    const distance = (stop: Stop) => Math.abs(screenX(stop) - hover.entryX);
    hover.landing = visible.reduce((closest, stop) => distance(stop) < distance(closest) ? stop : closest, visible[0])?.edge;
  }

  const landing = visible.find(({ edge }) => edge === hover.landing);
  if (landing && sameStop(standing, landing)) {
    hover.afterLanding ??= visible.find(({ edge }) => edge === 'finish')?.edge ?? landing.edge;
  }
  return visible.find(({ edge }) => edge === hover.afterLanding) ?? landing;
}

export function sameCaseRow(first: RouteCandidate, second: RouteCandidate) {
  return first.group === second.group && Math.abs(first.top - second.top) < 1;
}

export function rightmostCaseSurface<T extends CaseSurface>(surface: T, surfaces: readonly T[]): T {
  return surfaces.reduce((rightmost, candidate) => (
    sameCaseRow(surface, candidate) && candidate.right > rightmost.right ? candidate : rightmost
  ), surface);
}

export function caseRowRoute<T extends CaseSurface>(selected: T, surfaces: readonly T[], current: T | undefined) {
  const wholeRow = selected.group.hasAttribute('data-mascot-row');
  const stopAtComment = !wholeRow && !!selected.hasOwnComment;
  return {
    current: wholeRow && current && sameCaseRow(current, selected) ? current : undefined,
    finish: stopAtComment ? selected : rightmostCaseSurface(selected, surfaces),
    comment: wholeRow && selected.hasOwnComment ? selected.tile : undefined,
    stopAtComment,
  };
}

export function nextCaseSurfaceToRight<T extends CaseSurface>(surface: T, surfaces: readonly T[]): T | undefined {
  let next: T | undefined;
  for (const candidate of surfaces) {
    const gap = candidate.left - surface.right;
    if (gap < 0 || candidate === surface || !sameCaseRow(candidate, surface)) continue;
    if (!next || candidate.left < next.left) next = candidate;
  }
  return next;
}

export function caseButtonX({ left, right }: Pick<DOMRect, 'left' | 'right'>, viewportWidth: number, spriteSize: number) {
  return Math.max(0, Math.min(viewportWidth - spriteSize, (left + right - spriteSize) / 2));
}

type ButtonBounds = Pick<DOMRect, 'left' | 'right' | 'top' | 'bottom'>;

function visibleCaseButton({ left, right, top, bottom }: ButtonBounds, width: number, height: number, minTop: number) {
  return left >= 0 && right <= width && top >= minTop && bottom <= height && right > left && bottom > top;
}

export function caseRowFinishButton<T extends ButtonBounds>(buttons: readonly T[], edge: { x: number; y: number },
  viewport: { width: number; height: number; top: number }, spriteSize: number, maxGap: number) {
  if (viewport.width <= spriteSize) return;

  let closest: { button: T; buttonX: number } | undefined;
  let distance = Infinity;
  for (const button of buttons) {
    if (!visibleCaseButton(button, viewport.width, viewport.height, Math.max(viewport.top, spriteSize))) continue;
    const gapAbove = edge.y - button.bottom;
    const buttonX = caseButtonX(button, viewport.width, spriteSize);
    const gapAcross = Math.abs(edge.x - buttonX);
    if (gapAbove < 0 || gapAbove > maxGap || gapAcross > maxGap) continue;
    const jump = Math.hypot(gapAcross, edge.y - button.top);
    if (jump >= distance) continue;
    closest = { button, buttonX };
    distance = jump;
  }
  return closest;
}

export function caseFooterRoute<T extends ButtonBounds>(buttons: readonly T[],
  width: number, height: number, signatureRight: number, spriteSize: number) {
  if (width <= spriteSize) return;

  const visible = buttons.filter((button) => visibleCaseButton(button, width, height, spriteSize));
  if (!visible.length) return;

  const button = visible.reduce((best, next) => next.left + next.right > best.left + best.right ? next : best);
  return {
    button,
    buttonX: caseButtonX(button, width, spriteSize),
    rightFinish: { x: Math.max(0, Math.min(width - spriteSize, signatureRight + 12)), y: height - spriteSize },
  };
}
