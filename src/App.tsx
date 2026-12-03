import { useState, useEffect, useCallback } from 'react';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { TrustBar } from './components/TrustBar';
import { ServicesSection } from './components/ServicesSection';
import { AboutSection } from './components/AboutSection';
import { OffersSection } from './components/OffersSection';
import { GallerySection } from './components/GallerySection';
import { TestimonialsSection } from './components/TestimonialsSection';
import { AppointmentSection } from './components/AppointmentSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { FloatingActions } from './components/FloatingActions';
import { AdminDashboard } from './components/AdminDashboard';
import { useMediaManifest } from './hooks/useMediaManifest';

function checkIsAdminRoute(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.location.pathname === '/admin' ||
    window.location.pathname.startsWith('/admin/') ||
    window.location.hash === '#/admin'
  );
}

export default function App() {
  const [preselectedService, setPreselectedService] = useState<string>('');
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(checkIsAdminRoute);

  const { manifest, getSlotUrl, setManifest } = useMediaManifest();

  useEffect(() => {
    const syncRoute = () => setIsAdminRoute(checkIsAdminRoute());
    window.addEventListener('popstate', syncRoute);
    window.addEventListener('hashchange', syncRoute);
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener('hashchange', syncRoute);
    };
  }, []);

  useEffect(() => {
    const handleQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handleQuotaExceeded);
    return () =>
      window.removeEventListener('gmp-quota-exceeded', handleQuotaExceeded);
  }, []);

  const navigateHome = useCallback(() => {
    window.history.pushState(null, '', '/');
    setIsAdminRoute(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const scrollToAppointment = useCallback((serviceName?: string) => {
    if (serviceName) {
      setPreselectedService(serviceName);
    }
    const el = document.getElementById('appointment');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  if (isAdminRoute) {
    return (
      <AdminDashboard
        manifest={manifest}
        onManifestChange={setManifest}
        onNavigateHome={navigateHome}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#080808] text-[#FFFFFF] flex flex-col">
      {mapsQuotaExceeded && (
        <div
          role="status"
          className="bg-[#080808] border-b border-[#D4AF37] text-[#FFFFFF] px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50"
        >
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-[#D4AF37] hover:text-[#FFFFFF]"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      <Header onBookAppointment={() => scrollToAppointment()} />

      <main className="flex-1">
        <Hero
          onBookAppointment={() => scrollToAppointment()}
          imageUrl={getSlotUrl('hero')}
        />
        <TrustBar />
        <ServicesSection
          onSelectServiceForBooking={(serviceName) =>
            scrollToAppointment(serviceName)
          }
          getSlotUrl={getSlotUrl}
        />
        <AboutSection
          onBookAppointment={() => scrollToAppointment()}
          aboutImageUrl={getSlotUrl('aboutUs')}
          salonInteriorUrl={getSlotUrl('salonInterior')}
          team={manifest.team}
        />
        <OffersSection
          onBookAppointment={() => scrollToAppointment()}
          imageUrl={getSlotUrl('promotionalBanner')}
        />
        <GallerySection items={manifest.gallery} />
        <TestimonialsSection />
        <AppointmentSection preselectedService={preselectedService} />
        <ContactSection />
      </main>

      <Footer />
      <FloatingActions />
    </div>
  );
}
