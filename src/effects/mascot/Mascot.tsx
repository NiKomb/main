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
import { caseCrossingRoute, sameStop, selectHomeHoverStop, selectHomeRoute } from './case-route';
import { clearParachuteFrame, createParachuteFlight, createParachuteGlide, createParachuteTrack, createParachuteTrigger,
  noteParachuteScrollInput, paintParachuteFrame, parachuteDepartureFrame, pauseParachuteFlight, readParachuteViewport,
  updateParachuteFlight, visibleParachuteEdge, type ParachuteFlight } from './parachute-flight';
import { speechPosition, type SpeechPosition } from './speech-position';
import { useSpeechInterruption } from './use-speech-interruption';
import './mascot.css';

const viewportFinishGap = 12;
const homeCrossingLimits = { maxRise: 600, maxGap: 600 };
const chevronFinishOffset = 2;
const homeSurface = '[data-mascot-surface="sign"]';
const homeControl = '.case-tile > .tile-layout--sign, .home-concepts';

export function Mascot({ resumeRoute, results }: { resumeRoute: boolean; results: Readonly<Partial<Record<string, string>>> }) {
  const root = useRef<HTMLDivElement>(null);
  const actorRef = useRef<HTMLButtonElement>(null);
  const effectsRef = useRef<HTMLCanvasElement>(null);
  const parachuteRef = useRef<HTMLSpanElement>(null);
  const takeoffRef = useRef<HTMLSpanElement>(null);
  const [speech, setSpeech] = useState<(SpeechPosition & { message: string; onClose?: () => void }) | null>(null);
  const [speechReplay, setSpeechReplay] = useState(0);
  const { bubbleRef, captureInterruption, interruption } = useSpeechInterruption();

  useEffect(() => {
    const layer = root.current;
    const grid = layer?.parentElement;
    const actor = actorRef.current;
    const parachute = parachuteRef.current;
    if (!layer || !grid || !actor || !parachute) return;

    const main = grid.closest('main');
    const avatar = main?.querySelector('.portfolio-avatar');
    const concepts = grid.querySelector('.home-concepts');
    const speechObstacles = Array.from((main ?? grid).querySelectorAll(
      '.portfolio-avatar, .portfolio-profile-section > *, .portfolio-socials .icon-tile, ' +
      '.case-sign-heading > *, .case-sign-arrow, .case-cover',
    ));
    const surfaces = Array.from(grid.querySelectorAll(homeSurface), (tile) => {
      const project = tile.closest('.case-tile');
      return {
        tile,
        group: project ?? tile,
        control: tile.closest(homeControl),
        id: project?.getAttribute('data-section-id') ?? null,
        chevron: project?.querySelector('.case-sign-arrow'),
        waypoint: true,
      };
    });

    const image = new Image();
    const launchImage = new Image();
    const parachuteImage = new Image();
    launchImage.src = riderParachuteLaunch;
    parachuteImage.src = riderParachute;
    const parachuteOnClick = createParachuteTrigger();
    const movement = createMascotMovement(layer, effectsRef.current, takeoffRef.current, image);
    const { place, blink, dashAndReturn } = movement;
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
    let flight: ParachuteFlight | undefined;
    let leavingParking = false;
    let lastScrollY = scrollY;
    let deferredScroll = false;
    let revealCensor: (() => void) | undefined;
    let pointer: Point | undefined;
    let pointedCard: Element | undefined;
    let pendingHover: { card: Element; entryX: number } | undefined;
    let hoverStop: Stop | undefined;

    const settle = (point: Point) => {
      movement.settle(point);
      layer.toggleAttribute('data-viewport-finish', currentStop?.surface.tile === grid);
    };

    function showPendingCensor() {
      if (!revealCensor || deferredScroll || scrollY !== lastScrollY) return;
      if (!reducedMotion.matches) revealCensor();
      revealCensor = undefined;
    }

    const finishAttackComment = () => {
      censored = false;
    };

    function showSpeech(point: Point, bounds: DOMRect, sectionId: string | null) {
      const anchor = { x: point.x + spriteWidth / 2, top: point.y, bottom: point.y + footOffset };
      const position = speechPosition(anchor, bounds, innerHeight, narrow.matches);
      const message = censored ? mascotAttackMessage : sectionId ? results[sectionId]
        : clickedConcept && clickedConcept === currentStop?.surface.tile ? '...' : undefined;
      const onClose = censored ? finishAttackComment : undefined;
      const next = message && position ? { ...position, message, onClose, avoidContent: speechObstacles } : null;
      setSpeech((current) => current && next && current.message === next.message && current.y === next.y &&
        current.alignment === next.alignment && current.above === next.above && current.onClose === next.onClose ? current : next);
    }

    const hideSpeech = () => {
      censored = false;
      clickedConcept = undefined;
      delete layer.dataset.attacking;
      setSpeech(null);
    };

    const cancelMotion = movement.cancel;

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

    function setPointedCard(card?: Element) {
      if (card === pointedCard) return;
      pointedCard?.removeAttribute('data-mascot-hover');
      card?.setAttribute('data-mascot-hover', '');
      pointedCard = card;
    }

    function cardAtPointer() {
      if (!pointer || !grid) return;
      const [front, ...behind] = document.elementsFromPoint(pointer.x, pointer.y);
      const target = actor?.contains(front) ? behind.find((element) => element.closest(homeControl)) : front;
      const card = target?.closest(homeControl);
      if (card && grid.contains(card)) return card;
    }

    function clearPointer() {
      pointer = undefined;
      setPointedCard();
    }

    function trackHover(event: PointerEvent) {
      if (event.pointerType === 'touch' || !canHover.matches) {
        clearPointer();
        return;
      }
      if (pointer?.x === event.clientX && pointer.y === event.clientY) return;
      pointer = { x: event.clientX, y: event.clientY };

      const card = cardAtPointer();
      if (card === pointedCard) return;
      setPointedCard(card);
      if (card && !flight && currentStop?.surface.tile !== grid) {
        pendingHover = { card, entryX: event.clientX };
        queueUpdate();
      }
    }

    function leaveViewport(event: PointerEvent) {
      if (!event.relatedTarget) clearPointer();
    }

    function touchStart(event: PointerEvent) {
      if (event.pointerType === 'touch') clearPointer();
    }

    function hoverDestination(entryX: number, stops: readonly Stop[], bounds: DOMRect) {
      const screenX = (stop: Stop) => bounds.left + stop.point.x + spriteWidth / 2;
      const visible = stops.filter((stop) => {
        const x = screenX(stop);
        const footY = bounds.top + stop.point.y + footOffset;
        return x >= 0 && x < innerWidth && footY >= 0 && footY < innerHeight;
      });
      return selectHomeHoverStop(entryX, visible, screenX);
    }

    const parachuteTrack = (stop: Stop) => {
      if (!surfaces.some(({ tile }) => tile === stop.surface.tile) ||
        !launchImage.naturalWidth || !parachuteImage.naturalWidth) return;
      const bounds = grid.getBoundingClientRect();
      const { width, height, remaining } = readParachuteViewport(bounds.right);
      if (remaining <= 1) return;
      const tile = stop.surface.tile.getBoundingClientRect();
      const { left: x, top: y } = layer.getBoundingClientRect();
      const edge = visibleParachuteEdge(tile, undefined, width, height, x + spriteWidth / 2);
      if (edge === undefined || Math.abs(y - bounds.top - stop.surface.y) > 2) return;
      return createParachuteTrack({ x, y }, edge, width, height, bounds.right);
    };

    const activate = (event: MouseEvent) => {
      const origin = currentStop;
      if (!origin || flight || layer.hidden || layer.dataset.visible !== 'true' || movement.phase !== 'idle') return;
      const track = parachuteOnClick(() => parachuteTrack(origin));
      if (track) {
        cancelMotion();
        hideSpeech();
        pendingHover = undefined;
        hoverStop = undefined;
        flight = createParachuteFlight(track, scrollY);
        layer.dataset.direction = 'right';
        queueUpdate();
        return;
      }
      if (layer.hasAttribute('data-attacking')) return;
      const { point, surface } = origin;
      const replaySpeech = () => {
        clickedConcept = concepts?.contains(surface.tile) ? surface.tile : undefined;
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
      if (event.animationName !== 'mascot-attack') return;
      delete layer.dataset.attacking;
      if (deferredScroll) queueUpdate();
    };

    function update(now: number) {
      frame = 0;
      if (!layer || !grid || !parachute) return;
      const bounds = grid.getBoundingClientRect();
      const avatarBox = introduction ? avatar?.getBoundingClientRect() : undefined;
      const top = Math.min(bounds.top, avatarBox?.top ?? bounds.top);
      const visible = !document.hidden && (!!flight || (bounds.bottom > 0 && top < innerHeight));
      layer.dataset.visible = String(visible);
      const scrollingUp = scrollY < lastScrollY;
      const scrolled = scrollY !== lastScrollY && !document.hidden;
      if (!document.hidden) lastScrollY = scrollY;
      const wasHovering = !!hoverStop;
      const hoverEntry = scrolled || deferredScroll ? undefined : pendingHover;
      pendingHover = undefined;
      if (scrolled) {
        hoverStop = undefined;
        setPointedCard(cardAtPointer());
      }
      let flightLanding: Point | undefined;
      if (flight) {
        const viewport = readParachuteViewport(bounds.right);
        if (document.hidden) {
          pauseParachuteFlight(flight, viewport.scrollTop);
          return;
        }
        const animation = updateParachuteFlight(flight, now, viewport, reducedMotion.matches);
        paintParachuteFrame(layer, parachute, animation);
        place(animation.point);
        if (!animation.landing) {
          if (!reducedMotion.matches) queueUpdate();
          return;
        }
        flightLanding = animation.point;
      }
      const { scrollHeight, clientHeight } = document.documentElement;
      const scrollLimit = Math.max(0, scrollHeight - clientHeight);
      const position = Math.min(scrollLimit, Math.max(0, scrollY));
      const atPageBottom = scrollLimit > 0 && position > 0 && position >= scrollLimit - 1;
      const onFloor = currentStop?.surface.tile === grid;
      if (atPageBottom) leavingParking = false;
      else if (onFloor && scrolled && scrollingUp) leavingParking = true;
      const finishedFlight = flightLanding !== undefined;
      if (deferredScroll && document.hidden) return;
      if ((scrolled || deferredScroll) && currentStop && !finishedFlight && !reducedMotion.matches &&
        (movement.phase !== 'idle' || layer.hasAttribute('data-attacking'))) {
        deferredScroll = true;
        return;
      }
      const blinkAfterScroll = deferredScroll;
      deferredScroll = false;
      const fromScroll = scrolled || blinkAfterScroll;
      const routes = surfaces.flatMap((entry) => {
        const { tile, chevron } = entry;
        const box = tile.getBoundingClientRect();
        if (!box.width || !box.height) return [];
        const surface = readSurface(tile, bounds, box, minDashDistance);
        surface.left = Math.round(box.left - bounds.left - spriteWidth / 2);
        // Leave room for the whole sprite at the top of the document.
        surface.y = Math.max(surface.y, Math.ceil(-bounds.top - scrollY));
        surface.canDash = box.width >= 144;
        const landing: Stop = { surface, edge: 'landing', point: { x: surface.left, y: surface.y } };
        const finishCenter = chevron ? chevron.getBoundingClientRect().left + chevronFinishOffset : box.right - sectionEdgeInset;
        const x = onSurface(Math.round(finishCenter - bounds.left - spriteWidth / 2), surface);
        const finish: Stop = { surface, edge: 'finish', point: { x, y: surface.y } };
        const stops = x === surface.left ? [finish] : [landing, finish];
        const center = Math.round(box.left + box.width / 2 - bounds.left - spriteWidth / 2);
        if (center > surface.left && center < x) {
          stops.splice(1, 0, { surface, edge: 'midpoint', point: { x: center, y: surface.y } });
        }
        return [{ ...entry, top: box.top, landing: stops[0], finish, stops }];
      }).sort((a, b) => a.top - b.top || a.landing.point.x - b.landing.point.x);
      const reachedCurrent = currentStop?.edge === 'finish' && movement.phase === 'idle';
      const { cover: scrollRoute, atBottom } = selectHomeRoute(routes, innerHeight, position, scrollLimit, currentStop?.surface.tile,
        reachedCurrent || blinkAfterScroll || (scrolled && wasHovering));
      const enteredRoute = hoverEntry && !atPageBottom && !onFloor && !finishedFlight
        ? routes.find(({ control }) => control === hoverEntry.card) : undefined;
      const newHoverStop = hoverEntry && enteredRoute && hoverDestination(hoverEntry.entryX, enteredRoute.stops, bounds);
      if (newHoverStop) hoverStop = newHoverStop;

      const selectedHover = hoverStop;
      const targetRoute = selectedHover ? routes.find(({ tile }) => tile === selectedHover.surface.tile) : scrollRoute;
      const hoverTarget = selectedHover && targetRoute &&
        (targetRoute.stops.find((stop) => sameStop(stop, selectedHover)) ?? targetRoute.finish);
      const targetChanged = fromScroll || !!newHoverStop;
      const stops = routes.flatMap((route) => route.stops);
      const signFinish = targetRoute?.finish;
      const enteringSign = currentStop && (currentStop.surface.tile !== signFinish?.surface.tile ||
        (currentStop.edge === 'landing' && movement.phase !== 'idle'));
      let targetFinish = hoverTarget ?? (enteringSign && !reducedMotion.matches ? targetRoute?.landing : signFinish);
      if (avatar && avatarBox?.width) {
        const surface = readSurface(avatar, bounds, avatarBox, minDashDistance);
        stops.unshift({
          surface, edge: 'start', point: { x: Math.round((surface.left + surface.right) / 2), y: surface.y },
        });
      }

      const signTopVisible = !!targetRoute && targetRoute.top >= 0 && targetRoute.top < innerHeight;
      const reachedLastSign = reachedCurrent && signFinish && sameStop(currentStop, signFinish);
      const finishAtFloor = finishedFlight || (onFloor && (!leavingParking || !signTopVisible || !visible)) ||
        (!hoverStop && atBottom && (!signTopVisible || reachedLastSign));
      if (finishAtFloor || onFloor) {
        const viewportRight = document.documentElement.clientWidth;
        const rightLimit = viewportRight - spriteWidth - viewportFinishGap;
        const x = Math.floor(Math.max(0, Math.min(bounds.right + viewportFinishGap, rightLimit)) - bounds.left);
        const center = Math.floor(Math.max(0, (viewportRight - spriteWidth) / 2) - bounds.left);
        const y = Math.floor(innerHeight - bounds.top - spriteWidth);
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
      if (fromScroll && currentStop && targetFinish && !sameStop(currentStop, targetFinish) && !reducedMotion.matches) {
        revealCensor ??= captureInterruption();
      }
      const blinkToTarget = blinkAfterScroll || !!revealCensor;
      if (blinkToTarget && !finishAtFloor && signFinish) targetFinish = signFinish;

      if (document.hidden && onFloor) return;
      if (!targetFinish || (!visible && !finishAtFloor)) {
        cancelMotion();
        if (avatar && currentStop?.surface.tile === avatar) avatar.dispatchEvent(new Event(mascotTakeoffEvent));
        revealCensor = undefined;
        currentStop = undefined;
        layer.hidden = true;
        hideSpeech();
        return;
      }

      if (finishAtFloor) layer.dataset.visible = 'true';

      if (flightLanding) {
        const landing = targetFinish;
        const origin = { x: flightLanding.x - bounds.left, y: flightLanding.y - bounds.top };
        const departureFrame = reducedMotion.matches ? undefined : parachuteDepartureFrame(parachute, parachuteImage);
        flight = undefined;
        clearParachuteFrame(layer, parachute);
        currentStop = targetFinish;
        layer.setAttribute('data-viewport-finish', '');
        const park = () => {
          settle(landing.point);
          queueUpdate();
        };
        if (reducedMotion.matches) park();
        else blink(origin, landing.point, park, departureFrame);
        return;
      }

      if (!currentStop) {
        if (!image.complete) return;
        const footY = (stop: Stop) => bounds.top + stop.point.y + footOffset;
        const visibleStops = stops.filter((stop) => footY(stop) >= 0 && footY(stop) <= innerHeight);
        const candidates = visibleStops.length ? visibleStops : stops;
        const distance = (stop: Stop) => Math.abs(innerHeight - footY(stop));
        const start = hoverTarget ?? (introduction && !atBottom && !reducedMotion.matches && visibleStops.includes(stops[0]) && stops[0].edge === 'start'
          ? stops[0] : introduction ? targetFinish : candidates.reduce((best, stop) => {
          const delta = distance(stop) - distance(best);
          return delta < 0 || (delta === 0 && stop.point.x > best.point.x) ? stop : best;
        }));
        currentStop = start;
        settle(start.point);
        if (resumeRoute) returnScroll = scrollY;
        const reveal = () => {
          settle(start.point);
          queueUpdate();
        };
        if (start.surface.tile === avatar) avatar.dispatchEvent(new Event(mascotAppearanceEvent));
        if (reducedMotion.matches) queueUpdate();
        else movement.appear(start.point, introduction ? 'right' : 'left', reveal);
        return;
      }

      const currentIndex = stops.findIndex((stop) => sameStop(currentStop, stop));
      const current = stops[currentIndex] ?? targetFinish;
      const backwards = currentIndex > stops.indexOf(targetFinish);
      const footY = bounds.top + current.point.y + footOffset;
      const holdReturn = !blinkToTarget && !hoverTarget && currentIndex >= 0 && returnScroll !== undefined && !resumedAtTop &&
        (returnScroll === scrollY || (scrollY > returnScroll && backwards && footY >= 0 && footY <= innerHeight));
      returnScroll = holdReturn ? scrollY : undefined;

      const retarget = targetChanged && movement.phase !== 'idle' && !sameStop(currentStop, targetFinish);
      const changingSurface = currentStop.surface.tile !== targetFinish.surface.tile;
      const crossesFloor = currentStop.surface.tile === grid || targetFinish.surface.tile === grid;
      const noMeasuredSource = currentIndex < 0;
      const deferredTransition = blinkToTarget && !sameStop(currentStop, targetFinish);
      if (!holdReturn && (deferredTransition || retarget || (changingSurface && (crossesFloor || noMeasuredSource)))) {
        const start = layer.getBoundingClientRect();
        const leavingFloor = onFloor && !finishAtFloor && movement.phase === 'idle';
        const origin = leavingFloor ? current.point : { x: start.left - bounds.left, y: start.top - bounds.top };
        const startVisible = !layer.hidden && start.bottom > 0 && start.top < innerHeight &&
          (layer.style.opacity !== '0' || movement.phase === 'dash');
        const fromAvatar = currentStop.surface.tile === avatar || movement.activeSurface?.tile === avatar;
        const source = movement.activeSurface ?? currentStop.surface;
        const crossing = caseCrossingRoute(source, targetFinish.surface, origin.x, innerHeight, homeCrossingLimits);
        cancelMotion();
        currentStop = targetFinish;
        hideSpeech();
        if (fromAvatar) avatar?.dispatchEvent(new Event(mascotTakeoffEvent));
        const finish = () => {
          settle(targetFinish.point);
          showPendingCensor();
          queueUpdate();
        };
        if (reducedMotion.matches) finish();
        else if (deferredTransition) blink(origin, targetFinish.point, finish);
        else if (leavingFloor || startVisible || (fromScroll && currentIndex >= 0 && !backwards)) {
          if (crossesFloor || !changingSurface || crossing) movement.leap(origin, targetFinish.point, finish, { arcAcrossWideGap: true });
          else blink(origin, targetFinish.point, finish);
        } else {
          settle(targetFinish.point);
          movement.appear(targetFinish.point, origin.x > targetFinish.point.x ? 'left' : 'right', finish);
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
        showPendingCensor();
        showSpeech(current.point, bounds, targetRoute?.id ?? null);
        return;
      }

      const crossing = changingSurface && !reducedMotion.matches
        ? caseCrossingRoute(current.surface, targetFinish.surface, current.point.x, innerHeight, homeCrossingLimits)
        : undefined;
      const destination = crossing && !hoverTarget && targetFinish.edge === 'landing'
        ? signFinish ?? targetFinish : targetFinish;
      currentStop = destination;
      hideSpeech();
      const finish = () => {
        settle(destination.point);
        queueUpdate();
      };
      const fromAvatar = current.surface.tile === avatar;
      if (reducedMotion.matches) {
        if (fromAvatar) avatar.dispatchEvent(new Event(mascotTakeoffEvent));
        finish();
      } else if (!changingSurface) {
        movement.moveOnSurface(current.point, destination.point.x, current.surface, finish);
      } else {
        const onTakeoff = fromAvatar ? () => avatar.dispatchEvent(new Event(mascotTakeoffEvent)) : undefined;
        if (crossing) {
          movement.crossBetween(current, destination, crossing, finish, { carryGap: homeCrossingLimits.maxGap, onTakeoff });
        } else {
          onTakeoff?.();
          blink(current.point, destination.point, finish);
        }
      }
    }

    function queueUpdate() {
      if (!frame) frame = requestAnimationFrame(update);
    }

    const onMotionChange = () => {
      if (flight?.glide) {
        flight.glide = createParachuteGlide();
        flight.lastTime = undefined;
      }
      queueUpdate();
    };

    const resize = new ResizeObserver(queueUpdate);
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
    window.addEventListener('scroll', queueUpdate, { passive: true });
    window.addEventListener('wheel', handleWheel, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('keydown', handleScrollKey);
    window.addEventListener('resize', queueUpdate);
    window.addEventListener('blur', clearPointer);
    document.addEventListener('pointermove', trackHover, { passive: true });
    document.addEventListener('pointerout', leaveViewport, { passive: true });
    document.addEventListener('pointerdown', touchStart, { passive: true });
    canHover.addEventListener('change', clearPointer);
    actor.addEventListener('click', activate);
    actor.addEventListener('animationend', endAttack);
    actor.addEventListener('animationcancel', endAttack);
    reducedMotion.addEventListener('change', onMotionChange);
    document.addEventListener('visibilitychange', queueUpdate);
    image.addEventListener('load', queueUpdate);
    image.addEventListener('error', queueUpdate);
    image.src = rider;
    queueUpdate();

    return () => {
      clearPointer();
      clearParachuteFrame(layer, parachute);
      cancelMotion();
      cancelAnimationFrame(frame);
      resize.disconnect();
      layoutChanges.disconnect();
      window.removeEventListener('scroll', queueUpdate);
      window.removeEventListener('wheel', handleWheel);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('keydown', handleScrollKey);
      window.removeEventListener('resize', queueUpdate);
      window.removeEventListener('blur', clearPointer);
      document.removeEventListener('pointermove', trackHover);
      document.removeEventListener('pointerout', leaveViewport);
      document.removeEventListener('pointerdown', touchStart);
      canHover.removeEventListener('change', clearPointer);
      actor.removeEventListener('click', activate);
      actor.removeEventListener('animationend', endAttack);
      actor.removeEventListener('animationcancel', endAttack);
      reducedMotion.removeEventListener('change', onMotionChange);
      document.removeEventListener('visibilitychange', queueUpdate);
      image.removeEventListener('load', queueUpdate);
      image.removeEventListener('error', queueUpdate);
    };
  }, [resumeRoute, results, captureInterruption]);

  return (
    <>
      <canvas className="mascot__movement" ref={effectsRef} aria-hidden="true" hidden />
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
