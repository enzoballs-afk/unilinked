import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Loader2, LogOut, Menu, Search, X } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { NAV_LINKS } from '../../data/tapfolioData';
import {
  searchPublishedStudents,
  type StudentSearchResult,
} from '../../lib/portfolioService';
import type { ModalType } from '../../types';
import { BrandLogo } from '../ui/BrandLogo';
import { Button } from '../ui/Button';

interface NavbarProps {
  onOpenModal?: (modal: ModalType) => void;
}

interface StudentSearchBoxProps {
  onNavigate?: () => void;
  className?: string;
}

const StudentSearchBox: React.FC<StudentSearchBoxProps> = ({
  onNavigate,
  className = '',
}) => {
  const navigate = useNavigate();
  const containerRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<StudentSearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      setSearching(false);
      setOpen(false);
      return;
    }

    let cancelled = false;
    setSearching(true);
    setOpen(true);

    const timer = window.setTimeout(() => {
      searchPublishedStudents(trimmed)
        .then((rows) => {
          if (!cancelled) {
            setResults(rows);
          }
        })
        .catch(() => {
          if (!cancelled) {
            setResults([]);
          }
        })
        .finally(() => {
          if (!cancelled) {
            setSearching(false);
          }
        });
    }, 180);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [query]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) return;
    setOpen(false);
    onNavigate?.();
    navigate(`/discover?q=${encodeURIComponent(trimmed)}`);
  };

  const handleSelectProfile = (username: string) => {
    setOpen(false);
    setQuery('');
    onNavigate?.();
    navigate(`/u/${username}`);
  };

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <form onSubmit={handleSubmit} role="search" className="relative">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => {
            if (query.trim()) setOpen(true);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              setOpen(false);
            }
          }}
          placeholder="Search students..."
          aria-label="Search students"
          className="w-full rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 pl-8 text-sm text-white placeholder:text-slate-400 focus:border-white/25 focus:outline-none"
        />
      </form>

      {open && query.trim() && (
        <div className="absolute right-0 top-full z-50 mt-2 w-72 overflow-hidden rounded-xl border border-white/10 bg-[#0B0F19] shadow-2xl shadow-black/70">
          {searching ? (
            <div className="flex items-center gap-2 px-3.5 py-3 text-xs text-slate-400">
              <Loader2 className="h-3.5 w-3.5 animate-spin text-slate-300" />
              <span>Searching students...</span>
            </div>
          ) : results.length > 0 ? (
            <ul className="divide-y divide-white/[0.06]">
              {results.map((student) => (
                <li key={student.id}>
                  <button
                    type="button"
                    onClick={() => handleSelectProfile(student.username)}
                    className="flex w-full cursor-pointer items-center gap-3 px-3.5 py-2.5 text-left transition hover:bg-white/[0.05]"
                  >
                    {student.avatar_url ? (
                      <img
                        src={student.avatar_url}
                        alt={student.full_name}
                        className="h-8 w-8 shrink-0 rounded-lg border border-white/10 object-cover"
                      />
                    ) : (
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.06] text-xs font-semibold text-white">
                        {(student.full_name || student.username || 'U')
                          .charAt(0)
                          .toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-white">
                        {student.full_name || student.username}
                      </p>
                      <p className="truncate text-xs text-slate-400">
                        @{student.username}
                        {student.university ? ` · ${student.university}` : ''}
                      </p>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="px-3.5 py-3 text-xs text-slate-400">
              No matching students found.
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              const trimmed = query.trim();
              setOpen(false);
              onNavigate?.();
              navigate(`/discover?q=${encodeURIComponent(trimmed)}`);
            }}
            className="flex w-full cursor-pointer items-center justify-between border-t border-white/[0.08] bg-white/[0.02] px-3.5 py-2 text-left text-xs font-medium text-slate-300 transition hover:bg-white/[0.06] hover:text-white"
          >
            <span className="truncate">
              Search &ldquo;{query.trim()}&rdquo; in Discover
            </span>
            <span className="ml-2 shrink-0 text-[10px] text-slate-500">
              Enter ↵
            </span>
          </button>
        </div>
      )}
    </div>
  );
};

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
    const baseClass = `rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-150 ${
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
        className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8"
      >
        <Link
          to="/"
          className="shrink-0 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
        >
          <BrandLogo />
        </Link>

        {/* Desktop Nav Links */}
        <ul className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((link) => (
            <li key={link.href}>{renderNavItem(link.label, link.href)}</li>
          ))}
        </ul>

        {/* Desktop Search & Action Buttons */}
        <div className="hidden items-center gap-2 md:flex">
          <StudentSearchBox className="w-44 lg:w-52" />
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
          <StudentSearchBox
            onNavigate={() => setMobileMenuOpen(false)}
            className="mb-3"
          />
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
