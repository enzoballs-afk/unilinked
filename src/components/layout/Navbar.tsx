import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, LogOut, Menu, X } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { NAV_LINKS } from '../../data/tapfolioData';
import type { ModalType } from '../../types';
import { BrandLogo } from '../ui/BrandLogo';
import { Button } from '../ui/Button';

interface NavbarProps {
  onOpenModal?: (modal: ModalType) => void;
}

export const Navbar: React.FC<NavbarProps> = () => {
  const { user, signOut } = useAuth();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 16);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleNavClick = () => {
    setMobileMenuOpen(false);
  };

  const renderNavItem = (label: string, href: string) => {
    const isActive = location.pathname === href;
    const baseClass = `rounded-lg px-3.5 py-2 text-sm font-medium transition-colors duration-150 ${
      isActive
        ? 'bg-white/[0.08] text-white'
        : 'text-slate-300 hover:bg-white/[0.05] hover:text-white'
    }`;

    if (href.startsWith('/#')) {
      return (
        <a href={href} onClick={handleNavClick} className={baseClass}>
          {label}
        </a>
      );
    }

    return (
      <Link to={href} onClick={handleNavClick} className={baseClass}>
        {label}
      </Link>
    );
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-colors duration-200 ${
        scrolled || mobileMenuOpen || location.pathname !== '/'
          ? 'border-b border-white/[0.08] bg-[#060911]/95 backdrop-blur-md'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      <nav
        aria-label="Primary Navigation"
        className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8"
      >
        <Link
          to="/"
          className="rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
        >
          <BrandLogo />
        </Link>

        {/* Desktop Nav Links */}
        <ul className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((link) => (
            <li key={link.href}>{renderNavItem(link.label, link.href)}</li>
          ))}
        </ul>

        {/* Desktop Action Buttons */}
        <div className="hidden items-center gap-2 md:flex">
          {user ? (
            <>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => void signOut()}
              >
                <LogOut className="h-3.5 w-3.5" />
                Log Out
              </Button>
              <Link to="/dashboard">
                <Button variant="primary" size="sm">
                  <LayoutDashboard className="h-3.5 w-3.5" />
                  Dashboard
                </Button>
              </Link>
            </>
          ) : (
            <>
              <Link to="/login">
                <Button variant="ghost" size="sm">
                  Login
                </Button>
              </Link>
              <Link to="/signup">
                <Button variant="primary" size="sm">
                  Sign Up
                </Button>
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Trigger */}
        <button
          type="button"
          aria-label={
            mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'
          }
          aria-expanded={mobileMenuOpen}
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-white/12 bg-white/[0.04] text-slate-200 transition hover:bg-white/[0.08] md:hidden"
        >
          {mobileMenuOpen ? (
            <X className="h-4.5 w-4.5" />
          ) : (
            <Menu className="h-4.5 w-4.5" />
          )}
        </button>
      </nav>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-white/[0.08] bg-[#060911] px-4 pb-6 pt-3 shadow-[0_24px_48px_rgba(0,0,0,0.9)] md:hidden">
          <ul className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <li key={link.href} className="py-0.5">
                {renderNavItem(link.label, link.href)}
              </li>
            ))}
          </ul>
          <div className="mt-4 grid grid-cols-2 gap-3 border-t border-white/[0.08] pt-4">
            {user ? (
              <>
                <Button
                  variant="secondary"
                  size="md"
                  className="w-full"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    void signOut();
                  }}
                >
                  Log Out
                </Button>
                <Link
                  to="/dashboard"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full"
                >
                  <Button variant="primary" size="md" className="w-full">
                    Dashboard
                  </Button>
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full"
                >
                  <Button variant="secondary" size="md" className="w-full">
                    Login
                  </Button>
                </Link>
                <Link
                  to="/signup"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full"
                >
                  <Button variant="primary" size="md" className="w-full">
                    Sign Up
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
