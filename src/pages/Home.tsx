import { useState } from 'react';
import { motion } from 'motion/react';
import Balatro from '../components/Balatro';
import {
  Shield,
  Globe,
  Zap,
  MapPin,
  CheckCircle,
  HardHat,
  Award,
  BookOpen,
  Check,
  Gem,
  Layers,
  Compass,
  Drill
} from 'lucide-react';
import BannerCarousel from '../components/BannerCarousel';
import { CATEGORIES, FEATURE_CARDS, TRUSTED_BRANDS } from '../data';

interface HomeProps {
  onNavigate: (path: string) => void;
  /** Opens the quotation enquiry form with a category pre-selected. */
  onRequestQuote?: (categoryId: string) => void;
}

export default function Home({ onNavigate, onRequestQuote }: HomeProps) {
  const [activeTab, setActiveTab] = useState<'about' | 'mission' | 'vision'>('about');

  const getFeatureIcon = (iconName: string) => {
    switch (iconName) {
      case 'Shield':
        return <Shield className="w-8 h-8 text-[#FEA183]" />;
      case 'Globe':
        return <Globe className="w-8 h-8 text-[#FEA183]" />;
      case 'Zap':
        return <Zap className="w-8 h-8 text-[#FEA183]" />;
      case 'MapPin':
        return <MapPin className="w-8 h-8 text-[#FEA183]" />;
      case 'CheckCircle':
        return <CheckCircle className="w-8 h-8 text-[#FEA183]" />;
      case 'HardHat':
        return <HardHat className="w-8 h-8 text-[#FEA183]" />;
      default:
        return <Shield className="w-8 h-8 text-[#FEA183]" />;
    }
  };

  const tabContent = {
    about: 'Quartzite Trading Services is based in Port Sudan, Sudan, specializing in the sourcing and distribution of high-end geological and mining instrumentation for remote desert exploration and deep underground mining environments.',
    mission: 'Our mission is to equip mining operators, geologists, and exploration professionals with certified, durable, and field-ready tools that perform reliably in extreme conditions.',
    vision: 'Our vision is to become the trusted regional bridge between global mining equipment manufacturers and the fast-growing exploration sectors across the Middle East and Africa.'
  };

  const serviceCards = [
    { title: 'Mining Expertise', description: 'Field-ready equipment for exploration, laboratories, PPE, and operational success.', icon: Gem },
    { title: 'Geological Solutions', description: 'Precision supplies for sampling, mapping, resource evaluation, and assay workflows.', icon: Compass },
    { title: 'Industrial Supply', description: 'Certified products sourced for harsh mining, drilling, and remote project conditions.', icon: Layers }
  ];

  return (
    <div id="homepage-container" className="overflow-x-hidden bg-[#1B1F25]">
      
      {/* Advertising banners: every slide links into the existing quotation enquiry form */}
      <BannerCarousel onRequestQuote={(categoryId) => (onRequestQuote ? onRequestQuote(categoryId) : onNavigate('#contact'))} />

      {/* SECTION 1: HERO (split panel: dark text panel + rounded media panel) */}
      <section id="hero" className="bg-[#EEF0F3] pt-6 sm:pt-10 pb-6 sm:pb-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 rounded-[1.75rem] sm:rounded-[2.25rem] overflow-hidden shadow-2xl bg-[#333A43]">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}
              className="lg:col-span-5 relative z-10 p-7 sm:p-12 lg:p-14 flex flex-col justify-center space-y-6 text-left text-white"
            >
              <img src="/images/logo.png" alt="Quartzite Trading Services" className="h-16 sm:h-20 w-auto self-start" />
              <div className="inline-flex items-center space-x-2 self-start bg-white/10 px-4 py-2 rounded-full text-[11px] font-semibold tracking-widest uppercase text-[#FEA183]">
                <span className="w-2 h-2 rounded-full bg-[#FEA183] animate-pulse" />
                <span>Port Sudan, Sudan • Serving MEA</span>
              </div>
              <h1 className="font-display font-bold text-4xl sm:text-5xl xl:text-6xl leading-[1.02] tracking-tight uppercase">
                Equipped for
                <span className="block text-[#FEA183]">Every Challenge</span>
              </h1>
              <p className="max-w-md text-sm sm:text-base text-white/80 leading-relaxed">
                Geological tools, safety wear and field equipment, supplied from Port Sudan to mining and exploration teams.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <button
                  onClick={() => onNavigate('#categories')}
                  className="bg-[#FEA183] hover:bg-[#F58B6A] text-[#333A43] text-sm font-display font-bold py-3.5 px-8 rounded-full tracking-wider uppercase shadow-lg transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
                >
                  Explore Catalog
                </button>
                <button
                  onClick={() => onNavigate('#contact')}
                  className="border border-white/30 hover:border-[#FEA183] hover:text-[#FEA183] text-white text-sm font-display font-bold py-3.5 px-8 rounded-full tracking-wider uppercase transition-all duration-200 cursor-pointer"
                >
                  Request a Quotation
                </button>
              </div>
              <div className="flex items-end gap-6 pt-4 border-t border-white/10">
                <div className="flex items-end gap-2">
                  <span className="font-display text-5xl font-bold text-[#FEA183] leading-none">10+</span>
                  <span className="pb-1 text-xs uppercase tracking-widest text-white/70 leading-tight">Years of<br />experience</span>
                </div>
                <div className="flex items-end gap-2">
                  <span className="font-display text-5xl font-bold text-[#FEA183] leading-none">4</span>
                  <span className="pb-1 text-xs uppercase tracking-widest text-white/70 leading-tight">Core<br />categories</span>
                </div>
              </div>
            </motion.div>

            <div className="lg:col-span-7 relative min-h-[300px] sm:min-h-[420px] lg:min-h-[560px] bg-[#23282F]">
              <video
                autoPlay
                loop
                muted
                playsInline
                className="absolute inset-0 w-full h-full object-cover pointer-events-none"
              >
                <source src="/hero-equipped.mp4" type="video/mp4" />
              </video>
              <div className="absolute inset-0 bg-gradient-to-r from-[#333A43]/60 via-transparent to-transparent pointer-events-none" />
              <div className="absolute -left-10 top-0 h-full w-24 bg-[#FEA183] hero-stripe hidden lg:block pointer-events-none" />
              <div className="absolute right-6 bottom-6 bg-white/95 text-[#333A43] rounded-2xl px-5 py-4 shadow-xl max-w-[220px]">
                <div className="flex items-center gap-2 text-[#B84E2E] font-display font-bold text-xs tracking-wider uppercase">
                  <Award className="w-4 h-4" />
                  Certified supply
                </div>
                <p className="text-xs text-[#333A43]/70 mt-1 leading-snug">Field-tested equipment for mining and exploration teams.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 1b: SERVICE TILES */}
      <section id="services" className="bg-[#EEF0F3] pb-12 sm:pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid grid-cols-1 md:grid-cols-3 gap-5">
          {serviceCards.map((card, index) => {
            const Icon = card.icon;
            const dark = index === 1;
            return (
              <div
                key={card.title}
                className={`rounded-3xl p-8 flex flex-col gap-5 shadow-lg transition-transform duration-300 hover:-translate-y-1 ${
                  dark ? 'bg-[#333A43] text-white' : 'bg-white text-[#333A43]'
                }`}
              >
                <span className={`w-14 h-14 rounded-full flex items-center justify-center ${dark ? 'bg-[#FEA183]' : 'bg-[#FEA183]/25'}`}>
                  <Icon className={`w-7 h-7 ${dark ? 'text-[#333A43]' : 'text-[#B84E2E]'}`} />
                </span>
                <div>
                  <h3 className="font-display font-bold text-xl uppercase mb-2">{card.title}</h3>
                  <p className={`text-sm leading-relaxed ${dark ? 'text-white/70' : 'text-[#333A43]/70'}`}>{card.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* SECTION 2: ABOUT / TABS */}
      <section
        id="about"
        className="py-24 lg:py-32 bg-white text-[#333A43] border-t border-black/5 relative"
      >
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
            <div className="lg:col-span-5 relative">
              <div className="aspect-[4/5] overflow-hidden rounded-3xl shadow-2xl relative">
                <img
                  src="/images/ourstory.png"
                  alt="Mining and geological operations"
                  className="w-full h-full object-cover"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#333A43]/35 via-transparent to-transparent pointer-events-none" />
              </div>
              <div className="absolute -bottom-6 -right-6 bg-[#333A43] text-white p-6 max-w-xs shadow-2xl border border-white/10 space-y-2 z-10 hidden sm:block">
                <div className="flex items-center space-x-3 text-[#B84E2E]">
                  <Award className="w-5 h-5 shrink-0" />
                  <span className="font-display font-bold text-xs tracking-wider uppercase">Certified Supply</span>
                </div>
                <p className="text-white/70 text-xs leading-relaxed">
                  Authentic, field-tested equipment sourced for mining and exploration teams across MEA.
                </p>
              </div>
            </div>

            <div className="lg:col-span-7 space-y-8">
              <div>
                <div className="text-[#B84E2E] font-display font-bold text-sm tracking-widest uppercase mb-3">
                  Welcome to ..
                </div>
                <h2 className="font-display font-black text-5xl sm:text-6xl leading-none tracking-tight uppercase text-[#333A43]">
                  Quartzite Trading Services
                </h2>
              </div>

              <div className="grid grid-cols-3 bg-[#EEF0F3] overflow-hidden shadow-sm">
                {[
                  { id: 'about', label: 'About' },
                  { id: 'mission', label: 'Mission' },
                  { id: 'vision', label: 'Vision' }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as 'about' | 'mission' | 'vision')}
                    className={`relative py-5 px-3 font-display font-bold text-lg uppercase transition-all cursor-pointer ${
                      activeTab === tab.id ? 'bg-[#FEA183] text-[#333A43]' : 'text-[#333A43] hover:bg-[#333A43]/5'
                    }`}
                  >
                    <span className="relative z-10">{tab.label}</span>
                    {activeTab === tab.id && <span className="absolute inset-y-0 -right-6 w-12 bg-[#FEA183] skew-x-[-14deg] hidden md:block" />}
                  </button>
                ))}
              </div>

              <p className="text-[#333A43]/75 text-lg leading-relaxed max-w-3xl">
                {tabContent[activeTab]}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                {['Global OEM sourcing', 'Laboratory & PPE supply', 'Mining field readiness', 'Regional logistics support'].map((item) => (
                  <div key={item} className="flex items-center gap-3 text-sm font-bold text-[#333A43]">
                    <span className="bg-[#FEA183]/20 text-[#B84E2E] p-1.5 rounded-full">
                      <Check className="w-4 h-4 stroke-[3]" />
                    </span>
                    <span>{item}</span>
                  </div>
                ))}
              </div>

              <button
                onClick={() => onNavigate('#contact')}
                className="mt-3 border border-[#B84E2E] text-[#333A43] hover:bg-[#FEA183] font-display font-bold text-sm tracking-[0.2em] uppercase px-12 py-4 rounded-full transition-all cursor-pointer"
              >
                About Us
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 3: EQUIPMENT CATEGORIES / SERVICE CARDS */}
      <section
        id="categories"
        className="py-24 bg-[#EEF0F3] text-[#333A43] border-t border-black/5 relative"
      >
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center space-y-4 max-w-3xl mx-auto mb-16">
            <h2 className="font-display font-bold text-4xl sm:text-5xl leading-none tracking-tight uppercase text-[#333A43]">
              Equipment Categories
            </h2>
            <div className="h-1 w-20 bg-[#FEA183] mx-auto" />
            <p className="text-[#333A43]/70 text-base leading-relaxed">
              Workwear, safety footwear, geological tools and navigation gear, supplied from Port Sudan.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {CATEGORIES.map((category) => (
              <div
                key={category.id}
                onClick={() => onNavigate(`/categories/${category.id}`)}
                className="group relative h-80 overflow-hidden rounded-3xl shadow-xl cursor-pointer transition-all duration-300 bg-white"
              >
                <img
                  src={category.imageUrl}
                  alt={category.name}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#333A43]/95 via-[#333A43]/55 to-transparent transition-opacity" />
                <div className="absolute top-0 right-0 w-32 h-full bg-[#FEA183]/20 hero-right-slab" />
                <div className="absolute inset-0 p-8 flex flex-col justify-end items-start z-10">
                  <span className="font-display font-bold text-2xl text-white tracking-wide uppercase">
                    {category.name}
                  </span>
                  <p className="text-white/70 text-sm mt-2 max-w-xs">{category.description}</p>
                  <div className="w-8 h-0.5 bg-[#FEA183] mt-4 group-hover:w-20 transition-all duration-300" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 4: TRUSTED BRANDS */}
      <section id="brands" className="py-16 bg-white border-y border-black/5">
        <div className="max-w-7xl mx-auto px-6 text-center space-y-8">
          <span className="text-[#333A43]/40 font-display font-semibold text-xs tracking-widest uppercase block">
            TRUSTED BRANDS WE CARRY
          </span>
          <div className="flex flex-wrap items-center justify-around gap-x-12 gap-y-6">
            {TRUSTED_BRANDS.map((brand) => (
              <span
                key={brand}
                className="font-display font-bold text-2xl text-black/30 tracking-tight hover:text-[#B84E2E] transition-colors whitespace-nowrap cursor-default uppercase"
              >
                {brand}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 5: WHY QUARTZITE TS? */}
      <section id="why-us" className="py-24 bg-[#333A43] text-white relative overflow-hidden">
        <div className="absolute inset-0 z-0 pointer-events-none">
          <Balatro
            isRotate={false}
            mouseInteraction={false}
            pixelFilter={1020}
            color1="#4A525C"
            color2="#2A3038"
            color3="#FEA183"
          />
        </div>

        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="text-center space-y-4 max-w-3xl mx-auto mb-20">
            <h2 className="font-display font-bold text-4xl sm:text-5xl leading-none tracking-tight uppercase text-white">
              Why Quartzite TS?
            </h2>
            <div className="h-1 w-20 bg-[#FEA183] mx-auto" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {FEATURE_CARDS.map((card, index) => (
              <div
                key={index}
                className="bg-[#1B1F25]/60 hover:bg-[#1B1F25]/80 border border-white/10 hover:border-[#FEA183] p-8 rounded-2xl transition-all duration-300 group shadow-lg"
              >
                <div className="p-4 bg-white/5 border border-white/10 rounded-xl inline-block mb-6 group-hover:scale-105 transition-transform duration-300">
                  {getFeatureIcon(card.iconName)}
                </div>
                <h3 className="font-display font-bold text-xl tracking-wide uppercase text-white mb-3">
                  {card.title}
                </h3>
                <p className="text-white/60 text-sm leading-relaxed">{card.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* SECTION 6: FEATURE HIGHLIGHT – SAFETY */}
      <section id="safety" className="grid grid-cols-1 lg:grid-cols-2 text-[#333A43] border-t border-black/5">
        <div className="bg-[#FEA183] p-12 sm:p-20 xl:py-32 flex flex-col justify-center space-y-8">
          <div className="space-y-4">
            <h2 className="font-display font-bold text-4xl sm:text-5xl leading-none tracking-tight uppercase text-[#333A43]">
              Safety Above All
            </h2>
            <div className="h-1 w-16 bg-[#333A43]" />
          </div>

          <p className="text-[#333A43]/90 text-base leading-relaxed max-w-lg font-medium">
            In hazardous environments, PPE is your last line of defense. We supply industry-leading protective gear designed for the unique challenges of deep mining and extreme exploration.
          </p>

          <div className="space-y-4 text-sm font-bold text-[#333A43]">
            {[
              'Gas detection & respiratory protection',
              'High-impact head & face gear',
              'Technical workwear & extreme weather gear',
              'Fall protection systems'
            ].map((text) => (
              <div key={text} className="flex items-center space-x-3">
                <div className="bg-[#333A43]/10 p-1.5 rounded-full text-[#333A43]">
                  <Check className="w-4 h-4 stroke-[3]" />
                </div>
                <span>{text}</span>
              </div>
            ))}
          </div>

          <div className="pt-4">
            <button
              onClick={() => onNavigate('/categories/ppe')}
              className="bg-[#333A43] hover:bg-[#444C57] text-white font-display font-bold text-sm tracking-wider uppercase px-6 py-3.5 rounded transition-all cursor-pointer inline-flex items-center space-x-2 shadow-lg"
            >
              <span>View Safety Catalog</span>
            </button>
          </div>
        </div>

        <div className="relative aspect-square lg:aspect-auto h-full min-h-[400px]">
          <img
            src="/images/banners/02-site-safety-mobile.webp"
            alt="Built for site safety: protective footwear and industrial head protection"
            className="absolute inset-0 w-full h-full object-contain object-center bg-[#333A43]"
            loading="lazy"
            referrerPolicy="no-referrer"
          />
          <div className="absolute inset-0 bg-[#333A43]/10 pointer-events-none" />
        </div>
      </section>
    </div>
  );
}
