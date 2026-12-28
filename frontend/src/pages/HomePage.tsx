import React, { useState, useEffect, useRef } from 'react';
import {
  ArrowRight,
  ChevronRight,
  ChevronLeft,
  Flower2,
  Sparkles,
  Heart,
  ShieldCheck,
  UserCheck,
  Check,
  MapPin,
  Instagram,
  Phone,
  FileText,
  UploadCloud,
  Stethoscope,
  Lock,
  Award
} from 'lucide-react';
import ConsultationForm from '../components/ConsultationForm';
import useScrollReveal from '../hooks/useScrollReveal';
import { API_BASE_URL, backendAssetUrl } from '../config';
import type { PageId } from '../types/navigation';

interface HomePageProps {
  onNavigateToPage: (page: PageId) => void;
  onOpenBookingModal: (prefills?: { category?: string; service?: string; branch?: string }) => void;
  onBookTreatment: (category: string, serviceId: string) => void;
}

// Hero background video. Drop the new high-quality renders into /public/hero/ using these
// names; until they exist the browser skips them and falls back to the current clips.
// Poster = first frame of the video, shown while it loads (dark fallback if missing).
const HERO_MEDIA = {
  desktop: {
    poster: '/hero/hero-desktop.jpg',
    sources: [
      { src: '/hero/hero-desktop.webm', type: 'video/webm' },
      { src: '/hero/hero-desktop.mp4', type: 'video/mp4' },
      { src: '/hero.mp4', type: 'video/mp4' }
    ]
  },
  mobile: {
    poster: '/hero/hero-mobile.jpg',
    sources: [
      { src: '/hero/hero-mobile.webm', type: 'video/webm' },
      { src: '/hero/hero-mobile.mp4', type: 'video/mp4' },
      { src: '/mobile%20view.mp4', type: 'video/mp4' }
    ]
  }
};

interface CareCategoryItem {
  id: string;
  tabLabel: string;
  protocolTitle: string;
  protocolDesc: string;
  protocolImage: string;
  services: Array<{
    title: string;
    desc: string;
    serviceId?: string;
  }>;
}

const DEFAULT_CARE_CATEGORIES: CareCategoryItem[] = [
  {
    id: 'skin',
    tabLabel: 'Clinical Dermatology',
    protocolTitle: 'Clinical Dermatology',
    protocolDesc: 'Evidence-based therapies for healthy, clear, and resilient skin.',
    protocolImage: '/skin_treatment_premium.png',
    services: [
      {
        title: 'Advanced Acne & Scar Revision',
        desc: 'Targeted laser and RF therapies to calm active acne and smooth deep scar tissue.',
        serviceId: 'acne'
      },
      {
        title: 'Medical Chemical Peels',
        desc: 'Clinical-strength formulation resurfacing to clarify texture and restore luminosity.',
        serviceId: 'peels'
      },
      {
        title: 'Dermatological Microdermabrasion',
        desc: 'Gentle mechanical exfoliation to eliminate cellular debris and refine skin grain.',
        serviceId: 'microdermabrasion'
      },
      {
        title: 'Eczema & Psoriasis Protocols',
        desc: 'Systemic evaluation and targeted clinical plans for chronic inflammatory disorders.',
        serviceId: 'eczema'
      }
    ]
  },
  {
    id: 'hair',
    tabLabel: 'Hair & Scalp Restoration',
    protocolTitle: 'Hair & Scalp Restoration',
    protocolDesc: 'Precision microsurgery and autologous bio-therapies for hair longevity.',
    protocolImage: '/hair_treatment_premium.png',
    services: [
      {
        title: 'Advanced FUE Hairline & Density Restoration',
        desc: 'Follicular unit extraction for permanent, natural density hairline design.',
        serviceId: 'fue-hair-transplant'
      },
      {
        title: 'Autologous Growth Factor Scalp Rejuvenation (GFC)',
        desc: 'High-concentration platelet bio-therapy targeting follicular root strength.',
        serviceId: 'gfc-therapy'
      },
      {
        title: 'Digital Scalp Trichoscopy Examination',
        desc: 'High-magnification microscopic scalp analysis to map density and follicle health.',
        serviceId: 'trichoscopy'
      },
      {
        title: 'Alopecia Areata Clinical Protocols',
        desc: 'Targeted intralesional and systemic clinical therapies for rapid hair regrowth.',
        serviceId: 'alopecia'
      }
    ]
  },
  {
    id: 'laser',
    tabLabel: 'Advanced Laser Therapies',
    protocolTitle: 'Advanced Laser Therapies',
    protocolDesc: 'US-FDA approved laser systems delivering precise, safe rejuvenation.',
    protocolImage: '/laser_suite_clinical.jpg',
    services: [
      {
        title: 'RevLite Q-Switched Laser Toning',
        desc: 'Dual-wavelength photoacoustic pulses to clear deep melasma and sun pigmentation.',
        serviceId: 'revlite-laser'
      },
      {
        title: 'ResurFX Fractional Non-Ablative Laser',
        desc: 'Deep dermal collagen remodelling to smooth surgical scars and fine lines.',
        serviceId: 'resurfx-laser'
      },
      {
        title: 'Advanced Triple-Wavelength Laser Hair Reduction',
        desc: 'Advanced contact cooling technology for permanent hair reduction across Indian skin.',
        serviceId: 'laser-hair-removal'
      },
      {
        title: 'Vascular Laser for Rosacea & Angiomas',
        desc: 'Specific light absorption to collapse dilated facial capillaries safely.',
        serviceId: 'vascular-laser'
      }
    ]
  },
  {
    id: 'aesthetics',
    tabLabel: 'Aesthetic Cosmetology',
    protocolTitle: 'Aesthetic Cosmetology',
    protocolDesc: 'Refined anti-aging and facial contouring tailored to natural facial balance.',
    protocolImage: '/facial_aesthetic_treatment.jpg',
    services: [
      {
        title: 'Advanced Anti-Aging & Wrinkle Correction',
        desc: 'Targeted neuromodulator therapies to soften dynamic forehead and eye lines.',
        serviceId: 'anti-aging'
      },
      {
        title: 'Hyaluronic Dermal Volume Restructuring',
        desc: 'Restores youthful mid-face contour, cheek fullness, and structural harmony.',
        serviceId: 'dermal-fillers'
      },
      {
        title: 'Medical Hydration & Radiance Infusion',
        desc: 'Multi-step ultrasound active serum infusion and oxygenation for healthy glow.',
        serviceId: 'hydra-glow'
      },
      {
        title: 'Double Chin Lipolysis & Jawline Sculpting',
        desc: 'Non-invasive submental contouring to sculpt a defined cervical profile.',
        serviceId: 'lipolysis'
      }
    ]
  }
];

const TESTIMONIALS = [
  {
    quote: "Our targeted combination of carbon-peel lasers and prescription retinoids calmed active cystic lesions while remodeling deep collagen scarring within 12 weeks.",
    doctor: "Dr. Amy Cherian",
    role: "Consultant Dermatologist",
    caseTitle: "Acne Scar Revision",
    avatar: "/doctor_amy.png",
    author: "Dr. Amy Cherian",
    treatment: "Acne Scar Revision"
  },
  {
    quote: "Micro-follicular unit extraction paired with structured GFC sessions achieved natural crown density and a resilient, organic hairline.",
    doctor: "Dr. Ryan Paul",
    role: "Trichology & Hair Specialist",
    caseTitle: "FUE Hair Restoration",
    avatar: "/doctor_ryan.png",
    author: "Dr. Ryan Paul",
    treatment: "FUE Hair Restoration"
  },
  {
    quote: "By addressing cellular barrier health and melanocyte regulation, our clinical regimen achieved sustained radiance with zero post-inflammatory rebound.",
    doctor: "Dr. Bismi George",
    role: "Chief Aesthetic Physician",
    caseTitle: "Skin Rejuvenation Protocol",
    avatar: "/doctor_bismi.png",
    author: "Dr. Bismi George",
    treatment: "Skin Rejuvenation Protocol"
  },
  {
    quote: "Clinical dermatology requires precise diagnosis before procedural intervention. Evidence-based care ensures safe, predictable, and lasting transformation.",
    doctor: "Dr. Yogiraj",
    role: "Founder & Chief Dermatologist",
    caseTitle: "Clinical Excellence",
    avatar: "/doctor_yogiraj.png",
    author: "Dr. Yogiraj",
    treatment: "Founder & Chief Dermatologist"
  }
];

const PATIENT_CARE_STAGES = [
  {
    num: '01',
    title: 'Listen',
    tag: 'Clinical Intake',
    desc: 'An unhurried consultation to understand your dermatological history, previous treatments, lifestyle, and individual aesthetic goals without pressure.',
    highlights: ['Unhurried 30-min dialog', 'Zero sales pressure', 'Holistic root-cause audit']
  },
  {
    num: '02',
    title: 'Understand',
    tag: 'Diagnostic Analysis',
    desc: 'Detailed clinical assessment and dermoscopic examination to evaluate skin phototype, follicular density, and underlying barrier health.',
    highlights: ['High-resolution dermoscopy', 'Phototype & barrier grading', 'Objective assessment']
  },
  {
    num: '03',
    title: 'Personalise',
    tag: 'Treatment Protocol',
    desc: 'Formulation of a customized, evidence-based treatment plan combining medical topicals, clinical procedures, or FDA-approved lasers.',
    highlights: ['Customized prescription', 'US-FDA approved technology', 'Milestone roadmap']
  },
  {
    num: '04',
    title: 'Care',
    tag: 'Sustained Recovery',
    desc: 'Gentle procedural execution by qualified physicians, transparent post-care instructions, and structured follow-up reviews to ensure sustained wellness.',
    highlights: ['Physician-administered', 'Comprehensive post-care kits', 'Scheduled reviews']
  }
];

interface PatientCareStandard {
  id: string;
  title: string;
  mandate: string;
  description: string;
  categoryTag: string;
  icon: React.ReactNode;
}

const PATIENT_CARE_STANDARDS_DATA: PatientCareStandard[] = [
  {
    id: '1',
    title: 'Informed Clinical Consent',
    mandate: 'Ethical Medical Practice',
    description: 'Every clinical procedure is preceded by comprehensive counseling on treatment options, realistic expectations, potential contraindications, and downtime.',
    categoryTag: 'Transparency & Ethics',
    icon: <FileText size={16} />
  },
  {
    id: '2',
    title: 'Confidentiality & Privacy',
    mandate: 'DPDP Act 2023 Compliant',
    description: 'Patient records, diagnostic imagery, and clinical histories are preserved under high-security encryption and strict statutory doctor-patient confidentiality.',
    categoryTag: 'Data Protection',
    icon: <Lock size={16} />
  },
  {
    id: '3',
    title: 'RMP Administered Protocols',
    mandate: 'NMC / SMR Certified Practitioners',
    description: 'All advanced dermatological therapies, lasers, and surgical interventions are conducted or directly supervised by Registered Medical Practitioners.',
    categoryTag: 'Qualified Care',
    icon: <Stethoscope size={16} />
  },
  {
    id: '4',
    title: 'NABH & ISO Safety Protocols',
    mandate: 'NABH Accredited (Trivandrum) & ISO 9001:2015',
    description: 'NABH accreditation for our Trivandrum centre and strict ISO 9001:2015 quality standards for hospital-grade disinfection, sterile consumables, and aseptic clinical suites.',
    categoryTag: 'Clinical Safety',
    icon: <ShieldCheck size={16} />
  },
  {
    id: '5',
    title: 'Evidence-Based Therapeutics',
    mandate: 'Peer-Reviewed Modalities',
    description: 'We administer only clinically validated, US FDA & CE cleared technologies with documented medical efficacy, strictly avoiding unproven marketing fads.',
    categoryTag: 'Scientific Rigor',
    icon: <Award size={16} />
  },
  {
    id: '6',
    title: 'Unhurried Clinical Consultations',
    mandate: 'Diagnostic Focus',
    description: 'Thorough physical examinations, dermatoscopic evaluations, and lifestyle analysis to uncover root causes rather than superficial temporary fixes.',
    categoryTag: 'Holistic Health',
    icon: <Heart size={16} />
  }
];

export const HomePage: React.FC<HomePageProps> = ({
  onNavigateToPage,
  onOpenBookingModal
}) => {
  const [careCategories, setCareCategories] = useState<CareCategoryItem[]>(DEFAULT_CARE_CATEGORIES);
  const [activeCareCategory, setActiveCareCategory] = useState<string>('skin');
  const [activeStage, setActiveStage] = useState<number>(1);
  const [testimonialIndex, setTestimonialIndex] = useState(0);
  const storiesScrollRef = useRef<HTMLDivElement>(null);
  const [isStoriesPaused, setIsStoriesPaused] = useState<boolean>(false);
  const heroVideoRef = useRef<HTMLVideoElement>(null);
  // Portrait hero video for phones and any tall screen (tablets, or phones in "Desktop site" mode,
  // which report a ~980px width); the landscape clip would be cropped to a zoomed-in sliver there.
  const isPortraitHero = () => window.innerWidth <= 768 || window.innerHeight > window.innerWidth;
  const [isMobile, setIsMobile] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return isPortraitHero();
    }
    return false;
  });
  const [isVideoLoaded, setIsVideoLoaded] = useState<boolean>(false);

  const { refresh } = useScrollReveal();

  useEffect(() => {
    refresh();
  }, [refresh]);

  useEffect(() => {
    fetch(`${API_BASE_URL}/care-categories`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          const mapped: CareCategoryItem[] = data.map((c: any) => ({
            id: c.id,
            tabLabel: c.tab_label,
            protocolTitle: c.protocol_title,
            protocolDesc: c.protocol_desc,
            protocolImage: backendAssetUrl(c.protocol_image_url || c.protocol_image) || '/skin_treatment_premium.png',
            services: Array.isArray(c.services) ? c.services : [],
          }));
          setCareCategories(mapped);
          setActiveCareCategory((prev) =>
            mapped.some((m) => m.id === prev) ? prev : mapped[0].id
          );
        }
      })
      .catch((err) => {
        console.warn('Error loading care categories from backend API, using local fallbacks:', err);
      });
  }, []);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(isPortraitHero());
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const heroMedia = isMobile ? HERO_MEDIA.mobile : HERO_MEDIA.desktop;

  useEffect(() => {
    if (heroVideoRef.current) {
      if (heroVideoRef.current.readyState >= 2) {
        setIsVideoLoaded(true);
      }
      heroVideoRef.current.play().catch(() => {});
    }
  }, [isMobile]);

  // Sync Care Journey activeStage with scrolling cards on desktop
  useEffect(() => {
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) return;
    if (window.innerWidth <= 960) return;

    const observers: IntersectionObserver[] = [];
    [1, 2, 3, 4].forEach((num) => {
      const el = document.getElementById(`stage-card-${num}`);
      if (!el) return;

      const obs = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting && window.innerWidth > 960) {
              setActiveStage(num);
            }
          });
        },
        { threshold: 0.5, rootMargin: '-10% 0px -25% 0px' }
      );
      obs.observe(el);
      observers.push(obs);
    });

    return () => {
      observers.forEach((obs) => obs.disconnect());
    };
  }, []);

  // Auto-running continuous carousel loop for Patient Stories
  useEffect(() => {
    const track = storiesScrollRef.current;
    if (!track) return;

    let animId: number;
    const speed = 0.8; // Smooth luxury auto-scroll

    const loop = () => {
      if (!isStoriesPaused && track) {
        track.scrollLeft += speed;
        const halfWidth = track.scrollWidth / 2;
        if (halfWidth > 0 && track.scrollLeft >= halfWidth) {
          track.scrollLeft -= halfWidth;
        } else if (track.scrollLeft < 0) {
          track.scrollLeft += halfWidth;
        }
      }
      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);

    return () => cancelAnimationFrame(animId);
  }, [isStoriesPaused]);

  const scrollStories = (direction: 'left' | 'right') => {
    if (storiesScrollRef.current) {
      const scrollAmount = 450;
      storiesScrollRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  const prevTestimonial = () => {
    setTestimonialIndex((prev) => (prev === 0 ? TESTIMONIALS.length - 1 : prev - 1));
  };

  const nextTestimonial = () => {
    setTestimonialIndex((prev) => (prev + 1) % TESTIMONIALS.length);
  };

  const currentTestimonial = TESTIMONIALS[testimonialIndex];
  const careData = careCategories.find((c) => c.id === activeCareCategory) || careCategories[0];

  // Scroll reveal observer for elements + automatic active stage on scroll
  useEffect(() => {
    if (typeof window === 'undefined') return;

    // 1. General scroll reveal observer for smooth entrance animations
    let revealObserver: IntersectionObserver | null = null;
    if ('IntersectionObserver' in window) {
      revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('reveal-active');
              revealObserver?.unobserve(entry.target);
            }
          });
        },
        {
          threshold: 0.05,
          rootMargin: '0px 0px 40px 0px',
        }
      );
    }

    const scanAndObserve = () => {
      const revealElements = document.querySelectorAll('.reveal, .reveal-stagger');
      revealElements.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight && rect.bottom > 0) {
          el.classList.add('reveal-active');
        } else if (!el.classList.contains('reveal-active') && revealObserver) {
          revealObserver.observe(el);
        }
      });
    };

    scanAndObserve();
    const timeoutId1 = setTimeout(scanAndObserve, 100);
    const timeoutId2 = setTimeout(scanAndObserve, 300);

    return () => {
      clearTimeout(timeoutId1);
      clearTimeout(timeoutId2);
      revealObserver?.disconnect();
    };
  }, []);

  return (
    <>
      {/* =================================================================
          1. CINEMATIC HERO SECTION: Animated Radiant Skin & Editorial Aesthetics
          ================================================================= */}
      <section className="master-hero-section">
        {/* Cinematic Video Background: Full-Size Responsive on Desktop & Mobile */}
        <div
          className="master-hero-img-wrap"
          style={{ background: `#12100E url('${heroMedia.poster}') center / cover no-repeat` }}
        >
          <video
            ref={heroVideoRef}
            key={isMobile ? 'mobile' : 'desktop'}
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
            className={`master-hero-video-bg ${isVideoLoaded ? 'video-loaded' : 'video-loading'}`}
            onLoadedData={() => setIsVideoLoaded(true)}
            onCanPlay={() => setIsVideoLoaded(true)}
            onPlaying={() => setIsVideoLoaded(true)}
          >
            {heroMedia.sources.map((source) => (
              <source key={source.src} src={source.src} type={source.type} />
            ))}
          </video>
        </div>

        {/* Ambient Warm Rose-Gold Glow on Peonies */}
        <div className="master-hero-ambient-glow" />

        {/* Floating Luminous Particle & Petal Accents */}
        <div className="master-hero-particles-container">
          <div className="hero-particle hero-particle-1" />
          <div className="hero-particle hero-particle-2" />
          <div className="hero-particle hero-particle-3" />
          <div className="hero-particle hero-particle-4" />
        </div>

        {/* Contrast & Vignette Overlays */}
        <div className="master-hero-overlay-dark" />
        <div className="master-hero-overlay-top" />
        <div className="master-hero-overlay-bottom" />

        {/* Main Hero Container */}
        <div className="container master-hero-container">
          <div className="master-hero-main-row">
            {/* Left Content Column */}
            <div className="master-hero-text-col">
              {/* Gold Luxury Provenance Eyebrow */}
              <div className="hero-luxury-eyebrow">
                <span className="hero-eyebrow-accent">✦</span>
                <span>EST. 1980 &bull; NABH ACCREDITED (TRIVANDRUM) &bull; ISO 9001:2015</span>
                <span className="hero-eyebrow-accent">✦</span>
              </div>

              <h1 className="master-hero-title">
                <span className="hero-title-line-wrap">
                  <span className="hero-title-line hero-title-line-1">Expert care.</span>
                </span>
                <span className="hero-title-line-wrap">
                  <span className="hero-title-line hero-title-line-2 master-hero-italic">Beautifully personal.</span>
                </span>
              </h1>

              {/* Poetic Authority Editorial Subtitle */}
              <p className="hero-luxury-subtext">
                Where board-certified dermatological science meets deeply unhurried, bespoke skin and hair restoration.
              </p>

              {/* Action Buttons */}
              <div className="master-hero-actions">
                <button
                  onClick={() => onOpenBookingModal()}
                  className="btn-hero-primary"
                >
                  <span>Book a Consultation</span>
                  <ArrowRight size={16} />
                </button>

                <button
                  onClick={() => onNavigateToPage('treatments')}
                  className="btn-hero-secondary"
                >
                  <span>Explore Treatments</span>
                  <ArrowRight size={16} />
                </button>
              </div>

              {/* Elevated Luxury Metric Capsule */}
              <div className="hero-luxury-metrics-capsule">
                <div className="hero-luxury-metric-item">
                  <span className="hero-metric-gold">45+</span>
                  <span className="hero-metric-label">Years</span>
                </div>
                <span className="hero-metric-sep">|</span>
                <div className="hero-luxury-metric-item">
                  <span className="hero-metric-gold">10K+</span>
                  <span className="hero-metric-label">Patients</span>
                </div>
                <span className="hero-metric-sep">|</span>
                <div className="hero-luxury-metric-item">
                  <span className="hero-metric-gold">2</span>
                  <span className="hero-metric-label">Locations</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          2. FEATURE RIBBON STRIP (5 Pillars)
          ================================================================= */}
      <section className="master-ribbon-strip">
        <div className="container master-ribbon-container">
          <div className="master-ribbon-items-row mobile-horizontal-track">
            <div className="master-ribbon-item">
              <div className="master-ribbon-icon-circle">
                <UserCheck size={16} />
              </div>
              <span className="master-ribbon-label">Expert Dermatologists</span>
            </div>

            <div className="master-ribbon-item">
              <div className="master-ribbon-icon-circle">
                <Heart size={16} />
              </div>
              <span className="master-ribbon-label">Personalised Treatment Plans</span>
            </div>

            <div className="master-ribbon-item">
              <div className="master-ribbon-icon-circle">
                <Sparkles size={16} />
              </div>
              <span className="master-ribbon-label">Advanced Technology</span>
            </div>

            <div className="master-ribbon-item">
              <div className="master-ribbon-icon-circle">
                <ShieldCheck size={16} />
              </div>
              <span className="master-ribbon-label">Safe &amp; Effective Treatments</span>
            </div>

            <div className="master-ribbon-item">
              <div className="master-ribbon-icon-circle">
                <Flower2 size={16} />
              </div>
              <span className="master-ribbon-label">Compassionate Patient Care</span>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          3. HERITAGE & CLINICAL MASTERY (Evidence-Based Dermatology & Trichology – ISO 9001:2015 Certified)
          ================================================================= */}
      <section className="heritage-mastery-section">
        <div className="container">
          <div className="heritage-mastery-grid">
            {/* Left: Clinic Reception Image with Luxury Architectural Showcase */}
            <div className="reveal reveal-left">
              <div className="heritage-photo-wrap">
                {/* Warm Ambient Halo behind the frame */}
                <div className="heritage-ambient-halo" />

                {/* Photo Frame containing the reception desk photo */}
                <div className="heritage-photo-frame">
                  <img
                    src="/ycdc_3d_render_pharmacy.jpg"
                    onError={(e) => { e.currentTarget.src = '/ycdc_reception_desk.png'; }}
                    alt="Dr. Yogiraj Centre for Dermatology &amp; Cosmetology Architectural Flagship Suite"
                    loading="lazy"
                  />

                  {/* Gradient shadow overlay for legibility of badges */}
                  <div className="heritage-photo-overlay" />

                  {/* Floating Gold Heritage Badge (Top-Left) */}
                  <div className="heritage-floating-badge">
                    <span className="heritage-badge-sparkle">✦</span>
                    <span>EST. 1980 &bull; FLAGSHIP SUITE</span>
                  </div>

                  {/* Frosted Glass Caption Pill (Bottom) */}
                  <div className="heritage-caption-pill">
                    <span className="heritage-status-pulse" />
                    <span>Pattom &amp; Whitefield Clinical Centres</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right: Heritage & ISO Content */}
            <div className="heritage-content-col reveal reveal-right">
              {/* Decorative flourish line above badge */}
              <svg width="74" height="12" viewBox="0 0 74 12" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ marginBottom: '14px', display: 'block', opacity: 0.85 }}>
                <path d="M1 6C13 1 22 11 37 6C52 1 61 11 73 6" stroke="#B7C3AE" strokeWidth="1.5" strokeLinecap="round" />
              </svg>

              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '14px' }}>
                <span className="section-pill-badge" style={{ margin: 0 }}>
                  HERITAGE &amp; CLINICAL MASTERY
                </span>
                <span style={{
                  fontSize: '0.74rem',
                  fontWeight: 700,
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  color: 'var(--color-soldier-green)',
                  background: '#EEF3EB',
                  border: '1px solid #C8D1C0',
                  borderRadius: '9999px',
                  padding: '5px 14px',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px'
                }}>
                  <ShieldCheck size={14} color="#B49A68" /> NABH ACCREDITED (TRIVANDRUM) &bull; ISO 9001:2015
                </span>
              </div>

              <h2 className="heritage-title">
                Evidence-Based Dermatology &amp; Trichology &ndash; NABH Accredited &amp; ISO 9001:2015 Certified
              </h2>

              <div className="heritage-quote-box">
                <p className="heritage-quote-text" style={{ fontSize: '1.08rem' }}>
                  &ldquo;NABH Accredited for our Trivandrum centre and ISO Certified for quality and safety, YCDC meets rigorous national healthcare and international standards, giving you peace of mind along with effective, personalized solutions.&rdquo;
                </p>
              </div>

              <p className="heritage-body-p">
                Our team of expert Dermatologists and Hair Transplant Surgeons specializes in skin rejuvenation, laser treatments, hair restoration, and hair transplant procedures. We work closely with each client to provide customized skin care and hair solutions, helping you achieve healthy, glowing skin and thick, voluminous hair.
              </p>

              <p className="heritage-body-p">
                At YCDC, we bring over 50 years of expertise in advanced skin care and hair treatments, combining experience with innovation to deliver exceptional results. Our clinics in Trivandrum, Kerala, and Bangalore, Karnataka, are equipped with state-of-the-art dermatology and hair restoration technology, ensuring precision, safety, and superior outcomes.
              </p>

              {/* Signature & Membership Badge (Single Line) */}
              <div className="heritage-footer-row">
                <div className="heritage-signature-box">
                  <img
                    src="/images/site/Yogiraj-2.png"
                    onError={(e) => { e.currentTarget.src = '/Yogiraj-2.png'; }}
                    alt="Dr. Yogiraj"
                    className="heritage-signature-img"
                  />
                </div>

                <div className="heritage-badge-info">
                  <strong>
                    <Check size={16} color="#536B4C" /> Over 50 Years of Clinical Expertise
                  </strong>
                  <span className="heritage-badge-subtitle">
                    NABH Accredited (Trivandrum) &bull; ISO 9001:2015 Certified &bull; National Healthcare Standards
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          4. STRUCTURED CLINICAL & AESTHETIC CARE (Given Image 2)
          ================================================================= */}
      <section className="care-categories-section">
        <div className="container">
          <div className="care-categories-header reveal reveal-up">
            <span className="section-pill-badge">
              CARE CATEGORIES
            </span>
            <h2 className="care-categories-title">
              Structured Clinical &amp; Aesthetic Care
            </h2>
            <p className="care-categories-sub">
              Explore our integrated medical specialties. Rather than generic treatment packages, every therapy is formulated after clinical assessment.
            </p>
          </div>

          {/* Category Tabs */}
          <div className="care-tabs-row mobile-horizontal-track reveal reveal-up">
            {careCategories.map((cat) => {
              const isActive = careData?.id === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCareCategory(cat.id)}
                  className={`care-tab-btn ${isActive ? 'active' : ''}`}
                >
                  {cat.tabLabel}
                </button>
              );
            })}
          </div>

          {/* Active Category Content */}
          <div className="care-content-grid">
            {/* Left: 4 Treatment Cards List */}
            <div className="care-services-list reveal reveal-left">
              {careData.services.map((srv, idx) => (
                <div
                  key={idx}
                  className="care-service-item"
                  onClick={() => onNavigateToPage('treatments')}
                  style={{ cursor: 'pointer' }}
                  title="View procedure details in treatments catalogue"
                >
                  <div style={{ flex: 1 }}>
                    <h4 className="care-service-item-title">{srv.title}</h4>
                    <p className="care-service-item-desc">{srv.desc}</p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <ChevronRight size={16} style={{ color: '#889988', opacity: 0.8 }} />
                  </div>
                </div>
              ))}

              {/* Actions */}
              <div className="care-services-actions">
                <button
                  onClick={() => onNavigateToPage('treatments')}
                  className="btn-care-primary"
                >
                  Explore All {careData.tabLabel} Procedures <ArrowRight size={15} />
                </button>
              </div>
            </div>

            {/* Right: Visual Protocol Card */}
            <div className="care-preview-card reveal reveal-right">
              <img
                src={careData.protocolImage}
                alt={careData.protocolTitle}
                className="care-preview-img"
              />
              <div className="care-preview-overlay" />
              <div className="care-preview-caption">
                <span className="care-preview-pill">CLINICAL PROTOCOL</span>
                <h3 className="care-preview-title">{careData.protocolTitle}</h3>
                <p className="care-preview-desc">{careData.protocolDesc}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          5. OUR SPECIALITIES: Skin Care, Hair Care & Aesthetics
          ================================================================= */}
      <section className="master-specialities-section">
        <div className="container">
          <div className="master-specialities-header reveal reveal-up">
            <div style={{ textAlign: 'left' }}>
              <div className="master-section-eyebrow">OUR SPECIALITIES</div>
              <h2 className="master-section-title">
                Complete Care for<br />Your Skin, Hair &amp; Confidence
              </h2>
            </div>

            <div className="master-specialities-header-right">
              <p className="master-specialities-sub">
                From medical dermatology to advanced aesthetics, we offer evidence-based treatments tailored to your unique needs.
              </p>
              <button
                onClick={() => onNavigateToPage('treatments')}
                className="master-view-all-link"
              >
                View All Treatments &rarr;
              </button>
            </div>
          </div>

          {/* 3 Wide Arched Cards */}
          <div className="master-specialities-grid">
            <div
              className="master-spec-card reveal reveal-left"
              onClick={() => onNavigateToPage('treatments')}
            >
              <div className="master-spec-img-wrap">
                <img src="/arched_skin.jpg" alt="Skin Care at YCDC" />
              </div>
              <div className="master-spec-card-content">
                <div style={{ textAlign: 'left' }}>
                  <h3 className="master-spec-card-title">Skin Care</h3>
                  <p className="master-spec-card-desc">Healthy, radiant skin at every stage.</p>
                </div>
                <div className="master-spec-arrow-circle">
                  <ArrowRight size={16} />
                </div>
              </div>
            </div>

            <div
              className="master-spec-card reveal reveal-up"
              onClick={() => onNavigateToPage('treatments')}
            >
              <div className="master-spec-img-wrap">
                <img src="/arched_hair.jpg" alt="Hair Care at YCDC" />
              </div>
              <div className="master-spec-card-content">
                <div style={{ textAlign: 'left' }}>
                  <h3 className="master-spec-card-title">Hair Care</h3>
                  <p className="master-spec-card-desc">Stronger, healthier hair with expert care.</p>
                </div>
                <div className="master-spec-arrow-circle">
                  <ArrowRight size={16} />
                </div>
              </div>
            </div>

            <div
              className="master-spec-card reveal reveal-right"
              onClick={() => onNavigateToPage('treatments')}
            >
              <div className="master-spec-img-wrap">
                <img src="/arched_aesthetics.jpg" alt="Aesthetics at YCDC" />
              </div>
              <div className="master-spec-card-content">
                <div style={{ textAlign: 'left' }}>
                  <h3 className="master-spec-card-title">Aesthetics</h3>
                  <p className="master-spec-card-desc">Enhance. Rejuvenate. Be your best you.</p>
                </div>
                <div className="master-spec-arrow-circle">
                  <ArrowRight size={16} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          6. THE FOUR STAGES OF PATIENT CARE (Care Journey)
          ================================================================= */}
      <section className="four-stages-section" style={{ position: 'relative', overflow: 'hidden' }}>
        {/* Ambient Decorative Graphic Orbs */}
        <div className="graphic-orb graphic-orb-gold" style={{ width: '480px', height: '480px', top: '-100px', right: '-100px' }} />
        <div className="graphic-orb graphic-orb-green" style={{ width: '420px', height: '420px', bottom: '-80px', left: '-80px' }} />

        <div className="container" style={{ position: 'relative', zIndex: 1 }}>
          <div className="four-stages-grid">
            {/* Left Narrative Column */}
            <div className="four-stages-left reveal reveal-left">
              <span className="section-pill-badge">
                CARE JOURNEY
              </span>
              <h2 className="four-stages-title">
                The Four Stages of Patient Care
              </h2>
              <p className="four-stages-desc">
                We do not apply standard formulas. Every patient&apos;s journey through YCDC follows an orderly, unhurried diagnostic path to identify root causes before initiating treatment.
              </p>

              {/* Quick Stepper Pills (Scrolls to card on desktop, selects active card on mobile) */}
              <div className="care-journey-stepper">
                {PATIENT_CARE_STAGES.map((stage, idx) => {
                  const stageNum = idx + 1;
                  const isActive = activeStage === stageNum;
                  return (
                    <button
                      key={stage.num}
                      type="button"
                      onClick={() => {
                        setActiveStage(stageNum);
                        if (typeof window !== 'undefined' && window.innerWidth > 960) {
                          const el = document.getElementById(`stage-card-${stageNum}`);
                          if (el) {
                            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                          }
                        }
                      }}
                      className={`care-step-pill ${isActive ? 'active' : ''}`}
                    >
                      <span className="step-pill-num">{stage.num}</span>
                      <span className="step-pill-title">{stage.title}</span>
                    </button>
                  );
                })}
              </div>

              <button
                onClick={() => onNavigateToPage('team')}
                className="btn-care-journey"
              >
                <UserCheck size={18} />
                <span>Meet Our Medical Specialists</span>
                <ArrowRight size={15} />
              </button>
            </div>

            {/* Right: Four Stages Stack */}
            <div className="four-stages-stack">
              {/* DESKTOP VIEW: List all 4 cards with scroll reveal animations */}
              <div className="care-journey-desktop-stack">
                {PATIENT_CARE_STAGES.map((stage, idx) => {
                  const stageNum = idx + 1;
                  const isActive = activeStage === stageNum;
                  return (
                    <div
                      key={stage.num}
                      id={`stage-card-${stageNum}`}
                      data-stage={stageNum}
                      className={`stage-card reveal reveal-up reveal-delay-${stageNum} ${isActive ? 'active' : ''}`}
                      onClick={() => setActiveStage(stageNum)}
                    >
                      <div className="stage-card-header">
                        <div className="stage-card-title-group">
                          <span className="stage-card-num">{stage.num}</span>
                          <h4 className="stage-card-name">{stage.title}</h4>
                        </div>
                        <span className="stage-phase-badge">{stage.tag}</span>
                      </div>

                      <p className="stage-card-text">{stage.desc}</p>

                      <div className="stage-card-highlights">
                        {stage.highlights.map((highlight, hIdx) => (
                          <span key={hIdx} className="stage-highlight-tag">
                            <Check size={13} className="stage-check-icon" />
                            {highlight}
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* MOBILE VIEW: Active single card by select */}
              <div className="care-journey-mobile-card">
                {(() => {
                  const currentStage = PATIENT_CARE_STAGES[activeStage - 1] || PATIENT_CARE_STAGES[0];
                  return (
                    <div
                      key={currentStage.num}
                      id={`mobile-stage-card-${activeStage}`}
                      data-stage={activeStage}
                      className="stage-card active animate-fade-in"
                    >
                      <div className="stage-card-header">
                        <div className="stage-card-title-group">
                          <span className="stage-card-num">{currentStage.num}</span>
                          <h4 className="stage-card-name">{currentStage.title}</h4>
                        </div>
                        <span className="stage-phase-badge">{currentStage.tag}</span>
                      </div>

                      <p className="stage-card-text">{currentStage.desc}</p>

                      <div className="stage-card-highlights">
                        {currentStage.highlights.map((highlight, hIdx) => (
                          <span key={hIdx} className="stage-highlight-tag">
                            <Check size={13} className="stage-check-icon" />
                            {highlight}
                          </span>
                        ))}
                      </div>

                      {/* Mobile Step Navigation Bar */}
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          marginTop: '22px',
                          paddingTop: '16px',
                          borderTop: '1px solid rgba(255, 255, 255, 0.12)'
                        }}
                      >
                        <span style={{ fontSize: '0.8rem', color: 'rgba(255, 255, 255, 0.7)', fontWeight: 500 }}>
                          Stage {activeStage} of {PATIENT_CARE_STAGES.length}
                        </span>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button
                            type="button"
                            disabled={activeStage <= 1}
                            onClick={() => setActiveStage((prev) => Math.max(1, prev - 1))}
                            style={{
                              padding: '6px 14px',
                              borderRadius: '9999px',
                              border: '1px solid rgba(255, 255, 255, 0.2)',
                              background: 'rgba(255, 255, 255, 0.08)',
                              color: activeStage <= 1 ? 'rgba(255, 255, 255, 0.3)' : '#FFFFFF',
                              cursor: activeStage <= 1 ? 'not-allowed' : 'pointer',
                              fontSize: '0.78rem',
                              display: 'flex',
                              alignItems: 'center',
                              gap: '4px',
                              transition: 'all 0.2s ease'
                            }}
                          >
                            <ChevronLeft size={14} /> Prev
                          </button>
                          <button
                            type="button"
                            disabled={activeStage >= PATIENT_CARE_STAGES.length}
                            onClick={() => setActiveStage((prev) => Math.min(PATIENT_CARE_STAGES.length, prev + 1))}
                            style={{
                              padding: '6px 14px',
                              borderRadius: '9999px',
                              border: '1px solid rgba(255, 255, 255, 0.2)',
                              background: activeStage >= PATIENT_CARE_STAGES.length ? 'rgba(255, 255, 255, 0.08)' : 'var(--color-soft-gold)',
                              color: activeStage >= PATIENT_CARE_STAGES.length ? 'rgba(255, 255, 255, 0.3)' : '#536B4C',
                              cursor: activeStage >= PATIENT_CARE_STAGES.length ? 'not-allowed' : 'pointer',
                              fontSize: '0.78rem',
                              fontWeight: 600,
                              display: 'flex',
                              alignItems: 'center',
                              gap: '4px',
                              transition: 'all 0.2s ease'
                            }}
                          >
                            Next <ChevronRight size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          7. REAL PEOPLE. REAL RESULTS. (Stories of Confidence)
          ================================================================= */}
      <section className="master-results-section" id="clinical-results">
        <div className="container">
          <div className="master-results-header reveal reveal-up">
            <div style={{ textAlign: 'left' }}>
              <div className="master-section-eyebrow">REAL PEOPLE. REAL RESULTS.</div>
              <h2 className="master-section-title">Stories of Confidence</h2>
            </div>
            <button
              onClick={() => onNavigateToPage('before-after')}
              className="master-view-more-link"
              aria-label="View more before and after clinical results"
            >
              View More Stories &rarr;
            </button>
          </div>

          <div className="master-results-grid">
            {/* Case 1: Acne Before / After Card */}
            <div className="master-ba-card reveal reveal-left">
              <div className="master-ba-images-row">
                <div className="master-ba-img-box">
                  <img src="/acne_before.png" alt="Acne Treatment Before" loading="lazy" />
                  <span className="master-ba-badge">Before</span>
                </div>
                <div className="master-ba-img-box">
                  <img src="/acne_after.png" alt="Acne Treatment After" loading="lazy" />
                  <span className="master-ba-badge">After</span>
                </div>
              </div>
            </div>

            {/* Case 2: Hair Before / After Card */}
            <div className="master-ba-card reveal reveal-up">
              <div className="master-ba-images-row">
                <div className="master-ba-img-box">
                  <img src="/hair_before.png" alt="Hair Restoration Before" loading="lazy" />
                  <span className="master-ba-badge">Before</span>
                </div>
                <div className="master-ba-img-box">
                  <img src="/hair_after.png" alt="Hair Restoration After" loading="lazy" />
                  <span className="master-ba-badge">After</span>
                </div>
              </div>
            </div>

            {/* Case 3: What Doctors Say / Clinical Insights */}
            <div className="master-testimonial-card reveal reveal-right" style={{ textAlign: 'left' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span style={{ fontSize: '0.72rem', fontWeight: 800, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#B9727B' }}>
                    WHAT DOCTORS SAY
                  </span>
                  <span className="master-testimonial-tag">{currentTestimonial.caseTitle}</span>
                </div>
                <div className="master-testimonial-quote-mark">&ldquo;</div>
                <p className="master-testimonial-quote-text">
                  &ldquo;{currentTestimonial.quote}&rdquo;
                </p>
              </div>

              <div className="master-testimonial-bottom-row">
                <div className="master-testimonial-author-group">
                  <img
                    src={currentTestimonial.avatar}
                    alt={currentTestimonial.doctor}
                    className="master-testimonial-avatar"
                  />
                  <div>
                    <h5 className="master-testimonial-name">{currentTestimonial.doctor}</h5>
                    <span style={{ fontSize: '0.76rem', color: '#6C7469', fontWeight: 500 }}>
                      {currentTestimonial.role}
                    </span>
                  </div>
                </div>

                <div className="master-testimonial-nav-arrows">
                  <button
                    onClick={prevTestimonial}
                    className="master-testimonial-nav-btn"
                    aria-label="Previous doctor insight"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button
                    onClick={nextTestimonial}
                    className="master-testimonial-nav-btn"
                    aria-label="Next doctor insight"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          8. ETHICAL MEDICAL GOVERNANCE & PATIENT CARE STANDARDS (NMC Compliant)
          ================================================================= */}
      <section className="patient-stories-section" id="clinical-governance">
        <div className="container">
          <div className="patient-stories-header reveal reveal-up">
            <div className="patient-stories-header-left">
              <span className="patient-stories-badge">CLINICAL GOVERNANCE</span>
              <h2 className="patient-stories-title">Evidence-Based Patient Care Standards</h2>
              <p className="patient-stories-sub">
                Our clinical protocols are framed in strict adherence to medical ethics, patient dignity, and informed clinical consent.
              </p>
            </div>

            <div className="patient-stories-nav-arrows">
              <button
                onClick={() => scrollStories('left')}
                className="patient-stories-nav-btn"
                aria-label="Previous standard"
              >
                <ChevronLeft size={20} />
              </button>
              <button
                onClick={() => scrollStories('right')}
                className="patient-stories-nav-btn"
                aria-label="Next standard"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          </div>

          <div
            className="patient-stories-carousel-wrapper"
            onMouseEnter={() => setIsStoriesPaused(true)}
            onMouseLeave={() => setIsStoriesPaused(false)}
            onTouchStart={() => setIsStoriesPaused(true)}
            onTouchEnd={() => setIsStoriesPaused(false)}
          >
            <div className="patient-stories-track" ref={storiesScrollRef}>
              {[...PATIENT_CARE_STANDARDS_DATA, ...PATIENT_CARE_STANDARDS_DATA].map((standard, idx) => (
                <div key={`${standard.id}-${idx}`} className="patient-story-card">
                  <div className="patient-story-top-row">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <span style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: '32px',
                        height: '32px',
                        borderRadius: '50%',
                        background: '#EEF3EB',
                        color: '#536B4C'
                      }}>
                        {standard.icon}
                      </span>
                      <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#536B4C', letterSpacing: '0.04em' }}>
                        {standard.id.padStart(2, '0')}
                      </span>
                    </div>
                    <span className="patient-story-pill">{standard.categoryTag}</span>
                  </div>

                  <p className="patient-story-quote" style={{ fontStyle: 'normal', color: '#3A4238', fontSize: '0.88rem', lineHeight: 1.6 }}>
                    {standard.description}
                  </p>

                  <div className="patient-story-divider" />

                  <div className="patient-story-footer">
                    <div className="patient-story-author-col">
                      <span className="patient-story-author">{standard.title}</span>
                      <span className="patient-story-location">{standard.mandate}</span>
                    </div>
                    <span className="patient-story-verified">
                      <ShieldCheck size={14} color="#536B4C" />
                      <span>Verified Standard</span>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          8. CONSULTATION FACILITIES / OUR CENTRES (Given Image 4)
          ================================================================= */}
      <section className="consultation-facilities-section">
        <div className="container">
          <div className="facilities-header reveal reveal-up">
            <span className="section-pill-badge">
              OUR CENTRES
            </span>
            <h2 className="facilities-title">
              Consultation Facilities
            </h2>
            <p className="facilities-sub">
              Visit our established clinical spaces equipped with surgical theatres, laser suites, and private diagnostic chambers.
            </p>
          </div>

          <div className="facilities-grid">
            {/* Center 1: Pattom, Trivandrum */}
            <div className="facility-card reveal reveal-left">
              <div>
                <div className="facility-card-header">
                  <div>
                    <h3 className="facility-card-name">Pattom, Trivandrum</h3>
                    <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#536B4C', letterSpacing: '0.05em', marginTop: '3px' }}>
                      NABH ACCREDITED &bull; ISO CERTIFIED
                    </div>
                  </div>
                </div>

                <div className="facility-meta-group">
                  <div className="facility-meta-label">Address</div>
                  <div className="facility-meta-val">
                    Marappalam Road, Opposite IndusInd Bank, Pattom, Thiruvananthapuram, Kerala - 695004
                  </div>
                </div>

                <div className="facility-meta-group">
                  <div className="facility-meta-label">Working Hours</div>
                  <div className="facility-meta-val">
                    Mon - Sat: 9:00 AM - 7:00 PM (Sunday: Open till 2:00 PM)
                  </div>
                </div>

                <div className="facility-meta-group">
                  <div className="facility-meta-label">Telephone Inquiries</div>
                  <div className="facility-meta-val">
                    <a href="tel:+914713100707" style={{ color: 'inherit', textDecoration: 'none', fontWeight: 600 }}>
                      +91 471 310 0707
                    </a>
                  </div>
                </div>
              </div>

              <div className="facility-actions-row">
                <a
                  href="https://maps.google.com/?q=YCDC+Pattom+Trivandrum"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-facility-maps"
                >
                  <MapPin size={15} />
                  <span>Open Maps</span>
                </a>
                <a
                  href="tel:+914713100707"
                  className="btn-facility-book"
                >
                  <Phone size={14} />
                  <span>Call Trivandrum</span>
                </a>
              </div>
            </div>

            {/* Center 2: Whitefield, Bangalore */}
            <div className="facility-card reveal reveal-right">
              <div>
                <div className="facility-card-header">
                  <h3 className="facility-card-name">Whitefield, Bangalore</h3>
                </div>

                <div className="facility-meta-group">
                  <div className="facility-meta-label">Address</div>
                  <div className="facility-meta-val">
                    4th Floor, Premium Square, Whitefield Main Road, Near ITPL, Bengaluru, Karnataka - 560066
                  </div>
                </div>

                <div className="facility-meta-group">
                  <div className="facility-meta-label">Working Hours</div>
                  <div className="facility-meta-val">
                    Mon - Sat: 9:00 AM - 7:00 PM (Sunday: Open till 2:00 PM)
                  </div>
                </div>

                <div className="facility-meta-group">
                  <div className="facility-meta-label">Telephone Inquiries</div>
                  <div className="facility-meta-val">
                    <a href="tel:+917593864264" style={{ color: 'inherit', textDecoration: 'none', fontWeight: 600 }}>
                      +91 75938 64264
                    </a>
                  </div>
                </div>
              </div>

              <div className="facility-actions-row">
                <a
                  href="https://maps.google.com/?q=YCDC+Whitefield+Bangalore"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-facility-maps"
                >
                  <MapPin size={15} />
                  <span>Open Maps</span>
                </a>
                <a
                  href="tel:+917593864264"
                  className="btn-facility-book"
                >
                  <Phone size={14} />
                  <span>Call Whitefield</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          8.5. REMOTE SCREENING: Request Online Virtual Diagnosis
          ================================================================= */}
      <section id="virtual-diagnosis" className="virtual-diagnosis-section">
        <div className="container">
          <div className="virtual-diagnosis-grid">
            {/* Left Narrative Column & 3 Steps */}
            <div className="virtual-diagnosis-left">
              <span className="section-pill-badge virtual-badge">
                REMOTE SCREENING
              </span>

              <h2 className="virtual-diagnosis-title">
                Request Online <br />
                Virtual Diagnosis
              </h2>

              <p className="virtual-diagnosis-subtext">
                Can&apos;t make it to our Bangalore or Trivandrum clinic? YCDC offers a secure, virtual pre-screening consultation.
              </p>

              <div className="virtual-steps-list">
                {/* Step 1 */}
                <div className="virtual-step-item">
                  <div className="virtual-step-icon-box">
                    <FileText size={20} />
                  </div>
                  <div className="virtual-step-text-wrap">
                    <h4 className="virtual-step-title">1. Share Concerns &amp; Symptoms</h4>
                    <p className="virtual-step-desc">
                      Fill out our diagnostic questionnaire regarding skin or hair concerns.
                    </p>
                  </div>
                </div>

                {/* Step 2 */}
                <div className="virtual-step-item">
                  <div className="virtual-step-icon-box">
                    <UploadCloud size={20} />
                  </div>
                  <div className="virtual-step-text-wrap">
                    <h4 className="virtual-step-title">2. Secure Photo Upload</h4>
                    <p className="virtual-step-desc">
                      Upload clear pictures of the affected skin area for dermatologist evaluation.
                    </p>
                  </div>
                </div>

                {/* Step 3 */}
                <div className="virtual-step-item">
                  <div className="virtual-step-icon-box">
                    <Stethoscope size={20} />
                  </div>
                  <div className="virtual-step-text-wrap">
                    <h4 className="virtual-step-title">3. Doctor Review &amp; Treatment Path</h4>
                    <p className="virtual-step-desc">
                      Our specialists review your details and contact you with custom prescriptions or clinic invitation.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Card: Virtual Screening Wizard Form */}
            <div className="virtual-diagnosis-card-wrap">
              <ConsultationForm />
            </div>
          </div>
        </div>
      </section>

      {/* =================================================================
          9. FOLLOW OUR JOURNEY (Social & Patient Education Gallery)
          ================================================================= */}
      <section className="follow-journey-section">
        <div className="container">
          <div className="follow-journey-header reveal reveal-up">
            <h2 className="follow-journey-title">
              Follow Our Journey
            </h2>
            <p className="follow-journey-sub">
              Updates, events, patient education and more from YCDC.
            </p>
          </div>

          <div className="journey-cards-grid reveal reveal-up">
            {/* Card 1: Doctor Consultation Office */}
            <a
              href="https://www.instagram.com/ycdc_in/"
              target="_blank"
              rel="noopener noreferrer"
              className="journey-card-item"
              title="Expert Clinical Consultation & Diagnosis"
            >
              <img
                src="/journey_doc_office.jpg"
                alt="YCDC Dermatologist in Consultation"
                className="journey-card-img"
              />
              <div className="journey-card-overlay">
                <div className="journey-card-insta-badge">
                  <Instagram size={17} />
                </div>
              </div>
            </a>

            {/* Card 2: Luxury Reception Lounge */}
            <a
              href="https://www.instagram.com/ycdc_in/"
              target="_blank"
              rel="noopener noreferrer"
              className="journey-card-item"
              title="YCDC Luxury Clinic Lounge"
            >
              <img
                src="/ycdc_3d_render_main_reception.jpg"
                onError={(e) => { e.currentTarget.src = '/ycdc_reception_lobby.jpg'; }}
                alt="YCDC Clinic Reception Lounge"
                className="journey-card-img"
              />
              <div className="journey-card-overlay">
                <div className="journey-card-insta-badge">
                  <Instagram size={17} />
                </div>
              </div>
            </a>

            {/* Card 3: Advanced Facial Cosmetic Therapy */}
            <a
              href="https://www.instagram.com/ycdc_in/"
              target="_blank"
              rel="noopener noreferrer"
              className="journey-card-item"
              title="Advanced Rejuvenation Treatments"
            >
              <img
                src="/facial_aesthetic_treatment.jpg"
                alt="Cosmetic Skin Treatment"
                className="journey-card-img"
              />
              <div className="journey-card-overlay">
                <div className="journey-card-insta-badge">
                  <Instagram size={17} />
                </div>
              </div>
            </a>

            {/* Card 4: Dr. Maya Senior Specialist */}
            <a
              href="https://www.instagram.com/ycdc_in/"
              target="_blank"
              rel="noopener noreferrer"
              className="journey-card-item"
              title="Medical Leadership & Clinical Team"
            >
              <img
                src="/doctor_maya.png"
                alt="Dr. Maya at YCDC"
                className="journey-card-img"
                style={{ objectPosition: 'top center', backgroundColor: '#F8FAF7' }}
              />
              <div className="journey-card-overlay">
                <div className="journey-card-insta-badge">
                  <Instagram size={17} />
                </div>
              </div>
            </a>

            {/* Card 5: Aesthetic Treatment Suite */}
            <a
              href="https://www.instagram.com/ycdc_in/"
              target="_blank"
              rel="noopener noreferrer"
              className="journey-card-item"
              title="State-of-the-Art Treatment Suites"
            >
              <img
                src="/luxury_treatment_suite.jpg"
                alt="YCDC Treatment Suite"
                className="journey-card-img"
              />
              <div className="journey-card-overlay">
                <div className="journey-card-insta-badge">
                  <Instagram size={17} />
                </div>
              </div>
            </a>

            {/* Card 6: Radiant Skin Petals */}
            <a
              href="https://www.instagram.com/ycdc_in/"
              target="_blank"
              rel="noopener noreferrer"
              className="journey-card-item"
              title="Healthy Skin, Happier You"
            >
              <img
                src="/banner_radiant_skin.jpg"
                alt="Radiant Skin Patient Care"
                className="journey-card-img"
              />
              <div className="journey-card-overlay">
                <div className="journey-card-insta-badge">
                  <Instagram size={17} />
                </div>
              </div>
            </a>
          </div>

          {/* Action Buttons */}
          <div className="follow-journey-actions reveal reveal-up">
            <a
              href="https://www.instagram.com/ycdc_in/"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-journey-instagram"
            >
              <Instagram size={17} /> Follow Us on Instagram &rarr;
            </a>

            <button
              type="button"
              onClick={() => onNavigateToPage('gallery')}
              className="btn-journey-more"
            >
              View More Posts
            </button>
          </div>
        </div>
      </section>
    </>
  );
};

export default HomePage;
