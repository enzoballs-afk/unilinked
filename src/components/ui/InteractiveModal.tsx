import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Check,
  FileText,
  Lock,
  Mail,
  Nfc,
  Printer,
  ShieldCheck,
  User,
  X,
} from 'lucide-react';
import { SAMPLE_PROFILE } from '../../data/tapfolioData';
import type { ModalType, PortfolioProject } from '../../types';
import { Button } from './Button';

interface InteractiveModalProps {
  modalType: ModalType;
  selectedPlan: string | null;
  selectedProject: PortfolioProject | null;
  onClose: () => void;
  onNotify: (message: string) => void;
}

export const InteractiveModal: React.FC<InteractiveModalProps> = ({
  modalType,
  selectedPlan,
  selectedProject,
  onClose,
  onNotify,
}) => {
  const [nameInput, setNameInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [handleInput, setHandleInput] = useState('elena-vance');
  const [messageInput, setMessageInput] = useState('');

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    if (modalType || selectedProject) {
      window.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [modalType, selectedProject, onClose]);

  if (!modalType && !selectedProject) return null;

  const handleFormSubmit = (e: React.FormEvent, actionText: string) => {
    e.preventDefault();
    onNotify(actionText);
    setNameInput('');
    setEmailInput('');
    setMessageInput('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
    >
      <div
        className="absolute inset-0 bg-[#03050A]/80 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className="relative z-10 max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-white/12 bg-[#0B101D] p-6 shadow-[0_28px_70px_-20px_rgba(0,0,0,0.95)] sm:p-7 animate-fade-up">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute right-4 top-4 inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-slate-400 transition hover:bg-white/[0.09] hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Project Detail Preview Modal */}
        {selectedProject && (
          <div>
            <div className="mb-3 inline-flex items-center gap-2 text-xs font-medium text-slate-400">
              <span>{selectedProject.category}</span>
              <span>·</span>
              <span>{selectedProject.year}</span>
            </div>
            <h3 className="font-display text-xl font-semibold tracking-tight text-white">
              {selectedProject.title}
            </h3>
            <div className="mt-4 overflow-hidden rounded-xl border border-white/10 bg-[#060911]">
              <img
                src={selectedProject.image}
                alt={selectedProject.title}
                className="h-48 w-full object-cover"
              />
            </div>
            <p className="mt-4 text-sm leading-relaxed text-slate-300">
              {selectedProject.description}
            </p>
            <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
              <p className="text-[11px] font-medium uppercase tracking-[0.1em] text-slate-400">
                Outcome
              </p>
              <p className="mt-1 text-sm font-medium text-white">
                {selectedProject.outcome}
              </p>
            </div>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {selectedProject.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs text-slate-300"
                >
                  {tag}
                </span>
              ))}
            </div>
            <div className="mt-6 flex justify-end">
              <Button variant="primary" size="sm" onClick={onClose}>
                Close
              </Button>
            </div>
          </div>
        )}

        {/* Digital Resume Modal */}
        {modalType === 'resume' && (
          <div>
            <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/12 bg-white/[0.04] text-white">
              <FileText className="h-4 w-4" />
            </div>
            <h3 className="mt-4 font-display text-xl font-semibold tracking-tight text-white">
              {SAMPLE_PROFILE.name} — Resume
            </h3>
            <p className="mt-1 text-sm text-slate-400">
              {SAMPLE_PROFILE.title} · {SAMPLE_PROFILE.location}
            </p>

            <div className="mt-5 space-y-4 border-t border-white/[0.08] pt-5">
              <div>
                <h4 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                  Experience
                </h4>
                <div className="mt-2.5 space-y-3">
                  {SAMPLE_PROFILE.experience.map((item) => (
                    <div
                      key={item.company}
                      className="rounded-xl border border-white/[0.08] bg-[#070B14] p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-sm font-semibold text-white">
                          {item.role}
                        </p>
                        <span className="text-[11px] text-slate-500">
                          {item.period}
                        </span>
                      </div>
                      <p className="text-xs font-medium text-slate-300">
                        {item.company}
                      </p>
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                        {item.summary}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                  Core Skills
                </h4>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {SAMPLE_PROFILE.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs text-slate-300"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <Button variant="ghost" size="sm" onClick={onClose}>
                Close
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => window.print()}
              >
                <Printer className="h-3.5 w-3.5" />
                Print / Save PDF
              </Button>
            </div>
          </div>
        )}

        {/* Login UI Modal */}
        {modalType === 'login' && (
          <form
            onSubmit={(e) =>
              handleFormSubmit(
                e,
                'Frontend preview only — authentication will be connected in the backend phase.'
              )
            }
          >
            <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/12 bg-white/[0.04] text-white">
              <Lock className="h-4 w-4" />
            </div>
            <h3 className="mt-4 font-display text-xl font-semibold tracking-tight text-white">
              Sign in to UniLinked
            </h3>
            <p className="mt-1 text-sm text-slate-400">
              Manage your portfolio layout and paired NFC cards.
            </p>

            <div className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <input
                    type="email"
                    required
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="you@domain.com"
                    className="w-full rounded-lg border border-white/12 bg-[#070B14] py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-white/30 focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Password
                </label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-white/12 bg-[#070B14] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-white/30 focus:outline-none"
                />
              </div>
            </div>

            <p className="mt-4 text-xs text-slate-500">
              UI preview only — backend authentication is not connected yet.
            </p>

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <Button variant="ghost" size="sm" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="md">
                Sign In
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </form>
        )}

        {/* Get Started / Claim Handle Modal */}
        {modalType === 'get-started' && (
          <form
            onSubmit={(e) =>
              handleFormSubmit(
                e,
                `Preview handle unilinked.ph/${handleInput || 'your-name'} configured${
                  selectedPlan ? ` (${selectedPlan})` : ''
                }.`
              )
            }
          >
            <div className="inline-flex items-center gap-2 rounded-md border border-white/12 bg-white/[0.05] px-2.5 py-1 text-xs font-medium text-slate-200">
              <Nfc className="h-3.5 w-3.5" />
              <span>{selectedPlan ? `${selectedPlan} Selected` : 'Create Your UniLinked'}</span>
            </div>
            <h3 className="mt-4 font-display text-xl font-semibold tracking-tight text-white">
              Reserve your UniLinked link
            </h3>
            <p className="mt-1 text-sm text-slate-400">
              Choose your handle and prepare your portfolio for NFC card pairing.
            </p>

            <div className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Portfolio Handle
                </label>
                <div className="flex items-center overflow-hidden rounded-lg border border-white/12 bg-[#070B14] focus-within:border-white/30">
                  <span className="border-r border-white/10 bg-white/[0.03] px-3 py-2.5 text-xs text-slate-400 sm:text-sm">
                    unilinked.ph/
                  </span>
                  <input
                    type="text"
                    required
                    value={handleInput}
                    onChange={(e) =>
                      setHandleInput(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))
                    }
                    placeholder="your-name"
                    className="w-full bg-transparent px-3 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Full Name
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <input
                    type="text"
                    required
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    placeholder="Elena Vance"
                    className="w-full rounded-lg border border-white/12 bg-[#070B14] py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-white/30 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-medium text-slate-300">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <input
                    type="email"
                    required
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="elena@studio.co"
                    className="w-full rounded-lg border border-white/12 bg-[#070B14] py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-white/30 focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
              <Check className="h-3.5 w-3.5 text-slate-300" />
              <span>UI preview only — backend registration is not connected yet.</span>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <Button variant="ghost" size="sm" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="md">
                Continue
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </form>
        )}

        {/* Contact Modal */}
        {modalType === 'contact' && (
          <form
            onSubmit={(e) =>
              handleFormSubmit(
                e,
                `Message prepared for ${SAMPLE_PROFILE.email} (UI preview).`
              )
            }
          >
            <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/12 bg-white/[0.04] text-white">
              <Mail className="h-4 w-4" />
            </div>
            <h3 className="mt-4 font-display text-xl font-semibold tracking-tight text-white">
              Contact {SAMPLE_PROFILE.name}
            </h3>
            <p className="mt-1 text-sm text-slate-400">
              Send a note regarding roles, advisory work, or NFC card questions.
            </p>
            <div className="mt-5 space-y-3.5">
              <input
                type="text"
                required
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="Your name"
                className="w-full rounded-lg border border-white/12 bg-[#070B14] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-white/30 focus:outline-none"
              />
              <input
                type="email"
                required
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="you@company.com"
                className="w-full rounded-lg border border-white/12 bg-[#070B14] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-white/30 focus:outline-none"
              />
              <textarea
                required
                rows={3}
                value={messageInput}
                onChange={(e) => setMessageInput(e.target.value)}
                placeholder="Write a brief message..."
                className="w-full resize-none rounded-lg border border-white/12 bg-[#070B14] px-4 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-white/30 focus:outline-none"
              />
            </div>
            <div className="mt-6 flex justify-end gap-2.5">
              <Button variant="ghost" size="sm" onClick={onClose}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="md">
                Send Message
              </Button>
            </div>
          </form>
        )}

        {/* About / Privacy / Terms Informational Modals */}
        {(modalType === 'about' ||
          modalType === 'privacy' ||
          modalType === 'terms') && (
          <div>
            <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/12 bg-white/[0.04] text-white">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <h3 className="mt-4 font-display text-xl font-semibold tracking-tight text-white">
              {modalType === 'about' && 'About UniLinked'}
              {modalType === 'privacy' && 'Privacy Policy'}
              {modalType === 'terms' && 'Terms of Service'}
            </h3>
            <div className="mt-4 space-y-3 text-sm leading-relaxed text-slate-300">
              {modalType === 'about' && (
                <>
                  <p>
                    UniLinked pairs durable NFC business cards with fast, structured web portfolios.
                  </p>
                  <p className="text-slate-400">
                    Your online portfolio stays free and editable at any time, so your physical card stays relevant across roles and projects.
                  </p>
                </>
              )}
              {modalType === 'privacy' && (
                <>
                  <p>
                    This frontend preview runs locally in your browser without tracking cookies or backend data collection.
                  </p>
                  <p className="text-slate-400">
                    When platform accounts are enabled, portfolio owners retain full ownership and export control over their profile and resume files.
                  </p>
                </>
              )}
              {modalType === 'terms' && (
                <>
                  <p>
                    Hardware pricing and account flows shown here represent the UniLinked frontend interface.
                  </p>
                  <p className="text-slate-400">
                    Physical NFC card orders, fulfillment timelines, and hosting terms apply upon production launch.
                  </p>
                </>
              )}
            </div>
            <div className="mt-6 flex justify-end">
              <Button variant="primary" size="sm" onClick={onClose}>
                Close
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
