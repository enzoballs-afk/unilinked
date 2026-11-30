import React from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  Circle,
  Compass,
  Copy,
  ExternalLink,
  GraduationCap,
  Nfc,
  Pencil,
  Settings,
} from 'lucide-react';
import { getUniversityAccent } from '../../data/universities';
import type { ProfileCompletionItem } from '../../lib/portfolioService';
import type {
  NfcCardRecord,
  ProfileRecord,
  ProjectRecord,
} from '../../types';
import { Button } from '../ui/Button';

export type DashboardTab = 'overview' | 'editor' | 'nfc' | 'settings' | 'messages';

interface OverviewTabProps {
  profile: ProfileRecord;
  projects: ProjectRecord[];
  cards: NfcCardRecord[];
  completion: { percentage: number; items: ProfileCompletionItem[] };
  togglingPublish: boolean;
  onTogglePublish: () => void;
  onSwitchTab: (tab: DashboardTab) => void;
  onCopyLink: (url: string) => void;
}

export const OverviewTab: React.FC<OverviewTabProps> = ({
  profile,
  projects,
  cards,
  completion,
  togglingPublish,
  onTogglePublish,
  onSwitchTab,
  onCopyLink,
}) => {
  const activeCard = cards.find((card) => card.status === 'active') ?? null;
  const publicUrl = `${window.location.origin}/u/${profile.username}`;
  const totalTaps = cards.reduce((sum, card) => sum + (card.tap_count || 0), 0);
  const profileViews = profile.profile_views ?? 0;
  const accentHex = getUniversityAccent(profile.university);

  return (
    <div className="space-y-6">
      {/* Student Welcome Banner */}
      <div className="surface-panel flex flex-col justify-between gap-5 rounded-2xl p-6 sm:flex-row sm:items-center">
        <div className="flex items-start gap-4 sm:items-center">
          {profile.avatar_url ? (
            <img
              src={profile.avatar_url}
              alt={profile.full_name || profile.username}
              className="h-14 w-14 rounded-2xl border border-white/15 object-cover"
            />
          ) : (
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/12 bg-white/[0.04] font-display text-lg font-semibold text-white">
              {(profile.full_name || profile.username || 'T')
                .slice(0, 1)
                .toUpperCase()}
            </div>
          )}

          <div>
            <h1 className="font-display text-xl font-semibold text-white sm:text-2xl">
              Welcome back, {profile.full_name || profile.username}
            </h1>
            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-slate-300">
              {profile.university ? (
                <span className="inline-flex items-center gap-1.5 rounded-md border border-white/12 bg-white/[0.04] px-2.5 py-0.5 font-medium text-white">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: accentHex }}
                  />
                  {profile.university}
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => onSwitchTab('editor')}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-dashed border-white/20 px-2.5 py-0.5 text-slate-400 hover:border-white/40 hover:text-white"
                >
                  <GraduationCap className="h-3.5 w-3.5" />
                  Add your university
                </button>
              )}
              {(profile.course || profile.year_level) && (
                <span className="text-slate-400">
                  {[profile.course, profile.year_level]
                    .filter(Boolean)
                    .join(' · ')}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onCopyLink(publicUrl)}
          >
            <Copy className="h-3.5 w-3.5" />
            Copy Link
          </Button>
          <a
            href={`/u/${profile.username}`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg bg-white px-3.5 py-2 text-xs font-semibold text-[#060911] transition hover:bg-slate-200"
          >
            View Public Portfolio
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* Top Status & Engagement Grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Publishing Status */}
        <div className="surface-panel rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">
              Profile Status
            </span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium ${
                profile.is_published
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                  : 'border-white/12 bg-white/[0.04] text-slate-300'
              }`}
            >
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  profile.is_published ? 'bg-emerald-400' : 'bg-slate-400'
                }`}
              />
              {profile.is_published ? 'Published' : 'Draft'}
            </span>
          </div>

          <p className="mt-3 font-display text-lg font-semibold text-white">
            {profile.is_published ? 'Live on UniLinked' : 'Hidden from Discovery'}
          </p>
          {!activeCard && !profile.is_published ? (
            <div className="mt-3 space-y-2">
              <p className="text-xs font-medium text-amber-300">
                Pair a UniLinked NFC Card to Go Live
              </p>
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => onSwitchTab('nfc')}
                >
                  Pair NFC Card
                </Button>
                <a
                  href="/#pricing"
                  className="text-xs font-medium text-slate-300 underline-offset-2 hover:text-white hover:underline"
                >
                  View Pricing
                </a>
              </div>
            </div>
          ) : (
            <div className="mt-4">
              <Button
                variant={profile.is_published ? 'secondary' : 'primary'}
                size="sm"
                disabled={togglingPublish || (!activeCard && !profile.is_published)}
                onClick={onTogglePublish}
              >
                {profile.is_published ? 'Switch to Draft' : 'Publish Profile'}
              </Button>
            </div>
          )}
        </div>

        {/* NFC Card Status */}
        <div className="surface-panel rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">
              NFC Card Status
            </span>
            <Nfc className="h-4 w-4 text-slate-400" />
          </div>
          <p className="mt-3 font-display text-lg font-semibold text-white">
            {activeCard ? activeCard.card_uid : 'No Card Paired'}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {activeCard ? activeCard.label : 'Pair your student NFC card'}
          </p>
          <div className="mt-4">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onSwitchTab('nfc')}
            >
              {activeCard ? 'Manage Cards' : 'Pair NFC Card'}
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>

        {/* Profile Completion */}
        <div className="surface-panel rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">
              Profile Completion
            </span>
            <span className="font-display text-sm font-semibold tabular-nums text-white">
              {completion.percentage}%
            </span>
          </div>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/[0.07]">
            <div
              className="h-full rounded-full bg-white transition-all duration-300"
              style={{ width: `${completion.percentage}%` }}
            />
          </div>
          <p className="mt-2.5 text-xs text-slate-400">
            {projects.length} project{projects.length === 1 ? '' : 's'} added
          </p>
          <div className="mt-3">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onSwitchTab('editor')}
            >
              <Pencil className="h-3.5 w-3.5" />
              Edit Profile
            </Button>
          </div>
        </div>

        {/* Engagement Stats */}
        <div className="surface-panel rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">
              Engagement
            </span>
            <BarChart3 className="h-4 w-4 text-slate-400" />
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <div>
              <p className="font-display text-xl font-semibold tabular-nums text-white">
                {totalTaps}
              </p>
              <p className="text-[11px] text-slate-400">NFC Taps</p>
            </div>
            <div>
              <p className="font-display text-xl font-semibold tabular-nums text-white">
                {profileViews}
              </p>
              <p className="text-[11px] text-slate-400">Profile Views</p>
            </div>
          </div>
          <div className="mt-4">
            <Link
              to="/discover"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 transition hover:text-white"
            >
              <Compass className="h-3.5 w-3.5" />
              Explore Campus Discovery
            </Link>
          </div>
        </div>
      </div>

      {/* Shortcuts & Completion Checklist */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="surface-panel rounded-2xl p-6 lg:col-span-6">
          <h2 className="font-display text-base font-semibold text-white">
            Quick Actions
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Jump straight to your student portfolio, projects, or campus network.
          </p>

          <div className="mt-5 grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => onSwitchTab('editor')}
              className="flex cursor-pointer items-center justify-between rounded-xl border border-white/10 bg-[#070B14] px-4 py-3 text-left text-xs font-medium text-slate-200 transition hover:border-white/25 hover:text-white"
            >
              <span>Edit Profile &amp; Skills</span>
              <Pencil className="h-3.5 w-3.5 text-slate-400" />
            </button>
            <button
              type="button"
              onClick={() => onSwitchTab('editor')}
              className="flex cursor-pointer items-center justify-between rounded-xl border border-white/10 bg-[#070B14] px-4 py-3 text-left text-xs font-medium text-slate-200 transition hover:border-white/25 hover:text-white"
            >
              <span>Manage Projects ({projects.length})</span>
              <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
            </button>
            <Link
              to="/discover"
              className="flex items-center justify-between rounded-xl border border-white/10 bg-[#070B14] px-4 py-3 text-xs font-medium text-slate-200 transition hover:border-white/25 hover:text-white"
            >
              <span>Browse Students</span>
              <Compass className="h-3.5 w-3.5 text-slate-400" />
            </Link>
            <button
              type="button"
              onClick={() => onSwitchTab('settings')}
              className="flex cursor-pointer items-center justify-between rounded-xl border border-white/10 bg-[#070B14] px-4 py-3 text-left text-xs font-medium text-slate-200 transition hover:border-white/25 hover:text-white"
            >
              <span>Account Settings</span>
              <Settings className="h-3.5 w-3.5 text-slate-400" />
            </button>
          </div>
        </div>

        <div className="surface-panel rounded-2xl p-6 lg:col-span-6">
          <h3 className="font-display text-base font-semibold text-white">
            Student Launch Checklist
          </h3>
          <p className="mt-1 text-xs text-slate-400">
            Complete your student profile so peers and recruiters find you easily.
          </p>

          <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
            {completion.items.map((item) => (
              <li
                key={item.key}
                className="flex items-start gap-2.5 text-xs"
              >
                {item.done ? (
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                ) : (
                  <Circle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-600" />
                )}
                <span
                  className={
                    item.done ? 'text-slate-500 line-through' : 'text-slate-200'
                  }
                >
                  {item.label}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};
