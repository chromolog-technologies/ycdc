import { useState, useEffect, lazy, Suspense } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Phone,
  MapPin,
  Menu,
  X,
  ArrowRight,
  Instagram,
  Youtube,
  Mail,
  Facebook,
  ShieldCheck,
  Lock,
  Award,
  ChevronUp,
  Calendar,
  MessageSquare,
  Sparkles,
  Stethoscope,
  Image as ImageIcon,
  BookOpen,
  ChevronRight,
  Compass,
  Activity
} from 'lucide-react';
import HomePage from './pages/HomePage';
import BookingWidget from './components/BookingWidget';
import ApplyNowModal from './components/ApplyNowModal';
import HeaderSearch from './components/HeaderSearch';
import { API_BASE_URL } from './config';
import useScrollReveal from './hooks/useScrollReveal';
import { getPageFromPath, PAGE_PATHS } from './routes/pageRoutes';
import type { PageId } from './types/navigation';
import { scrollToTop } from './utils/scroll';
import { useAppContext } from './contexts';
import { TRIVANDRUM_PHONES } from './data/contact';
import { RootLayout } from './layouts';
import { useAppDispatch, useAppSelector } from './store/hooks';
import {
  closeBookingModal,
  openBookingModal,
  setApplyModalOpen,
  setMobileMenuOpen,
  toggleMobileMenu
} from './store/appUiSlice';

import './App.css';

// Pages other than Home load on demand so the first visit downloads less
const AboutUs = lazy(() => import('./pages/AboutUs'));
const TreatmentsList = lazy(() => import('./pages/TreatmentsList'));
const ContactUs = lazy(() => import('./pages/ContactUs'));
const OurTeam = lazy(() => import('./pages/OurTeam'));
const BeforeAfter = lazy(() => import('./pages/BeforeAfter'));
const GalleryPage = lazy(() => import('./pages/GalleryPage'));
const BlogPage = lazy(() => import('./pages/BlogPage'));
const PrivacyPolicy = lazy(() => import('./pages/PrivacyPolicy'));
const AdminPortal = lazy(() => import('./pages/AdminPortal'));

interface MobileNavItem {
  id: PageId;
  label: string;
  icon: React.ComponentType<{ size?: number; style?: React.CSSProperties }>;
  badge?: string;
}

const MOBILE_NAV_ITEMS: MobileNavItem[] = [
  { id: 'home', label: 'Home', icon: Compass },
  { id: 'treatments', label: 'Treatments & Lasers', icon: Sparkles, badge: 'Popular' },
  { id: 'team', label: 'Specialist Doctors', icon: Stethoscope },
  { id: 'before-after', label: 'Clinical Results', icon: Activity },
  { id: 'about', label: 'About YCDC', icon: ShieldCheck },
  { id: 'gallery', label: 'Clinic Suites', icon: ImageIcon },
  { id: 'blog', label: 'Clinical Blog', icon: BookOpen },
  { id: 'contact', label: 'Contact & Clinics', icon: MapPin }
];

function AppContent() {
  const dispatch = useAppDispatch();
  const { phone, whatsapp, socialLinks } = useAppContext();

  const {
    activeTreatmentTab: activeTab,
    mobileMenuOpen,
    showBookingModal,
    showApplyModal,
    bookingPrefills
  } = useAppSelector((state) => state.appUi);

  const navigate = useNavigate();
  const location = useLocation();
  const [seoConfigs, setSeoConfigs] = useState<any>(null);

  const { refresh } = useScrollReveal();
  const currentPage = getPageFromPath(location.pathname);

  // Dynamic Header & Scroll Animation state
  const [isScrolled, setIsScrolled] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [showBackToTop, setShowBackToTop] = useState(false);

  // Lock body scroll when modern mobile drawer is open
  useEffect(() => {
    if (mobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    const handleScroll = () => {
      const currentScroll = window.scrollY;
      const totalScroll = document.documentElement.scrollHeight - window.innerHeight;
      setIsScrolled(currentScroll > 50);
      setShowBackToTop(currentScroll > 320);
      if (totalScroll > 0) {
        setScrollProgress(Math.min(100, Math.max(0, (currentScroll / totalScroll) * 100)));
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Re-observe animations when route or active tab changes
  useEffect(() => {
    refresh();
  }, [currentPage, activeTab]);

  // Fetch SEO configurations
  useEffect(() => {
    fetch(`${API_BASE_URL}/seo`)
      .then(res => res.json())
      .then(data => setSeoConfigs(data))
      .catch(err => console.error('Failed to fetch SEO configs:', err));
  }, []);

  useEffect(() => {
    if (!seoConfigs) return;
    const routeName = currentPage === 'before-after' ? 'before-after' : currentPage;
    const config = seoConfigs[routeName];
    if (config) {
      document.title = config.title || 'YCDC | Yogiraj Centre for Dermatology & Cosmetology';

      let metaDesc = document.querySelector('meta[name="description"]');
      if (!metaDesc) {
        metaDesc = document.createElement('meta');
        metaDesc.setAttribute('name', 'description');
        document.head.appendChild(metaDesc);
      }
      metaDesc.setAttribute('content', config.meta_description || '');
    } else {
      document.title = 'YCDC | Yogiraj Centre for Dermatology & Cosmetology';
    }
  }, [currentPage, seoConfigs]);

  // Google Analytics Pageview Tracker
  useEffect(() => {
    const win = window as any;
    if (typeof win.gtag === 'function') {
      win.gtag('event', 'page_view', {
        page_title: document.title,
        page_location: window.location.href,
        page_path: location.pathname
      });
    }
  }, [currentPage, location]);

  const navigateToPage = (page: PageId) => {
    navigate(PAGE_PATHS[page] ?? PAGE_PATHS.home);
    dispatch(setMobileMenuOpen(false));
    scrollToTop();
  };

  const handleBookTreatment = (category: string, serviceId: string, branch?: string) => {
    dispatch(openBookingModal({ category, service: serviceId, branch }));
  };

  const handleWhatsAppConnect = (branch: string) => {
    const text = encodeURIComponent(`Hello YCDC, I would like to inquire about a clinical consultation at your ${branch} branch.`);
    window.open(`https://wa.me/${whatsapp.replace(/\D/g, '')}?text=${text}`, '_blank');
  };

  return (
    <>
      {/* 1. Royal Berry Top Bar (Phone, Centers, Patient Login, Virtual Diagnosis) - Only on inner pages */}
      {currentPage !== 'admin' && currentPage !== 'home' && (
        <div className="top-bar-royal-berry">
          <div className="container top-bar-royal-inner">
            <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
              <a href={`tel:${phone}`} style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#ffffff', textDecoration: 'none' }}>
                <Phone size={13} /> {phone.replace(/^\+91(\d{5})(\d{5})$/, '+91 $1 $2')}
              </a>
              <span style={{ opacity: 0.5 }}>|</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <MapPin size={13} /> Bengaluru | Thiruvananthapuram
              </span>
            </div>
            <div className="top-bar-user-actions" style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
              <button
                onClick={() => navigate('/admin')}
                style={{ background: 'none', border: 'none', color: '#ffffff', fontSize: '0.82rem', cursor: 'pointer', opacity: 0.95 }}
              >
                Patient Login
              </button>
              <span style={{ opacity: 0.5 }}>|</span>
              <button
                onClick={() => {
                  navigateToPage('home');
                  setTimeout(() => {
                    const el = document.getElementById('virtual-diagnosis');
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                  }, 200);
                }}
                style={{ background: 'none', border: 'none', color: '#ffffff', fontSize: '0.82rem', cursor: 'pointer', fontWeight: 600 }}
              >
                Virtual Diagnosis
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. Navigation Header matching Client Master Design Image */}
      {currentPage !== 'admin' && (() => {
        const isTransparentHeader = currentPage === 'home' && !isScrolled;
        return (
          <header
            className={`header-reference-bar ${isTransparentHeader ? 'header-transparent' : 'header-scrolled'}`}
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              width: '100%',
              zIndex: 1000,
              transition: 'all 0.3s ease',
              backgroundColor: isTransparentHeader ? 'transparent' : 'rgba(250, 246, 240, 0.96)',
              backdropFilter: isTransparentHeader ? 'none' : 'blur(10px)',
              borderBottom: isTransparentHeader ? '1px solid rgba(255, 255, 255, 0.12)' : '1px solid rgba(215, 203, 190, 0.55)',
              boxShadow: isScrolled ? '0 4px 20px rgba(51, 84, 53, 0.08)' : 'none',
              padding: isScrolled ? '12px 0' : '16px 0'
            }}
          >
            {/* Elegant Luxury Scroll Progress Indicator */}
            <div 
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                width: `${scrollProgress}%`,
                height: '3px',
                background: 'linear-gradient(90deg, #B49A68 0%, #536B4C 50%, #E6CA85 100%)',
                zIndex: 1002,
                transition: 'width 0.12s ease-out'
              }} 
            />
            <div
              className="container"
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                width: '100%',
                maxWidth: '1440px',
                padding: '0 clamp(16px, 3vw, 40px)'
              }}
            >
              {/* Official YCDC Logo */}
              <a
                href="#"
                onClick={(e) => { e.preventDefault(); navigateToPage('home'); }}
                style={{ display: 'flex', alignItems: 'center', textDecoration: 'none', flexShrink: 0 }}
                aria-label="YCDC - Dr. Yogiraj Centre for Dermatology & Cosmetology"
              >
                <img
                  src="/ycdc-logo.png"
                  alt="YCDC - Dr. Yogiraj Centre for Dermatology & Cosmetology"
                  style={{
                    height: isScrolled ? '40px' : '46px',
                    width: 'auto',
                    objectFit: 'contain',
                    transition: 'all 0.3s ease',
                    filter: isTransparentHeader
                      ? 'drop-shadow(0 2px 10px rgba(0, 0, 0, 0.6)) brightness(1.15)'
                      : 'none'
                  }}
                />
              </a>

              {/* Desktop Navigation Links matching client master design */}
              <nav
                className="desktop-menu"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 'clamp(12px, 1.6vw, 28px)'
                }}
              >
                {[
                  { id: 'home', label: 'Home' },
                  { id: 'about', label: 'About' },
                  { id: 'treatments', label: 'Treatments' },
                  { id: 'team', label: 'Doctors' },
                  { id: 'before-after', label: 'Results' },
                  { id: 'blog', label: 'Blogs' },
                  { id: 'contact', label: 'Contact' }
                ].map((item) => {
                  const isActive = currentPage === item.id;
                  const linkColor = isTransparentHeader
                    ? (isActive ? '#ffffff' : 'rgba(255, 255, 255, 0.88)')
                    : (isActive ? '#2A362B' : '#5E6E60');
                  return (
                    <button
                      key={item.id}
                      onClick={() => navigateToPage(item.id as PageId)}
                      className={`header-nav-link ${isActive ? 'active' : ''}`}
                      style={{
                        color: linkColor,
                        fontWeight: isActive ? 700 : 500,
                        position: 'relative',
                        paddingBottom: '4px',
                        borderBottom: isActive ? (isTransparentHeader ? '2px solid #ffffff' : '2px solid #2A362B') : '2px solid transparent'
                      }}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </nav>

              {/* Right Action: Search Icon + Book a Consultation Button + Menu */}
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <HeaderSearch
                  iconColor={isTransparentHeader ? '#ffffff' : '#2A362B'}
                  isTransparentHeader={isTransparentHeader}
                  onNavigateToTreatments={(searchQuery) => {
                    navigate(`/treatments?search=${encodeURIComponent(searchQuery)}`);
                    dispatch(setMobileMenuOpen(false));
                    scrollToTop();
                  }}
                />

                <button
                  onClick={() => dispatch(openBookingModal(undefined))}
                  className="btn-header-consultation-master"
                  style={{
                    backgroundColor: '#D9A5A7',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '9999px',
                    padding: '11px 22px',
                    fontSize: '0.86rem',
                    fontWeight: 600,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    cursor: 'pointer',
                    boxShadow: isTransparentHeader ? '0 4px 16px rgba(217, 165, 167, 0.45)' : '0 4px 14px rgba(217, 165, 167, 0.28)',
                    transition: 'all 0.25s ease'
                  }}
                >
                  Book a Consultation <ArrowRight size={15} />
                </button>

                {/* Menu Icon (mobile/tablet only; shown with the drawer when .desktop-menu is hidden) */}
                <button
                  className="header-reference-menu-btn"
                  onClick={() => dispatch(toggleMobileMenu())}
                  aria-label="Toggle Navigation Menu"
                  style={{
                    color: isTransparentHeader ? '#ffffff' : '#2A362B',
                    background: 'none',
                    border: 'none',
                    cursor: 'pointer',
                    padding: '6px',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
                </button>
              </div>
            </div>

            {/* Modern Full-Screen Mobile Concierge Drawer */}
            {mobileMenuOpen && (
              <div
                className="mobile-nav-drawer-overlay animate-fade-in"
                style={{
                  position: 'fixed',
                  top: 0,
                  left: 0,
                  width: '100%',
                  height: '100dvh',
                  backgroundColor: 'rgba(253, 250, 245, 0.98)',
                  backdropFilter: 'blur(24px)',
                  WebkitBackdropFilter: 'blur(24px)',
                  zIndex: 9999,
                  display: 'flex',
                  flexDirection: 'column',
                  overflowY: 'auto'
                }}
              >
                {/* Drawer Top Header */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '16px 20px',
                    borderBottom: '1px solid rgba(215, 203, 190, 0.45)',
                    backgroundColor: '#FFFFFF',
                    position: 'sticky',
                    top: 0,
                    zIndex: 10
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <img
                      src="/ycdc-logo.png"
                      alt="YCDC"
                      style={{ height: '38px', width: 'auto', objectFit: 'contain' }}
                    />
                    <div style={{ borderLeft: '1px solid rgba(83, 107, 76, 0.15)', paddingLeft: '10px' }}>
                      <div style={{ fontSize: '0.76rem', fontWeight: 700, color: '#536B4C', letterSpacing: '0.04em' }}>
                        YCDC INDIA
                      </div>
                      <div style={{ fontSize: '0.64rem', color: '#657766' }}>
                        Clinical & Aesthetic Care
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => dispatch(setMobileMenuOpen(false))}
                    aria-label="Close menu"
                    style={{
                      width: '38px',
                      height: '38px',
                      borderRadius: '50%',
                      backgroundColor: 'rgba(83, 107, 76, 0.08)',
                      border: 'none',
                      color: '#536B4C',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer'
                    }}
                  >
                    <X size={20} />
                  </button>
                </div>

                {/* Drawer Interior Body */}
                <div style={{ padding: '18px 20px 40px', display: 'flex', flexDirection: 'column', gap: '14px' }}>

                  {/* Navigation Links Group */}
                  <div
                    style={{
                      backgroundColor: '#FFFFFF',
                      borderRadius: '20px',
                      padding: '8px',
                      border: '1px solid rgba(215, 203, 190, 0.55)',
                      boxShadow: '0 8px 30px rgba(83, 107, 76, 0.04)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '4px'
                    }}
                  >
                    {MOBILE_NAV_ITEMS.map((item) => {
                      const isActive = currentPage === item.id;
                      const ItemIcon = item.icon;
                      return (
                        <button
                          key={item.id}
                          onClick={() => {
                            dispatch(setMobileMenuOpen(false));
                            navigateToPage(item.id);
                          }}
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '12px 14px',
                            borderRadius: '12px',
                            border: 'none',
                            backgroundColor: isActive ? 'rgba(83, 107, 76, 0.06)' : 'transparent',
                            color: '#536B4C',
                            cursor: 'pointer',
                            textAlign: 'left',
                            position: 'relative',
                            transition: 'all 0.2s cubic-bezier(0.16, 1, 0.3, 1)'
                          }}
                        >
                          {/* Active Gold Left Indicator Line */}
                          {isActive && (
                            <span
                              style={{
                                position: 'absolute',
                                left: '3px',
                                top: '50%',
                                transform: 'translateY(-50%)',
                                width: '3px',
                                height: '20px',
                                borderRadius: '3px',
                                backgroundColor: '#B49A68'
                              }}
                            />
                          )}

                          <div style={{ display: 'flex', alignItems: 'center', gap: '14px', paddingLeft: isActive ? '6px' : '0px', transition: 'padding 0.2s ease' }}>
                            <div
                              style={{
                                width: '34px',
                                height: '34px',
                                borderRadius: '10px',
                                backgroundColor: isActive ? '#536B4C' : 'rgba(83, 107, 76, 0.05)',
                                color: isActive ? '#F3E5AB' : '#536B4C',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                transition: 'all 0.2s ease'
                              }}
                            >
                              <ItemIcon size={17} />
                            </div>
                            <span
                              style={{
                                fontSize: '0.94rem',
                                fontWeight: isActive ? 600 : 500,
                                color: '#536B4C',
                                letterSpacing: '-0.01em'
                              }}
                            >
                              {item.label}
                            </span>
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            {item.badge && (
                              <span
                                style={{
                                  fontSize: '0.62rem',
                                  fontWeight: 600,
                                  letterSpacing: '0.04em',
                                  textTransform: 'uppercase',
                                  padding: '2px 8px',
                                  borderRadius: '9999px',
                                  backgroundColor: isActive ? 'rgba(180, 154, 104, 0.2)' : 'rgba(180, 154, 104, 0.1)',
                                  border: '1px solid rgba(180, 154, 104, 0.35)',
                                  color: '#8C703D'
                                }}
                              >
                                {item.badge}
                              </span>
                            )}
                            <ChevronRight
                              size={15}
                              style={{
                                color: isActive ? '#B49A68' : 'rgba(83, 107, 76, 0.28)',
                                transform: isActive ? 'translateX(2px)' : 'none',
                                transition: 'all 0.2s ease'
                              }}
                            />
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Branch Hotline Quick Call Buttons */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                    <a
                      href={TRIVANDRUM_PHONES[0].href}
                      style={{
                        padding: '10px 12px',
                        backgroundColor: '#FFFFFF',
                        border: '1px solid rgba(215, 203, 190, 0.6)',
                        borderRadius: '12px',
                        textDecoration: 'none',
                        color: '#536B4C',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '2px'
                      }}
                    >
                      <span style={{ fontSize: '0.68rem', color: '#657766', fontWeight: 600 }}>📍 Trivandrum</span>
                      <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#536B4C' }}>Pattom Clinic</span>
                    </a>
                    <a
                      href="tel:+918884254545"
                      style={{
                        padding: '10px 12px',
                        backgroundColor: '#FFFFFF',
                        border: '1px solid rgba(215, 203, 190, 0.6)',
                        borderRadius: '12px',
                        textDecoration: 'none',
                        color: '#536B4C',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '2px'
                      }}
                    >
                      <span style={{ fontSize: '0.68rem', color: '#657766', fontWeight: 600 }}>📍 Bengaluru</span>
                      <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#536B4C' }}>Whitefield Suite</span>
                    </a>
                  </div>

                  {/* Drawer Booking Button */}
                  <button
                    onClick={() => {
                      dispatch(setMobileMenuOpen(false));
                      dispatch(openBookingModal(undefined));
                    }}
                    style={{
                      width: '100%',
                      padding: '14px',
                      backgroundColor: '#536B4C',
                      color: '#FFFFFF',
                      border: '1.5px solid #B49A68',
                      borderRadius: '14px',
                      fontSize: '0.92rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '8px',
                      boxShadow: '0 8px 24px rgba(83, 107, 76, 0.25)'
                    }}
                  >
                    <Calendar size={18} style={{ color: '#F3E5AB' }} />
                    Book Clinic Appointment
                  </button>

                  {/* Drawer Footer Socials */}
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '14px',
                      paddingTop: '8px'
                    }}
                  >
                    <a
                      href="https://www.instagram.com/ycdc_india/"
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '50%',
                        backgroundColor: '#FFFFFF',
                        border: '1px solid rgba(215, 203, 190, 0.6)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#536B4C'
                      }}
                    >
                      <Instagram size={16} />
                    </a>
                    <a
                      href="https://www.youtube.com/@YCDC_INDIA"
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '50%',
                        backgroundColor: '#FFFFFF',
                        border: '1px solid rgba(215, 203, 190, 0.6)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#536B4C'
                      }}
                    >
                      <Youtube size={16} />
                    </a>
                    <a
                      href="https://facebook.com"
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '50%',
                        backgroundColor: '#FFFFFF',
                        border: '1px solid rgba(215, 203, 190, 0.6)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: '#536B4C'
                      }}
                    >
                      <Facebook size={16} />
                    </a>
                  </div>
                </div>
              </div>
            )}
        </header>
        );
      })()}

      <main key={currentPage} style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <Suspense fallback={<div style={{ minHeight: '70vh' }} />}>
        {currentPage === 'home' && (
          <HomePage
            onNavigateToPage={navigateToPage}
            onOpenBookingModal={(p) => dispatch(openBookingModal(p))}
            onBookTreatment={handleBookTreatment}
          />
        )}

        {currentPage === 'about' && (
          <AboutUs onNavigateToContact={() => navigateToPage('contact')} />
        )}

        {currentPage === 'team' && (
          <OurTeam onOpenApplyModal={() => dispatch(setApplyModalOpen(true))} />
        )}

        {currentPage === 'before-after' && (
          <BeforeAfter onBookTreatment={handleBookTreatment} />
        )}

        {currentPage === 'treatments' && (
          <TreatmentsList onBookTreatment={handleBookTreatment} />
        )}

        {currentPage === 'gallery' && (
          <GalleryPage />
        )}

        {currentPage === 'blog' && (
          <BlogPage />
        )}

        {currentPage === 'contact' && (
          <ContactUs />
        )}

        {currentPage === 'privacy' && (
          <PrivacyPolicy />
        )}

        {currentPage === 'admin' && (
          <AdminPortal />
        )}
        </Suspense>
      </main>

      {/* 13. Footer */}
      {currentPage !== 'admin' && (
        <>
          <footer className="footer-royal-banner">
            <div className="container" style={{ maxWidth: '1440px', padding: '0 clamp(16px, 3.5vw, 48px)' }}>
              {/* Top Sub-Bar matching Image 5 */}
              <div className="footer-royal-topbar">
                {/* Left: Original YCDC Logo */}
                <div style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }} onClick={() => navigateToPage('home')}>
                  <img
                    src="/ycdc-logo.png"
                    alt="YCDC - Dr. Yogiraj Centre for Dermatology &amp; Cosmetology"
                    style={{
                      height: '52px',
                      width: 'auto',
                      objectFit: 'contain',
                      filter: 'none'
                    }}
                  />
                </div>

                {/* Center: Calligraphy Tagline in Elegant Serif Italic */}
                <div className="footer-script-tag">
                  Healthy Skin <span className="luxury-gold-dot">&bull;</span> Majestic You
                </div>

                {/* Right: Socials */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <a href={socialLinks.instagram} target="_blank" rel="noopener noreferrer" className="footer-social-icon-btn" title="Instagram">
                      <Instagram size={17} />
                    </a>
                    <a href={socialLinks.facebook || 'https://facebook.com'} target="_blank" rel="noopener noreferrer" className="footer-social-icon-btn" title="Facebook">
                      <Facebook size={17} />
                    </a>
                    <a href={socialLinks.youtube} target="_blank" rel="noopener noreferrer" className="footer-social-icon-btn" title="YouTube">
                      <Youtube size={17} />
                    </a>
                  </div>
                </div>

              {/* 4 Columns matching Luxury Clinical Design */}
              <div className="footer-royal-grid-4col">
                {/* Col 1: YCDC India */}
                <div>
                  <h5 className="footer-col-title">YCDC India</h5>
                  <p className="footer-col-desc">
                    Yogiraj Centre for Dermatology &amp; Cosmetology is an NABH accredited (Trivandrum) &amp; ISO 9001:2015 certified clinical and cosmetic dermatology institution providing evidence-based skin, hair, and laser therapies under the clinical leadership of Dr. K. Yogiraj.
                  </p>
                  <div className="footer-iso-badge">
                    <ShieldCheck size={14} style={{ color: '#B49A68' }} />
                    <span>NABH (Trivandrum) &bull; ISO 9001:2015</span>
                  </div>
                </div>

                {/* Col 2: Primary Destinations */}
                <div>
                  <h5 className="footer-col-title">Primary Destinations</h5>
                  <div className="footer-col-list">
                    <a href="/" onClick={(e) => { e.preventDefault(); navigateToPage('home'); }}>Home</a>
                    <a href="/treatments" onClick={(e) => { e.preventDefault(); navigateToPage('treatments'); }}>Treatments</a>
                    <a href="/our-team" onClick={(e) => { e.preventDefault(); navigateToPage('team'); }}>Specialists</a>
                    <a href="/before-after" onClick={(e) => { e.preventDefault(); navigateToPage('before-after'); }}>Clinical Results</a>
                    <a href="/about-us" onClick={(e) => { e.preventDefault(); navigateToPage('about'); }}>About YCDC</a>
                    <a href="/contact-us" onClick={(e) => { e.preventDefault(); navigateToPage('contact'); }}>Contact Us</a>
                  </div>
                </div>

                {/* Col 3: Operating Centres */}
                <div>
                  <h5 className="footer-col-title">Operating Centres</h5>
                  <div className="footer-col-list">
                    <a href="/contact-us" onClick={(e) => { e.preventDefault(); navigateToPage('contact'); }}>Pattom, Thiruvananthapuram</a>
                    <a href="/contact-us" onClick={(e) => { e.preventDefault(); navigateToPage('contact'); }}>Whitefield, Bengaluru</a>
                    <a href="/gallery" onClick={(e) => { e.preventDefault(); navigateToPage('gallery'); }}>Facility Gallery</a>
                    <a href="/blog" onClick={(e) => { e.preventDefault(); navigateToPage('blog'); }}>Clinical Blog</a>
                    <button onClick={() => {
                      if (currentPage !== 'home') {
                        navigateToPage('home');
                        setTimeout(() => {
                          const el = document.getElementById('virtual-diagnosis');
                          if (el) el.scrollIntoView({ behavior: 'smooth' });
                        }, 200);
                      } else {
                        const el = document.getElementById('virtual-diagnosis');
                        if (el) el.scrollIntoView({ behavior: 'smooth' });
                      }
                    }}>Virtual Diagnosis</button>
                  </div>
                </div>

                {/* Col 4: Standards & Privacy */}
                <div>
                  <h5 className="footer-col-title">Standards &amp; Privacy</h5>
                  <div className="footer-col-list">
                    <span className="footer-standard-item">
                      <ShieldCheck size={14} style={{ color: '#E7C2C2' }} /> NABH (Trivandrum) &bull; ISO 9001:2015
                    </span>
                    <span className="footer-standard-item">
                      <Lock size={14} style={{ color: '#E7C2C2' }} /> Clinical Data Privacy Compliant
                    </span>
                    <span className="footer-standard-item">
                      <Award size={14} style={{ color: '#B49A68' }} /> Indian Medical Board Registered
                    </span>
                  </div>
                </div>
              </div>

              {/* Bottom Sub-bar with clearance from floating buttons */}
              <div className="footer-royal-bottombar">
                <div style={{ display: 'flex', alignItems: 'center', gap: '18px', flexWrap: 'wrap' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <MapPin size={13} style={{ color: '#E7C2C2' }} /> Whitefield, Bengaluru &amp; Pattom, Trivandrum
                  </span>
                  <span>|</span>
                  <a href="tel:+918884254545" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Phone size={13} style={{ color: '#E7C2C2' }} /> +91 88842 54545
                  </a>
                  <span>|</span>
                  <a href="mailto:ycdcmail@yahoo.com" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Mail size={13} style={{ color: '#E7C2C2' }} /> Trivandrum: ycdcmail@yahoo.com
                  </a>
                  <span>|</span>
                  <a href="mailto:care.ycdcblr@gmail.com" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <Mail size={13} style={{ color: '#E7C2C2' }} /> Bangalore: care.ycdcblr@gmail.com
                  </a>
                </div>

                <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                  <a href="/privacy-policy" onClick={(e) => { e.preventDefault(); navigateToPage('privacy'); }} className="footer-link-btn" style={{ color: 'rgba(255, 255, 255, 0.75)', textDecoration: 'none' }}>Privacy Policy</a>
                  <span>|</span>
                  <a href="/privacy-policy" onClick={(e) => { e.preventDefault(); navigateToPage('privacy'); }} className="footer-link-btn" style={{ color: 'rgba(255, 255, 255, 0.75)', textDecoration: 'none' }}>Terms of Care</a>
                </div>
              </div>
            </div>
          </footer>

          {/* Floating Action Buttons (Desktop only) */}
          <div className="floating-cta-phone desktop-only-cta">
            <button
              onClick={() => window.open(`tel:${phone}`, '_self')}
              className="floating-circle-btn"
              style={{ backgroundColor: 'var(--deep-olive)', color: '#ffffff' }}
              title="Call YCDC Clinic"
              aria-label="Call YCDC Clinic"
            >
              <Phone size={22} />
            </button>
          </div>

          <div className="floating-cta-whatsapp desktop-only-cta">
            <button
              onClick={() => handleWhatsAppConnect('Floating Widget')}
              className="floating-circle-btn"
              style={{ backgroundColor: '#25D366', color: '#ffffff', border: 'none' }}
              title="WhatsApp Consultation"
              aria-label="WhatsApp Consultation"
            >
              <svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor">
                <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.06 5.348 5.397.01 12.008.01c3.202.001 6.212 1.246 8.477 3.514 2.266 2.268 3.507 5.28 3.505 8.484-.004 6.657-5.34 11.997-11.953 11.997-2.005-.001-3.973-.5-5.729-1.45L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.825 1.451 5.436 0 9.86-4.37 9.864-9.799.002-2.63-1.023-5.101-2.885-6.968C16.574 1.97 14.101.943 11.474.943 6.037.943 1.611 5.313 1.607 10.744c-.001 1.674.437 3.313 1.272 4.757l-.995 3.633 3.763-.98zm12.355-6.388c-.328-.164-1.94-.959-2.24-1.069-.3-.11-.518-.164-.738.164-.22.329-.85.85-1.042 1.069-.19.22-.382.246-.71.082-.328-.164-1.386-.511-2.64-1.631-.975-.87-1.633-1.947-1.824-2.274-.19-.328-.02-.505.143-.669.148-.148.328-.383.493-.574.165-.19.22-.328.328-.546.11-.22.055-.41-.028-.574-.082-.164-.738-1.78-.997-2.42-.25-.6-.525-.515-.71-.523-.19-.009-.41-.01-.628-.01-.22 0-.573.082-.873.41-.3.329-1.147 1.122-1.147 2.733 0 1.61 1.173 3.167 1.336 3.386.164.22 2.307 3.523 5.59 4.947.78.338 1.39.54 1.86.689.784.249 1.497.213 2.06.13.628-.092 1.94-.793 2.214-1.56.273-.767.273-1.423.19-1.56-.081-.137-.3-.22-.628-.383z" />
              </svg>
            </button>
          </div>

          {/* Floating Back to Top Button */}
          {showBackToTop && (
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="back-to-top-btn"
              title="Scroll to Top"
              aria-label="Scroll to Top"
              style={{
                position: 'fixed',
                bottom: '28px',
                right: '28px',
                zIndex: 999,
                width: '46px',
                height: '46px',
                borderRadius: '50%',
                backgroundColor: '#536B4C',
                color: '#ffffff',
                border: '2px solid rgba(180, 154, 104, 0.4)',
                boxShadow: '0 8px 24px rgba(83, 107, 76, 0.35)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
                backdropFilter: 'blur(8px)'
              }}
            >
              <ChevronUp size={22} />
            </button>
          )}

          {/* Mobile Bottom Quick-Action Bar (< 768px) */}
          <div className="mobile-bottom-quickbar">
            <a 
              href="tel:+918884254545" 
              className="mobile-quick-btn mobile-call-btn"
              aria-label="Call YCDC Clinic"
              title="Call YCDC Clinic"
            >
              <Phone size={19} />
            </a>
            <button 
              onClick={() => dispatch(openBookingModal(undefined))}
              className="mobile-quick-btn mobile-book-btn"
              aria-label="Book Appointment"
              title="Book Appointment"
            >
              <Calendar size={19} />
            </button>
            <a 
              href={`https://wa.me/${whatsapp.replace(/\D/g, '')}?text=Hello%20YCDC%20Clinic%2C%20I%20would%20like%20to%20inquire%20about%20a%20consultation.`} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="mobile-quick-btn mobile-whatsapp-btn"
              aria-label="Chat on WhatsApp"
              title="Chat on WhatsApp"
            >
              <MessageSquare size={19} />
            </a>
          </div>
        </>
      )}

      {/* Pop-up Modals */}
      {showBookingModal && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          backgroundColor: 'rgba(41, 45, 38, 0.72)',
          backdropFilter: 'blur(6px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 10000,
          padding: '20px'
        }}>
          <div style={{ width: '100%', maxWidth: '600px', maxHeight: '90vh', display: 'flex', flexDirection: 'column', borderRadius: '16px', overflow: 'hidden' }}>
            <BookingWidget
              onClose={() => dispatch(closeBookingModal())}
              initialBranch={bookingPrefills.branch}
              initialCategory={bookingPrefills.category}
              initialService={bookingPrefills.service}
            />
          </div>
        </div>
      )}

      {showApplyModal && (
        <ApplyNowModal onClose={() => dispatch(setApplyModalOpen(false))} />
      )}
    </>
  );
}

function App() {
  return (
    <RootLayout>
      <AppContent />
    </RootLayout>
  );
}

export default App;
