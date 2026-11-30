// Public Portfolio Page – full‑bleed editorial layout
import React, { useCallback, useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { Loader2, Clipboard, Mail, MessageCircle, MapPin, GraduationCap, Users, Award } from 'lucide-react';
import { BrandLogo } from '../components/ui/BrandLogo';
import { isSupabaseConfigured } from '../lib/supabase';
import type { ProfileRecord, ProjectRecord } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { ChatDrawer } from '../components/ui/ChatDrawer';
import { fetchPublicPortfolio, recordPortfolioView } from '../lib/portfolioService';

interface PublicPortfolioPageProps {
  initialProfile?: ProfileRecord | null;
  initialProjects?: ProjectRecord[];
}

export const PublicPortfolioPage: React.FC<PublicPortfolioPageProps> = ({
  initialProfile,
  initialProjects,
}) => {
  const { username = '' } = useParams<{ username: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();

  // State
  const [profile, setProfile] = useState<ProfileRecord | null>(initialProfile ?? null);
  const [projects, setProjects] = useState<ProjectRecord[]>(initialProjects ?? []);
  const [loading, setLoading] = useState(!initialProfile);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copyFeedback, setCopyFeedback] = useState(false);

  // Chat drawer state
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [chatUserId, setChatUserId] = useState<string>('');
  const [chatUserName, setChatUserName] = useState<string>('');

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
      setErrorMsg(err instanceof Error ? err.message : 'Unable to load portfolio.');
    } finally {
      setLoading(false);
    }
  }, [username, initialProfile, initialProjects]);

  useEffect(() => {
    void loadPortfolio();
  }, [loadPortfolio]);

  const handleMessageClick = () => {
    if (!user) {
      const returnUrl = encodeURIComponent(window.location.href);
      navigate(`/login?redirect=${returnUrl}`);
      return;
    }
    if (profile) {
      setChatUserId(profile.id);
      setChatUserName(profile.username);
      setDrawerOpen(true);
    }
  };

  const handleCopyLink = () => {
    const link = `${window.location.origin}/u/${username}`;
    navigator.clipboard.writeText(link).catch(() => {});
    setCopyFeedback(true);
    setTimeout(() => setCopyFeedback(false), 2000);
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#060911] px-4 text-slate-300">
        <div className="flex items-center gap-3 text-sm">
          <Loader2 className="h-4 w-4 animate-spin text-white" />
          <span>Loading student profile…</span>
        </div>
      </div>
    );
  }

  if (errorMsg) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#060911] px-4 text-center text-slate-200">
        <BrandLogo />
        <h1 className="mt-3 font-display text-xl font-semibold text-white">Unable to load profile</h1>
        <p className="mt-2 text-slate-400">{errorMsg}</p>
        <button
          type="button"
          onClick={() => void loadPortfolio()}
          className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-[#060911] hover:bg-slate-200"
        >
          Try Again
        </button>
        <Link to="/" className="mt-2 rounded-lg border border-white/12 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-white/[0.06]">
          Home
        </Link>
      </div>
    );
  }

  if (!profile || !profile.is_published) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#060911] px-4 text-center text-slate-200">
        <BrandLogo />
        <h1 className="mt-8 font-display text-2xl font-semibold text-white">Portfolio not found</h1>
        <p className="mt-2 max-w-md text-sm text-slate-400">
          No published student portfolio exists at <span className="font-mono text-slate-300">/u/{username}</span>.
        </p>
        <Link to="/discover" className="mt-4 rounded-lg border border-white/12 px-4 py-2.5 text-xs font-medium text-slate-200 hover:bg-white/[0.06]">
          Browse Campus Discovery
        </Link>
        <Link to="/" className="mt-2 rounded-lg bg-white px-4 py-2.5 text-xs font-semibold text-[#060911] hover:bg-slate-200">
          Back to UniLinked
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-[#060911] min-h-screen flex flex-col">
      {/* Top navigation */}
      <nav className="border-b border-white/10 px-6 lg:px-12 h-14 flex items-center justify-between">
        <BrandLogo />
        <div className="flex items-center space-x-4 text-sm text-slate-300">
          <Link to="/discover" className="hover:text-white">Discover</Link>
          <Link to="/dashboard" className="hover:text-white">Dashboard</Link>
          {user ? (
            <Link to="/profile" className="hover:text-white">Profile</Link>
          ) : (
            <Link to="/login" className="hover:text-white">Sign in</Link>
          )}
        </div>
      </nav>

      {/* Banner strip */}
      <div className="h-28 sm:h-32 w-full border-b border-white/10 bg-gradient-to-r from-[#0B101D] via-[#0E1526] to-[#090D16]" />

      {/* Main content */}
      <div className="flex-1 w-full max-w-[1400px] mx-auto px-6 lg:px-12 flex flex-col">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 flex-1">
          {/* Left sidebar */}
          <aside className="lg:col-span-4 flex flex-col space-y-6">
            {/* Avatar & basic info */}
            <div className="relative">
              {profile.avatar_url ? (
                <img src={profile.avatar_url} alt={profile.full_name} className="h-24 w-24 -mt-12 rounded-2xl border-2 border-[#060911] ring-1 ring-white/15 object-cover" />
              ) : (
                <div className="h-24 w-24 -mt-12 rounded-2xl border-2 border-[#060911] ring-1 ring-white/15 bg-white/5 flex items-center justify-center text-white text-lg font-medium">
                  {profile.full_name?.[0] ?? 'U'}
                </div>
              )}
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">{profile.full_name}</h1>
              <p className="text-sm text-slate-300 mt-1">{profile.professional_title}</p>
              <div className="flex flex-wrap items-center text-xs text-slate-400 mt-2 space-x-2">
                {profile.university && (
                  <span className="flex items-center space-x-1">
                    <GraduationCap className="h-3 w-3" />
                    <span>{profile.university}{profile.university_group ? ` – ${profile.university_group}` : ''}</span>
                  </span>
                )}
                {(profile.course || profile.year_level) && (
                  <span className="flex items-center space-x-1">
                    <GraduationCap className="h-3 w-3" />
                    <span>{profile.course ?? ''}{profile.year_level ? ` – ${profile.year_level}` : ''}</span>
                  </span>
                )}
                {profile.location && (
                  <span className="flex items-center space-x-1">
                    <MapPin className="h-3 w-3" />
                    <span>{profile.location}</span>
                  </span>
                )}
              </div>
            </div>
            {/* Action buttons */}
            <div className="flex space-x-2">
              {(!user || (user && user.id !== profile.id)) && (
                <button
                  onClick={handleMessageClick}
                  className="flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-medium text-[#060911] hover:bg-slate-200"
                >
                  <MessageCircle className="h-4 w-4" /> Message
                </button>
              )}
              <button
                onClick={handleCopyLink}
                className="flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-xs text-slate-200 hover:bg-white/[0.08]"
              >
                <Clipboard className="h-3 w-3" /> {copyFeedback ? 'Copied' : 'Copy Link'}
              </button>
              {profile.contact_email && (
                <a
                  href={`mailto:${profile.contact_email}`}
                  className="flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-xs text-slate-200 hover:bg-white/[0.08]"
                >
                  <Mail className="h-3 w-3" /> Email
                </a>
              )}
            </div>

            <hr className="border-t border-white/10" />

            {/* Skills, Interests, Links */}
            {profile.skills && profile.skills.length > 0 && (
              <section>
                <h2 className="text-sm font-medium text-slate-400 mb-2">Skills</h2>
                <div className="flex flex-wrap gap-2">
                  {profile.skills.map((skill, i) => (
                    <span key={i} className="rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs text-slate-200">{skill}</span>
                  ))}
                </div>
              </section>
            )}
            {profile.interests && profile.interests.length > 0 && (
              <section>
                <h2 className="text-sm font-medium text-slate-400 mb-2 mt-4">Interests</h2>
                <div className="flex flex-wrap gap-2">
                  {profile.interests.map((interest, i) => (
                    <span key={i} className="rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1 text-xs text-slate-200">{interest}</span>
                  ))}
                </div>
              </section>
            )}
            {profile.social_links && profile.social_links.length > 0 && (
              <section>
                <h2 className="text-sm font-medium text-slate-400 mb-2 mt-4">Links</h2>
                <div className="flex flex-wrap gap-2">
                  {profile.social_links.map((ln, i) => (
                    <a key={i} href={ln.url} target="_blank" rel="noopener noreferrer"
                      className="flex items-center gap-1 border border-white/10 bg-white/[0.03] px-2.5 py-1 text-xs text-slate-200 hover:bg-white/[0.08]">
                      {ln.name}
                    </a>
                  ))}
                </div>
              </section>
            )}
          </aside>

          {/* Right main content */}
          <section className="lg:col-span-8 pt-6 lg:pt-8 flex flex-col space-y-8">
            {/* About */}
            {profile.bio && (
              <div>
                <h2 className="text-base font-semibold text-white mb-2">About</h2>
                <p className="text-sm text-slate-200 whitespace-pre-line">{profile.bio}</p>
              </div>
            )}

            {/* Projects */}
            {projects.length > 0 && (
              <div>
                <h2 className="text-base font-semibold text-white mb-2">Projects</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {projects.map((proj) => (
                    <div key={proj.id} className="rounded-lg bg-white/5 p-4">
                      <h3 className="font-medium text-white">{proj.title}</h3>
                      {proj.description && <p className="mt-1 text-sm text-slate-300">{proj.description}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Organizations */}
            {profile.organizations && profile.organizations.length > 0 && (
              <div>
                <h2 className="text-base font-semibold text-white mb-2">Organizations</h2>
                <div className="space-y-3">
                  {profile.organizations.map((org, i) => (
                    <div key={i} className="rounded-xl border border-white/10 bg-white/[0.02] p-4 flex items-center justify-between">
                      <div className="flex items-center space-x-2 text-slate-400">
                        <Users className="h-4 w-4" />
                        <span>{org.name}</span>
                      </div>
                      <div className="text-sm text-slate-400">
                        {org.role}<span className="ml-2">{org.period}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Academic Achievements */}
            {profile.achievements && profile.achievements.length > 0 && (
              <div>
                <h2 className="text-base font-semibold text-white mb-2">Academic Achievements</h2>
                <div className="space-y-3">
                  {profile.achievements.map((a, i) => (
                    <div key={i} className="rounded-xl border border-white/10 bg-white/[0.02] p-4 flex items-center justify-between">
                      <div className="flex items-center space-x-2 text-slate-400">
                        <Award className="h-4 w-4" />
                        <span>{a}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        </div>
        {/* Footer */}
        <footer className="border-t border-white/10 px-6 lg:px-12 py-6 mt-auto flex justify-between text-xs text-slate-400">
          <span>Discover Students · Powered by UniLinked</span>
          <Link to="/" className="underline hover:text-white">Home</Link>
        </footer>
      </div>

      {/* Chat Drawer */}
      <ChatDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        otherUserId={chatUserId}
        otherUserName={chatUserName}
      />
    </div>
  );
};
