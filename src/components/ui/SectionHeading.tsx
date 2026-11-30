import React from 'react';

interface SectionHeadingProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  align?: 'center' | 'left';
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({
  eyebrow,
  title,
  subtitle,
  align = 'center',
}) => {
  const alignment =
    align === 'center' ? 'text-center mx-auto items-center' : 'text-left items-start';

  return (
    <div className={`flex flex-col max-w-2xl ${alignment}`}>
      <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
        {eyebrow}
      </span>
      <h2 className="mt-3 font-display text-2xl font-semibold tracking-[-0.025em] text-white sm:text-3xl lg:text-[2.15rem] lg:leading-[1.18]">
        {title}
      </h2>
      <p className="mt-3.5 text-sm leading-relaxed text-slate-400 sm:text-base">
        {subtitle}
      </p>
    </div>
  );
};
