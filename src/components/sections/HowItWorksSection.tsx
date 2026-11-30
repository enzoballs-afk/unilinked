import React, { useState } from 'react';
import {
  Check,
  ExternalLink,
  LayoutTemplate,
  Link2,
  Nfc,
  Smartphone,
} from 'lucide-react';
import { SAMPLE_PROFILE, WORKFLOW_STEPS } from '../../data/tapfolioData';
import type { WorkflowStep } from '../../types';
import { SectionHeading } from '../ui/SectionHeading';

const stepIconMap: Record<WorkflowStep['iconName'], React.ReactNode> = {
  layout: <LayoutTemplate className="h-4 w-4" />,
  nfc: <Nfc className="h-4 w-4" />,
  sparkles: <Smartphone className="h-4 w-4" />,
};

export const HowItWorksSection: React.FC = () => {
  const [activeStep, setActiveStep] = useState(0);

  return (
    <section
      id="how-it-works"
      className="relative border-t border-white/[0.06] bg-[#070B14] py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="How It Works"
          title="Three steps from setup to your first tap."
          subtitle="Publish your portfolio once, link it to your card, and share it anywhere without paper reprints."
          align="left"
        />

        <div className="mt-12 grid items-start gap-10 lg:mt-14 lg:grid-cols-12 lg:gap-12">
          {/* Left: Interactive Vertical Step List */}
          <div className="space-y-2 lg:col-span-6">
            {WORKFLOW_STEPS.map((step, index) => {
              const isSelected = activeStep === index;

              return (
                <button
                  key={step.stepNumber}
                  type="button"
                  onClick={() => setActiveStep(index)}
                  className={`w-full cursor-pointer rounded-xl border-l-2 px-5 py-5 text-left transition-all duration-200 ${
                    isSelected
                      ? 'border-l-white bg-[#0C1222] shadow-[inset_0_0_0_1px_rgba(255,255,255,0.08)]'
                      : 'border-l-white/10 bg-transparent hover:bg-white/[0.025]'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span
                        className={`inline-flex h-7 w-7 items-center justify-center rounded-md border text-xs font-medium ${
                          isSelected
                            ? 'border-white/25 bg-white text-[#060911]'
                            : 'border-white/10 bg-white/[0.04] text-slate-300'
                        }`}
                      >
                        {stepIconMap[step.iconName]}
                      </span>
                      <span className="text-xs font-semibold tabular-nums tracking-wider text-slate-400">
                        STEP {step.stepNumber}
                      </span>
                    </div>
                  </div>

                  <h3 className="mt-3 font-display text-lg font-semibold tracking-tight text-white">
                    {step.title}
                  </h3>

                  <p className="mt-1.5 text-sm leading-relaxed text-slate-400">
                    {step.description}
                  </p>

                  {isSelected && (
                    <p className="mt-3 text-xs font-medium text-slate-300">
                      {step.detail}
                    </p>
                  )}
                </button>
              );
            })}
          </div>

          {/* Right: Contextual Step Walkthrough Panel */}
          <div className="surface-panel rounded-2xl p-6 sm:p-8 lg:col-span-6">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
              <span className="text-xs font-medium text-slate-300">
                {activeStep === 0 && 'Step 01 · Portfolio Setup'}
                {activeStep === 1 && 'Step 02 · NFC Card Pairing'}
                {activeStep === 2 && 'Step 03 · Instant Mobile Launch'}
              </span>
              <span className="font-mono text-[11px] text-slate-500">
                {SAMPLE_PROFILE.handle}
              </span>
            </div>

            {activeStep === 0 && (
              <div className="mt-6 space-y-4 animate-fade-up">
                <div className="flex items-center gap-3.5 rounded-xl border border-white/[0.08] bg-[#070B14] p-4">
                  <img
                    src={SAMPLE_PROFILE.avatar}
                    alt={SAMPLE_PROFILE.name}
                    className="h-12 w-12 rounded-xl object-cover"
                  />
                  <div>
                    <p className="font-display text-sm font-semibold text-white">
                      {SAMPLE_PROFILE.name}
                    </p>
                    <p className="text-xs text-slate-400">{SAMPLE_PROFILE.title}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-xl border border-white/[0.08] bg-[#070B14] p-3.5">
                    <p className="text-[11px] text-slate-500">Projects Added</p>
                    <p className="mt-1 font-display text-base font-semibold text-white">
                      3 Case Studies
                    </p>
                  </div>
                  <div className="rounded-xl border border-white/[0.08] bg-[#070B14] p-3.5">
                    <p className="text-[11px] text-slate-500">Digital Resume</p>
                    <p className="mt-1 font-display text-base font-semibold text-white">
                      Attached
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-white/[0.08] bg-[#070B14] p-3.5">
                  <p className="text-[11px] text-slate-500">Active Theme</p>
                  <div className="mt-2 flex items-center justify-between text-xs text-slate-200">
                    <span>Midnight Navy</span>
                    <span className="inline-flex items-center gap-1 text-slate-400">
                      <Check className="h-3.5 w-3.5 text-white" />
                      Published
                    </span>
                  </div>
                </div>
              </div>
            )}

            {activeStep === 1 && (
              <div className="mt-6 space-y-4 animate-fade-up">
                <div className="rounded-xl border border-white/[0.08] bg-[#070B14] p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/12 bg-white/[0.05] text-white">
                        <Nfc className="h-4.5 w-4.5" />
                      </span>
                      <div>
                        <p className="text-sm font-semibold text-white">
                          UniLinked Card #TF-0148
                        </p>
                        <p className="text-xs text-slate-400">
                          Anodized Matte Navy · CR80
                        </p>
                      </div>
                    </div>
                    <span className="rounded-md border border-white/15 bg-white/[0.06] px-2.5 py-1 text-[11px] font-medium text-white">
                      Paired
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-xl border border-white/[0.08] bg-[#070B14] p-4">
                  <div className="flex items-center gap-2.5 text-xs text-slate-300">
                    <Link2 className="h-4 w-4 text-slate-400" />
                    <span>Redirects directly to</span>
                  </div>
                  <span className="font-mono text-xs text-white">
                    https://{SAMPLE_PROFILE.handle}
                  </span>
                </div>

                <p className="text-xs leading-relaxed text-slate-400">
                  Your card points permanently to your UniLinked route. Any update you make to projects, roles, or your resume goes live immediately without rewriting the card.
                </p>
              </div>
            )}

            {activeStep === 2 && (
              <div className="mt-6 space-y-4 animate-fade-up">
                <div className="rounded-xl border border-white/[0.08] bg-[#070B14] p-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-300">
                      Recipient Smartphone
                    </span>
                    <span className="text-slate-500">iOS & Android</span>
                  </div>
                  <div className="mt-3 flex items-center justify-between rounded-lg border border-white/12 bg-[#0D1323] px-3.5 py-2.5">
                    <div className="flex items-center gap-2.5">
                      <Nfc className="h-4 w-4 text-white" />
                      <div>
                        <p className="text-xs font-semibold text-white">
                          Open “{SAMPLE_PROFILE.handle}”
                        </p>
                        <p className="text-[11px] text-slate-400">
                          Opens directly in mobile browser
                        </p>
                      </div>
                    </div>
                    <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-xl border border-white/[0.08] bg-[#070B14] p-3.5">
                    <p className="text-slate-500">App Download</p>
                    <p className="mt-1 font-semibold text-white">Not Required</p>
                  </div>
                  <div className="rounded-xl border border-white/[0.08] bg-[#070B14] p-3.5">
                    <p className="text-slate-500">Contact Save</p>
                    <p className="mt-1 font-semibold text-white">1-Tap vCard</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
