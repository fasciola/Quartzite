import { useEffect, useMemo, useRef, useState } from 'react';
import type { Key, ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { ArrowRight, ChevronLeft, ChevronRight, Check, Pause, Play } from 'lucide-react';
import { CATEGORIES, FEATURE_CARDS, TRUSTED_BRANDS, refreshCatalog, useCatalog } from '../data';
import type { Product } from '../types';

interface HomeProps {
  onNavigate: (path: string) => void;
  /** Opens the quotation enquiry form with a category pre-selected. */
  onRequestQuote?: (categoryId: string) => void;
}

const PHOTOS = {
  workwear: '/images/homepage/01-hero-workwear.webp',
  safety: '/images/homepage/02-safety-equipment.webp',
  geology: '/images/homepage/03-geology-exploration.webp',
  field: '/images/homepage/04-field-equipment.webp',
};

const HERO_SLIDES = [
  {
    image: PHOTOS.workwear,
    alt: 'Navy coveralls, shirt, hi-vis hoodie and vest on a rail in a concrete showroom',
    kicker: 'Quartzite Trading Services',
    title: 'Equipped for Every Challenge',
    description: 'Professional equipment for mining, exploration and industrial operations.',
    categoryId: 'workwear-hi-vis',
  },
  {
    image: PHOTOS.safety,
    alt: 'Safety boots, hard hats, safety glasses and gloves on concrete steps',
    kicker: 'Safety Equipment',
    title: 'Protection that works as hard as you do',
    description: 'Safety footwear, head protection, eyewear and gloves for demanding sites.',
    categoryId: 'safety-footwear',
  },
  {
    image: PHOTOS.geology,
    alt: 'Rock pick, geological compass, hand lens and mineral specimens',
    kicker: 'Geology & Exploration',
    title: 'Precision tools for the field',
    description: 'Rock picks, compasses and inspection tools for geologists and exploration teams.',
    categoryId: 'geology-field-tools',
  },
  {
    image: PHOTOS.field,
    alt: 'Field backpacks, handheld GPS, compass and notebook on concrete steps',
    kicker: 'Field Equipment',
    title: 'Explore with confidence',
    description: 'Navigation, survey and outdoor gear built for remote operations.',
    categoryId: 'navigation-survey',
  },
];

const COLLECTIONS = [
  { label: 'Safety Equipment', image: PHOTOS.safety, categoryId: 'safety-footwear', alt: 'Safety boots, hard hats and gloves' },
  { label: 'Geology & Exploration', image: PHOTOS.geology, categoryId: 'geology-field-tools', alt: 'Rock pick, compass and mineral specimens' },
  { label: 'Field Equipment', image: PHOTOS.field, categoryId: 'navigation-survey', alt: 'Field backpacks, GPS and compass' },
];

const MORE_CATEGORY_IDS = ['head-protection', 'magnification-inspection', 'bags-outdoor-gear', 'gloves', 'laboratory-reagents-gases', 'other-products'];

function Reveal({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string; key?: Key }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -8% 0px' }}
      transition={{ duration: 0.7, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

/** Brand video: plays muted while on screen (never when the visitor prefers reduced motion) and keeps native controls. */
function VideoShowcase() {
  const reduceMotion = useReducedMotion();
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video || reduceMotion || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) void video.play().catch(() => undefined);
        else video.pause();
      },
      { threshold: 0.5 },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, [reduceMotion]);

  return (
    <section id="video" className="bg-[#1B1F25] py-16 sm:py-24">
      <div className="max-w-6xl mx-auto px-5 sm:px-6">
        <Reveal className="text-center max-w-2xl mx-auto mb-10 sm:mb-12 space-y-3">
          <p className="font-display text-xs tracking-[0.25em] uppercase text-[#FEA183]">Quartzite in the field</p>
          <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-tight text-white">Equipped for every challenge</h2>
        </Reveal>
        <Reveal delay={0.1}>
          <div className="overflow-hidden rounded-3xl shadow-2xl bg-black aspect-video">
            <video
              ref={ref}
              className="w-full h-full object-cover"
              src="/hero-equipped.mp4"
              poster="/images/homepage/video-poster.webp"
              muted
              loop
              playsInline
              controls
              preload="none"
              aria-label="Quartzite Trading Services: equipped for every challenge"
            />
          </div>
        </Reveal>
      </div>
    </section>
  );
}

const pillPrimary =
  'inline-flex items-center justify-center gap-2 bg-[#FEA183] hover:bg-[#F58B6A] text-[#333A43] font-display font-bold text-sm tracking-wider uppercase px-8 min-h-[48px] rounded-full transition-colors cursor-pointer border-none';
const pillGhost =
  'inline-flex items-center justify-center gap-2 border border-white/35 hover:border-[#FEA183] hover:text-[#FEA183] text-white font-display font-bold text-sm tracking-wider uppercase px-8 min-h-[48px] rounded-full transition-colors cursor-pointer bg-transparent';
const roundBtn =
  'w-10 h-10 rounded-full border border-white/25 hover:border-[#FEA183] text-white flex items-center justify-center bg-transparent cursor-pointer';

export default function Home({ onNavigate, onRequestQuote }: HomeProps) {
  const reduceMotion = useReducedMotion();
  const [slide, setSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovering, setHovering] = useState(false);

  const requestQuote = (categoryId: string) => (onRequestQuote ? onRequestQuote(categoryId) : onNavigate('#contact'));

  // Rotate the hero every 7 s unless the visitor pauses it, hovers it or prefers reduced motion
  useEffect(() => {
    if (reduceMotion || paused || hovering) return;
    const timer = window.setTimeout(() => setSlide((current) => (current + 1) % HERO_SLIDES.length), 7000);
    return () => window.clearTimeout(timer);
  }, [slide, paused, hovering, reduceMotion]);

  // One real catalogue product per category, so the cards show actual product photographs
  const { products, status: catalogStatus } = useCatalog();
  const featured = useMemo(
    () =>
      CATEGORIES.map((category) => products.find((product) => product.category === category.id && product.imageUrl))
        .filter((product): product is Product => Boolean(product))
        .slice(0, 8),
    [products],
  );
  const moreCategories = CATEGORIES.filter((category) => MORE_CATEGORY_IDS.includes(category.id))
    .map((category) => ({
      ...category,
      imageUrl: category.imageUrl || products.find((product) => product.category === category.id)?.imageUrl,
    }));
  const active = HERO_SLIDES[slide];

  return (
    <div id="homepage-container" className="overflow-x-hidden bg-white text-[#333A43] pt-[72px] sm:pt-[84px]">
      {/* 1. SPLIT-SCREEN HERO */}
      <section
        id="hero"
        aria-roledescription="carousel"
        aria-label="Featured collections"
        className="grid grid-cols-1 lg:grid-cols-[32%_68%] lg:min-h-[640px]"
        onMouseEnter={() => setHovering(true)}
        onMouseLeave={() => setHovering(false)}
      >
        <div className="order-2 lg:order-1 bg-[#333A43] text-white px-6 sm:px-10 lg:px-12 py-12 lg:py-16 flex flex-col justify-center gap-6">
          <div key={slide} className="space-y-5 animate-fade-in" aria-live={paused ? 'polite' : 'off'}>
            <p className="font-display font-medium text-xs tracking-[0.25em] uppercase text-[#FEA183]">{active.kicker}</p>
            <h1 className="font-display font-bold text-4xl sm:text-5xl lg:text-[2.75rem] xl:text-5xl leading-[1.08] tracking-tight">{active.title}</h1>
            <p className="text-white/75 text-base leading-relaxed max-w-md">{active.description}</p>
          </div>
          <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row gap-3 pt-2">
            <button onClick={() => onNavigate('#categories')} className={pillPrimary}>
              Explore Products <ArrowRight className="w-4 h-4" />
            </button>
            <button onClick={() => requestQuote(active.categoryId)} className={pillGhost}>
              Request a Quotation
            </button>
          </div>
          <div className="flex items-center gap-3 pt-4">
            {HERO_SLIDES.map((item, index) => (
              <button
                key={item.kicker}
                onClick={() => setSlide(index)}
                aria-label={`Show ${item.kicker}`}
                aria-current={index === slide}
                className="p-2 -m-2 group bg-transparent border-none cursor-pointer"
              >
                <span className={`block h-1 rounded-full transition-all ${index === slide ? 'w-10 bg-[#FEA183]' : 'w-5 bg-white/30 group-hover:bg-white/60'}`} />
              </button>
            ))}
            <div className="ml-auto flex items-center gap-1">
              <button onClick={() => setSlide((slide + HERO_SLIDES.length - 1) % HERO_SLIDES.length)} aria-label="Previous slide" className={roundBtn}>
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button onClick={() => setSlide((slide + 1) % HERO_SLIDES.length)} aria-label="Next slide" className={roundBtn}>
                <ChevronRight className="w-4 h-4" />
              </button>
              {!reduceMotion && (
                <button onClick={() => setPaused((value) => !value)} aria-label={paused ? 'Play slideshow' : 'Pause slideshow'} className={roundBtn}>
                  {paused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="order-1 lg:order-2 relative aspect-[3/2] lg:aspect-auto bg-[#EEF0F3] overflow-hidden">
          {HERO_SLIDES.map((item, index) => (
            <img
              key={item.image}
              src={item.image}
              alt={item.alt}
              width={1536}
              height={1024}
              fetchPriority={index === 0 ? 'high' : 'low'}
              loading={index === 0 ? 'eager' : 'lazy'}
              decoding="async"
              aria-hidden={index !== slide}
              className={`absolute inset-0 w-full h-full object-cover transition-opacity ${reduceMotion ? '' : 'duration-1000'} ${
                index === slide ? 'opacity-100' : 'opacity-0'
              }`}
            />
          ))}
        </div>
      </section>

      {/* PROMOTION: custom-branded workwear banner (real link into the quotation form) */}
      <section id="promotion" className="bg-white pt-6 sm:pt-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <a
            href="#contact"
            onClick={(event) => {
              event.preventDefault();
              requestQuote('workwear-hi-vis');
            }}
            aria-label="Request a quotation for custom designed safety wear with your logo"
            className="block overflow-hidden rounded-2xl sm:rounded-3xl shadow-xl focus:outline-none focus-visible:ring-4 focus-visible:ring-[#FEA183]"
          >
            <picture>
              <source media="(max-width: 767px)" srcSet="/images/promo/custom-workwear-mobile.webp" width={1122} height={1402} />
              <img
                src="/images/promo/custom-workwear-desktop.webp"
                alt="Custom designed safety wear with your logo: branded uniforms, coveralls and high-visibility workwear"
                width={2000}
                height={667}
                loading="lazy"
                decoding="async"
                className="w-full h-auto"
              />
            </picture>
          </a>
        </div>
      </section>

      {/* 3. PRODUCT COLLECTIONS */}
      <section id="categories" className="bg-white py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-5 sm:px-6">
          <Reveal className="max-w-2xl mb-10 sm:mb-14">
            <p className="font-display text-xs tracking-[0.25em] uppercase text-[#B84E2E] mb-3">Collections</p>
            <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-tight">Equipment for every operation</h2>
          </Reveal>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
            {COLLECTIONS.map((item, index) => (
              <Reveal key={item.label} delay={index * 0.1} className={index === 2 ? 'col-span-2 md:col-span-1' : ''}>
                <button
                  onClick={() => onNavigate(`/categories/${item.categoryId}`)}
                  className="group block w-full text-left cursor-pointer bg-transparent border-none p-0"
                >
                  <div className="overflow-hidden rounded-2xl bg-[#EEF0F3] aspect-[4/5]">
                    <img
                      src={item.image}
                      alt={item.alt}
                      loading="lazy"
                      decoding="async"
                      className={`w-full h-full object-cover transition-transform duration-[900ms] ease-out ${reduceMotion ? '' : 'group-hover:scale-[1.05]'} ${
                        index === 0 ? 'object-[40%_50%]' : index === 1 ? 'object-[55%_50%]' : 'object-[30%_50%]'
                      }`}
                    />
                  </div>
                  <div className="flex items-center justify-between pt-4">
                    <span className="font-display font-semibold text-base sm:text-lg tracking-wide uppercase">{item.label}</span>
                    <ArrowRight className="w-5 h-5 text-[#B84E2E] transition-transform group-hover:translate-x-1" />
                  </div>
                </button>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <VideoShowcase />

      {/* 4. CUSTOM-BRANDED WORKWEAR */}
      <section id="custom-workwear" className="bg-[#EEF0F3] py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          <Reveal className="lg:col-span-7">
            <div className="overflow-hidden rounded-3xl aspect-[3/2] bg-white">
              <img
                src={PHOTOS.workwear}
                alt="Custom-branded coveralls, shirts, hoodies and safety vests on a rail"
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
            </div>
          </Reveal>
          <Reveal delay={0.1} className="lg:col-span-5 space-y-6">
            <p className="font-display text-xs tracking-[0.25em] uppercase text-[#B84E2E]">Custom-branded workwear</p>
            <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-tight leading-tight">Uniforms that carry your company logo</h2>
            <p className="text-[#333A43]/70 leading-relaxed">
              Coveralls, reflective shirts, hoodies and safety vests made to your specification and branded with your company logo, supplied to teams across Sudan and the region.
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm font-semibold">
              {['Coveralls', 'Reflective shirts', 'Branded hoodies', 'Hi-vis safety vests'].map((item) => (
                <li key={item} className="flex items-center gap-3">
                  <span className="bg-[#FEA183]/30 text-[#B84E2E] p-1 rounded-full">
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
            <button onClick={() => requestQuote('workwear-hi-vis')} className={`${pillPrimary} mt-2`}>
              Request a Quotation <ArrowRight className="w-4 h-4" />
            </button>
          </Reveal>
        </div>
      </section>

      {/* 5. GEOLOGY AND EXPLORATION (asymmetric) */}
      <section id="geology" className="bg-white py-16 sm:py-24 overflow-hidden">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-0 items-center">
          <Reveal className="lg:col-span-5 lg:pr-14 order-2 lg:order-1 space-y-6">
            <p className="font-display text-xs tracking-[0.25em] uppercase text-[#B84E2E]">Geology &amp; exploration</p>
            <h2 className="font-display font-bold text-3xl sm:text-4xl lg:text-5xl tracking-tight leading-[1.05]">Built for the field geologist</h2>
            <p className="text-[#333A43]/70 leading-relaxed max-w-md">
              Rock picks, geological compasses, hand lenses and inspection tools sourced for exploration crews working far from the nearest supplier.
            </p>
            <button
              onClick={() => onNavigate('/categories/geology-field-tools')}
              className="inline-flex items-center gap-2 font-display font-bold text-sm tracking-wider uppercase text-[#333A43] border-b-2 border-[#FEA183] pb-1 hover:text-[#B84E2E] cursor-pointer bg-transparent border-x-0 border-t-0"
            >
              View geology tools <ArrowRight className="w-4 h-4" />
            </button>
          </Reveal>
          <Reveal delay={0.1} className="lg:col-span-7 order-1 lg:order-2">
            <div className="overflow-hidden rounded-[2rem] aspect-[3/2] lg:aspect-[4/3] bg-[#EEF0F3]">
              <img src={PHOTOS.geology} alt="Geological compass, rock pick, hand lens and mineral specimens" loading="lazy" decoding="async" className="w-full h-full object-cover" />
            </div>
          </Reveal>
        </div>
      </section>

      {/* 6. FEATURED PRODUCTS (real catalogue photographs) */}
      <section id="featured-products" className="bg-[#EEF0F3] py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-5 sm:px-6">
          <Reveal className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 sm:mb-14">
            <div>
              <p className="font-display text-xs tracking-[0.25em] uppercase text-[#B84E2E] mb-3">Featured products</p>
              <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-tight">From the catalogue</h2>
            </div>
            <p className="text-sm text-[#333A43]/60 max-w-sm">Real products available through Quartzite. Open a category to see the full range and add items to your quotation request.</p>
          </Reveal>
          {featured.length === 0 && (
            <div className="flex items-center gap-4 text-sm text-[#333A43]" role="status">
              <p>{catalogStatus === 'loading' ? 'Loading catalog…' : catalogStatus === 'unavailable' ? 'The catalog is temporarily unavailable. You can still request a quote.' : 'There are currently no products to display.'}</p>
              {catalogStatus === 'unavailable' && (
                <button type="button" onClick={() => void refreshCatalog()} className="font-semibold underline">Retry</button>
              )}
            </div>
          )}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            {featured.map((product, index) => (
              <Reveal key={product.id} delay={(index % 4) * 0.08}>
                <button
                  onClick={() => onNavigate(`/categories/${product.category}`)}
                  className="group block w-full text-left cursor-pointer bg-white rounded-2xl overflow-hidden border-none p-0 shadow-sm hover:shadow-xl transition-shadow duration-300"
                >
                  <div className="aspect-square bg-white p-4 flex items-center justify-center overflow-hidden">
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className={`max-w-full max-h-full object-contain transition-transform duration-500 ${reduceMotion ? '' : 'group-hover:scale-105'}`}
                    />
                  </div>
                  <div className="p-4 border-t border-black/5">
                    <p className="font-sans font-semibold text-sm leading-snug line-clamp-2 min-h-[2.5rem]">{product.name}</p>
                    <p className="text-[11px] uppercase tracking-widest text-[#333A43]/50 mt-1">
                      {CATEGORIES.find((category) => category.id === product.category)?.name}
                    </p>
                  </div>
                </button>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 7. FIELD EQUIPMENT (charcoal / light gray split) */}
      <section id="field-equipment" className="grid grid-cols-1 lg:grid-cols-2">
        <div className="relative min-h-[320px] sm:min-h-[420px] bg-[#EEF0F3] overflow-hidden">
          <img src={PHOTOS.field} alt="Field backpacks, handheld GPS, compass and notebook" loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover" />
        </div>
        <div className="bg-[#333A43] text-white px-6 sm:px-14 py-14 sm:py-20 flex flex-col justify-center">
          <Reveal className="space-y-6">
            <p className="font-display text-xs tracking-[0.25em] uppercase text-[#FEA183]">Field equipment</p>
            <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-tight leading-tight">Gear that goes where the work is</h2>
            <p className="text-white/70 leading-relaxed max-w-md">
              Backpacks, handheld GPS units, compasses and field notebooks for exploration and survey teams working in remote terrain.
            </p>
            <div className="flex flex-col sm:flex-row gap-3">
              <button onClick={() => onNavigate('/categories/navigation-survey')} className={pillPrimary}>
                Navigation &amp; survey
              </button>
              <button onClick={() => onNavigate('/categories/bags-outdoor-gear')} className={pillGhost}>
                Bags &amp; outdoor gear
              </button>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 8. MORE FROM THE CATALOGUE (existing categories, catalogue images) */}
      <section id="catalogue-more" className="bg-white py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-5 sm:px-6">
          <Reveal className="max-w-2xl mb-10 sm:mb-14">
            <p className="font-display text-xs tracking-[0.25em] uppercase text-[#B84E2E] mb-3">Supplies</p>
            <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-tight">Inspection, protection and site supplies</h2>
          </Reveal>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            {moreCategories.map((category, index) => (
              <Reveal key={category.id} delay={index * 0.08}>
                <button
                  onClick={() => onNavigate(`/categories/${category.id}`)}
                  className="group block w-full text-left cursor-pointer bg-transparent border-none p-0"
                >
                  {category.imageUrl && (
                    <div className="aspect-square rounded-2xl bg-[#EEF0F3] p-5 flex items-center justify-center overflow-hidden">
                      <img
                        src={category.imageUrl}
                        alt={category.name}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        className={`max-w-full max-h-full object-contain transition-transform duration-500 ${reduceMotion ? '' : 'group-hover:scale-105'}`}
                      />
                    </div>
                  )}
                  <p className="pt-3 font-display font-semibold text-sm sm:text-base uppercase tracking-wide">{category.name}</p>
                </button>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Why Quartzite + trusted brands (kept from the previous site; ids are used by footer links) */}
      <section id="about" className="bg-[#EEF0F3] py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-6">
          <Reveal className="mb-10">
            <p className="font-display text-xs tracking-[0.25em] uppercase text-[#B84E2E] mb-3">Why Quartzite TS</p>
            <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-tight max-w-2xl">Quartzite Trading Services, Port Sudan</h2>
          </Reveal>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 sm:gap-10">
            {FEATURE_CARDS.slice(0, 3).map((card, index) => (
              <Reveal key={card.title} delay={index * 0.08}>
                <div className="border-t-2 border-[#FEA183] pt-5">
                  <h3 className="font-display font-bold text-base tracking-wide uppercase mb-2">{card.title}</h3>
                  <p className="text-sm text-[#333A43]/70 leading-relaxed">{card.description}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section id="brands" className="bg-white py-12 border-y border-black/5">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 text-center space-y-6">
          <span className="text-[#333A43]/45 font-display font-semibold text-xs tracking-widest uppercase block">Trusted brands we carry</span>
          <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4">
            {TRUSTED_BRANDS.map((brand) => (
              <span key={brand} className="font-display font-bold text-lg sm:text-xl text-[#333A43]/30 tracking-tight uppercase whitespace-nowrap">
                {brand}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* 9. CONTACT AND QUOTATION */}
      <section id="quote-cta" className="bg-[#1B1F25] text-white py-16 sm:py-20">
        <Reveal className="max-w-3xl mx-auto px-6 text-center space-y-6">
          <h2 className="font-display font-bold text-3xl sm:text-4xl tracking-tight">Tell us what your team needs</h2>
          <p className="text-white/70 leading-relaxed">Send a quotation request and a sales engineer will reply within 24 hours.</p>
          <button onClick={() => onNavigate('#contact')} className={pillPrimary}>
            Request a Quotation <ArrowRight className="w-4 h-4" />
          </button>
        </Reveal>
      </section>
    </div>
  );
}
