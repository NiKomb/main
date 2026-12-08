import { Fragment, useEffect, useEffectEvent, useRef, useState, type CSSProperties, type ReactNode, type Ref, type RefObject, type TouchEvent } from 'react';
import { createPortal, flushSync } from 'react-dom';
import { CaseContents, type CaseContentsItem } from '../components/CaseContents';
import { CaseCoverGallery } from '../components/CaseCoverGallery';
import { ContactButtons } from '../components/ContactButtons';
import { GridIcon } from '../components/GridIcon';
import { ScrollGallery } from '../components/ScrollGallery';
import { connectCoverPlayback } from '../components/cover-playback';
import { iconTilePress } from '../components/icon-tile-press';
import { adjacentSlide, isMediaDoubleTap, mediaScrollPosition, slidesInGallery, type MediaTap } from '../components/media-navigation';
import { renderCaseText } from '../components/renderCaseText';
import { dnsCase, dnsContents, dnsMascotComments } from '../data/dnsCase';
import { projectResults } from '../data/projectResults';
import { projects, type PreviewMaskRegion, type Project, type ProjectImage } from '../data/projects';
import dnsZoomArrow from '../data/screens/dns-zoom-arrow.png';
import financePreview from '../data/screens/portfolio-finance-preview.webp';
import { site } from '../data/site';
import { viCase, viContents, viMascotComments } from '../data/vseinstrumentiCase';
import { ComparisonDivider } from '../effects/comparison-divider/ComparisonDivider';
import { createComparisonPosition } from '../effects/comparison-divider/use-comparison-position';
import { trackGalleryIconScale } from '../effects/gallery-slide/icons';
import { replaceGallerySlide } from '../effects/gallery-slide/transition';
import { Mascot, ViewportMascot } from '../effects/mascot/Mascot';
import { CaseMascot } from '../effects/mascot/CaseMascot';
import { createFlight } from '../effects/shared-cover/flight';
import { DnsCase } from './DnsCase';
import { VseinstrumentiCase } from './VseinstrumentiCase';
import '../effects/case-pixels/case-pixels.css';
import '../effects/gallery-slide/transition.css';

const previewCase: Project = {
  id: 'preview',
  title: 'Объединил дела и задания на главной',
  summary: 'Рабочие дела и задания по знакомству с банком в одном разделе',
  links: [],
};
const cases: readonly Project[] = [...projects, previewCase];
const caseCardTitles: Partial<Record<string, string>> = {
  dns: dnsCase.title,
  vseinstrumenti: viCase.title,
};
const resizeScreensOnZoom = '[data-portrait-preview], [data-preview-crop], :has(> .case-cover-strip)';
const mobileViewerQuery = '(width < 560px)';

function readCase() {
  const id = window.location.hash.slice(6);
  return window.location.hash.startsWith('#case-') && cases.some((item) => item.id === id) ? id : null;
}

function headingAlignment(heading: HTMLElement) {
  const style = getComputedStyle(heading);
  return {
    offset: parseFloat(style.scrollMarginTop),
    anchor: parseFloat(style.getPropertyValue('--dns-case-heading-anchor')),
  };
}

function previewMask(image: ProjectImage, regions?: readonly PreviewMaskRegion[]) {
  if (!regions?.length) return;
  const shapes = regions.map(({ left, top, width, height, radius = 0 }) =>
    `<rect x="${left}" y="${top}" width="${width}" height="${height}" rx="${radius}"/>`).join('');
  const mask = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${image.width} ${image.height}">${shapes}</svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(mask)}")`;
}

function previewCropStyle(image: ProjectImage): CSSProperties | undefined {
  const crop = image.previewCrop;
  if (!crop) return;
  const { left = 0, width = image.width } = crop.horizontal ?? {};
  return {
    '--preview-crop-ratio': width / crop.height,
    '--preview-crop-width-fraction': width / image.width,
    '--preview-crop-translate-x': `${-(left + width / 2) / image.width * 100}%`,
    '--preview-crop-translate': `${-(crop.top + crop.height / 2) / image.height * 100}%`,
    '--preview-context-mask': previewMask(image, crop.contextMask?.filter(({ previewShift }) => !previewShift)),
  } as CSSProperties;
}

function screenshotAttributes(image: ProjectImage) {
  return {
    'data-preview-crop': image.previewCrop ? '' : undefined,
    'data-preview-context': image.previewCrop?.contextMask ? '' : undefined,
    'data-fit': image.showFull ? '' : undefined,
    'data-arrow-gutter': image.zoomArrows?.some(({ x }) => x > image.width) ? '' : undefined,
    style: {
      '--screenshot-ratio': image.width / image.height,
      ...previewCropStyle(image),
    } as CSSProperties,
  };
}

type CaseScreenshotProps = {
  image: ProjectImage;
  decorative?: boolean;
  loading?: 'lazy';
};

function CaseScreenshotImage({ image, decorative, loading, cropPreview }: CaseScreenshotProps & { cropPreview?: boolean }) {
  const { src, width, height, alt, roundedCorners, cropInset } = image;
  const fixedRadius = typeof roundedCorners === 'number';
  return <img src={src} width={width} height={height} alt={decorative ? '' : alt} loading={loading} draggable={false}
    data-rounded-screen={fixedRadius ? 'fixed' : roundedCorners ? '' : undefined}
    style={{
      borderRadius: fixedRadius ? roundedCorners : undefined,
      clipPath: cropInset ? `inset(${cropInset}px round ${fixedRadius ? roundedCorners : 0}px)` : undefined,
      ...(cropPreview ? previewCropStyle(image) : undefined),
    }} />;
}

function CaseZoomArrows({ image }: Pick<CaseScreenshotProps, 'image'>) {
  return (
    <span className="case-zoom-arrows" aria-hidden="true">
      {image.zoomArrows?.map(({ x, y, rotation = 0, mirrored }) => (
        <svg key={`${x}-${y}`} className="case-zoom-arrow" viewBox="0 0 100 100"
          data-mirrored={mirrored ? '' : undefined}
          style={{
            left: `${100 * x / image.width}%`,
            top: `${100 * y / image.height}%`,
            '--zoom-arrow-rotation': `${rotation}deg`,
          } as CSSProperties}>
          <image href={dnsZoomArrow} width="100%" height="100%" />
        </svg>
      ))}
    </span>
  );
}

function CaseScreenshotFrame({ image, decorative, loading }: CaseScreenshotProps) {
  const { width, height } = image.previewCrop?.contextMask?.[0] ?? image;
  const shiftedRegions = image.previewCrop?.contextMask?.filter(({ previewShift }) => previewShift);
  return (
    <span className="case-cover-frame" data-cropped={width > height ? '' : undefined}
      data-portrait={image.height > image.width && width <= height ? '' : undefined}>
      <CaseScreenshotImage image={image} decorative={decorative} loading={loading} />
      {shiftedRegions?.map((region) => (
        <img key={`${region.left}-${region.top}`} src={image.src} width={image.width} height={image.height} alt="" draggable={false}
          loading={loading} data-preview-fragment="" style={{
            '--preview-context-mask': previewMask(image, [region]),
            '--preview-shift-x': `${(region.previewShift?.x ?? 0) / image.width * 100}%`,
            '--preview-shift-y': `${(region.previewShift?.y ?? 0) / image.height * 100}%`,
          } as CSSProperties} />
      ))}
      {image.zoomArrows && <CaseZoomArrows image={image} />}
    </span>
  );
}

function CaseCoverStrip({ images, decorative = false, loading }: {
  images: readonly ProjectImage[];
  decorative?: boolean;
  loading?: 'lazy';
}) {
  const previewRatio = Math.min(...images.map((image) => image.width / (image.previewCrop?.height ?? image.height)));
  return (
    <span className="case-cover-frame case-cover-strip"
      data-cover-crops={images.some((image) => image.previewCrop) ? '' : undefined}
      style={{
        '--cover-screen-count': images.length,
        '--cover-preview-ratio': previewRatio,
      } as CSSProperties}>
      {images.map((image) => (
        <CaseScreenshotImage key={image.src} image={image} decorative={decorative} loading={loading} cropPreview />
      ))}
    </span>
  );
}

type CaseVideo = NonNullable<Project['coverVideo']>;

function CaseVideoArtwork({ video: { src, poster, title }, videoRef, preload = 'none' }: {
  video: CaseVideo;
  videoRef?: Ref<HTMLVideoElement>;
  preload?: 'none' | 'metadata';
}) {
  return (
    <span className="case-cover-frame case-cover-frame--inset case-cover-video">
      <video ref={videoRef} src={src} poster={poster} preload={preload} muted loop playsInline aria-label={title} />
    </span>
  );
}

function CaseCoverArtwork({ project, decorative = false, videoRef }: {
  project: Project;
  decorative?: boolean;
  videoRef?: Ref<HTMLVideoElement>;
}) {
  if (project.coverVideo) {
    return <CaseVideoArtwork video={project.coverVideo} videoRef={videoRef} />;
  }
  if (project.coverImages?.length) {
    return <CaseCoverStrip images={project.coverImages} decorative={decorative} />;
  }
  const image = project.screens?.[0]?.image;
  return image ? <CaseScreenshotFrame image={image} decorative={decorative} /> : null;
}

function useCoverPlayback(video: HTMLVideoElement | null, enabled: boolean) {
  const controller = useRef<ReturnType<typeof connectCoverPlayback>>(undefined);
  const preference = useRef<boolean | null>(null);

  useEffect(() => {
    if (!video || !enabled) return;
    const playback = connectCoverPlayback(video, preference);
    controller.current = playback;
    return () => {
      playback?.disconnect();
      controller.current = undefined;
    };
  }, [video, enabled]);

  return () => controller.current?.toggle();
}

function CaseSignCopy({ title, summary, chevron = false }: {
  title: string;
  summary?: string;
  chevron?: boolean;
}) {
  const lastWordStart = title.search(/\S+$/u);

  return (
    <div className="case-sign-copy" data-mascot-surface="sign">
      <div className="case-sign-heading">
        <h2>{chevron ? <>{title.slice(0, lastWordStart)}<span className="case-sign-delayed-word">{title.slice(lastWordStart)}</span></> : title}</h2>
        {summary && <p className="case-sign-summary">{renderCaseText(summary)}</p>}
      </div>
      {chevron && (
        <span className="case-sign-arrow" aria-hidden="true">
          <span className="icon-tile icon-tile--chevron"><GridIcon name="right" /></span>
        </span>
      )}
    </div>
  );
}

type CaseListPreview = { src: string; width: number; height: number };

function CaseListCoverArtwork({ project, enabled = false, conceptShape, preview }: {
  project?: Project;
  enabled?: boolean;
  conceptShape?: 'wide' | 'square';
  preview?: CaseListPreview;
}) {
  const [video, setVideo] = useState<HTMLVideoElement | null>(null);
  useCoverPlayback(video, enabled);
  return (
    <span className="case-cover case-crt" data-cover={project?.id} data-concept-screen={conceptShape}
      aria-hidden={preview ? undefined : true}
      onAnimationEnd={preview ? ({ animationName, target, currentTarget }) => {
        if (target === currentTarget && animationName === 'case-sign-startup') {
          currentTarget.removeAttribute('data-preview-flicker');
        }
      } : undefined}>
      <span className={preview ? 'case-crt-screen case-preview-signal' : 'case-crt-screen'}
        style={preview ? { '--case-preview-image': `url(${preview.src})` } as CSSProperties : undefined}>
        {preview ? (
          <>
            <span className="case-cover-frame">
              <img src={preview.src} width={preview.width} height={preview.height} alt="" loading="lazy" />
            </span>
            <button type="button" className="case-preview-signal-trigger" aria-label="Проверить сигнал телевизора"
              onClick={({ currentTarget }) => {
                const cover = currentTarget.closest<HTMLElement>('.case-crt');
                if (!cover) return;
                cover.dataset.previewFlicker = '';
                const flicker = cover.getAnimations({ subtree: true }).find((animation) =>
                  'animationName' in animation && animation.animationName === 'case-sign-startup');
                if (!flicker) {
                  delete cover.dataset.previewFlicker;
                  return;
                }
                flicker.currentTime = flicker.effect?.getTiming().delay ?? 0;
                flicker.play();
              }} />
          </>
        ) : project && <CaseCoverArtwork project={project} decorative videoRef={setVideo} />}
      </span>
      {conceptShape && <span className="case-cover-frame case-cover-frame--inset case-cover-placeholder" />}
      <span className="case-sign-scanlines" />
    </span>
  );
}

function CaseListTile({ project, enabled, onOpen, preview }: {
  project: Project;
  enabled?: boolean;
  onOpen?: (id: string) => void;
  preview?: CaseListPreview;
}) {
  const href = `#case-${project.id}`;
  const sign = (
    <>
      <CaseSignCopy title={caseCardTitles[project.id] ?? (onOpen ? project.summary : project.title)}
        summary={onOpen ? project.tileSummary : project.summary} chevron={!!onOpen} />
      <CaseListCoverArtwork project={project} enabled={enabled} preview={preview} />
    </>
  );

  return (
    <article className={onOpen ? 'case-tile' : 'case-tile case-tile-placeholder'} data-section-id={`project-${project.id}`}>
      {onOpen ? (
        <a className="tile-layout--sign" {...iconTilePress} href={href} onClick={(event) => {
          if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          history.pushState({ fromCaseList: true }, '', href);
          onOpen(project.id);
        }}>{sign}</a>
      ) : <div className="tile-layout--sign">{sign}</div>}
    </article>
  );
}

function CaseVideoTile({ video, videoRef, coverId, playback, onOpen }: {
  video: CaseVideo;
  videoRef: Ref<HTMLVideoElement>;
  coverId?: string;
  playback?: { element: HTMLVideoElement; toggle: () => void; label: string };
  onOpen: (trigger: HTMLButtonElement) => void;
}) {
  return (
    <div className="case-cover-slide">
      <button type="button" className={coverId ? 'case-zoom-trigger' : 'case-zoom-trigger case-screenshot'}
        data-mascot-surface={coverId ? undefined : 'screen'}
        aria-label={`Смотреть: ${video.title}`} onClick={(event) => onOpen(event.currentTarget)}>
        <span className="case-cover case-screenshot-media" data-mascot-surface={coverId ? 'screen' : undefined}
          data-cover={coverId} data-cover-gallery={coverId ? '' : undefined}>
          <CaseVideoArtwork video={video} videoRef={videoRef} preload="metadata" />
        </span>
      </button>
      {playback && <VideoControls video={playback.element} placement="cover" playbackLabel={playback.label} onToggle={playback.toggle} />}
    </div>
  );
}

function InterviewVideoTile({ video, enabled, onOpen }: {
  video: CaseVideo & { caption: string };
  enabled: boolean;
  onOpen: (trigger: HTMLButtonElement) => void;
}) {
  const [preview, setPreview] = useState<HTMLVideoElement | null>(null);
  useCoverPlayback(preview, enabled);

  return (
    <figure className="dns-case-figure">
      <CaseVideoTile video={video} videoRef={setPreview} onOpen={onOpen} />
      <figcaption>{video.caption}</figcaption>
    </figure>
  );
}

function formatVideoTime(seconds: number) {
  const total = Math.floor(seconds);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

function VideoControls({ video, placement, playbackLabel = 'видео', onToggle }: {
  video: HTMLVideoElement;
  placement: 'cover' | 'gallery';
  playbackLabel?: string;
  onToggle?: () => void;
}) {
  const [playback, setPlayback] = useState({ video, playing: false, time: 0, duration: 0 });
  useEffect(() => {
    const sync = () => setPlayback({
      video,
      playing: !video.paused && !video.ended,
      time: video.currentTime,
      duration: Number.isFinite(video.duration) ? video.duration : 0,
    });
    const events = ['play', 'pause', 'ended', 'timeupdate', 'seeking', 'durationchange', 'emptied'];
    for (const event of events) video.addEventListener(event, sync);
    sync();
    return () => {
      for (const event of events) video.removeEventListener(event, sync);
    };
  }, [video]);

  const { playing, time, duration } = playback.video === video ? playback : { playing: false, time: 0, duration: 0 };
  const timestamp = formatVideoTime(time);
  const total = duration ? formatVideoTime(duration) : '–:––';
  return (
    <div className={`video-controls video-controls--${placement}`} role="group" aria-label="Управление видео"
      onPointerDown={(event) => event.stopPropagation()}>
      <button type="button" className="icon-tile icon-tile--secondary" {...iconTilePress}
        aria-label={`${playing ? 'Приостановить' : 'Воспроизвести'} ${playbackLabel}`} onClick={() => {
          if (onToggle) onToggle();
          else if (video.paused || video.ended) void video.play().catch(() => {});
          else video.pause();
        }}>
        <GridIcon name={playing ? 'pause' : 'play'} />
      </button>
      <input type="range" className="video-seek" min={0} max={duration || 1} step="any"
        value={Math.min(time, duration)} disabled={!duration}
        style={{ '--video-progress': `${duration ? Math.min(time / duration, 1) * 100 : 0}%` } as CSSProperties}
        aria-label="Перемотать видео" aria-valuetext={`${timestamp} из ${total}`}
        onChange={(event) => {
          video.currentTime = event.currentTarget.valueAsNumber;
          setPlayback({ ...playback, time: video.currentTime });
        }} />
      <span className="video-time">{timestamp} / {total}</span>
    </div>
  );
}

function GalleryArrow({ direction, onMove }: { direction: -1 | 1; onMove: (direction: -1 | 1) => void }) {
  const previous = direction === -1;
  return (
    <button type="button" className={previous ? 'gallery-previous' : 'gallery-next'}
      aria-label={previous ? 'Предыдущий кадр' : 'Следующий кадр'}
      onClick={() => onMove(direction)} />
  );
}

const comparisonLabels = { before: 'Было', after: 'Стало' } as const;

function screenshotAlt(image: ProjectImage) {
  const layout = image.comparisonLabels;
  return layout === 'before' || layout === 'after' ? `${comparisonLabels[layout]}. ${image.alt}` : image.alt;
}

function CaseScreenshotMedia({ image, expanded }: {
  image: ProjectImage;
  expanded?: boolean;
}) {
  const layout = image.comparisonLabels;
  const portraitPreview = !image.previewCrop && image.height > image.width;
  const attributes = screenshotAttributes(image);
  return (
    <span className="case-cover case-screenshot-media" {...attributes}
      data-portrait-preview={portraitPreview ? '' : undefined}
      data-fit-width-preview={portraitPreview && image.original ? '' : undefined}
      data-expanded={expanded && image.previewCrop ? '' : undefined}>
      <CaseScreenshotFrame image={{ ...image, alt: screenshotAlt(image) }} loading={expanded ? undefined : 'lazy'} />
      {image.zoomLabel && (
        <span className="case-comparison-labels" data-layout="single">
          <span className="case-comparison-label">{image.zoomLabel}</span>
        </span>
      )}
      {layout && (
        <span className="case-comparison-labels" data-layout={layout} aria-hidden="true">
          {layout !== 'after' && <span className="case-comparison-label" data-side="before">{comparisonLabels.before}</span>}
          {layout !== 'before' && <span className="case-comparison-label" data-side="after">{comparisonLabels.after}</span>}
        </span>
      )}
    </span>
  );
}

function CaseScreenshot({ image, onOpen }: {
  image: ProjectImage;
  onOpen: (trigger: HTMLButtonElement) => void;
}) {
  return (
    <button type="button" className="case-zoom-trigger case-screenshot" aria-label={`Увеличить: ${screenshotAlt(image)}`}
      data-mascot-surface="screen"
      data-original-src={image.original?.src} data-original-alt={image.original?.alt}
      onClick={(event) => onOpen(event.currentTarget)}>
      <CaseScreenshotMedia image={image} />
    </button>
  );
}

type ComparisonMedia = {
  frames: readonly [ProjectImage, ProjectImage];
  sliderLabel?: string;
  model: ReturnType<typeof createComparisonPosition>;
};

function CaseComparisonScreens({ comparison, zoomTrigger, highlightSpeech, paused }: {
  comparison: ComparisonMedia;
  zoomTrigger?: ReactNode;
  highlightSpeech?: boolean;
  paused?: boolean;
}) {
  const { frames: [before, after], model, sliderLabel } = comparison;
  const frame = (image: ProjectImage, side: keyof typeof comparisonLabels) => (
    <CaseScreenshotMedia image={{ ...image, alt: `${comparisonLabels[side]}. ${image.alt}`,
      comparisonLabels: undefined, zoomArrows: !zoomTrigger && side === 'after' ? image.zoomArrows : undefined }}
      expanded={!zoomTrigger} />
  );
  return (
    <ComparisonDivider model={model} sliderLabel={sliderLabel} highlightSpeech={highlightSpeech} paused={paused} zoomTrigger={zoomTrigger}
      before={frame(before, 'before')} after={frame(after, 'after')} />
  );
}

function CaseComparison({ frames, sliderLabel, highlightSpeech, expandedModel, register, onOpen }: Omit<ComparisonMedia, 'model'> & {
  highlightSpeech?: boolean;
  expandedModel?: ComparisonMedia['model'];
  register: (trigger: HTMLButtonElement, comparison: ComparisonMedia) => void;
  onOpen: (trigger: HTMLButtonElement) => void;
}) {
  const [model] = useState(createComparisonPosition);
  const comparison = { frames, sliderLabel, model };

  return (
    <CaseComparisonScreens comparison={comparison} highlightSpeech={highlightSpeech} paused={expandedModel === model} zoomTrigger={(
      <button type="button" className="case-zoom-trigger comparison-zoom-trigger" aria-label="Увеличить сравнение «Было / Стало»"
        aria-haspopup="dialog"
        ref={(trigger) => { if (trigger) register(trigger, comparison); }} onClick={(event) => onOpen(event.currentTarget)} />
    )} />
  );
}

function CaseGalleryTile({ media, label, onOpen, coverId, className, variant = 'cover' }: {
  media: ProjectImage | readonly ProjectImage[];
  label: string;
  onOpen: (trigger: HTMLButtonElement) => void;
  coverId?: string;
  className?: string;
  variant?: 'cover' | 'scenario';
}) {
  const scenario = variant === 'scenario';
  const classes = ['case-zoom-trigger', scenario && 'case-screenshot', className].filter(Boolean).join(' ');
  const loading = scenario ? 'lazy' : undefined;
  const singleImage = 'src' in media;
  const attributes = singleImage ? screenshotAttributes(media) : undefined;
  const style = scenario
    ? { ...attributes?.style, '--case-preview-aspect-ratio': '10 / 7' } as CSSProperties
    : attributes?.style;
  return (
    <button type="button" className={classes} data-mascot-surface={scenario ? 'screen' : undefined}
      aria-label={label} onClick={(event) => onOpen(event.currentTarget)}>
      <span className="case-cover case-screenshot-media" data-cover-gallery="" data-cover={coverId}
        data-mascot-surface={scenario ? undefined : 'screen'}
        {...attributes} style={style}>
        {singleImage ? <CaseScreenshotFrame image={media} loading={loading} /> : <CaseCoverStrip images={media} loading={loading} />}
      </span>
    </button>
  );
}

function createMedia(source: HTMLElement) {
  const media = source.cloneNode(true) as HTMLElement;
  media.removeAttribute('data-cover');
  if (media.matches('[data-concept-screen], [data-preview-crop]') || media.querySelector('.case-cover-strip')) {
    media.dataset.expanded = '';
  }
  media.style.removeProperty('visibility');
  media.querySelector('img')?.removeAttribute('loading');
  const video = media.querySelector('video');
  if (video) {
    video.muted = true;
    video.currentTime = source.querySelector('video')?.currentTime ?? 0;
  }
  return media;
}

type Gallery = {
  slides: HTMLButtonElement[];
  index: number;
  origin: HTMLButtonElement;
  video: HTMLVideoElement | null;
  comparison?: { media: ComparisonMedia; mount: HTMLElement };
};

type MediaScrollLayout = {
  width: number;
  mediaWidth: number;
  mediaHeight: number;
  stride: number;
  cycle: number;
  origin: number;
  panLimit: number;
  slots: NodeListOf<HTMLElement>;
};

export function ProjectsSection({ page, startupComplete }: { page: RefObject<HTMLElement | null>; startupComplete: boolean }) {
  const [selected, setSelected] = useState(readCase);
  const [arrived, setArrived] = useState(true);
  const [returnedFromCase, setReturnedFromCase] = useState(false);
  const [mobileCase, setMobileCase] = useState(() => matchMedia(mobileViewerQuery).matches);
  const [activeHeading, setActiveHeading] = useState('projects-heading');
  const [contentsVisible, setContentsVisible] = useState(false);
  const [gallery, setGallery] = useState<Gallery | null>(null);
  const [originalView, setOriginalView] = useState<'preview' | 'loading' | 'original' | 'error'>('preview');
  const [heightZoom, setHeightZoom] = useState(false);
  const [activeCoverVideo, setActiveCoverVideo] = useState<HTMLVideoElement | null>(null);
  const [scenarioVideo, setScenarioVideo] = useState<HTMLVideoElement | null>(null);
  const viewportMascot = useRef<HTMLSpanElement>(null);
  const section = useRef<HTMLElement>(null);
  const caseBack = useRef<HTMLAnchorElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const dialogContent = useRef<HTMLDivElement>(null);
  const mediaScroll = useRef<HTMLDivElement>(null);
  const mediaScrollLayout = useRef<MediaScrollLayout | null>(null);
  const mediaScrollPreviews = useRef(new WeakMap<HTMLElement, HTMLButtonElement>());
  const comparisonSlides = useRef(new WeakMap<HTMLButtonElement, ComparisonMedia>());
  const originalViewport = useRef<HTMLDivElement>(null);
  const originalTrigger = useRef<HTMLButtonElement>(null);
  const mediaTouch = useRef<(MediaTap & { id: number }) | null>(null);
  const lastMediaTap = useRef<MediaTap | null>(null);
  const coverFlight = useRef<(() => void) | undefined>(undefined);
  const mediaTransition = useRef<(() => void) | undefined>(undefined);
  const scrollPoint = useRef(0);
  const item = cases.find((entry) => entry.id === selected);
  const isDns = item?.id === 'dns';
  const isVseinstrumenti = item?.id === 'vseinstrumenti';
  const detailedContents = isDns ? dnsContents : isVseinstrumenti ? viContents : undefined;
  const mascotComments = isDns ? dnsMascotComments : isVseinstrumenti ? viMascotComments : undefined;
  const viewingMedia = gallery !== null;
  useCoverPlayback(activeCoverVideo, arrived && !viewingMedia);
  const toggleScenarioPlayback = useCoverPlayback(scenarioVideo, arrived && !viewingMedia);
  const scenarioSource = isDns ? dnsCase.scenario.video : isVseinstrumenti ? item.coverVideo : undefined;
  const scenarioMedia = scenarioSource && (
    <CaseVideoTile video={scenarioSource} videoRef={setScenarioVideo}
      playback={scenarioVideo ? {
        element: scenarioVideo,
        toggle: toggleScenarioPlayback,
        label: isDns ? 'сценарий выбора процессора' : 'сценарий выбора доставки',
      } : undefined}
      onOpen={openMedia} />
  );
  const original = gallery?.slides[gallery.index].dataset;
  const showingOriginal = originalView === 'original';
  const otherSlideCount = gallery && !showingOriginal ? gallery.slides.length - 1 : 0;
  const mobileHeightZoom = heightZoom && mobileCase;
  const gallerySwipeRange = !mobileCase && otherSlideCount > 0
    ? otherSlideCount + 2
    : mobileHeightZoom ? Math.min(1, otherSlideCount) : otherSlideCount;
  useEffect(() => {
    const viewer = dialog.current;
    if (viewer && viewingMedia) return trackGalleryIconScale(viewer);
  }, [viewingMedia]);

  useEffect(() => {
    if (showingOriginal) originalViewport.current?.focus({ preventScroll: true });
  }, [showingOriginal]);

  function stopMediaTransition() {
    const stop = mediaTransition.current;
    mediaTransition.current = undefined;
    stop?.();
  }

  function showScrollFrames(activeGallery: Gallery, distance: number) {
    const content = dialogContent.current;
    const layout = mediaScrollLayout.current;
    if (!content || !layout) return;
    content.style.translate = distance ? `${-distance}px` : '';

    const { slots, stride } = layout;
    const center = (slots.length - 1) / 2;
    const position = center + distance / stride;
    const first = Math.max(0, Math.floor(position) - 1);
    const last = Math.min(slots.length - 1, Math.ceil(position) + 1);
    for (let slot = first; slot <= last; slot++) {
      if (slot === center) continue;
      const target = slots[slot];
      const slide = activeGallery.slides[adjacentSlide(activeGallery.index, activeGallery.slides.length, slot - center)];
      if (mediaScrollPreviews.current.get(target) === slide) continue;
      const source = mediaSource(slide);
      if (!source) continue;
      const preview = document.createElement('span');
      preview.className = 'gallery-media-full gallery-scroll-frame';
      preview.inert = true;
      const media = createMedia(source);
      const video = media.querySelector('video');
      if (video) video.autoplay = false;
      preview.append(media);
      target.replaceChildren(preview);
      mediaScrollPreviews.current.set(target, slide);
    }
  }

  function positionMediaScroll(force = true, activeGallery = gallery) {
    const viewer = dialog.current;
    const scroll = mediaScroll.current;
    const content = dialogContent.current;
    const frame = content?.firstElementChild;
    if (!viewer?.open || !scroll || !content || !(frame instanceof HTMLElement) || !activeGallery) return;
    const mediaWidth = Math.min(content.clientWidth, frame.offsetWidth);
    const mediaHeight = frame.offsetHeight;
    const width = mobileCase ? mediaWidth : viewer.clientWidth;
    if (!width || !mediaWidth) return;
    const panLimit = mobileCase ? Math.max(0, frame.offsetWidth - content.clientWidth) : 0;
    const layout = mediaScrollLayout.current;
    if (layout?.mediaWidth !== mediaWidth) scroll.style.setProperty('--gallery-media-width', `${mediaWidth}px`);
    if (layout?.mediaHeight !== mediaHeight) scroll.style.setProperty('--gallery-media-height', `${mediaHeight}px`);
    if (!force && layout?.width === width && layout.panLimit === panLimit) {
      layout.mediaWidth = mediaWidth;
      layout.mediaHeight = mediaHeight;
      return;
    }

    scroll.style.setProperty('--gallery-snap-width', `${width}px`);
    scroll.style.setProperty('--gallery-snap-pan', `${panLimit}px`);
    const slots = scroll.querySelectorAll<HTMLElement>('.gallery-snap-point');
    const stride = slots[0]?.offsetWidth;
    const origin = slots[(slots.length - 1) / 2]?.offsetLeft;
    if (!stride || origin === undefined) return;
    mediaScrollLayout.current = {
      width, mediaWidth, mediaHeight, stride, cycle: activeGallery.slides.length * stride, origin, panLimit, slots,
    };
    scroll.scrollLeft = origin + Math.max(0, Math.min(panLimit, content.scrollLeft));
    if (mobileCase) content.style.removeProperty('translate');
    else showScrollFrames(activeGallery, 0);
  }

  const onMediaScroll = useEffectEvent(() => {
    const scroll = mediaScroll.current;
    const content = dialogContent.current;
    const layout = mediaScrollLayout.current;
    if (!dialog.current?.open || !scroll || !content || !layout) return;
    const { pan, distance } = mediaScrollPosition(scroll.scrollLeft, layout.origin, layout.panLimit);
    if (!mobileCase && gallery) {
      // Recenter only by whole revolutions so every visible frame stays in place.
      const wrapped = distance % layout.cycle;
      if (wrapped !== distance) scroll.scrollLeft = layout.origin + wrapped;
      showScrollFrames(gallery, wrapped);
      return;
    }
    if (layout.panLimit && Math.abs(content.scrollLeft - pan) > .5) content.scrollLeft = pan;
  });

  const onMediaScrollEnd = useEffectEvent(() => {
    const scroll = mediaScroll.current;
    const layout = mediaScrollLayout.current;
    if (!dialog.current?.open || !gallery || !scroll || !layout) return;
    const { distance } = mediaScrollPosition(scroll.scrollLeft, layout.origin, layout.panLimit);
    const pages = Math.sign(distance) * Math.round(Math.abs(distance) / layout.stride);
    const targetDistance = pages * layout.stride;
    if (!mobileCase && Math.abs(distance - targetDistance) >= 1) {
      const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
      scroll.scrollTo({ left: layout.origin + targetDistance, behavior: reduceMotion ? 'instant' : 'smooth' });
      if (!reduceMotion) return;
    }
    if (!pages) {
      if (mobileHeightZoom && Math.abs(distance) >= 1) scroll.scrollLeft -= distance;
      return;
    }
    const index = adjacentSlide(gallery.index, gallery.slides.length, pages);
    if (index !== gallery.index) showMediaSlide(index, pages < 0 ? -1 : 1, !mobileCase);
  });

  const onMediaResize = useEffectEvent(() => positionMediaScroll(false));

  useEffect(() => {
    const viewer = dialog.current;
    const scroll = mediaScroll.current;
    const content = dialogContent.current;
    if (!gallerySwipeRange || !viewer || !scroll || !content) return;
    let fallback: number | undefined;
    let touching = false;
    let wheelRemainder = 0;
    const touchEvents = ['touchstart', 'touchend', 'touchcancel'] as const;
    // A native scrollend can fire between steps of a trackpad gesture.
    const useNativeScrollEnd = mobileCase && 'onscrollend' in HTMLElement.prototype;
    const handleScrollEnd = () => {
      wheelRemainder = 0;
      onMediaScrollEnd();
    };
    const queueScrollEnd = () => {
      window.clearTimeout(fallback);
      if (!touching) fallback = window.setTimeout(handleScrollEnd, mobileCase ? 120 : 150);
    };
    const handleTouch = (event: globalThis.TouchEvent) => {
      touching = event.touches.length > 0;
      queueScrollEnd();
    };
    const handleScroll = () => {
      onMediaScroll();
      if (!useNativeScrollEnd) queueScrollEnd();
    };
    const handleWheel = (event: WheelEvent) => {
      const layout = mediaScrollLayout.current;
      if (!layout || event.ctrlKey || event.defaultPrevented || !event.cancelable) return;
      const { deltaMode, deltaX, deltaY } = event;
      const delta = event.shiftKey ? deltaX || deltaY : Math.abs(deltaX) >= Math.abs(deltaY) ? deltaX : 0;
      if (!delta) return;
      event.preventDefault();

      const unit = deltaMode === WheelEvent.DOM_DELTA_LINE ? 16 : deltaMode === WheelEvent.DOM_DELTA_PAGE ? layout.stride : 1;
      const offset = (scroll.scrollLeft - layout.origin + delta * unit + wheelRemainder) % layout.cycle;
      const rounded = Math.round(offset);
      wheelRemainder = offset - rounded;
      scroll.scrollTo({ left: layout.origin + rounded, behavior: 'instant' });
      queueScrollEnd();
    };
    const observeSize = new ResizeObserver(() => onMediaResize());
    observeSize.observe(content);
    observeSize.observe(viewer);
    scroll.addEventListener('scroll', handleScroll, { passive: true });
    if (!mobileCase) scroll.addEventListener('wheel', handleWheel, { passive: false });
    if (useNativeScrollEnd) scroll.addEventListener('scrollend', handleScrollEnd);
    else {
      for (const event of touchEvents) viewer.addEventListener(event, handleTouch, { passive: true });
    }
    positionMediaScroll(false);
    return () => {
      window.clearTimeout(fallback);
      observeSize.disconnect();
      scroll.removeEventListener('scroll', handleScroll);
      scroll.removeEventListener('wheel', handleWheel);
      if (useNativeScrollEnd) scroll.removeEventListener('scrollend', handleScrollEnd);
      else {
        for (const event of touchEvents) viewer.removeEventListener(event, handleTouch);
      }
      mediaScrollLayout.current = null;
      content.style.removeProperty('translate');
    };
  }, [gallerySwipeRange, mobileCase]);

  useEffect(() => {
    const mobile = matchMedia(mobileViewerQuery);
    const update = () => setMobileCase(mobile.matches);
    mobile.addEventListener('change', update);
    update();
    return () => mobile.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (!item || !arrived || !mobileCase) return;
    const tiles = section.current?.querySelectorAll('[data-mascot-highlight]');
    if (!tiles?.length) return;

    const threshold = 0.15;
    const observer = new IntersectionObserver((entries) => {
      for (const { target, intersectionRatio } of entries) {
        if (intersectionRatio < threshold) continue;
        target.setAttribute('data-scroll-highlighted', '');
        observer.unobserve(target);
      }
    }, { threshold });
    tiles.forEach((tile) => observer.observe(tile));
    return () => {
      observer.disconnect();
      tiles.forEach((tile) => tile.removeAttribute('data-scroll-highlighted'));
    };
  }, [item, arrived, mobileCase]);

  useEffect(() => {
    if (item) return;
    const grid = section.current?.querySelector('.case-grid');
    if (!grid) return;

    const covers = [...grid.querySelectorAll('.tile-layout--sign[href] > .case-cover')];
    const touch = matchMedia('(hover: none) and (pointer: coarse)');
    let highlighted: Element | null = null;
    let frame = 0;

    function updateHighlight() {
      frame = 0;
      let next: Element | null = null;
      let bestVisibility = 0;
      let bestDistance = Infinity;
      if (touch.matches) {
        for (const cover of covers) {
          const { top, bottom, height } = cover.getBoundingClientRect();
          const visibleHeight = Math.min(bottom, innerHeight) - Math.max(top, 0);
          if (visibleHeight <= 0 || !height) continue;
          const visibility = visibleHeight / height;
          const distance = Math.abs((top + bottom - innerHeight) / 2);
          if (visibility < bestVisibility || (visibility === bestVisibility && distance >= bestDistance)) continue;
          next = cover.parentElement;
          bestVisibility = visibility;
          bestDistance = distance;
        }
      }
      if (next === highlighted) return;
      highlighted?.removeAttribute('data-visible-cover');
      next?.setAttribute('data-visible-cover', '');
      highlighted = next;
    }

    function queueHighlight() {
      if (!frame) frame = requestAnimationFrame(updateHighlight);
    }

    const resize = new ResizeObserver(queueHighlight);
    resize.observe(page.current ?? grid);
    covers.forEach((cover) => resize.observe(cover));
    window.addEventListener('scroll', queueHighlight, { passive: true });
    window.addEventListener('resize', queueHighlight);
    touch.addEventListener('change', queueHighlight);
    queueHighlight();

    return () => {
      cancelAnimationFrame(frame);
      highlighted?.removeAttribute('data-visible-cover');
      resize.disconnect();
      window.removeEventListener('scroll', queueHighlight);
      window.removeEventListener('resize', queueHighlight);
      touch.removeEventListener('change', queueHighlight);
    };
  }, [item, page]);

  function transition(next: string | null) {
    const element = section.current;
    if (!element || selected === next) return;
    coverFlight.current?.();
    stopMediaTransition();
    if (dialog.current?.open) dismissMedia();
    const id = next ?? selected;
    const origin = element.querySelector<HTMLElement>(`[data-cover="${id}"]`);
    const videoTime = origin?.querySelector('video')?.currentTime;
    const flight = origin && createFlight(origin, origin.matches(resizeScreensOnZoom));
    if (next) scrollPoint.current = window.scrollY;
    flushSync(() => {
      setSelected(next);
      setArrived(!flight);
      setContentsVisible(false);
      setActiveHeading('projects-heading');
      if (!next) setReturnedFromCase(true);
    });
    const target = element.querySelector<HTMLElement>(`[data-cover="${id}"]`);
    const targetVideo = target?.querySelector('video');
    if (targetVideo && videoTime !== undefined) {
      if (flight?.videoFrame) targetVideo.poster = flight.videoFrame;
      targetVideo.currentTime = videoTime;
    }
    if (next) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      caseBack.current?.focus({ preventScroll: true });
    } else {
      window.scrollTo({ top: scrollPoint.current, behavior: 'instant' });
      const link = target?.closest('a');
      (link?.getClientRects().length ? link : element).focus({ preventScroll: true });
    }

    if (flight && target) {
      coverFlight.current = flight.to(target, () => setArrived(true));
    } else {
      flight?.discard();
      setArrived(true);
    }
  }

  useEffect(() => {
    const sync = () => transition(readCase());
    window.addEventListener('popstate', sync);
    window.addEventListener('hashchange', sync);
    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener('hashchange', sync);
    };
  });

  useEffect(() => () => {
    coverFlight.current?.();
    stopMediaTransition();
  }, []);

  useEffect(() => {
    if (!detailedContents || !arrived) return;
    const layout = section.current?.querySelector('.dns-case-layout');
    const overview = layout?.querySelector('.dns-case-overview');
    const footer = layout?.querySelector('.dns-case-footer');
    const contacts = layout?.querySelector('.dns-case-contacts');
    const navigation = layout?.querySelector<HTMLElement>('.case-nav[data-dns-contents]');
    const firstHeading = detailedContents[0].id;
    const overviewHeading = document.getElementById(firstHeading);
    if (!layout || !overview || !overviewHeading || !footer || !navigation) return;
    const headings = [...detailedContents].reverse().map(({ id }) => document.getElementById(id));
    const scroller = document.scrollingElement;
    let alignment = headingAlignment(overviewHeading);
    const update = () => {
      if (scroller) {
        const { scrollHeight, clientHeight, scrollTop } = scroller;
        contacts?.toggleAttribute('data-at-page-end', scrollHeight - clientHeight - scrollTop <= 1);
      }
      setContentsVisible(overview.getBoundingClientRect().bottom <= alignment.offset);
      const footerInset = Math.max(0, window.innerHeight - footer.getBoundingClientRect().top);
      const activeHeadingOffset = window.innerHeight / 2;
      const current = headings.find((heading, index) => {
        if (!heading) return false;
        const { top, bottom, height } = heading.getBoundingClientRect();
        return top + height * alignment.anchor <= activeHeadingOffset ||
          (index === 0 && footerInset > 0 && top >= 0 && bottom <= window.innerHeight);
      });
      setActiveHeading(current?.id ?? firstHeading);
      navigation.style.setProperty('--dns-case-footer-inset', `${footerInset}px`);
    };
    const resize = () => {
      alignment = headingAlignment(overviewHeading);
      update();
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(layout);
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', resize);
    return () => {
      observer.disconnect();
      contacts?.removeAttribute('data-at-page-end');
      navigation.style.removeProperty('--dns-case-footer-inset');
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', resize);
    };
  }, [detailedContents, arrived]);

  function jumpToHeading(id: string, fromContents = false) {
    const heading = document.getElementById(id);
    if (!heading) return;
    const behavior = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';
    heading.focus({ preventScroll: true });
    if (detailedContents) {
      const { offset, anchor } = headingAlignment(heading);
      const { top, height } = heading.getBoundingClientRect();
      const listTop = fromContents
        ? section.current?.querySelector('.case-nav[data-dns-contents] ul')?.getBoundingClientRect().top
        : undefined;
      window.scrollBy({ top: listTop === undefined ? top + height * anchor - offset : top - listTop, behavior });
    } else {
      heading.scrollIntoView({ block: 'start', behavior });
    }
  }

  function openMedia(trigger: HTMLButtonElement) {
    const viewer = dialog.current;
    const content = dialogContent.current;
    if (!viewer || !content || viewer.open) return;
    const source = mediaSource(trigger);
    if (!source) return;
    const slides = slidesInGallery(trigger);
    const index = slides.indexOf(trigger);
    if (index < 0) return;
    const comparison = comparisonSlides.current.get(trigger);
    stopMediaTransition();
    const flight = createFlight(source, source.matches(resizeScreensOnZoom));
    const media = comparison ? document.createElement('div') : createMedia(source);
    if (comparison) {
      const [frame] = comparison.frames;
      media.className = 'gallery-comparison';
      media.style.setProperty('--screenshot-ratio', String(frame.width / frame.height));
    }
    content.replaceChildren(media);
    const video = media.querySelector('video');
    const next = { slides, index, origin: trigger, video, comparison: comparison ? { media: comparison, mount: media } : undefined };
    flushSync(() => setGallery(next));
    viewer.showModal();
    positionMediaScroll(true, next);
    content.focus({ preventScroll: true });
    const playVideo = () => void video?.play().catch(() => {});
    mediaTransition.current = flight?.to(media, playVideo, viewer);
    if (!flight) playVideo();
  }

  function moveMedia(direction: -1 | 1) {
    if (!gallery || gallery.slides.length < 2) return;
    showMediaSlide(adjacentSlide(gallery.index, gallery.slides.length, direction), direction);
  }

  function showMediaSlide(index: number, direction: -1 | 1, fromDesktopScroll = false) {
    const content = dialogContent.current;
    if (!gallery || !content) return;
    const source = gallery.slides[index].firstElementChild;
    if (!(source instanceof HTMLElement)) return;
    const animate = !fromDesktopScroll && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const resizeFrom = animate && source.hasAttribute('data-concept-screen')
      ? content.firstElementChild?.getBoundingClientRect()
      : undefined;
    stopMediaTransition();
    saveGalleryPlaybackPosition();
    const media = createMedia(source);
    const video = media.querySelector('video');
    const slideDirection = animate ? direction : undefined;
    mediaTransition.current = replaceGallerySlide(content, media, slideDirection, resizeFrom, mobileHeightZoom);
    lastMediaTap.current = null;
    if (mobileHeightZoom) {
      const mediaWidth = resizeFrom || slideDirection ? media.offsetWidth : content.scrollWidth;
      content.scrollLeft = (mediaWidth - content.clientWidth) / 2;
    } else content.scrollLeft = 0;
    const next = { ...gallery, index, video };
    positionMediaScroll(true, next);
    if (document.activeElement === originalTrigger.current ||
      (!video && document.activeElement?.closest('.video-controls--gallery'))) content.focus({ preventScroll: true });
    setOriginalView('preview');
    setGallery(next);
    void video?.play().catch(() => {});
  }

  function mediaSource(trigger: HTMLButtonElement) {
    const source = comparisonSlides.current.has(trigger) ? trigger.parentElement : trigger.firstElementChild;
    if (source instanceof HTMLElement) return source;
  }

  function saveGalleryPlaybackPosition() {
    if (!gallery?.video) return;
    const preview = gallery.slides[gallery.index].querySelector('video');
    gallery.video.pause();
    if (preview) preview.currentTime = gallery.video.currentTime;
  }

  function dismissMedia() {
    saveGalleryPlaybackPosition();
    dialog.current?.close();
    dialogContent.current?.replaceChildren();
    mediaTouch.current = null;
    lastMediaTap.current = null;
    setHeightZoom(false);
    setOriginalView('preview');
    setGallery(null);
  }

  function closeMedia() {
    const content = dialogContent.current;
    if (!dialog.current?.open || !gallery || !content) return;
    stopMediaTransition();
    content.style.removeProperty('translate');
    const target = mediaSource(gallery.origin);
    if (!target) {
      dismissMedia();
      return;
    }
    let source = content.firstElementChild;
    if (gallery.slides[gallery.index] !== gallery.origin) {
      source = createMedia(target);
      content.replaceChildren(source);
    }
    const flight = source instanceof HTMLElement && createFlight(source, source.matches(resizeScreensOnZoom));
    dismissMedia();
    gallery.origin.focus({ preventScroll: true });
    mediaTransition.current = flight ? flight.to(target) : undefined;
  }

  function toggleMediaHeight() {
    const content = dialogContent.current;
    if (!gallery || showingOriginal || !content?.firstElementChild ||
      !window.matchMedia(mobileViewerQuery).matches) return;
    stopMediaTransition();
    const zoom = !heightZoom;
    flushSync(() => setHeightZoom(zoom));
    const position = (gallery.comparison?.media.model.read() ?? 50) / 100;
    content.scrollLeft = zoom ? content.scrollWidth * position - content.clientWidth / 2 : 0;
    positionMediaScroll();
  }

  function cancelMediaTouch() {
    mediaTouch.current = null;
    lastMediaTap.current = null;
  }

  function startMediaTouch(event: TouchEvent<HTMLDialogElement>) {
    const target = event.target;
    const slide = dialogContent.current?.firstElementChild;
    if (event.touches.length !== 1 || showingOriginal || !(target instanceof Element) ||
      (!slide?.contains(target) && !target.closest('.gallery-scroll')) ||
      target.closest('.gallery-actions, .gallery-original-trigger, .video-controls, .comparison-control')) {
      cancelMediaTouch();
      return;
    }
    const touch = event.touches[0];
    mediaTouch.current = { id: touch.identifier, x: touch.clientX, y: touch.clientY, time: event.timeStamp };
  }

  function finishMediaTouch(event: TouchEvent<HTMLDialogElement>) {
    const start = mediaTouch.current;
    mediaTouch.current = null;
    const touch = Array.from(event.changedTouches).find((finger) => finger.identifier === start?.id);
    if (!start || !touch || event.touches.length) return;
    if (Math.hypot(touch.clientX - start.x, touch.clientY - start.y) > 10 || event.timeStamp - start.time > 320) {
      lastMediaTap.current = null;
      return;
    }
    const tap = { x: touch.clientX, y: touch.clientY, time: event.timeStamp };
    if (isMediaDoubleTap(lastMediaTap.current, tap)) {
      lastMediaTap.current = null;
      toggleMediaHeight();
    } else lastMediaTap.current = tap;
  }

  const contents: readonly CaseContentsItem[] = detailedContents ?? [
    { id: 'projects-heading', label: 'Обзор' },
    ...(item?.screens?.map((screen) => ({ id: screen.id, label: screen.title })) ??
      [{ id: 'case-gallery-heading', label: 'Интерфейсы' }]),
    ...(item?.links.length ? [{ id: 'case-materials-heading', label: 'Материалы' }] : []),
  ];

  return (
    <section id="projects" ref={section} className="projects" data-case-open={item ? '' : undefined}
      aria-labelledby={item ? 'projects-heading' : undefined}
      aria-label={item ? undefined : 'Кейсы'} tabIndex={-1}>
      {item ? (
        <article key={item.id} className={detailedContents ? 'dns-case-layout' : undefined} data-section-id={`project-${item.id}`}>
          <CaseCoverGallery>
            {item.coverVideo && (
              <CaseVideoTile video={item.coverVideo} videoRef={setActiveCoverVideo} coverId={item.id} onOpen={openMedia} />
            )}
            {item.screens ? item.screens.map(({ id, title, image, additionalImages }, index) => {
              const coverImages = index === 0 ? item.coverImages : undefined;
              if (index === 0 && item.coverVideo && !coverImages?.length) return null;
              const primary = index === 0 && !item.coverVideo;
              const images = additionalImages?.length ? [image, ...additionalImages] : undefined;
              const label = coverImages?.length ? `Увеличить обложку кейса «${item.title}»` : `Увеличить: ${images ? title : image.alt}`;
              return <CaseGalleryTile key={id} media={coverImages?.length ? coverImages : images ?? image}
                label={label} onOpen={openMedia} coverId={primary ? item.id : undefined}
                className={primary ? undefined : 'case-cover-secondary'} />;
            }) : (
              <>
                <div className="case-cover" data-cover={item.id} aria-hidden="true" />
                <div className="case-cover case-cover-secondary" aria-hidden="true" />
              </>
            )}
          </CaseCoverGallery>
          <div className="case-layout">
            <nav className="case-nav" data-dns-contents={detailedContents ? '' : undefined} aria-label="Навигация по кейсу">
              <a ref={caseBack} className="icon-tile icon-tile--secondary case-back" {...iconTilePress} href="#projects" aria-label="К кейсам" onClick={(event) => {
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                event.preventDefault();
                if (history.state?.fromCaseList) history.back();
                else {
                  history.replaceState(null, '', '#projects');
                  transition(null);
                }
              }}>
                <GridIcon name="left" />
              </a>
              {!detailedContents && <p>Содержание</p>}
              {(!detailedContents || contentsVisible) && (
                <CaseContents items={contents} activeHeading={detailedContents ? activeHeading : undefined}
                  onJump={(id) => jumpToHeading(id, true)} />
              )}
            </nav>
            {detailedContents && (
              <div className="dns-case-contacts" data-mascot-route-end>
                <ContactButtons />
              </div>
            )}
            {mascotComments ? arrived && <CaseMascot actorRef={viewportMascot} comments={mascotComments}
              shotComment={isDns ? dnsCase.comparison.iteration.shotComment : undefined} paused={viewingMedia} />
              : <ViewportMascot actorRef={viewportMascot} />}
            <div className={detailedContents ? 'case-body dns-case-body' : 'case-body'} data-arrived={arrived}>
              {isDns ? (
                <DnsCase jumpToHeading={jumpToHeading} rocketActor={arrived ? viewportMascot : undefined}
                  interviewMedia={dnsCase.research.interviewVideos.map((video) => (
                    <InterviewVideoTile key={video.src} video={video} enabled={arrived && !viewingMedia} onOpen={openMedia} />
                  ))}
                  scenarioMedia={scenarioMedia}
                  renderComparison={(options) => <CaseComparison {...options} onOpen={openMedia}
                    expandedModel={gallery?.comparison?.media.model}
                    register={(trigger, comparison) => comparisonSlides.current.set(trigger, comparison)} />}
                  renderScreenshot={(image) => <CaseScreenshot image={image} onOpen={openMedia} />} />
              ) : isVseinstrumenti ? (
                <VseinstrumentiCase jumpToHeading={jumpToHeading} scenarioMedia={scenarioMedia}
                  renderScreenshot={(image) => <CaseScreenshot image={image} onOpen={openMedia} />}
                  renderScenario={(images, label) => (
                    <CaseGalleryTile media={images.map((image) => ({ ...image, previewCrop: undefined }))}
                      label={`Увеличить сценарий. ${label}`} onOpen={openMedia}
                      variant="scenario" />
                  )} />
              ) : (
                <>
                  <div className="case-text">
                    <h1 id="projects-heading" tabIndex={-1}>{item.title}</h1>
                    <p>{item.summary}</p>
                  </div>
                  {item.screens?.map(({ id, title, description, image }) => (
                    <section className="case-content-section" key={id} aria-labelledby={id}>
                      <div className="case-text">
                        <h2 id={id} tabIndex={-1}>{title}</h2>
                        <p>{description}</p>
                      </div>
                      <CaseScreenshot image={image} onOpen={openMedia} />
                    </section>
                  ))}
                  {!item.screens && <section className="case-content-section" aria-labelledby="case-gallery-heading">
                    <h2 id="case-gallery-heading" className="case-text" tabIndex={-1}>Интерфейсы</h2>
                    <div className="case-gallery" data-media-gallery>
                      {[1, 2].map((number) => (
                        <button type="button" key={number} className="case-zoom-trigger" aria-label={`Увеличить изображение ${number}`}
                          onClick={(event) => openMedia(event.currentTarget)}>
                          <span className="gallery-media" data-media={number} />
                        </button>
                      ))}
                    </div>
                  </section>}
                  {item.links.length > 0 && (
                    <section className="case-content-section case-text" aria-labelledby="case-materials-heading">
                      <h2 id="case-materials-heading" tabIndex={-1}>Материалы</h2>
                      <ul className="project-links">
                        {item.links.map((link) => (
                          <li key={link.id}><a href={link.href} data-track-id={link.id}>{link.label}<GridIcon name="link" /></a></li>
                        ))}
                      </ul>
                    </section>
                  )}
                </>
              )}
            </div>
          </div>
          {detailedContents && arrived && (
            <footer className="dns-case-footer">
              <div className="dns-case-footer-signature">
                <span>{site.profile.name}</span>
                {item.year && <time dateTime={String(item.year)}>{item.year}</time>}
              </div>
            </footer>
          )}
        </article>
      ) : (
        <>
          <div className="case-grid">
            {projects.map((entry) => (
              <CaseListTile key={entry.id} project={entry} enabled={arrived && !viewingMedia} onOpen={transition} />
            ))}
            <CaseListTile project={previewCase} preview={{ src: financePreview, width: 1700, height: 2012 }} />
            <section className="tile-layout--sign home-concepts">
              <CaseSignCopy title="Концепты" />
              <ScrollGallery label="Телевизоры концептов" stripClassName="home-concept">
                {(['wide', 'square', 'square', 'wide', 'wide'] as const).map((shape, index) => (
                  <button className="tile-layout--sign home-preview-trigger case-zoom-trigger" {...iconTilePress} key={index}
                    type="button" aria-label={`Увеличить телевизор ${index + 1}`} aria-haspopup="dialog"
                    onClick={(event) => openMedia(event.currentTarget)}>
                    <CaseListCoverArtwork conceptShape={shape} />
                  </button>
                ))}
              </ScrollGallery>
            </section>
            {startupComplete && <Mascot resumeRoute={returnedFromCase} results={projectResults} />}
          </div>
        </>
      )}
      <dialog ref={dialog} className="case-dialog" data-case-theme={item?.id} aria-label="Просмотр материалов"
        data-height-zoom={mobileHeightZoom ? '' : undefined} data-original-view={showingOriginal ? '' : undefined}
        onCancel={(event) => { event.preventDefault(); closeMedia(); }}
        onTouchStart={startMediaTouch} onTouchEnd={finishMediaTouch} onTouchCancel={cancelMediaTouch}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && event.target === dialogContent.current) {
            toggleMediaHeight();
            return;
          }
          if (showingOriginal || event.target instanceof HTMLInputElement || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')) return;
          event.preventDefault();
          moveMedia(event.key === 'ArrowLeft' ? -1 : 1);
        }}>
        <div className="gallery-dismiss-area" aria-hidden="true" onClick={closeMedia} />
        <div className="gallery-preview" inert={showingOriginal}>
          <div ref={dialogContent} className="gallery-media-full" tabIndex={-1} />
          {gallerySwipeRange > 0 && (
            <div ref={mediaScroll} className="gallery-scroll" tabIndex={-1}
              onClick={(event) => {
                if (!mobileCase && event.target instanceof Element && !event.target.closest('button')) closeMedia();
              }}>
              <div className="gallery-snap-track">
                {Array.from({ length: 2 * gallerySwipeRange + 1 }, (_, slot) => (
                  <Fragment key={slot}>
                    {slot === gallerySwipeRange && (
                      <div className="gallery-navigation">
                        <GalleryArrow direction={-1} onMove={moveMedia} />
                        <GalleryArrow direction={1} onMove={moveMedia} />
                      </div>
                    )}
                    <span className="gallery-snap-point" aria-hidden="true"
                      data-current={slot === gallerySwipeRange ? '' : undefined} />
                  </Fragment>
                ))}
              </div>
            </div>
          )}
          {gallery?.comparison && createPortal(<CaseComparisonScreens comparison={gallery.comparison.media} />,
            gallery.comparison.mount)}
          {gallery?.video && <VideoControls video={gallery.video} placement="gallery" />}
          {original?.originalSrc && !showingOriginal && (
            <button ref={originalTrigger} type="button" className="icon-tile gallery-original-trigger" {...iconTilePress}
              aria-label="Показать оригинал в масштабе 100%"
              aria-disabled={originalView === 'loading'}
              onClick={() => {
                if (originalView === 'loading') return;
                stopMediaTransition();
                setHeightZoom(false);
                setOriginalView('loading');
              }}>
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <circle cx="8.5" cy="8.5" r="5.5" />
                <path d="m12.5 12.5 4.5 4.5M5.5 8.5h6m-3-3v6" />
              </svg>
            </button>
          )}
          <span className="gallery-original-status" role="status">
            {originalView === 'loading' && 'Загрузка оригинала…'}
            {originalView === 'error' && 'Не удалось загрузить оригинал. Нажмите на лупу, чтобы повторить'}
          </span>
        </div>
        {original?.originalSrc && (originalView === 'loading' || showingOriginal) && (
          <div ref={originalViewport} className="gallery-original" role="region" aria-label="Изображение в масштабе 100%"
            tabIndex={0} hidden={!showingOriginal}>
            <img src={original.originalSrc} alt={original.originalAlt} draggable={false}
              onLoad={() => setOriginalView('original')} onError={() => setOriginalView('error')} />
          </div>
        )}
        <div className="gallery-actions">
          <button type="button" className="icon-tile gallery-close" {...iconTilePress} aria-label="Закрыть" onClick={closeMedia}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d="m5 5 10 10M15 5 5 15" />
            </svg>
          </button>
          {showingOriginal && (
            <button type="button" className="icon-tile" {...iconTilePress} aria-label="Вернуться к превью"
              onClick={() => {
                flushSync(() => setOriginalView('preview'));
                originalTrigger.current?.focus({ preventScroll: true });
              }}>
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
                <circle cx="8.5" cy="8.5" r="5.5" />
                <path d="m12.5 12.5 4.5 4.5M5.5 8.5h6" />
              </svg>
            </button>
          )}
        </div>
        {gallery && gallery.slides.length > 1 && !showingOriginal && (
          <span role="status" className="gallery-position">Кадр {gallery.index + 1} из {gallery.slides.length}</span>
        )}
      </dialog>
    </section>
  );
}
