import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Footer } from '../components/layout/Footer';
import { Navbar } from '../components/layout/Navbar';
import { CampusCommunitiesSection } from '../components/sections/CampusCommunitiesSection';
import { FeaturesSection } from '../components/sections/FeaturesSection';
import { HeroSection } from '../components/sections/HeroSection';
import { HowItWorksSection } from '../components/sections/HowItWorksSection';
import { PortfolioPreviewSection } from '../components/sections/PortfolioPreviewSection';
import { PricingSection } from '../components/sections/PricingSection';
import { InteractiveModal } from '../components/ui/InteractiveModal';
import { Toast } from '../components/ui/Toast';
import { useAuth } from '../contexts/AuthContext';
import type { ModalType, PortfolioProject } from '../types';

export function LandingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [modalType, setModalType] = useState<ModalType>(null);
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [selectedProject, setSelectedProject] =
    useState<PortfolioProject | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const handleOpenModal = useCallback(
    (modal: ModalType) => {
      if (modal === 'login') {
        navigate(user ? '/dashboard' : '/login');
        return;
      }
      if (modal === 'get-started') {
        navigate(user ? '/dashboard' : '/signup');
        return;
      }
      setSelectedProject(null);
      setModalType(modal);
    },
    [navigate, user]
  );

  const handleSelectPlan = useCallback(
    (planName: string, _modal: ModalType) => {
      setSelectedPlan(planName);
      navigate(user ? '/dashboard' : '/signup');
    },
    [navigate, user]
  );

  const handleCloseModal = useCallback(() => {
    setModalType(null);
    setSelectedProject(null);
  }, []);

  const handleNotify = useCallback((message: string) => {
    setToastMessage(message);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => {
      setToastMessage(null);
    }, 3400);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  return (
    <div className="min-h-screen bg-[#060911] text-slate-100 selection:bg-white/20 selection:text-white">
      <Navbar onOpenModal={handleOpenModal} />

      <main>
        <HeroSection onOpenModal={handleOpenModal} />
        <FeaturesSection />
        <CampusCommunitiesSection />
        <HowItWorksSection />
        <PortfolioPreviewSection
          onOpenModal={handleOpenModal}
          onSelectProject={(project) => {
            setModalType(null);
            setSelectedProject(project);
          }}
        />
        <PricingSection onSelectPlan={handleSelectPlan} />
      </main>

      <Footer onOpenModal={handleOpenModal} />

      <InteractiveModal
        modalType={modalType}
        selectedPlan={selectedPlan}
        selectedProject={selectedProject}
        onClose={handleCloseModal}
        onNotify={handleNotify}
      />

      <Toast
        message={toastMessage}
        onDismiss={() => setToastMessage(null)}
      />
    </div>
  );
}
