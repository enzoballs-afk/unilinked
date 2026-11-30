import React from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { PRICING_TIERS } from '../../data/tapfolioData';
import type { ModalType } from '../../types';
import { Button } from '../ui/Button';
import { SectionHeading } from '../ui/SectionHeading';

interface PricingSectionProps {
  onSelectPlan: (planName: string, modal: ModalType) => void;
}

export const PricingSection: React.FC<PricingSectionProps> = ({ onSelectPlan }) => {
  return (
    <section
      id="pricing"
      className="relative border-t border-white/[0.06] bg-[#070B14] py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Pricing"
          title="Pay for the card, not a subscription."
          subtitle="Your online portfolio is free. Purchasing a physical NFC card unlocks full themes and customization with no recurring fees."
        />

        <div className="mt-12 grid gap-5 lg:mt-14 lg:grid-cols-3 lg:items-stretch">
          {PRICING_TIERS.map((tier) => (
            <div
              key={tier.id}
              className={`relative flex flex-col justify-between rounded-2xl p-7 transition-colors duration-200 sm:p-8 ${
                tier.featured
                  ? 'border border-white/20 bg-[#0D1426] shadow-[0_24px_60px_-24px_rgba(0,0,0,0.9)]'
                  : 'surface-panel'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display text-lg font-semibold text-white">
                    {tier.name}
                  </h3>
                  {tier.badge && (
                    <span
                      className={`rounded-md px-2.5 py-1 text-[11px] font-medium ${
                        tier.featured
                          ? 'bg-white text-[#060911]'
                          : 'border border-white/12 bg-white/[0.04] text-slate-300'
                      }`}
                    >
                      {tier.badge}
                    </span>
                  )}
                </div>

                <p className="mt-2.5 min-h-[42px] text-sm leading-relaxed text-slate-400">
                  {tier.tagline}
                </p>

                <div className="mt-6 flex items-baseline gap-2 border-b border-white/[0.08] pb-6">
                  <span className="font-display text-3xl font-semibold tracking-tight tabular-nums text-white sm:text-4xl">
                    {tier.price}
                  </span>
                  <span className="text-xs text-slate-400">{tier.priceLabel}</span>
                </div>

                <ul className="mt-6 space-y-3">
                  {tier.features.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm text-slate-300"
                    >
                      <Check
                        className={`mt-0.5 h-4 w-4 shrink-0 ${
                          tier.featured ? 'text-white' : 'text-slate-400'
                        }`}
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 pt-2">
                <Button
                  variant={tier.featured ? 'primary' : 'secondary'}
                  size="lg"
                  className="w-full"
                  onClick={() => onSelectPlan(tier.name, 'get-started')}
                >
                  {tier.ctaLabel}
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>

        <p className="mt-6 text-center text-xs text-slate-500">
          Placeholder hardware prices shown for frontend preview.
        </p>
      </div>
    </section>
  );
};
