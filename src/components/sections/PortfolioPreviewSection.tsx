import React, { useState } from 'react';
import {
  ArrowUpRight,
  ExternalLink,
  FileText,
  Github,
  Globe,
  Linkedin,
  Mail,
  MapPin,
  Monitor,
  Smartphone,
  Twitter,
} from 'lucide-react';
import { SAMPLE_PROFILE, SAMPLE_PROJECTS } from '../../data/tapfolioData';
import type { ModalType, PortfolioProject, PortfolioTheme } from '../../types';
import { SectionHeading } from '../ui/SectionHeading';

interface PortfolioPreviewSectionProps {
  onOpenModal: (modal: ModalType) => void;
  onSelectProject: (project: PortfolioProject) => void;
}

const THEME_OPTIONS: { id: PortfolioTheme; label: string; dot: string }[] = [
  { id: 'navy', label: 'Midnight Navy', dot: 'bg-[#192852]' },
  { id: 'porcelain', label: 'Porcelain White', dot: 'bg-white' },
  { id: 'carbon', label: 'Carbon Black', dot: 'bg-zinc-900' },
];

const getSocialIcon = (name: string) => {
  switch (name) {
    case 'GitHub':
      return <Github className="h-3.5 w-3.5" />;
    case 'LinkedIn':
      return <Linkedin className="h-3.5 w-3.5" />;
    case 'X':
      return <Twitter className="h-3.5 w-3.5" />;
    default:
      return <Globe className="h-3.5 w-3.5" />;
  }
};

export const PortfolioPreviewSection: React.FC<PortfolioPreviewSectionProps> = ({
  onOpenModal,
  onSelectProject,
}) => {
  const [theme, setTheme] = useState<PortfolioTheme>('navy');
  const [viewport, setViewport] = useState<'desktop' | 'mobile'>('desktop');

  const isLight = theme === 'porcelain';

  const frameStyles: Record<PortfolioTheme, string> = {
    navy: 'bg-[#0A1020] text-white border-white/12',
    porcelain: 'bg-white text-[#070B19] border-slate-200',
    carbon: 'bg-[#0C0C0F] text-white border-white/12',
  };

  const cardStyles = isLight
    ? 'bg-slate-50 border-slate-200 hover:border-slate-300'
    : 'bg-[#0E1528]/70 border-white/[0.08] hover:border-white/20';

  const pillStyles = isLight
    ? 'bg-slate-100 text-slate-700 border-slate-200'
    : 'bg-white/[0.05] text-slate-200 border-white/10';

  const mutedText = isLight ? 'text-slate-600' : 'text-slate-400';
  const headingText = isLight ? 'text-[#070B19]' : 'text-white';
  const dividerBorder = isLight ? 'border-slate-200' : 'border-white/[0.08]';

  return (
    <section
      id="portfolio-preview"
      className="relative border-t border-white/[0.06] py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Student Profile Preview"
          title="What peers and recruiters see when they tap your card."
          subtitle="Fast-loading mobile and desktop student profiles with university affiliation, projects, organizations, and one-tap contact saving."
        />

        {/* Controls Bar */}
        <div className="mt-10 flex flex-col items-center justify-between gap-4 rounded-xl border border-white/[0.08] bg-[#0A0F1D] px-4 py-2.5 sm:flex-row sm:px-5">
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="mr-1 text-xs font-medium text-slate-400">Theme:</span>
            {THEME_OPTIONS.map((option) => (
              <button
                key={option.id}
                type="button"
                onClick={() => setTheme(option.id)}
                className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${
                  theme === option.id
                    ? 'border-white/30 bg-white text-[#060911]'
                    : 'border-white/10 bg-white/[0.03] text-slate-300 hover:bg-white/[0.07] hover:text-white'
                }`}
              >
                <span
                  className={`h-2.5 w-2.5 rounded-full border border-black/20 ${option.dot}`}
                />
                {option.label}
              </button>
            ))}
          </div>

          <div className="inline-flex items-center rounded-lg border border-white/10 bg-[#060911] p-0.5">
            <button
              type="button"
              onClick={() => setViewport('desktop')}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium transition ${
                viewport === 'desktop'
                  ? 'bg-white text-[#060911]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Monitor className="h-3.5 w-3.5" />
              Desktop
            </button>
            <button
              type="button"
              onClick={() => setViewport('mobile')}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium transition ${
                viewport === 'mobile'
                  ? 'bg-white text-[#060911]'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Smartphone className="h-3.5 w-3.5" />
              Mobile
            </button>
          </div>
        </div>

        {/* Showcase Frame */}
        <div className="mt-5 flex justify-center">
          <div
            className={`w-full overflow-hidden rounded-2xl border shadow-[0_28px_70px_-24px_rgba(0,0,0,0.9)] transition-all duration-300 ${
              frameStyles[theme]
            } ${viewport === 'mobile' ? 'max-w-[390px]' : 'max-w-full'}`}
          >
            {/* Browser Chrome */}
            <div
              className={`flex items-center justify-between border-b px-5 py-3 ${dividerBorder}`}
            >
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-slate-500/35" />
                <span className="h-2.5 w-2.5 rounded-full bg-slate-500/35" />
                <span className="h-2.5 w-2.5 rounded-full bg-slate-500/35" />
              </div>

              <div
                className={`rounded-md border px-3 py-1 font-mono text-[11px] ${pillStyles}`}
              >
                {SAMPLE_PROFILE.handle}
              </div>

              <span className={`hidden text-[11px] sm:inline ${mutedText}`}>
                unilinked.ph
              </span>
            </div>

            {/* Portfolio Page Content */}
            <div className={viewport === 'mobile' ? 'p-5 sm:p-6' : 'p-6 sm:p-10'}>
              {/* Profile Header */}
              <div
                className={`flex flex-col justify-between gap-6 border-b pb-8 ${dividerBorder} ${
                  viewport === 'mobile' ? '' : 'md:flex-row md:items-center'
                }`}
              >
                <div
                  className={`flex gap-5 ${
                    viewport === 'mobile'
                      ? 'flex-col items-start'
                      : 'flex-col sm:flex-row sm:items-center'
                  }`}
                >
                  <img
                    src={SAMPLE_PROFILE.avatar}
                    alt={SAMPLE_PROFILE.name}
                    className={`h-20 w-20 rounded-xl object-cover ring-1 ${
                      isLight ? 'ring-slate-200' : 'ring-white/15'
                    }`}
                  />
                  <div>
                    <span
                      className={`mb-1.5 inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium ${pillStyles}`}
                    >
                      <span className="h-2 w-2 rounded-full bg-[#7B1113]" />
                      {SAMPLE_PROFILE.university}
                    </span>
                    <h3
                      className={`font-display text-2xl font-semibold tracking-tight ${headingText}`}
                    >
                      {SAMPLE_PROFILE.name}
                    </h3>
                    <p className={`mt-1 text-sm font-medium sm:text-base ${mutedText}`}>
                      {SAMPLE_PROFILE.title}
                    </p>
                    <p
                      className={`mt-1.5 inline-flex items-center gap-1.5 text-xs ${mutedText}`}
                    >
                      <MapPin className="h-3.5 w-3.5" />
                      {SAMPLE_PROFILE.location}
                    </p>
                  </div>
                </div>

                {/* Resume Preview & Contact CTA */}
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => onOpenModal('resume')}
                    className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border px-4 py-2.5 text-xs font-medium transition ${
                      isLight
                        ? 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
                        : 'border-white/14 bg-white/[0.04] text-white hover:bg-white/[0.09]'
                    }`}
                  >
                    <FileText className="h-3.5 w-3.5" />
                    View Resume
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenModal('contact')}
                    className={`inline-flex cursor-pointer items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold transition ${
                      isLight
                        ? 'bg-[#070B19] text-white hover:bg-[#141D38]'
                        : 'bg-white text-[#060911] hover:bg-slate-200'
                    }`}
                  >
                    <Mail className="h-3.5 w-3.5" />
                    Contact Me
                  </button>
                </div>
              </div>

              {/* About Me & Skills */}
              <div
                className={`mt-8 grid gap-8 ${
                  viewport === 'mobile' ? 'grid-cols-1' : 'lg:grid-cols-12'
                }`}
              >
                <div className={viewport === 'mobile' ? '' : 'lg:col-span-7'}>
                  <h4
                    className={`text-[11px] font-semibold uppercase tracking-[0.14em] ${mutedText}`}
                  >
                    About Me
                  </h4>
                  <p className={`mt-3 text-sm leading-relaxed ${mutedText}`}>
                    {SAMPLE_PROFILE.about}
                  </p>
                </div>

                <div className={viewport === 'mobile' ? '' : 'lg:col-span-5'}>
                  <h4
                    className={`text-[11px] font-semibold uppercase tracking-[0.14em] ${mutedText}`}
                  >
                    Skills
                  </h4>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {SAMPLE_PROFILE.skills.map((skill) => (
                      <span
                        key={skill}
                        className={`rounded-md border px-2.5 py-1 text-xs font-medium ${pillStyles}`}
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Projects */}
              <div className="mt-10">
                <div className="flex items-center justify-between">
                  <h4
                    className={`text-[11px] font-semibold uppercase tracking-[0.14em] ${mutedText}`}
                  >
                    Selected Projects
                  </h4>
                  <span className={`text-xs ${mutedText}`}>
                    Select a project for details
                  </span>
                </div>

                <div
                  className={`mt-4 grid gap-4 ${
                    viewport === 'mobile' ? 'grid-cols-1' : 'md:grid-cols-3'
                  }`}
                >
                  {SAMPLE_PROJECTS.map((project) => (
                    <button
                      key={project.id}
                      type="button"
                      onClick={() => onSelectProject(project)}
                      className={`group flex cursor-pointer flex-col overflow-hidden rounded-xl border text-left transition-colors duration-200 ${cardStyles}`}
                    >
                      <div className="h-36 w-full overflow-hidden">
                        <img
                          src={project.image}
                          alt={project.title}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      </div>
                      <div className="flex flex-1 flex-col justify-between p-4">
                        <div>
                          <div className="flex items-center justify-between">
                            <span className={`text-[11px] font-medium ${mutedText}`}>
                              {project.category}
                            </span>
                            <ArrowUpRight
                              className={`h-3.5 w-3.5 ${mutedText}`}
                            />
                          </div>
                          <h5
                            className={`mt-1.5 font-display text-sm font-semibold ${headingText}`}
                          >
                            {project.title}
                          </h5>
                          <p
                            className={`mt-1.5 line-clamp-2 text-xs leading-relaxed ${mutedText}`}
                          >
                            {project.description}
                          </p>
                        </div>

                        <div className="mt-3.5 flex flex-wrap gap-1.5">
                          {project.tags.slice(0, 2).map((tag) => (
                            <span
                              key={tag}
                              className={`rounded border px-2 py-0.5 text-[10px] ${pillStyles}`}
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Social Links Row */}
              <div
                className={`mt-8 flex flex-col justify-between gap-4 border-t pt-6 sm:flex-row sm:items-center ${dividerBorder}`}
              >
                <div className="flex flex-wrap items-center gap-2">
                  {SAMPLE_PROFILE.socials.map((social) => (
                    <a
                      key={social.name}
                      href={social.url}
                      target="_blank"
                      rel="noreferrer"
                      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${pillStyles} hover:opacity-80`}
                    >
                      {getSocialIcon(social.name)}
                      <span>{social.name}</span>
                      <ExternalLink className="h-3 w-3 opacity-60" />
                    </a>
                  ))}
                </div>

                <p className={`text-xs ${mutedText}`}>
                  Built with <span className={`font-medium ${headingText}`}>UniLinked</span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
