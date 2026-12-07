import { useEffect, useRef, useState, type RefObject } from 'react';
import rider from './rider.png';
import riderParachuteLaunch from './rider-parachute-launch.png';
import riderParachute from './rider-parachute.png';
import takeoff from './haste.png';
import impact from './heavy-landing.png';
import { mascotAppearanceEvent, mascotTakeoffEvent } from '../profile-avatar/rotation';
import { playGroundMovement } from './ground-movement';
import { createMascotMovement, footOffset, mascotAttackChance, mascotAttackMessage, minDashDistance, onSurface, readSurface, sectionEdgeInset,
  spriteWidth, type Point, type Stop } from './mascot-movement';
import { MascotSpeech } from './MascotSpeech';
import { caseGalleryRideX, homeGalleryWaypoint, sameStop, selectHomeHoverStop, selectHomeRoute, trackCaseGalleryScroll,
  type HomeHover } from './case-route';
import { createParachuteGlide, createParachuteTrack, createParachuteTrigger, noteParachuteScrollInput, parachuteCelSize,
  parachuteDepartureFrame, parachuteFrame, parachuteGlideArea, stepParachuteGlide, visibleParachuteEdge,
  type ParachuteGlide } from './parachute-flight';
import { speechPosition, type SpeechPosition } from './speech-position';
import { useSpeechInterruption } from './use-speech-interruption';
import './mascot.css';

const viewportFinishGap = 12;
const chevronClearance = 20;
const homeSurface = '[data-mascot-surface]';
const homeControl = ':is(a, button).tile-layout--sign';

type GalleryRide = { origin: Point; offset: number; point: Point };
type ParachuteFlight = {
  track: ReturnType<typeof createParachuteTrack>;
  point: Point;
  elapsed: number;
  time?: number;
  glide?: ParachuteGlide;
};

export function Mascot({ resumeRoute, results }: { resumeRoute: boolean; results: Readonly<Partial<Record<string, string>>> }) {
  const root = useRef<HTMLDivElement>(null);
  const actorRef = useRef<HTMLButtonElement>(null);
  const effectsRef = useRef<HTMLCanvasElement>(null);
  const departureRef = useRef<HTMLCanvasElement>(null);
  const parachuteRef = useRef<HTMLSpanElement>(null);
  const takeoffRef = useRef<HTMLSpanElement>(null);
  const [speech, setSpeech] = useState<(SpeechPosition & { message: string; onClose?: () => void }) | null>(null);
  const [speechReplay, setSpeechReplay] = useState(0);
  const { bubbleRef, interrupt, interruption } = useSpeechInterruption();

  useEffect(() => {
    const layer = root.current;
    const grid = layer?.parentElement;
    const actor = actorRef.current;
    const parachute = parachuteRef.current;
    if (!layer || !grid || !actor || !parachute) return;

    const main = grid.closest('main');
    const avatar = main?.querySelector('.portfolio-avatar');
    const gallery = grid.querySelector('.home-concept[data-mascot-clip]');
    const galleryScroll = gallery && trackCaseGalleryScroll(gallery);
    const speechObstacles = Array.from((main ?? grid).querySelectorAll(
      '.portfolio-avatar, .portfolio-profile-section > *, .portfolio-socials .icon-tile, ' +
      '.case-sign-heading > *, .case-sign-arrow, [data-mascot-surface]',
    ));
    const surfaces = Array.from(grid.querySelectorAll(homeSurface), (tile) => {
      const project = tile.closest('.case-tile');
      return {
        tile,
        clip: tile.closest('[data-mascot-clip]'),
        group: project ?? tile.closest('[data-mascot-clip]') ?? tile,
        control: tile.closest(homeControl),
        id: project?.getAttribute('data-section-id') ?? null,
        chevron: project?.querySelector('.case-sign-arrow'),
        waypoint: !project,
      };
    });

    const image = new Image();
    const launchImage = new Image();
    const parachuteImage = new Image();
    launchImage.src = riderParachuteLaunch;
    parachuteImage.src = riderParachute;
    const parachuteOnClick = createParachuteTrigger();
    const movement = createMascotMovement(layer, effectsRef.current, takeoffRef.current, image);
    const { place, blink, dashAndReturn, travel } = movement;
    const narrow = matchMedia('(width < 1040px)');
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const canHover = matchMedia('(any-hover: hover)');
    let frame = 0;
    let currentStop: Stop | undefined;
    let introduction = !resumeRoute;
    let returnScroll: number | undefined;
    let resumedAtTop = false;
    let censored = false;
    let clickedConcept: Element | undefined;
    let galleryRide: GalleryRide | 'blink' | undefined;
    let galleryDeparture: ReturnType<typeof playGroundMovement>;
    let departurePending = false;
    let flight: ParachuteFlight | undefined;
    let galleryLayoutChanged = false;
    let lastPageY = scrollY;
    let scrollPending = false;
    let hoverChanged = false;
    let hover: (HomeHover & { card: Element; tile?: Element }) | undefined;

    const settle = (point: Point) => {
      movement.settle(point);
      layer.toggleAttribute('data-viewport-finish', currentStop?.surface.tile === grid);
    };

    const finishAttackComment = () => {
      censored = false;
    };

    function showSpeech(point: Point, bounds: DOMRect, sectionId: string | null, fromScroll = false) {
      const anchor = { x: point.x + spriteWidth / 2, top: point.y, bottom: point.y + footOffset };
      const position = speechPosition(anchor, bounds, innerHeight, narrow.matches);
      const message = censored ? mascotAttackMessage : sectionId ? results[sectionId]
        : clickedConcept && clickedConcept === currentStop?.surface.tile ? '...' : undefined;
      const onClose = censored ? finishAttackComment : undefined;
      const next = message && position ? { ...position, message, onClose, avoidContent: speechObstacles } : null;
      if (fromScroll) interrupt(next?.message);
      setSpeech((current) => current && next && current.message === next.message && current.y === next.y &&
        current.alignment === next.alignment && current.above === next.above && current.onClose === next.onClose ? current : next);
    }

    const hideSpeech = (fromScroll = false) => {
      if (fromScroll) interrupt();
      censored = false;
      clickedConcept = undefined;
      delete layer.dataset.attacking;
      setSpeech(null);
    };

    const cancelMotion = movement.cancel;

    function cancelGalleryDeparture() {
      galleryDeparture?.cancel();
      galleryDeparture = undefined;
      departurePending = false;
    }

    function leaveGallery(point: Point) {
      if (!layer) return;
      const canvas = departureRef.current;
      cancelGalleryDeparture();
      if (canvas && !layer.hidden && layer.style.opacity !== '0') {
        galleryDeparture = playGroundMovement(canvas, image, point, point.x, () => {
          departurePending = false;
          queueUpdate();
        }, () => {}, { kind: 'blink-departure', facing: layer.dataset.direction === 'left' ? 'left' : 'right' });
        departurePending = !!galleryDeparture;
      }
      layer.hidden = true;
      galleryRide = 'blink';
    }

    const resumeAtTop = () => {
      if (!resumeRoute || scrollY > 0 || resumedAtTop) return;
      if (returnScroll === undefined && movement.phase !== 'waiting' && movement.phase !== 'blink') return;
      resumedAtTop = true;
      queueUpdate();
    };

    const handleWheel = (event: WheelEvent) => {
      if (flight?.glide && !reducedMotion.matches && !event.ctrlKey && Math.abs(event.deltaY) > Math.abs(event.deltaX)) {
        const isStep = event.deltaMode !== 0 || Math.abs(event.deltaY) >= 100;
        noteParachuteScrollInput(flight.glide, isStep ? 'wheel-step' : 'pixel-wheel');
      }
      if (!event.ctrlKey && event.deltaY < 0) resumeAtTop();
    };

    const handleTouchMove = (event: TouchEvent) => {
      if (flight?.glide && !reducedMotion.matches && event.touches.length === 1) noteParachuteScrollInput(flight.glide, 'touch');
    };

    const handleScrollKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key !== 'ArrowUp' && event.key !== 'PageUp' && event.key !== 'Home') return;
      const target = event.target;
      if (target instanceof HTMLElement && (target.isContentEditable || target.matches('input, select, textarea'))) return;
      resumeAtTop();
    };

    function setHover(card?: Element, entryX = 0, tile?: Element) {
      if (card === hover?.card && tile === hover?.tile) return;
      if (card !== hover?.card) {
        hover?.card.removeAttribute('data-mascot-hover');
        card?.setAttribute('data-mascot-hover', '');
      }
      hover = card ? { card, tile, entryX } : undefined;
      hoverChanged = true;
      queueUpdate();
    }
    const clearHover = () => setHover();

    function trackHover(event: PointerEvent) {
      if (flight) return;
      if (event.pointerType === 'touch' || !canHover.matches) {
        clearHover();
        return;
      }
      if (!(event.target instanceof Element)) return;

      const target = actor?.contains(event.target)
        ? document.elementsFromPoint(event.clientX, event.clientY).find((element) => element.closest(homeControl))
        : event.target;
      const card = target?.closest(homeControl);
      const tile = target?.closest(homeSurface);
      if (galleryRide && gallery?.contains(card ?? null)) return;
      if (card && grid?.contains(card)) setHover(card, event.clientX, tile ?? undefined);
      else clearHover();
    }

    function leaveViewport(event: PointerEvent) {
      if (!event.relatedTarget) clearHover();
    }

    function touchStart(event: PointerEvent) {
      if (event.pointerType === 'touch') clearHover();
    }

    function hoverDestination(midpoint: Stop, finish: Stop, bounds: DOMRect) {
      if (!hover) return;
      const screenX = (stop: Stop) => bounds.left + stop.point.x + spriteWidth / 2;
      const footY = bounds.top + finish.point.y + footOffset;
      if (footY < 0 || footY >= innerHeight) return;
      const visible = [finish, midpoint].filter((stop) => screenX(stop) >= 0 && screenX(stop) < innerWidth);
      return selectHomeHoverStop(hover, visible, screenX, movement.phase === 'idle' ? currentStop : undefined);
    }

    const parachuteTrack = (stop: Stop) => {
      if (stop.surface.tile === grid || !launchImage.naturalWidth || !parachuteImage.naturalWidth) return;
      const { clientWidth: width, clientHeight: height, scrollHeight } = document.documentElement;
      if (scrollHeight - height - scrollY <= 1) return;
      const tile = stop.surface.tile.getBoundingClientRect();
      const clip = stop.surface.tile.closest('[data-mascot-clip]')?.getBoundingClientRect();
      const edge = visibleParachuteEdge(tile, clip, width, height);
      const { left: x, top: y } = layer.getBoundingClientRect();
      if (edge === undefined || Math.abs(y + footOffset - tile.top) > 2) return;
      return createParachuteTrack({ x, y }, edge, width, height, grid.getBoundingClientRect().right);
    };

    function renderParachute(active: ParachuteFlight, bounds: DOMRect, pageDelta: number, now: number) {
      if (!layer || !parachute) return;
      const elapsed = Math.min(50, now - (active.time ?? now));
      active.time = now;
      active.elapsed += elapsed;
      const cel = !reducedMotion.matches && !active.glide ? parachuteFrame(active.track, active.elapsed) : undefined;
      if (cel) {
        layer.dataset.parachute = 'launch';
        parachute.style.backgroundPosition = `${-cel.column * parachuteCelSize}px ${-cel.row * parachuteCelSize}px`;
        active.point = cel;
        place({ x: Math.round(cel.x - bounds.left), y: Math.round(cel.y - bounds.top) });
        queueUpdate();
        return;
      }
      if (!active.glide) {
        active.glide = createParachuteGlide();
        layer.dataset.parachute = 'hover';
        parachute.style.removeProperty('background-position');
      }
      const { clientWidth, clientHeight } = document.documentElement;
      const area = parachuteGlideArea(active.track.hover.y, bounds.right, clientWidth, clientHeight);
      const glide = reducedMotion.matches ? undefined : stepParachuteGlide(active.glide, area, pageDelta, elapsed);
      const position = glide ?? area.center;
      active.point = position;
      parachute.style.setProperty('--mascot-parachute-tilt', `${glide?.tilt ?? 0}deg`);
      place({ x: position.x - bounds.left, y: position.y - bounds.top });
      if (!reducedMotion.matches) queueUpdate();
    }

    const activate = (event: MouseEvent) => {
      const origin = currentStop;
      if (!origin || galleryRide || flight || layer.hidden || layer.dataset.visible !== 'true' || movement.phase !== 'idle') return;
      const track = parachuteOnClick(() => parachuteTrack(origin));
      if (track) {
        cancelMotion();
        cancelGalleryDeparture();
        hideSpeech();
        clearHover();
        flight = { track, point: track.start, elapsed: 0 };
        layer.dataset.direction = 'right';
        queueUpdate();
        return;
      }
      if (layer.hasAttribute('data-attacking')) return;
      const { point, surface } = origin;
      const replaySpeech = () => {
        clickedConcept = gallery?.contains(surface.tile) ? surface.tile : undefined;
        if (clickedConcept) showSpeech(point, grid.getBoundingClientRect(), null);
        setSpeechReplay((replay) => replay + 1);
        queueUpdate();
      };
      if (Math.random() < mascotAttackChance) {
        censored = true;
        if (!reducedMotion.matches) layer.dataset.attacking = '';
        showSpeech(point, grid.getBoundingClientRect(), null);
        setSpeechReplay((replay) => replay + 1);
        return;
      }
      if (censored) hideSpeech();
      const pointerX = event.detail && point.x > surface.left && point.x < surface.right ? event.clientX : undefined;
      if (surface.tile !== grid && !reducedMotion.matches && dashAndReturn(point, surface, pointerX, () => {
        settle(point);
        replaySpeech();
      })) {
        hideSpeech();
        return;
      }
      replaySpeech();
    };

    const endAttack = (event: AnimationEvent) => {
      if (event.animationName === 'mascot-attack') delete layer.dataset.attacking;
    };

    function update(now: number) {
      frame = 0;
      if (!layer || !grid) return;
      const bounds = grid.getBoundingClientRect();
      const avatarBox = introduction ? avatar?.getBoundingClientRect() : undefined;
      const top = Math.min(bounds.top, avatarBox?.top ?? bounds.top);
      const visible = bounds.bottom > 0 && top < innerHeight && !document.hidden;
      layer.dataset.visible = String(visible);
      const fromScroll = scrollPending && !document.hidden;
      scrollPending = false;
      const pageDelta = scrollY - lastPageY;
      lastPageY = scrollY;
      const layoutChanged = galleryLayoutChanged;
      galleryLayoutChanged = false;
      const scroll = galleryScroll?.read(now);
      const support = movement.activeSurface ?? currentStop?.surface;
      const clip = gallery?.getBoundingClientRect();
      if (!visible || reducedMotion.matches) cancelGalleryDeparture();
      const { scrollHeight, clientHeight } = document.documentElement;
      const scrollLimit = Math.max(0, scrollHeight - clientHeight);
      const position = Math.min(scrollLimit, Math.max(0, scrollY));
      const finishedFlight = !!flight && position >= scrollLimit - 1;
      if (flight && !finishedFlight) {
        if (!document.hidden) renderParachute(flight, bounds, pageDelta, now);
        return;
      }
      let carriedPoint: Point | undefined;
      let reappear = galleryRide === 'blink';
      if (visible && !finishedFlight && !pageDelta && !layoutChanged && !reducedMotion.matches && scroll && clip && clip.top >= 0 && clip.top < innerHeight &&
        (galleryRide || (scroll.delta && support && gallery?.contains(support.tile)))) {
        if (!galleryRide && support) {
          const box = layer.getBoundingClientRect();
          const point = { x: box.left - bounds.left, y: box.top - bounds.top };
          const canRide = !scroll.fast && (movement.phase === 'idle' || movement.phase === 'run' || movement.phase === 'dash');
          cancelMotion();
          hideSpeech(true);
          if (hover && gallery?.contains(hover.card)) clearHover();
          currentStop = { surface: support, edge: 'landing', point };
          if (canRide) {
            galleryRide = { origin: point, offset: scroll.offset - scroll.delta, point };
            settle(point);
          } else leaveGallery(point);
        }
        if (galleryRide && galleryRide !== 'blink' && support) {
          const delta = scroll.offset - galleryRide.offset;
          const tile = support.tile.getBoundingClientRect();
          const x = caseGalleryRideX(galleryRide.origin.x, delta,
            { left: tile.left - bounds.left + delta, right: tile.right - bounds.left + delta },
            { left: Math.max(0, clip.left) - bounds.left, right: Math.min(innerWidth, clip.right) - bounds.left }, spriteWidth);
          if (scroll.fast || x === undefined) leaveGallery(galleryRide.point);
          else {
            galleryRide.point = { x, y: galleryRide.origin.y };
            place(galleryRide.point);
          }
        }
        reappear = galleryRide === 'blink';
        if (galleryRide && galleryRide !== 'blink') carriedPoint = galleryRide.point;
        if (!scroll.settled) {
          if (!scroll.dragging) queueUpdate();
          return;
        }
      }
      if (departurePending) return;
      galleryRide = undefined;

      const routes = surfaces.flatMap((entry) => {
        const { tile, clip, id, chevron } = entry;
        let box = tile.getBoundingClientRect();
        if (clip) {
          const viewport = clip.getBoundingClientRect();
          const left = Math.max(box.left, viewport.left);
          const right = Math.min(box.right, viewport.right);
          if (right - left < spriteWidth) return [];
          box = new DOMRect(left, box.top, right - left, box.height);
        }
        if (!box.width || !box.height) return [];
        const surface = {
          ...readSurface(tile, bounds, box, minDashDistance),
          canDash: tile.getAttribute('data-mascot-surface') === 'screen' && box.width >= 144,
        };
        const center = Math.round((surface.left + surface.right) / 2);
        const midpoint: Stop = { surface, edge: 'midpoint', point: { x: center, y: surface.y } };
        const finishX = chevron
          ? chevron.getBoundingClientRect().left - spriteWidth - chevronClearance
          : box.right - spriteWidth / 2 - sectionEdgeInset;
        const x = id === 'project-preview' ? center : onSurface(Math.round(finishX - bounds.left), surface);
        const finish: Stop = { surface, edge: 'finish', point: { x, y: surface.y } };
        return [{ ...entry, top: box.top, midpoint, finish }];
      }).sort((a, b) => a.top - b.top || a.midpoint.point.x - b.midpoint.point.x);
      const reachedCurrent = currentStop?.edge === 'finish' && movement.phase === 'idle';
      const galleryRoute = homeGalleryWaypoint(routes, currentStop?.surface.tile, reappear);
      const waypoints = routes.filter((route) => !route.clip || route === galleryRoute);
      const lastGalleryFullyVisible = position > 0 && galleryRoute && waypoints.at(-1) === galleryRoute && clip &&
        clip.top >= 0 && clip.bottom <= innerHeight;
      const { cover: scrollRoute, atBottom } = selectHomeRoute(waypoints, innerHeight, position, scrollLimit, currentStop?.surface.tile,
        reachedCurrent);
      const hoveredRoute = hover && (routes.find(({ control, tile }) => control === hover?.card && tile === hover?.tile) ??
        routes.find(({ control }) => control === hover?.card));
      const hoverTarget = hoveredRoute && hoverDestination(hoveredRoute.midpoint, hoveredRoute.finish, bounds);
      const targetRoute = (hoverTarget && hoveredRoute) ?? (lastGalleryFullyVisible ? galleryRoute : scrollRoute);
      const targetChanged = fromScroll || hoverChanged;
      hoverChanged = false;
      if (!targetRoute || !visible) {
        cancelMotion();
        if (avatar && currentStop?.surface.tile === avatar) avatar.dispatchEvent(new Event(mascotTakeoffEvent));
        currentStop = undefined;
        layer.hidden = true;
        hideSpeech(fromScroll);
        return;
      }

      const stops = routes.flatMap(({ midpoint, finish }) => midpoint.point.x === finish.point.x ? [finish] : [midpoint, finish]);
      const { midpoint, finish: coverFinish } = targetRoute;
      const enteringCover = currentStop && (currentStop.surface.tile !== coverFinish.surface.tile ||
        (currentStop.edge === 'midpoint' && movement.phase !== 'idle'));
      let targetFinish = hoverTarget ?? (enteringCover && !reducedMotion.matches && midpoint.point.x !== coverFinish.point.x ? midpoint : coverFinish);
      if (avatar && avatarBox?.width) {
        const surface = readSurface(avatar, bounds, avatarBox, minDashDistance);
        stops.unshift({
          surface, edge: 'start', point: { x: Math.round((surface.left + surface.right) / 2), y: surface.y },
        });
      }

      const coverReached = sameStop(currentStop, coverFinish) && movement.phase === 'idle';
      const coverTopVisible = targetRoute.top >= 0 && targetRoute.top < innerHeight;
      const finishAtFloor = finishedFlight || (!hoverTarget && atBottom && (!coverTopVisible ||
        currentStop?.surface.tile === grid || (!lastGalleryFullyVisible && !reducedMotion.matches && coverReached)));
      if (finishAtFloor || currentStop?.surface.tile === grid) {
        const viewportRight = document.documentElement.clientWidth;
        const rightLimit = viewportRight - spriteWidth - viewportFinishGap;
        const x = Math.floor(Math.max(0, Math.min(bounds.right + viewportFinishGap, rightLimit)) - bounds.left);
        const center = Math.floor(Math.max(0, (viewportRight - spriteWidth) / 2) - bounds.left);
        const floorY = finishAtFloor ? innerHeight : innerHeight + scrollLimit - scrollY;
        const y = Math.floor(floorY - bounds.top - spriteWidth);
        const surface = {
          tile: grid, left: Math.min(center, x), right: Math.max(center, x), y, canDash: true, dashDistance: minDashDistance,
        };
        const landing: Stop = { surface, edge: 'landing', point: { x: center, y } };
        const finish: Stop = { surface, edge: 'finish', point: { x, y } };
        stops.push(landing, finish);
        if (finishAtFloor) {
          const reachedFloor = finishedFlight || (currentStop?.surface.tile === grid &&
            (currentStop.edge === 'finish' || movement.phase === 'idle'));
          targetFinish = reachedFloor ? finish : landing;
        }
      }

      if (finishedFlight && flight) {
        const origin = { x: flight.point.x - bounds.left, y: flight.point.y - bounds.top };
        const departureFrame = parachute && !reducedMotion.matches && layer.dataset.parachute
          ? parachuteDepartureFrame(parachute, layer.dataset.parachute === 'launch' ? launchImage : parachuteImage) : undefined;
        flight = undefined;
        delete layer.dataset.parachute;
        parachute?.style.removeProperty('background-position');
        parachute?.style.removeProperty('--mascot-parachute-tilt');
        currentStop = targetFinish;
        layer.setAttribute('data-viewport-finish', '');
        const park = () => {
          settle(targetFinish.point);
          queueUpdate();
        };
        if (reducedMotion.matches) park();
        else blink(origin, targetFinish.point, park, departureFrame);
        return;
      }

      if (!currentStop) {
        if (!image.complete) return;
        const footY = (stop: Stop) => bounds.top + stop.point.y + footOffset;
        const visibleStops = stops.filter((stop) => footY(stop) >= 0 && footY(stop) <= innerHeight);
        const candidates = visibleStops.length ? visibleStops : stops;
        const distance = (stop: Stop) => Math.abs(innerHeight - footY(stop));
        const start = introduction && !atBottom && !reducedMotion.matches && visibleStops.includes(stops[0]) && stops[0].edge === 'start'
          ? stops[0] : introduction ? targetFinish : candidates.reduce((best, stop) => {
          const delta = distance(stop) - distance(best);
          return delta < 0 || (delta === 0 && stop.point.x > best.point.x) ? stop : best;
        });
        currentStop = start;
        settle(start.point);
        if (resumeRoute) returnScroll = scrollY;
        const reveal = () => {
          settle(start.point);
          queueUpdate();
        };
        if (start.surface.tile === avatar) avatar.dispatchEvent(new Event(mascotAppearanceEvent));
        if (reducedMotion.matches) reveal();
        else movement.appear(start.point, introduction ? 'right' : 'left', reveal);
        return;
      }

      if (reappear) {
        const destination = targetFinish;
        currentStop = destination;
        settle(destination.point);
        if (reducedMotion.matches) queueUpdate();
        else movement.appear(destination.point, layer.dataset.direction === 'left' ? 'left' : 'right', () => {
          settle(destination.point);
          queueUpdate();
        });
        return;
      }

      const currentIndex = stops.findIndex((stop) => sameStop(carriedPoint ? galleryRoute?.finish : currentStop, stop));
      const current = carriedPoint && galleryRoute ? { ...galleryRoute.finish, edge: 'landing' as const, point: carriedPoint }
        : stops[currentIndex] ?? targetFinish;
      const backwards = currentIndex > stops.indexOf(targetFinish) &&
        (!hoverTarget || current.surface.tile !== targetFinish.surface.tile);
      const footY = bounds.top + current.point.y + footOffset;
      const holdReturn = !hoverTarget && currentIndex >= 0 && returnScroll !== undefined && !resumedAtTop &&
        (returnScroll === scrollY || (scrollY > returnScroll && backwards && footY >= 0 && footY <= innerHeight));
      returnScroll = holdReturn ? scrollY : undefined;

      const retarget = targetChanged && movement.phase !== 'idle' && !sameStop(current, targetFinish);
      const toFloor = targetFinish.surface.tile === grid;
      const enteringFloor = toFloor && current.surface.tile !== grid;
      if ((backwards || retarget || enteringFloor) && !holdReturn && !layer.hidden) {
        const start = layer.getBoundingClientRect();
        const origin = { x: start.left - bounds.left, y: start.top - bounds.top };
        const fromAvatar = current.surface.tile === avatar || movement.activeSurface?.tile === avatar;
        cancelMotion();
        currentStop = targetFinish;
        hideSpeech(fromScroll);
        if (fromAvatar) avatar?.dispatchEvent(new Event(mascotTakeoffEvent));
        if (toFloor) layer.setAttribute('data-viewport-finish', '');
        const finish = () => {
          settle(targetFinish.point);
          queueUpdate();
        };
        if (reducedMotion.matches) {
          finish();
        } else if (!backwards && start.bottom > 0 && start.top < innerHeight && layer.style.opacity !== '0') {
          movement.leap(origin, targetFinish.point, finish, { arcAcrossWideGap: true });
        } else {
          blink(origin, targetFinish.point, finish);
        }
        return;
      }

      const activeSurface = movement.activeSurface;
      const updatedSurface = activeSurface && stops.find((stop) => stop.surface.tile === activeSurface.tile)?.surface;
      const surfaceMoved = activeSurface && (!updatedSurface || activeSurface.left !== updatedSurface.left ||
        activeSurface.right !== updatedSurface.right || activeSurface.y !== updatedSurface.y);
      if (movement.phase !== 'idle') {
        if (currentIndex < 0 || current.point.x !== currentStop.point.x ||
          current.point.y !== currentStop.point.y || surfaceMoved || reducedMotion.matches) {
          cancelMotion();
          currentStop = current;
          settle(current.point);
          queueUpdate();
        }
        return;
      }

      currentStop = current;
      place(current.point);
      if (holdReturn) return;
      if (sameStop(current, targetFinish)) {
        introduction = false;
        showSpeech(current.point, bounds, targetRoute.id, fromScroll);
        return;
      }

      currentStop = targetFinish;
      hideSpeech(fromScroll);
      const finish = () => {
        settle(targetFinish.point);
        queueUpdate();
      };
      const fromAvatar = current.surface.tile === avatar;
      if (reducedMotion.matches) {
        if (fromAvatar) avatar.dispatchEvent(new Event(mascotTakeoffEvent));
        finish();
      } else if (current.surface.tile === targetFinish.surface.tile) {
        movement.moveOnSurface(current.point, targetFinish.point.x, current.surface, finish);
      } else {
        travel(current, targetFinish, true, finish, fromAvatar || !!hoverTarget,
          fromAvatar ? () => avatar.dispatchEvent(new Event(mascotTakeoffEvent)) : undefined);
      }
    }

    function queueUpdate() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    const onScroll = () => {
      scrollPending = true;
      queueUpdate();
    };

    const resize = new ResizeObserver(() => {
      galleryLayoutChanged = true;
      galleryScroll?.measure();
      queueUpdate();
    });
    const layoutChanges = new MutationObserver(queueUpdate);
    resize.observe(grid);
    for (const { tile } of surfaces) resize.observe(tile);
    for (const group of new Set(surfaces.map(({ group }) => group))) {
      resize.observe(group);
      layoutChanges.observe(group, {
        attributes: true,
        attributeFilter: ['class', 'style', 'hidden', 'data-dragging'],
        subtree: true,
      });
    }
    grid.addEventListener('scroll', onScroll, { capture: true, passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('wheel', handleWheel, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('keydown', handleScrollKey);
    window.addEventListener('resize', queueUpdate);
    window.addEventListener('blur', clearHover);
    document.addEventListener('pointerover', trackHover, { passive: true });
    document.addEventListener('pointermove', trackHover, { passive: true });
    document.addEventListener('pointerout', leaveViewport, { passive: true });
    document.addEventListener('pointerdown', touchStart, { passive: true });
    canHover.addEventListener('change', clearHover);
    actor.addEventListener('click', activate);
    actor.addEventListener('animationend', endAttack);
    actor.addEventListener('animationcancel', endAttack);
    reducedMotion.addEventListener('change', queueUpdate);
    document.addEventListener('visibilitychange', queueUpdate);
    image.addEventListener('load', queueUpdate);
    image.addEventListener('error', queueUpdate);
    image.src = rider;
    queueUpdate();

    return () => {
      hover?.card.removeAttribute('data-mascot-hover');
      cancelMotion();
      cancelGalleryDeparture();
      cancelAnimationFrame(frame);
      resize.disconnect();
      layoutChanges.disconnect();
      grid.removeEventListener('scroll', onScroll, true);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('keydown', handleScrollKey);
      window.removeEventListener('resize', queueUpdate);
      window.removeEventListener('blur', clearHover);
      document.removeEventListener('pointerover', trackHover);
      document.removeEventListener('pointermove', trackHover);
      document.removeEventListener('pointerout', leaveViewport);
      document.removeEventListener('pointerdown', touchStart);
      canHover.removeEventListener('change', clearHover);
      actor.removeEventListener('click', activate);
      actor.removeEventListener('animationend', endAttack);
      actor.removeEventListener('animationcancel', endAttack);
      reducedMotion.removeEventListener('change', queueUpdate);
      document.removeEventListener('visibilitychange', queueUpdate);
      image.removeEventListener('load', queueUpdate);
      image.removeEventListener('error', queueUpdate);
    };
  }, [resumeRoute, results, interrupt]);

  return (
    <>
      <canvas className="mascot__movement" ref={effectsRef} aria-hidden="true" hidden />
      <canvas className="mascot__movement" ref={departureRef} aria-hidden="true" hidden />
      <span className="mascot__fx mascot__takeoff" ref={takeoffRef} aria-hidden="true" style={{ backgroundImage: `url(${takeoff})` }} />
      <div className="mascot" ref={root} hidden>
        <button type="button" className="mascot__actor" ref={actorRef} aria-label="Рывок маскота">
          <span className="mascot__facing" aria-hidden="true">
            <span className="mascot__sprite" />
            <span className="mascot__parachute" ref={parachuteRef} />
            <span className="mascot__fx mascot__impact" style={{ backgroundImage: `url(${impact})` }} />
          </span>
        </button>
        {interruption}
      </div>
      {!interruption && speech && <MascotSpeech key={`${speech.message}:${speechReplay}`} message={speech.message}
        position={speech} bubbleRef={bubbleRef} mascotRef={root} onClose={speech.onClose} />}
      <p className="mascot-speech__transcript" role="status">{interruption ? mascotAttackMessage : speech?.message}</p>
    </>
  );
}

export function ViewportMascot({ actorRef: actor }: { actorRef: RefObject<HTMLSpanElement | null> }) {
  const effects = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const layer = actor.current;
    const canvas = effects.current;
    const stage = canvas?.parentElement;
    if (!layer || !canvas || !stage) return;

    const image = new Image();
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    let entrance: ReturnType<typeof playGroundMovement>;
    let started = false;
    let frame = 0;

    const reveal = () => {
      layer.style.opacity = '1';
      layer.dataset.pose = 'idle';
    };

    const appear = () => {
      if (started || document.hidden || !image.complete) return;
      started = true;
      if (reducedMotion.matches) {
        reveal();
        return;
      }
      const { offsetLeft: x, offsetTop: y } = layer;
      entrance = playGroundMovement(canvas, image, { x, y }, x, (_, opacity) => {
        layer.style.opacity = String(opacity);
      }, reveal, { kind: 'blink-arrival', facing: 'left' });
      if (!entrance) reveal();
    };

    const updateVisibility = () => {
      layer.dataset.visible = String(!document.hidden);
      if (!document.hidden) {
        queueAppear();
      } else if (started) {
        entrance?.cancel();
        reveal();
      }
    };

    function queueAppear() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(appear);
    }

    image.addEventListener('load', queueAppear);
    image.addEventListener('error', queueAppear);
    document.addEventListener('visibilitychange', updateVisibility);
    image.src = rider;
    queueAppear();

    return () => {
      entrance?.cancel();
      cancelAnimationFrame(frame);
      image.removeEventListener('load', queueAppear);
      image.removeEventListener('error', queueAppear);
      document.removeEventListener('visibilitychange', updateVisibility);
    };
  }, [actor]);

  return (
    <div className="mascot-viewport">
      <canvas className="mascot__movement" ref={effects} aria-hidden="true" hidden />
      <span className="mascot mascot-viewport__actor" aria-hidden="true" data-pose="blink" data-visible="true" data-direction="left" ref={actor}>
        <span className="mascot__facing">
          <span className="mascot__sprite" />
        </span>
      </span>
    </div>
  );
}
