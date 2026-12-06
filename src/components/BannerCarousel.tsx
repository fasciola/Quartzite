import { useCallback, useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type TouchEvent as ReactTouchEvent } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';

interface BannerCarouselProps {
  /** Opens the existing quotation enquiry form with this catalog category pre-selected. */
  onRequestQuote: (categoryId: string) => void;
}

interface BannerSlide {
  id: string;
  /** Catalog category pre-selected in the enquiry form. */
  categoryId: string;
  desktop: string;
  mobile: string;
  alt: string;
}

// Illustrative advertising renders. Order and categories follow the supplied IMPLEMENTATION.md.
const SLIDES: BannerSlide[] = [
  {
    id: 'custom-workwear',
    categoryId: 'workwear-hi-vis',
    desktop: '/images/banners/01-custom-workwear-desktop.webp',
    mobile: '/images/banners/01-custom-workwear-mobile.webp',
    alt: 'Custom designed safety wear with your logo: branded uniforms, coveralls and high-visibility workwear. Request a quotation.',
  },
  {
    id: 'site-safety',
    categoryId: 'safety-footwear',
    desktop: '/images/banners/02-site-safety-desktop.webp',
    mobile: '/images/banners/02-site-safety-mobile.webp',
    alt: 'Site safety equipment from Quartzite Trading Services, including safety footwear and head protection. Request a quotation.',
  },
  {
    id: 'geology-exploration',
    categoryId: 'geology-field-tools',
    desktop: '/images/banners/03-geology-exploration-desktop.webp',
    mobile: '/images/banners/03-geology-exploration-mobile.webp',
    alt: 'Geology and exploration, ready for the field: rock picks, compasses and geological inspection tools. Request a quotation.',
  },
  {
    id: 'field-equipment',
    categoryId: 'navigation-survey',
    desktop: '/images/banners/04-field-equipment-desktop.webp',
    mobile: '/images/banners/04-field-equipment-mobile.webp',
    alt: 'Field equipment for navigation, survey and outdoor work from Quartzite Trading Services. Request a quotation.',
  },
];

const ROTATE_MS = 6000;
const SWIPE_PX = 40;

export default function BannerCarousel({ onRequestQuote }: BannerCarouselProps) {
  const [active, setActive] = useState(0);
  const [userPaused, setUserPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  // Slides whose images have been requested. Only the first one is eager; the next one is
  // fetched just before it is needed and the rest are deferred until they are reached.
  const [visited, setVisited] = useState<Set<number>>(() => new Set([0]));
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  const count = SLIDES.length;
  const go = useCallback((index: number) => setActive(((index % count) + count) % count), [count]);

  // Honour prefers-reduced-motion: no autoplay and no fade.
  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)');
    const apply = () => setReducedMotion(query.matches);
    apply();
    query.addEventListener('change', apply);
    return () => query.removeEventListener('change', apply);
  }, []);

  useEffect(() => {
    const onVisibility = () => setTabHidden(document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  const playing = !userPaused && !hovered && !focused && !tabHidden && !reducedMotion;

  useEffect(() => {
    setVisited((previous) => {
      const next = new Set(previous);
      next.add(active);
      return next.size === previous.size ? previous : next;
    });
  }, [active]);

  // Restarting on every slide change gives each banner a full six seconds, including after manual navigation.
  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => go(active + 1), ROTATE_MS);
    return () => window.clearTimeout(timer);
  }, [playing, active, go]);

  const onTouchStart = (event: ReactTouchEvent) => {
    const touch = event.touches[0];
    touchStart.current = { x: touch.clientX, y: touch.clientY };
  };
  const onTouchEnd = (event: ReactTouchEvent) => {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    // Horizontal swipes only, so vertical page scrolling is never hijacked.
    if (Math.abs(dx) >= SWIPE_PX && Math.abs(dx) > Math.abs(dy)) go(active + (dx < 0 ? 1 : -1));
  };

  const onKeyDown = (event: ReactKeyboardEvent) => {
    if (event.key === 'ArrowLeft') go(active - 1);
    if (event.key === 'ArrowRight') go(active + 1);
  };

  const controlClass =
    'inline-flex items-center justify-center rounded-full bg-[#030D26]/70 text-white border border-white/25 backdrop-blur-sm hover:bg-[#030D26] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00E5FF] transition-colors cursor-pointer';

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Quartzite promotions"
      className="bg-[#030D26] pt-[72px] md:pt-[84px]"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false);
      }}
      onKeyDown={onKeyDown}
    >
      <div className="max-w-[1600px] mx-auto">
        {/* The box keeps each artwork's native ratio (3:1 desktop, 4:5 mobile), so nothing is cropped. */}
        <div
          className="relative w-full aspect-[4/5] md:aspect-[3/1] overflow-hidden touch-pan-y"
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
          aria-live={playing ? 'off' : 'polite'}
        >
          {SLIDES.map((slide, index) => {
            const isActive = index === active;
            const render = visited.has(index) || index === (active + 1) % count;
            return (
              <div
                key={slide.id}
                role="group"
                aria-roledescription="slide"
                aria-label={`${index + 1} of ${count}`}
                aria-hidden={!isActive}
                inert={!isActive}
                className={`absolute inset-0 ${reducedMotion ? '' : 'transition-opacity duration-700 ease-in-out'} ${
                  isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                }`}
              >
                {render && (
                  <picture>
                    <source media="(max-width: 767px)" srcSet={slide.mobile} />
                    <img
                      src={slide.desktop}
                      alt={slide.alt}
                      className="block w-full h-auto"
                      width={2172}
                      height={724}
                      loading={index === 0 ? 'eager' : 'lazy'}
                      fetchPriority={index === 0 ? 'high' : 'auto'}
                      decoding="async"
                      draggable={false}
                    />
                  </picture>
                )}
                {/* Real link over the whole slide into the existing quotation enquiry flow. */}
                <a
                  href="#contact"
                  aria-label={`Request a quotation: ${slide.alt.split('.')[0]}`}
                  className="absolute inset-0 focus:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-[#00E5FF]"
                  onClick={(event) => {
                    event.preventDefault();
                    onRequestQuote(slide.categoryId);
                  }}
                />
              </div>
            );
          })}

          <button
            type="button"
            aria-label="Previous banner"
            onClick={() => go(active - 1)}
            className={`${controlClass} absolute left-2 md:left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 md:w-12 md:h-12`}
          >
            <ChevronLeft className="w-5 h-5 md:w-6 md:h-6" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Next banner"
            onClick={() => go(active + 1)}
            className={`${controlClass} absolute right-2 md:right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 md:w-12 md:h-12`}
          >
            <ChevronRight className="w-5 h-5 md:w-6 md:h-6" aria-hidden="true" />
          </button>
        </div>

        {/* Pagination and pause sit below the artwork so they never cover its text or button. */}
        <div className="flex items-center justify-center gap-3 py-3">
          <button
            type="button"
            aria-label={userPaused ? 'Play banner rotation' : 'Pause banner rotation'}
            aria-pressed={userPaused}
            onClick={() => setUserPaused((value) => !value)}
            className={`${controlClass} w-8 h-8`}
          >
            {userPaused ? <Play className="w-4 h-4" aria-hidden="true" /> : <Pause className="w-4 h-4" aria-hidden="true" />}
          </button>
          <div className="flex items-center gap-1" role="group" aria-label="Choose banner">
            {SLIDES.map((slide, index) => (
              <button
                key={slide.id}
                type="button"
                aria-label={`Show banner ${index + 1} of ${count}`}
                aria-current={index === active ? 'true' : undefined}
                onClick={() => go(index)}
                className="group w-6 h-6 inline-flex items-center justify-center focus:outline-none cursor-pointer"
              >
                <span
                  className={`block h-2 rounded-full transition-all group-focus-visible:ring-2 group-focus-visible:ring-[#00E5FF] ${
                    index === active ? 'w-6 bg-[#00E5FF]' : 'w-2 bg-white/35 group-hover:bg-white/60'
                  }`}
                />
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
