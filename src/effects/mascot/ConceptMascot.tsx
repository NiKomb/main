import { useEffect, useRef } from 'react';
import rider from './rider.png';
import { playGroundMovement } from './ground-movement';
import { spriteWidth } from './mascot-movement';

export function ConceptMascot() {
  const sceneRef = useRef<HTMLSpanElement>(null);
  const stageRef = useRef<HTMLSpanElement>(null);
  const actorRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const elements = { scene: sceneRef.current, stage: stageRef.current, actor: actorRef.current, canvas: canvasRef.current };
    if (!elements.scene || !elements.stage || !elements.actor || !elements.canvas) return;
    const { scene, stage, actor, canvas } = elements;

    const image = new Image();
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;
    let run: Animation | undefined;
    let blink: ReturnType<typeof playGroundMovement>;
    let phaseTimer = 0;

    function stop() {
      window.clearTimeout(phaseTimer);
      if (run) {
        run.onfinish = null;
        run.cancel();
      }
      blink?.cancel();
    }

    function update() {
      stop();
      const { clientWidth: width, clientHeight: height } = scene;
      if (!width || !height) return;

      const scale = Math.min(1.5, width / (spriteWidth + 24), height / spriteWidth);
      const left = 2;
      const right = Math.floor(width / scale) - spriteWidth - left;
      const y = (height / scale - spriteWidth) / 2;
      const position = (x: number) => `translate(${x}px, ${y}px)`;
      const place = (x: number, opacity: number) => {
        actor.style.transform = position(x);
        actor.style.opacity = String(opacity);
      };

      Object.assign(stage.style, { width: `${width / scale}px`, height: `${height / scale}px`, transform: `scale(${scale})` });
      actor.dataset.pose = 'idle';
      place((left + right) / 2, 1);
      if (!visible || document.hidden || reducedMotion.matches || !image.naturalWidth || !actor.animate) return;

      function startBlink() {
        actor.dataset.pose = 'blink';
        blink = playGroundMovement(canvas, image, { x: right, y }, left, place, () => {
          actor.dataset.pose = 'idle';
          phaseTimer = window.setTimeout(startRun, 550);
        }, { kind: 'blink', facing: 'right' });
        if (!blink) actor.dataset.pose = 'idle';
      }

      function startRun() {
        actor.dataset.pose = 'run';
        place(right, 1);
        run = actor.animate([{ transform: position(left) }, { transform: position(right) }], { duration: 960 });
        run.onfinish = () => {
          actor.dataset.pose = 'wait';
          phaseTimer = window.setTimeout(startBlink, 1000);
        };
      }

      startRun();
    }

    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= .15;
      update();
    }, { threshold: .15 });
    const resize = new ResizeObserver(update);
    intersection.observe(scene);
    resize.observe(scene);
    image.addEventListener('load', update);
    document.addEventListener('visibilitychange', update);
    reducedMotion.addEventListener('change', update);
    image.src = rider;
    update();

    return () => {
      stop();
      intersection.disconnect();
      resize.disconnect();
      image.removeEventListener('load', update);
      document.removeEventListener('visibilitychange', update);
      reducedMotion.removeEventListener('change', update);
    };
  }, []);

  return (
    <span className="concept-mascot" ref={sceneRef} aria-hidden="true">
      <span className="concept-mascot__stage" ref={stageRef}>
        <span className="mascot" ref={actorRef} data-pose="idle">
          <span className="mascot__sprite" />
        </span>
        <canvas className="mascot__movement" ref={canvasRef} hidden />
      </span>
    </span>
  );
}
