import React from 'react';
import {
  FileDown,
  Layers,
  Nfc,
  Palette,
  Share2,
  UserCheck,
} from 'lucide-react';
import { FEATURES } from '../../data/tapfolioData';
import type { FeatureItem } from '../../types';
import { SectionHeading } from '../ui/SectionHeading';

const iconMap: Record<FeatureItem['iconName'], React.ReactNode> = {
  nfc: <Nfc className="h-4.5 w-4.5" />,
  user: <UserCheck className="h-4.5 w-4.5" />,
  layers: <Layers className="h-4.5 w-4.5" />,
  share: <Share2 className="h-4.5 w-4.5" />,
  'file-down': <FileDown className="h-4.5 w-4.5" />,
  palette: <Palette className="h-4.5 w-4.5" />,
};

export const FeaturesSection: React.FC = () => {
  return (
    <section
      id="features"
      className="relative border-t border-white/[0.06] py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Features"
          title="Built for how people actually meet and hire."
          subtitle="A clean web portfolio paired with a physical NFC card—always current and effortless to share."
        />

        {/* Shared-Border Architectural Grid (distinct from standalone card sections) */}
        <div className="mt-12 overflow-hidden rounded-2xl border border-white/[0.08] bg-[#080C17] sm:mt-14">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature, index) => (
              <article
                key={feature.id}
                className={`group relative flex flex-col justify-between p-7 transition-colors duration-200 hover:bg-[#0D1324] sm:p-8 ${
                  index !== 0 ? 'border-t border-white/[0.07]' : ''
                } ${index < 2 ? 'sm:border-t-0' : ''} ${
                  index < 3 ? 'lg:border-t-0' : ''
                } ${index % 2 === 1 ? 'sm:border-l sm:border-white/[0.07]' : ''} ${
                  index % 3 !== 0 ? 'lg:border-l lg:border-white/[0.07]' : 'lg:border-l-0'
                }`}
              >
                <div>
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-slate-200 transition-colors group-hover:border-white/20 group-hover:text-white">
                    {iconMap[feature.iconName]}
                  </div>

                  <h3 className="mt-5 font-display text-base font-semibold tracking-tight text-white sm:text-[17px]">
                    {feature.title}
                  </h3>

                  <p className="mt-2.5 text-sm leading-relaxed text-slate-400">
                    {feature.description}
                  </p>
                </div>

                <p className="mt-6 text-xs font-medium text-slate-500 transition-colors group-hover:text-slate-300">
                  {feature.previewHint}
                </p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
