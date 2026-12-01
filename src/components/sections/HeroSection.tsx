import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Compass } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import type { ModalType } from '../../types';
import { Button } from '../ui/Button';
import { InteractiveNfcCard } from '../ui/InteractiveNfcCard';

interface HeroSectionProps {
  onOpenModal: (modal: ModalType) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onOpenModal }) => {
  const { user } = useAuth();

  return (
    <section
      id="home"
      className="relative overflow-hidden pb-20 pt-28 sm:pb-24 sm:pt-32 lg:pb-28 lg:pt-36"
    >
      {/* Subtle Matte Noise & Restrained Campus Accent Glow */}
      <div
        aria-hidden="true"
        className="bg-noise-subtle pointer-events-none absolute inset-0"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[480px] bg-gradient-to-b from-[#0F1B3A]/55 via-[#080D1B]/25 to-transparent"
      />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Centered Student Networking Headline, Subtitle & Two Clear CTAs */}
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="font-display text-3xl font-semibold tracking-[-0.03em] text-white sm:text-4xl lg:text-[3.15rem] lg:leading-[1.1]">
            Your Campus. Your Identity. One Tap Away.
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-400">
            Create your student portfolio, showcase your projects, orgs, and
            achievements, and connect with peers across campuses using NFC-powered
            profile sharing.
          </p>

          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            {user ? (
              <Link to="/dashboard" className="w-full sm:w-auto">
                <Button variant="primary" size="lg" className="w-full sm:w-auto">
                  Go to Dashboard
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            ) : (
              <Button
                variant="primary"
                size="lg"
                className="w-full sm:w-auto"
                onClick={() => onOpenModal('get-started')}
              >
                Sign Up Free
                <ArrowRight className="h-4 w-4" />
              </Button>
            )}

            <Link to="/discover" className="w-full sm:w-auto">
              <Button variant="secondary" size="lg" className="w-full sm:w-auto">
                <Compass className="h-4 w-4 text-slate-300" />
                Explore Campuses
              </Button>
            </Link>
          </div>
        </div>

        {/* Centered Interactive 3D Student NFC Card */}
        <div className="mt-12 flex justify-center sm:mt-14">
          <InteractiveNfcCard />
        </div>
      </div>
    </section>
  );
};
