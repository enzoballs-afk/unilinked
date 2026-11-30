import React, { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowUpRight,
  Award,
  Briefcase,
  Check,
  Copy,
  ExternalLink,
  FileDown,
  Github,
  Globe,
  GraduationCap,
  Linkedin,
  Loader2,
  Mail,
  MapPin,
  RefreshCw,
  Twitter,
  UserPlus,
  Users,
} from 'lucide-react';
import { BrandLogo } from '../components/ui/BrandLogo';
import { getUniversityAccent } from '../data/universities';
import {
  fetchPublicPortfolio,
  recordPortfolioView,
} from '../lib/portfolioService';
import { isSupabaseConfigured } from '../lib/supabase';
import type { PortfolioTheme, ProfileRecord, ProjectRecord } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { ChatDrawer } from '../components/ui/ChatDrawer';
import { Link, useParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowUpRight,
  Award,
  Briefcase,
  Check,
  Copy,
  ExternalLink,
  FileDown,
  Github,
  Globe,
  GraduationCap,
  Linkedin,
  Loader2,
  Mail,
  MapPin,
  RefreshCw,
  Twitter,
  UserPlus,
  Users,
} from 'lucide-react';
import { BrandLogo } from '../components/ui/BrandLogo';
import { getUniversityAccent } from '../data/universities';
import {
  fetchPublicPortfolio,
  recordPortfolioView,
} from '../lib/portfolioService';
import { isSupabaseConfigured } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { ChatDrawer } from '../components/ui/ChatDrawer';

const getSocialIcon = (name: string) => {
  switch (name) {
    case 'GitHub':
      return <Github className="h-4 w-4" />;
    case 'LinkedIn':
      return <Linkedin className="h-4 w-4" />;
    case 'X':
      return <Twitter className="h-4 w-4" />;
    default:
      return <Globe className="h-4 w-4" />;
  }
};

interface PublicPortfolioPageProps {
  initialProfile?: ProfileRecord | null;
  initialProjects?: ProjectRecord[];
}

export const PublicPortfolioPage: React.FC<PublicPortfolioPageProps> = ({
  initialProfile,
  initialProjects,
}) => {
  const { username = '' } = useParams<{ username: string }>();
  const [profile, setProfile] = useState<ProfileRecord | null>(
    initialProfile ?? null
  );
  const [projects, setProjects] = useState<ProjectRecord[]>(
    initialProjects ?? []
  );
  const [loading, setLoading] = useState(!initialProfile);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const loadPortfolio = useCallback(async () => {
    if (initialProfile) {
      setProfile(initialProfile);
      setProjects(initialProjects ?? []);
      setLoading(false);
      return;
    }

    if (!isSupabaseConfigured) {
      setErrorMsg('Supabase is not configured in this environment.');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setErrorMsg(null);
      const result = await fetchPublicPortfolio(username);
      setProfile(result.profile);
      setProjects(result.projects);
      if (result.profile?.is_published) {
        void recordPortfolioView(username);
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to load portfolio.'
      );
    } finally {
      setLoading(false);
    }
  }, [username, initialProfile, initialProjects]);

  useEffect(() => {
    void loadPortfolio();
  }, [loadPortfolio]);

  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    window.setTimeout(() => setCopiedLink(false), 2200);
  };

  const handleSaveVCard = () => {
    if (!profile) return;
    const vcard = [
      'BEGIN:VCARD',
      'VERSION:3.0',
      `FN:${profile.full_name || profile.username}`,
      `TITLE:${[profile.course, profile.university].filter(Boolean).join(' · ') || profile.professional_title}`,
      `EMAIL:${profile.contact_email}`,
      `URL:${window.location.href}`,
      `ADR:;;${profile.location};;;;`,
      'END:VCARD',
    ].join('\n');

    const blob = new Blob([vcard], { type: 'text/vcard;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${profile.username}.vcf`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  if (loading) {
      const { user } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [chatUserId, setChatUserId] = useState<string>('');
  const [chatUserName, setChatUserName] = useState<string>('');

  const handleMessageClick = () => {
    if (!user) {
      // redirect to login with return URL
      const returnUrl = encodeURIComponent(window.location.href);
      navigate(`/login?redirect=${returnUrl}`);
      return;
    }
    setChatUserId(profile?.id || '');
    setChatUserName(profile?.username || '');
    setDrawerOpen(true);
  };

  const navigate = useNavigate();

  // existing return JSX will be inserted later, so we will add button before final return.

      <div className="flex min-h-screen items-center justify-center bg-[#060911] px-4 text-slate-300">
        <div className="flex items-center gap-3 text-sm">
          <Loader2 className="h-4 w-4 animate-spin text-white" />
          <span>Loading student profile...</span>
        </div>
      </div>
    );
  }

  if (errorMsg) {
      const { user } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [chatUserId, setChatUserId] = useState<string>('');
  const [chatUserName, setChatUserName] = useState<string>('');

  const handleMessageClick = () => {
    if (!user) {
      // redirect to login with return URL
      const returnUrl = encodeURIComponent(window.location.href);
      navigate(`/login?redirect=${returnUrl}`);
      return;
    }
    setChatUserId(profile?.id || '');
    setChatUserName(profile?.username || '');
    setDrawerOpen(true);
  };

  const navigate = useNavigate();

  // existing return JSX will be inserted later, so we will add button before final return.

      <div className="flex min-h-screen flex-col items-center justify-center bg-[#060911] px-4 text-center text-slate-200">
        <BrandLogo />
        <div className="surface-panel mt-8 w-full max-w-md rounded-2xl p-6">
          <AlertCircle className="mx-auto h-6 w-6 text-rose-400" />
          <h1 className="mt-3 font-display text-xl font-semibold text-white">
            Unable to load profile
          </h1>
          <p className="mt-2 text-sm text-slate-400">{errorMsg}</p>
          <div className="mt-6 flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => void loadPortfolio()}
              className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-[#060911] transition hover:bg-slate-200"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Try Again
            </button>
            <Link
              to="/"
              className="rounded-lg border border-white/12 px-4 py-2 text-xs font-medium text-slate-300 transition hover:bg-white/[0.06]"
            >
              Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!profile || !profile.is_published) {
      const { user } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [chatUserId, setChatUserId] = useState<string>('');
  const [chatUserName, setChatUserName] = useState<string>('');

  const handleMessageClick = () => {
    if (!user) {
      // redirect to login with return URL
      const returnUrl = encodeURIComponent(window.location.href);
      navigate(`/login?redirect=${returnUrl}`);
      return;
    }
    setChatUserId(profile?.id || '');
    setChatUserName(profile?.username || '');
    setDrawerOpen(true);
  };

  const navigate = useNavigate();

  // existing return JSX will be inserted later, so we will add button before final return.

      <div className="flex min-h-screen flex-col items-center justify-center bg-[#060911] px-4 text-center text-slate-200">
        <BrandLogo />
        <h1 className="mt-8 font-display text-2xl font-semibold text-white">
          Portfolio not found
        </h1>
        <p className="mt-2 max-w-md text-sm text-slate-400">
          No published student portfolio exists at{' '}
          <span className="font-mono text-slate-300">/u/{username}</span>.
        </p>
        <div className="mt-6 flex items-center gap-3">
          <Link
            to="/discover"
            className="rounded-lg border border-white/12 px-4 py-2.5 text-xs font-medium text-slate-200 transition hover:bg-white/[0.06]"
          >
            Browse Campus Discovery
          </Link>
          <Link
            to="/"
            className="rounded-lg bg-white px-4 py-2.5 text-xs font-semibold text-[#060911] transition hover:bg-slate-200"
          >
            Back to UniLinked
          </Link>
        </div>
      </div>
    );
  }

  const theme: PortfolioTheme = profile.theme || 'navy';
  const isLight = theme === 'porcelain';

  const pageBg: Record<PortfolioTheme, string> = {
    navy: 'bg-[#060911] text-white',
    porcelain: 'bg-[#F8FAFC] text-[#070B19]',
    carbon: 'bg-[#09090B] text-white',
  };

  const panelBg = isLight
    ? 'bg-white border-slate-200'
    : 'bg-[#0B101D] border-white/[0.08]';
  const subCardBg = isLight
    ? 'border-slate-200 bg-slate-50'
    : 'border-white/[0.08] bg-[#070B14]';
  const mutedText = isLight ? 'text-slate-600' : 'text-slate-400';
  const pillStyle = isLight
    ? 'bg-slate-100 text-slate-700 border-slate-200'
    : 'bg-white/[0.05] text-slate-200 border-white/10';
  const divider = isLight ? 'border-slate-200' : 'border-white/[0.08]';

  const accentHex = getUniversityAccent(profile.university);
  const interestsList = Array.isArray(profile.interests) ? profile.interests : [];
  const achievementsList = Array.isArray(profile.achievements)
    ? profile.achievements
    : [];
  const organizationsList = Array.isArray(profile.organizations)
    ? profile.organizations
    : [];
  const experienceList = Array.isArray(profile.experience)
    ? profile.experience
    : [];
  const educationList = Array.isArray(profile.education)
    ? profile.education
    : [];

    const { user } = useAuth();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [chatUserId, setChatUserId] = useState<string>('');
  const [chatUserName, setChatUserName] = useState<string>('');

  const handleMessageClick = () => {
    if (!user) {
      // redirect to login with return URL
      const returnUrl = encodeURIComponent(window.location.href);
      navigate(`/login?redirect=${returnUrl}`);
      return;
    }
    setChatUserId(profile?.id || '');
    setChatUserName(profile?.username || '');
    setDrawerOpen(true);
  };

  const navigate = useNavigate();

  // existing return JSX will be inserted later, so we will add button before final return.

    <div className={`min-h-screen px-4 py-6 sm:px-6 sm:py-10 lg:py-14 ${pageBg[theme]}`}>
      <div className={`mx-auto max-w-4xl rounded-2xl border p-5 sm:p-8 lg:p-10 ${panelBg}`}>
        {/* Profile Header */}
        <div
          className={`flex flex-col justify-between gap-6 border-b pb-7 sm:flex-row sm:items-center ${divider}`}
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-5">
            {profile.avatar_url ? (
              <img
                src={profile.avatar_url}
                alt={profile.full_name || profile.username}
                className="h-20 w-20 rounded-2xl object-cover shadow-sm"
              />
            ) : (
              <div
                className={`flex h-20 w-20 items-center justify-center rounded-2xl border font-display text-2xl font-semibold ${pillStyle}`}
              >
                {(profile.full_name || profile.username).slice(0, 1).toUpperCase()}
              </div>
            )}

            <div>
              {profile.university && (
                <Link
                  to={`/discover?university=${encodeURIComponent(profile.university)}`}
                  title="Student-reported campus affiliation (not an official university endorsement)"
                  className={`mb-2 inline-flex items-center gap-1.5 rounded-md border px-2.5 py-0.5 text-[11px] font-medium transition hover:opacity-85 ${pillStyle}`}
                >
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: accentHex }}
                  />
                  {profile.university}
                </Link>
              )}

              <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
                {profile.full_name || profile.username}
              </h1>

              {(profile.course || profile.year_level || profile.professional_title) && (
                <p className={`mt-1 text-sm font-medium sm:text-base ${mutedText}`}>
                  {[profile.course, profile.year_level]
                    .filter(Boolean)
                    .join(' · ') || profile.professional_title}
                </p>
              )}

              {profile.course && profile.professional_title && (
                <p className={`mt-0.5 text-xs ${mutedText}`}>
                  {profile.professional_title}
                </p>
              )}

              {profile.location && (
                <p className={`mt-1.5 inline-flex items-center gap-1.5 text-xs ${mutedText}`}>
                  <MapPin className="h-3.5 w-3.5" />
                  {profile.location}
                </p>
              )}
            </div>
          </div>

          {/* Mobile-first Connect & Share Actions */}
          <div className="grid grid-cols-2 gap-2.5 sm:flex sm:flex-wrap sm:items-center">
            <button
              type="button"
              onClick={handleSaveVCard}
              className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold transition ${
                isLight
                  ? 'bg-[#070B19] text-white hover:bg-[#162040]'
                  : 'bg-white text-[#060911] hover:bg-slate-200'
              }`}
            >
              <UserPlus className="h-3.5 w-3.5" />
              Save Contact
            </button>

            <button
              type="button"
              onClick={handleCopyLink}
              className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-xs font-medium transition ${pillStyle}`}
            >
              {copiedLink ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-400" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  Copy Link
                </>
              )}
            </button>

            {profile.resume_url && (
              <a
                href={profile.resume_url}
                target="_blank"
                rel="noreferrer"
                className={`inline-flex items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-xs font-medium transition ${pillStyle}`}
              >
                <FileDown className="h-3.5 w-3.5" />
                Resume
              </a>
            )}

            {profile.contact_email && (
              <a
                href={`mailto:${profile.contact_email}`}
                className={`inline-flex items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-xs font-medium transition ${pillStyle}`}
              >
                <Mail className="h-3.5 w-3.5" />
                Email
              </a>
            )}
          </div>
        </div>

        {/* About, Skills & Interests */}
        {(profile.bio || profile.skills.length > 0 || interestsList.length > 0) && (
          <div className="mt-8 grid gap-8 lg:grid-cols-12">
            {profile.bio && (
              <div className="lg:col-span-7">
                <h2 className={`text-[11px] font-semibold uppercase tracking-[0.14em] ${mutedText}`}>
                  About
                </h2>
                <p className={`mt-3 whitespace-pre-line text-sm leading-relaxed ${mutedText}`}>
                  {profile.bio}
                </p>
              </div>
            )}

            {(profile.skills.length > 0 || interestsList.length > 0) && (
              <div
                className={`space-y-5 ${
                  profile.bio ? 'lg:col-span-5' : 'lg:col-span-12'
                }`}
              >
                {profile.skills.length > 0 && (
                  <div>
                    <h2 className={`text-[11px] font-semibold uppercase tracking-[0.14em] ${mutedText}`}>
                      Skills
                    </h2>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {profile.skills.map((skill) => (
                        <span
                          key={skill}
                          className={`rounded-md border px-2.5 py-1 text-xs font-medium ${pillStyle}`}
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {interestsList.length > 0 && (
                  <div>
                    <h2 className={`text-[11px] font-semibold uppercase tracking-[0.14em] ${mutedText}`}>
                      Interests
                    </h2>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {interestsList.map((interest) => (
                        <span
                          key={interest}
                          className={`rounded-md border px-2.5 py-1 text-xs ${pillStyle}`}
                        >
                          {interest}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Projects */}
        {projects.length > 0 && (
          <div className="mt-10">
            <h2 className={`text-[11px] font-semibold uppercase tracking-[0.14em] ${mutedText}`}>
              Projects
            </h2>

            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {projects.map((project) => (
                <div
                  key={project.id}
                  className={`flex flex-col overflow-hidden rounded-xl border ${subCardBg}`}
                >
                  {project.image_url && (
                    <img
                      src={project.image_url}
                      alt={project.title}
                      className="h-40 w-full object-cover"
                    />
                  )}
                  <div className="flex flex-1 flex-col justify-between p-4">
                    <div>
                      <div className="flex items-center justify-between text-[11px]">
                        <span className={mutedText}>{project.category}</span>
                        <span className={mutedText}>{project.year}</span>
                      </div>
                      <h3 className="mt-1.5 font-display text-sm font-semibold">
                        {project.title}
                      </h3>
                      {project.description && (
                        <p className={`mt-1.5 text-xs leading-relaxed ${mutedText}`}>
                          {project.description}
                        </p>
                      )}
                      {project.outcome && (
                        <p className="mt-2 text-[11px] font-medium opacity-85">
                          {project.outcome}
                        </p>
                      )}
                    </div>

                    <div className="mt-3.5 flex items-center justify-between gap-2">
                      <div className="flex flex-wrap gap-1">
                        {project.tags.map((tag) => (
                          <span
                            key={tag}
                            className={`rounded border px-2 py-0.5 text-[10px] ${pillStyle}`}
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                      {project.project_url && (
                        <a
                          href={project.project_url}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`Open ${project.title}`}
                          className={`inline-flex items-center gap-1 text-xs font-medium ${mutedText} hover:underline`}
                        >
                          Open
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Organizations & Academic Achievements */}
        {(organizationsList.length > 0 || achievementsList.length > 0) && (
          <div className="mt-10 grid gap-8 lg:grid-cols-2">
            {organizationsList.length > 0 && (
              <div>
                <h2 className={`inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] ${mutedText}`}>
                  <Users className="h-3.5 w-3.5" />
                  Organizations
                </h2>
                <div className="mt-3 space-y-3">
                  {organizationsList.map((org, idx) => (
                    <div
                      key={`${org.name}-${idx}`}
                      className={`rounded-xl border p-4 ${subCardBg}`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-display text-sm font-semibold">
                            {org.name}
                          </p>
                          {org.role && (
                            <p className={`text-xs font-medium ${mutedText}`}>
                              {org.role}
                            </p>
                          )}
                        </div>
                        {org.period && (
                          <span className={`text-[11px] ${mutedText}`}>
                            {org.period}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {achievementsList.length > 0 && (
              <div>
                <h2 className={`inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] ${mutedText}`}>
                  <Award className="h-3.5 w-3.5" />
                  Academic Achievements
                </h2>
                <ul className="mt-3 space-y-2.5">
                  {achievementsList.map((achievement, idx) => (
                    <li
                      key={`${achievement}-${idx}`}
                      className={`rounded-xl border px-4 py-3 text-xs font-medium ${subCardBg}`}
                    >
                      {achievement}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Experience & Education (when available) */}
        {(experienceList.length > 0 || educationList.length > 0) && (
          <div className="mt-10 grid gap-8 lg:grid-cols-2">
            {experienceList.length > 0 && (
              <div>
                <h2 className={`inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] ${mutedText}`}>
                  <Briefcase className="h-3.5 w-3.5" />
                  Experience
                </h2>
                <div className="mt-3 space-y-3">
                  {experienceList.map((item, idx) => (
                    <div
                      key={`${item.company}-${idx}`}
                      className={`rounded-xl border p-4 ${subCardBg}`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-display text-sm font-semibold">
                            {item.role}
                          </p>
                          <p className={`text-xs font-medium ${mutedText}`}>
                            {item.company}
                          </p>
                        </div>
                        {item.period && (
                          <span className={`text-[11px] ${mutedText}`}>
                            {item.period}
                          </span>
                        )}
                      </div>
                      {item.summary && (
                        <p className={`mt-2 text-xs leading-relaxed ${mutedText}`}>
                          {item.summary}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {educationList.length > 0 && (
              <div>
                <h2 className={`inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] ${mutedText}`}>
                  <GraduationCap className="h-3.5 w-3.5" />
                  Education
                </h2>
                <div className="mt-3 space-y-3">
                  {educationList.map((item, idx) => (
                    <div
                      key={`${item.school}-${idx}`}
                      className={`rounded-xl border p-4 ${subCardBg}`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-display text-sm font-semibold">
                            {item.degree}
                          </p>
                          <p className={`text-xs font-medium ${mutedText}`}>
                            {item.school}
                          </p>
                        </div>
                        {item.period && (
                          <span className={`text-[11px] ${mutedText}`}>
                            {item.period}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Socials & Footer */}
        <div
          className={`mt-10 flex flex-col justify-between gap-4 border-t pt-6 sm:flex-row sm:items-center ${divider}`}
        >
          <div className="flex flex-wrap items-center gap-2">
            {Array.isArray(profile.social_links) &&
              profile.social_links.map((social) => (
                <a
                  key={social.name}
                  href={social.url}
                  target="_blank"
                  rel="noreferrer"
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition ${pillStyle}`}
                >
                  {getSocialIcon(social.name)}
                  <span>{social.name}</span>
                  <ExternalLink className="h-3 w-3 opacity-60" />
                </a>
              ))}
          </div>

          <div className="flex items-center gap-3 text-xs">
            <Link to="/discover" className={`${mutedText} hover:underline`}>
              Discover Students
            </Link>
            <span className={mutedText}>·</span>
            <Link to="/" className={`${mutedText} hover:underline`}>
              Powered by UniLinked
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
