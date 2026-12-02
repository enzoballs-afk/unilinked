import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Award,
  Check,
  Clipboard,
  ExternalLink,
  GraduationCap,
  Loader2,
  MapPin,
  Pencil,
  Plus,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { Navbar } from '../components/layout/Navbar';
import { Toast } from '../components/ui/Toast';
import { useAuth } from '../contexts/AuthContext';
import {
  inferUniversityGroup,
  UNIVERSITY_CATALOG,
  YEAR_LEVEL_OPTIONS,
} from '../data/universities';
import {
  fetchOwnDashboardData,
  upsertOwnProfile,
} from '../lib/portfolioService';
import { isSupabaseConfigured } from '../lib/supabase';
import type {
  OrganizationItem,
  ProfileRecord,
  ProjectRecord,
  SocialLinkItem,
} from '../types';

const inputClass =
  'w-full rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-sm text-white placeholder:text-slate-500 focus:border-white/25 focus:outline-none';

export const ProfilePage: React.FC = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState<ProfileRecord | null>(null);
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copyFeedback, setCopyFeedback] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Edit mode state
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [fullName, setFullName] = useState('');
  const [username, setUsername] = useState('');
  const [professionalTitle, setProfessionalTitle] = useState('');
  const [university, setUniversity] = useState('');
  const [course, setCourse] = useState('');
  const [yearLevel, setYearLevel] = useState('');
  const [location, setLocation] = useState('');
  const [bio, setBio] = useState('');
  const [skills, setSkills] = useState<string[]>([]);
  const [skillInput, setSkillInput] = useState('');
  const [interests, setInterests] = useState<string[]>([]);
  const [interestInput, setInterestInput] = useState('');
  const [socialLinks, setSocialLinks] = useState<SocialLinkItem[]>([]);
  const [organizations, setOrganizations] = useState<OrganizationItem[]>([]);
  const [achievements, setAchievements] = useState<string[]>([]);
  const [achievementInput, setAchievementInput] = useState('');

  const syncFormFromProfile = useCallback((p: ProfileRecord) => {
    setFullName(p.full_name ?? '');
    setUsername(p.username ?? '');
    setProfessionalTitle(p.professional_title ?? '');
    setUniversity(p.university ?? '');
    setCourse(p.course ?? '');
    setYearLevel(p.year_level ?? '');
    setLocation(p.location ?? '');
    setBio(p.bio ?? '');
    setSkills(p.skills ?? []);
    setInterests(
      (p.interests ?? [])
        .flatMap((item) => item.split('|').map((s) => s.trim()))
        .filter(Boolean)
    );
    setSocialLinks(p.social_links ?? []);
    setOrganizations(p.organizations ?? []);
    setAchievements(p.achievements ?? []);
  }, []);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      navigate('/login?redirect=/profile', { replace: true });
      return;
    }
    if (!isSupabaseConfigured) {
      setErrorMsg('Supabase is not configured in this environment.');
      setLoading(false);
      return;
    }

    let active = true;
    const load = async () => {
      try {
        setLoading(true);
        setErrorMsg(null);
        const data = await fetchOwnDashboardData(user.id);
        if (!active) return;
        setProfile(data.profile);
        setProjects(data.projects);
        if (data.profile) {
          syncFormFromProfile(data.profile);
        }
      } catch (err) {
        if (!active) return;
        setErrorMsg(
          err instanceof Error ? err.message : 'Unable to load your profile.'
        );
      } finally {
        if (active) setLoading(false);
      }
    };

    void load();
    return () => {
      active = false;
    };
  }, [user, authLoading, navigate, syncFormFromProfile]);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3400);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const handleCopyLink = () => {
    if (!profile) return;
    const link = `${window.location.origin}/u/${profile.username}`;
    navigator.clipboard.writeText(link).catch(() => {});
    setCopyFeedback(true);
    window.setTimeout(() => setCopyFeedback(false), 2000);
  };

  const handleStartEdit = () => {
    if (profile) {
      syncFormFromProfile(profile);
    }
    setIsEditing(true);
  };

  const handleCancelEdit = () => {
    if (profile) {
      syncFormFromProfile(profile);
    }
    setIsEditing(false);
  };

  const handleSaveChanges = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !profile) return;

    const cleanUsername = username.trim().toLowerCase().replace(/[^a-z0-9-_]/g, '');
    if (!cleanUsername) {
      setToastMessage('Username cannot be empty.');
      return;
    }

    try {
      setSaving(true);
      const updated = await upsertOwnProfile(user.id, {
        full_name: fullName.trim(),
        username: cleanUsername,
        professional_title: professionalTitle.trim(),
        university: university.trim(),
        university_group: inferUniversityGroup(university),
        course: course.trim(),
        year_level: yearLevel.trim(),
        location: location.trim(),
        bio: bio.trim(),
        skills,
        interests,
        social_links: socialLinks.filter((l) => l.name.trim() && l.url.trim()),
        organizations: organizations.filter((o) => o.name.trim()),
        achievements: achievements.filter((a) => a.trim()),
      });
      setProfile(updated);
      syncFormFromProfile(updated);
      setIsEditing(false);
      setToastMessage('Profile updated successfully.');
    } catch (err) {
      setToastMessage(
        err instanceof Error ? err.message : 'Unable to save profile changes.'
      );
    } finally {
      setSaving(false);
    }
  };

  const addSkill = () => {
    const val = skillInput.trim();
    if (val && !skills.includes(val)) {
      setSkills((prev) => [...prev, val]);
    }
    setSkillInput('');
  };

  const addInterest = () => {
    const val = interestInput.trim();
    if (val && !interests.includes(val)) {
      setInterests((prev) => [...prev, val]);
    }
    setInterestInput('');
  };

  const addAchievement = () => {
    const val = achievementInput.trim();
    if (val) {
      setAchievements((prev) => [...prev, val]);
    }
    setAchievementInput('');
  };

  if (authLoading || loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#060911] px-4 text-slate-300">
        <div className="flex items-center gap-3 text-sm">
          <Loader2 className="h-4 w-4 animate-spin text-white" />
          <span>Loading your profile...</span>
        </div>
      </div>
    );
  }

  if (errorMsg || !profile) {
    return (
      <div className="min-h-screen bg-[#060911] text-slate-200">
        <Navbar />
        <div className="flex min-h-[80vh] flex-col items-center justify-center px-4 pt-20 text-center">
          <h1 className="font-display text-xl font-semibold text-white">
            Unable to load profile
          </h1>
          <p className="mt-2 text-sm text-slate-400">
            {errorMsg ?? 'Your profile record could not be found.'}
          </p>
          <Link
            to="/dashboard"
            className="mt-5 rounded-lg bg-white px-4 py-2 text-xs font-semibold text-[#060911] hover:bg-slate-200"
          >
            Go to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#060911] text-slate-100">
      <Navbar />

      {/* Banner strip below fixed navbar */}
      <div className="mt-16 h-28 w-full border-b border-white/10 bg-gradient-to-r from-[#0B101D] via-[#0E1526] to-[#090D16] sm:h-32" />

      {isEditing ? (
        <form
          onSubmit={handleSaveChanges}
          className="flex-1 w-full px-6 pb-16 lg:px-12"
        >
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
            {/* Left Sidebar (Edit Mode) */}
            <aside className="flex flex-col space-y-6 lg:col-span-4">
              <div className="relative">
                {profile.avatar_url ? (
                  <img
                    src={profile.avatar_url}
                    alt={profile.full_name}
                    className="-mt-14 h-28 w-28 rounded-2xl border-2 border-[#060911] object-cover ring-1 ring-white/15"
                  />
                ) : (
                  <div className="-mt-14 flex h-28 w-28 items-center justify-center rounded-2xl border-2 border-[#060911] bg-white/5 text-lg font-medium text-white ring-1 ring-white/15">
                    {fullName?.[0] ?? 'U'}
                  </div>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-medium text-[#060911] hover:bg-slate-200 disabled:opacity-50"
                >
                  {saving ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Check className="h-4 w-4" />
                  )}
                  {saving ? 'Saving...' : 'Save Changes'}
                </button>
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  disabled={saving}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-sm text-slate-200 hover:bg-white/[0.08]"
                >
                  <X className="h-4 w-4" />
                  Cancel
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-400">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your full name"
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-400">
                    Username
                  </label>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="username"
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-400">
                    Role / Professional Title
                  </label>
                  <input
                    type="text"
                    value={professionalTitle}
                    onChange={(e) => setProfessionalTitle(e.target.value)}
                    placeholder="e.g. BS Computer Science Student"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-400">
                    University / School
                  </label>
                  <input
                    type="text"
                    list="profile-university-options"
                    value={university}
                    onChange={(e) => setUniversity(e.target.value)}
                    placeholder="Select or type your university"
                    className={inputClass}
                  />
                  <datalist id="profile-university-options">
                    {UNIVERSITY_CATALOG.map((u) => (
                      <option key={u.id} value={u.name} />
                    ))}
                  </datalist>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-400">
                      Course / Program
                    </label>
                    <input
                      type="text"
                      value={course}
                      onChange={(e) => setCourse(e.target.value)}
                      placeholder="e.g. BS CS"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-400">
                      Year Level
                    </label>
                    <select
                      value={yearLevel}
                      onChange={(e) => setYearLevel(e.target.value)}
                      className={inputClass}
                    >
                      <option value="" className="bg-[#0B0F19]">
                        Select year
                      </option>
                      {YEAR_LEVEL_OPTIONS.map((yr) => (
                        <option key={yr} value={yr} className="bg-[#0B0F19]">
                          {yr}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-400">
                    Location
                  </label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="e.g. Manila, Philippines"
                    className={inputClass}
                  />
                </div>
              </div>

              <hr className="border-t border-white/10" />

              {/* Skills Editor */}
              <div>
                <label className="mb-2 block text-base font-medium text-slate-300">
                  Skills
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addSkill();
                      }
                    }}
                    placeholder="Add a skill..."
                    className={inputClass}
                  />
                  <button
                    type="button"
                    onClick={addSkill}
                    className="shrink-0 cursor-pointer rounded-lg border border-white/10 bg-white/[0.06] px-3 py-2 text-xs font-medium text-white hover:bg-white/[0.12]"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {skills.map((skill, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-white/[0.04] px-3 py-1 text-sm text-slate-200"
                    >
                      {skill}
                      <button
                        type="button"
                        onClick={() =>
                          setSkills((prev) => prev.filter((_, idx) => idx !== i))
                        }
                        className="cursor-pointer text-slate-400 hover:text-white"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              {/* Interests Editor */}
              <div>
                <label className="mb-2 block text-base font-medium text-slate-300">
                  Interests
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={interestInput}
                    onChange={(e) => setInterestInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addInterest();
                      }
                    }}
                    placeholder="Add an interest..."
                    className={inputClass}
                  />
                  <button
                    type="button"
                    onClick={addInterest}
                    className="shrink-0 cursor-pointer rounded-lg border border-white/10 bg-white/[0.06] px-3 py-2 text-xs font-medium text-white hover:bg-white/[0.12]"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {interests.map((interest, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-white/[0.04] px-3 py-1 text-sm text-slate-200"
                    >
                      {interest}
                      <button
                        type="button"
                        onClick={() =>
                          setInterests((prev) =>
                            prev.filter((_, idx) => idx !== i)
                          )
                        }
                        className="cursor-pointer text-slate-400 hover:text-white"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              {/* Links Editor */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className="text-base font-medium text-slate-300">
                    Links
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setSocialLinks((prev) => [...prev, { name: '', url: '' }])
                    }
                    className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-slate-300 hover:text-white"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Link
                  </button>
                </div>
                <div className="space-y-2.5">
                  {socialLinks.map((link, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={link.name}
                        onChange={(e) =>
                          setSocialLinks((prev) =>
                            prev.map((item, idx) =>
                              idx === i ? { ...item, name: e.target.value } : item
                            )
                          )
                        }
                        placeholder="GitHub / LinkedIn"
                        className={`${inputClass} w-1/3`}
                      />
                      <input
                        type="url"
                        value={link.url}
                        onChange={(e) =>
                          setSocialLinks((prev) =>
                            prev.map((item, idx) =>
                              idx === i ? { ...item, url: e.target.value } : item
                            )
                          )
                        }
                        placeholder="https://..."
                        className={inputClass}
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setSocialLinks((prev) =>
                            prev.filter((_, idx) => idx !== i)
                          )
                        }
                        className="shrink-0 cursor-pointer p-1.5 text-slate-400 hover:text-rose-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </aside>

            {/* Main Column (Edit Mode) */}
            <section className="flex flex-col space-y-8 pt-4 lg:col-span-8 lg:pt-8">
              {/* About */}
              <div>
                <label className="mb-2 block text-lg font-semibold text-white">
                  About
                </label>
                <textarea
                  rows={5}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Write a short bio about your studies, projects, and interests..."
                  className={inputClass}
                />
              </div>

              {/* Organizations */}
              <div>
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-lg font-semibold text-white">
                    Organizations
                  </h2>
                  <button
                    type="button"
                    onClick={() =>
                      setOrganizations((prev) => [
                        ...prev,
                        { name: '', role: '', period: '' },
                      ])
                    }
                    className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/[0.08]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Add Organization
                  </button>
                </div>
                <div className="space-y-3">
                  {organizations.map((org, i) => (
                    <div
                      key={i}
                      className="grid gap-3 rounded-xl border border-white/10 bg-white/[0.02] p-4 sm:grid-cols-3"
                    >
                      <input
                        type="text"
                        value={org.name}
                        onChange={(e) =>
                          setOrganizations((prev) =>
                            prev.map((item, idx) =>
                              idx === i ? { ...item, name: e.target.value } : item
                            )
                          )
                        }
                        placeholder="Organization name"
                        className={inputClass}
                      />
                      <input
                        type="text"
                        value={org.role}
                        onChange={(e) =>
                          setOrganizations((prev) =>
                            prev.map((item, idx) =>
                              idx === i ? { ...item, role: e.target.value } : item
                            )
                          )
                        }
                        placeholder="Role (e.g. Member)"
                        className={inputClass}
                      />
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={org.period}
                          onChange={(e) =>
                            setOrganizations((prev) =>
                              prev.map((item, idx) =>
                                idx === i
                                  ? { ...item, period: e.target.value }
                                  : item
                              )
                            )
                          }
                          placeholder="Period (e.g. 2025)"
                          className={inputClass}
                        />
                        <button
                          type="button"
                          onClick={() =>
                            setOrganizations((prev) =>
                              prev.filter((_, idx) => idx !== i)
                            )
                          }
                          className="shrink-0 cursor-pointer p-1.5 text-slate-400 hover:text-rose-400"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Academic Achievements */}
              <div>
                <h2 className="mb-3 text-lg font-semibold text-white">
                  Academic Achievements
                </h2>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={achievementInput}
                    onChange={(e) => setAchievementInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addAchievement();
                      }
                    }}
                    placeholder="Add an achievement or award..."
                    className={inputClass}
                  />
                  <button
                    type="button"
                    onClick={addAchievement}
                    className="shrink-0 cursor-pointer rounded-lg border border-white/10 bg-white/[0.06] px-4 py-2 text-xs font-medium text-white hover:bg-white/[0.12]"
                  >
                    Add
                  </button>
                </div>
                <div className="mt-3 space-y-2.5">
                  {achievements.map((ach, i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.02] p-4"
                    >
                      <div className="flex items-center gap-2 text-sm text-slate-200">
                        <Award className="h-4 w-4 text-slate-400" />
                        <span>{ach}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setAchievements((prev) =>
                            prev.filter((_, idx) => idx !== i)
                          )
                        }
                        className="cursor-pointer p-1 text-slate-400 hover:text-rose-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>
        </form>
      ) : (
        <div className="flex-1 w-full px-6 pb-16 lg:px-12">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
            {/* Left Sidebar (View Mode) */}
            <aside className="flex flex-col space-y-6 lg:col-span-4">
              <div className="relative">
                {profile.avatar_url ? (
                  <img
                    src={profile.avatar_url}
                    alt={profile.full_name}
                    className="-mt-14 h-28 w-28 rounded-2xl border-2 border-[#060911] object-cover ring-1 ring-white/15"
                  />
                ) : (
                  <div className="-mt-14 flex h-28 w-28 items-center justify-center rounded-2xl border-2 border-[#060911] bg-white/5 text-lg font-medium text-white ring-1 ring-white/15">
                    {profile.full_name?.[0] ?? 'U'}
                  </div>
                )}
              </div>

              <div>
                <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                  {profile.full_name || profile.username}
                </h1>
                {profile.professional_title && (
                  <p className="mt-1 text-base text-slate-300 sm:text-lg">
                    {profile.professional_title}
                  </p>
                )}
                <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-slate-400">
                  {profile.university && (
                    <span className="flex items-center space-x-1">
                      <GraduationCap className="h-4 w-4" />
                      <span>{profile.university}</span>
                    </span>
                  )}
                  {(profile.course || profile.year_level) && (
                    <span className="flex items-center space-x-1">
                      <GraduationCap className="h-4 w-4" />
                      <span>
                        {profile.course ?? ''}
                        {profile.year_level
                          ? `${profile.course ? ' – ' : ''}${profile.year_level.replace(/^[-–—\s]+/, '')}`
                          : ''}
                      </span>
                    </span>
                  )}
                  {profile.location && (
                    <span className="flex items-center space-x-1">
                      <MapPin className="h-4 w-4" />
                      <span>{profile.location}</span>
                    </span>
                  )}
                </div>
              </div>

              {/* Action Bar */}
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleStartEdit}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white px-4 py-2 text-sm font-medium text-[#060911] hover:bg-slate-200"
                >
                  <Pencil className="h-4 w-4" />
                  Edit Profile
                </button>
                <Link
                  to={`/u/${profile.username}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-sm text-slate-200 hover:bg-white/[0.08]"
                >
                  <ExternalLink className="h-4 w-4" />
                  View Public Page
                </Link>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-sm text-slate-200 hover:bg-white/[0.08]"
                >
                  <Clipboard className="h-4 w-4" />
                  {copyFeedback ? 'Copied' : 'Copy Profile Link'}
                </button>
              </div>

              <hr className="border-t border-white/10" />

              {/* Skills */}
              {profile.skills && profile.skills.length > 0 && (
                <section>
                  <h2 className="mb-2 text-base font-medium text-slate-300">
                    Skills
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {profile.skills.map((skill, i) => (
                      <span
                        key={i}
                        className="rounded-md border border-white/10 bg-white/[0.04] px-3 py-1.5 text-sm text-slate-200"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </section>
              )}

              {/* Interests */}
              {profile.interests && profile.interests.length > 0 && (
                <section>
                  <h2 className="mb-2 text-base font-medium text-slate-300">
                    Interests
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {profile.interests
                      .flatMap((interest) =>
                        interest
                          .split('|')
                          .map((s) => s.trim())
                          .filter(Boolean)
                      )
                      .map((pill, i) => (
                        <span
                          key={i}
                          className="rounded-md border border-white/10 bg-white/[0.04] px-3 py-1.5 text-sm text-slate-200"
                        >
                          {pill}
                        </span>
                      ))}
                  </div>
                </section>
              )}

              {/* Links */}
              {profile.social_links && profile.social_links.length > 0 && (
                <section>
                  <h2 className="mb-2 text-base font-medium text-slate-300">
                    Links
                  </h2>
                  <div className="flex flex-wrap gap-2">
                    {profile.social_links.map((link, i) => (
                      <a
                        key={i}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="rounded-md border border-white/10 bg-white/[0.04] px-3 py-1.5 text-sm text-slate-200 hover:bg-white/[0.08]"
                      >
                        {link.name}
                      </a>
                    ))}
                  </div>
                </section>
              )}
            </aside>

            {/* Right Main Column (View Mode) */}
            <section className="flex flex-col space-y-8 pt-4 lg:col-span-8 lg:pt-8">
              {profile.bio && (
                <div>
                  <h2 className="mb-2 text-lg font-semibold text-white">
                    About
                  </h2>
                  <p className="whitespace-pre-line text-base leading-relaxed text-slate-300">
                    {profile.bio}
                  </p>
                </div>
              )}

              {projects.length > 0 && (
                <div>
                  <h2 className="mb-3 text-lg font-semibold text-white">
                    Projects
                  </h2>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {projects.map((proj) => (
                      <div
                        key={proj.id}
                        className="rounded-xl border border-white/10 bg-white/[0.02] p-5"
                      >
                        <h3 className="font-medium text-white">{proj.title}</h3>
                        {proj.description && (
                          <p className="mt-1.5 text-base leading-relaxed text-slate-300">
                            {proj.description}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {profile.organizations && profile.organizations.length > 0 && (
                <div>
                  <h2 className="mb-3 text-lg font-semibold text-white">
                    Organizations
                  </h2>
                  <div className="space-y-3">
                    {profile.organizations.map((org, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.02] p-5"
                      >
                        <div className="flex items-center space-x-2 text-base text-slate-300">
                          <Users className="h-4 w-4 text-slate-400" />
                          <span>{org.name}</span>
                        </div>
                        <div className="text-sm text-slate-400">
                          {org.role}
                          {org.period && <span className="ml-2">{org.period}</span>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {profile.achievements && profile.achievements.length > 0 && (
                <div>
                  <h2 className="mb-3 text-lg font-semibold text-white">
                    Academic Achievements
                  </h2>
                  <div className="space-y-3">
                    {profile.achievements.map((ach, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.02] p-5"
                      >
                        <div className="flex items-center space-x-2 text-base text-slate-300">
                          <Award className="h-4 w-4 text-slate-400" />
                          <span>{ach}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>
          </div>
        </div>
      )}

      <Toast
        message={toastMessage}
        onDismiss={() => setToastMessage(null)}
      />
    </div>
  );
};
