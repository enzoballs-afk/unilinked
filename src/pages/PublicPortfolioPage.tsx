// Public Portfolio Page – full UI with floating Message button and ChatDrawer
import React, { useCallback, useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { Loader2, Clipboard, Mail, MessageCircle } from 'lucide-react';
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

  const handleSaveContact = () => {
    if (!profile) return;
    const vCard = `BEGIN:VCARD\nVERSION:3.0\nFN:${profile.full_name}\nTITLE:${profile.professional_title}\nEMAIL:${profile.contact_email || ''}\nEND:VCARD`;
    const blob = new Blob([vCard], { type: 'text/vcard;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.setAttribute('download', `${profile.username}_contact.vcf`);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCopyLink = () => {
    const link = `${window.location.origin}/u/${username}`;
    navigator.clipboard.writeText(link).catch(() => {});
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
        <Link
          to="/"
          className="mt-2 rounded-lg border border-white/12 px-4 py-2 text-xs font-medium text-slate-300 hover:bg-white/[0.06]"
        >
          Home
        </Link>
      </div>
    );
  }

  if (!profile || !profile.is_published) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg[#060911] px-4 text-center text-slate-200">
        <BrandLogo />
        <h1 className="mt-8 font-display text-2xl font-semibold text-white">Portfolio not found</h1>
        <p className="mt-2 max-w-md text-sm text-slate-400">
          No published student portfolio exists at <span className="font-mono text-slate-300">/u/{username}</span>.
        </p>
        <Link
          to="/discover"
          className="mt-4 rounded-lg border border-white/12 px-4 py-2.5 text-xs font-medium text-slate-200 hover:bg-white/[0.06]"
        >
          Browse Campus Discovery
        </Link>
        <Link
          to="/"
          className="mt-2 rounded-lg bg-white px-4 py-2.5 text-xs font-semibold text-[#060911] hover:bg-slate-200"
        >
          Back to UniLinked
        </Link>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen bg-[#060911] text-slate-100">
      <div className="mx-auto max-w-4xl p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center space-x-4">
          {profile.avatar_url && (
            <img src={profile.avatar_url} alt={profile.full_name} className="h-24 w-24 rounded-full object-cover" />
          )}
          <div>
            <h1 className="text-3xl font-bold text-white">{profile.full_name}</h1>
            <p className="mt-1 text-slate-300">{profile.professional_title}</p>
            {profile.university && (
              <p className="mt-1 text-sm text-slate-400">
                {profile.university}{profile.university_group ? ` – ${profile.university_group}` : ''}
              </p>
            )}
            {(profile.course || profile.year_level) && (
              <p className="mt-0.5 text-sm text-slate-400">
                {profile.course ?? ''}{profile.year_level ? ` – ${profile.year_level}` : ''}
              </p>
            )}
            <p className="mt-0.5 text-sm text-slate-400">{profile.location}</p>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex space-x-3">
{(!user || (user && user.id !== profile.id)) && (
          <button onClick={handleMessageClick} className="flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-medium text-[#060911] hover:bg-slate-200">
            <MessageCircle className="h-4 w-4" /> Message
          </button>
        )}
          <button onClick={handleCopyLink} className="flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-medium text-[#060911] hover:bg-slate-200">
            <Clipboard className="h-4 w-4" /> Copy Link
          </button>
          {profile.contact_email && (
            <a href={`mailto:${profile.contact_email}`} className="flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-medium text-[#060911] hover:bg-slate-200">
              <Mail className="h-4 w-4" /> Email
            </a>
          )}
          {profile.resume_url && (
            <a href={profile.resume_url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-medium text-[#060911] hover:bg-slate-200">
              <Mail className="h-4 w-4" /> GitHub
            </a>
          )}
        </div>

        {/* Bio */}
        {profile.bio && (
          <section>
            <h2 className="text-xl font-semibold text-white">ABOUT</h2>
            <p className="mt-2 text-slate-200 whitespace-pre-line">{profile.bio}</p>
          </section>
        )}

        {/* Skills */}
        {profile.skills && profile.skills.length > 0 && (
          <section>
            <h2 className="text-xl font-semibold text-white">SKILLS</h2>
            <ul className="mt-2 flex flex-wrap gap-2">
              {profile.skills.map((skill, idx) => (
                <li key={idx} className="rounded-full bg-white/10 px-3 py-1 text-sm text-white">
                  {skill}
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Interests */}
        {profile.interests && profile.interests.length > 0 && (
          <section>
            <h2 className="text-xl font-semibold text-white">INTERESTS</h2>
            <ul className="mt-2 flex flex-wrap gap-2">
              {profile.interests.map((interest, idx) => (
                <li key={idx} className="rounded-full bg-white/10 px-3 py-1 text-sm text-white">
                  {interest}
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Organizations */}
        {profile.organizations && profile.organizations.length > 0 && (
          <section>
            <h2 className="text-xl font-semibold text-white">ORGANIZATIONS</h2>
            <ul className="mt-2 space-y-1">
              {profile.organizations.map((org, idx) => (
                <li key={idx} className="text-slate-200">
                  <strong>{org.name}</strong> – {org.role} ({org.period})
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Academic Achievements */}
        {profile.achievements && profile.achievements.length > 0 && (
          <section>
            <h2 className="text-xl font-semibold text-white">ACADEMIC ACHIEVEMENTS</h2>
            <ul className="mt-2 list-disc list-inside text-slate-200">
              {profile.achievements.map((a, idx) => (
                <li key={idx}>{a}</li>
              ))}
            </ul>
          </section>
        )}

        {/* Projects */}
        {projects.length > 0 && (
          <section>
            <h2 className="text-xl font-semibold text-white">PROJECTS</h2>
            <ul className="mt-4 space-y-4">
              {projects.map((proj) => (
                <li key={proj.id} className="rounded-lg bg-white/5 p-4">
                  <h3 className="font-medium text-white">{proj.title}</h3>
                  {proj.description && <p className="mt-1 text-sm text-slate-300">{proj.description}</p>}
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Social Links */}
        {profile.social_links && profile.social_links.length > 0 && (
          <section>
            <h2 className="text-xl font-semibold text-white">LINKS</h2>
            <ul className="mt-4 space-y-2">
              {profile.social_links.map((ln, idx) => (
                <li key={idx}>
                  <a href={ln.url} target="_blank" rel="noopener noreferrer" className="text-blue-400 underline">
                    {ln.name}
                  </a>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      {/* Floating Message button – visible to any non‑owner */}
      {profile && user?.id !== profile.id && (
        <button
          onClick={handleMessageClick}
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2 rounded-full bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-lg hover:bg-blue-500"
        >
          Message
        </button>
      )}

      <ChatDrawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        otherUserId={chatUserId}
        otherUserName={chatUserName}
      />
    </div>
  );
};
