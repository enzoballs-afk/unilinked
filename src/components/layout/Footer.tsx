import React from 'react';
import { Link } from 'react-router-dom';
import { Github, Instagram, Linkedin, Twitter } from 'lucide-react';
import type { ModalType } from '../../types';
import { BrandLogo } from '../ui/BrandLogo';

interface FooterProps {
  onOpenModal: (modal: ModalType) => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenModal }) => {
  const socialLinks = [
    { name: 'X (Twitter)', href: 'https://x.com', icon: <Twitter className="h-4 w-4" /> },
    { name: 'GitHub', href: 'https://github.com', icon: <Github className="h-4 w-4" /> },
    { name: 'LinkedIn', href: 'https://linkedin.com', icon: <Linkedin className="h-4 w-4" /> },
    { name: 'Instagram', href: 'https://instagram.com', icon: <Instagram className="h-4 w-4" /> },
  ];

  return (
    <footer className="border-t border-white/[0.08] bg-[#05080F] py-12 sm:py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-10 md:flex-row md:items-start">
          {/* Brand Summary */}
          <div className="max-w-xs">
            <Link to="/" className="inline-block">
              <BrandLogo />
            </Link>
            <p className="mt-3.5 text-sm leading-relaxed text-slate-400">
              Your Campus. Your Identity. One Tap Away. Student portfolios and
              NFC networking for Philippine universities.
            </p>
          </div>

          {/* Navigation & Legal Columns */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 sm:gap-12">
            <div>
              <h4 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-300">
                Platform
              </h4>
              <ul className="mt-3.5 space-y-2.5 text-sm text-slate-400">
                <li>
                  <Link to="/discover" className="transition hover:text-white">
                    Campus Discovery
                  </Link>
                </li>
                <li>
                  <Link to="/universities" className="transition hover:text-white">
                    Universities
                  </Link>
                </li>
                <li>
                  <a href="/#features" className="transition hover:text-white">
                    Features
                  </a>
                </li>
                <li>
                  <Link to="/profile" className="transition hover:text-white">
                    Profile
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-300">
                Company
              </h4>
              <ul className="mt-3.5 space-y-2.5 text-sm text-slate-400">
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenModal('about')}
                    className="cursor-pointer transition hover:text-white"
                  >
                    About
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenModal('contact')}
                    className="cursor-pointer transition hover:text-white"
                  >
                    Contact
                  </button>
                </li>
                <li>
                  <a
                    href="/#how-it-works"
                    className="transition hover:text-white"
                  >
                    How It Works
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-300">
                Legal
              </h4>
              <ul className="mt-3.5 space-y-2.5 text-sm text-slate-400">
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenModal('privacy')}
                    className="cursor-pointer transition hover:text-white"
                  >
                    Privacy Policy
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onOpenModal('terms')}
                    className="cursor-pointer transition hover:text-white"
                  >
                    Terms of Service
                  </button>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Copyright & Social Links */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/[0.07] pt-7 sm:flex-row">
          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} UniLinked. All rights reserved.
          </p>

          <div className="flex items-center gap-2">
            {socialLinks.map((social) => (
              <a
                key={social.name}
                href={social.href}
                target="_blank"
                rel="noreferrer"
                aria-label={`UniLinked on ${social.name}`}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-slate-400 transition hover:border-white/25 hover:bg-white/[0.07] hover:text-white"
              >
                {social.icon}
              </a>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};
