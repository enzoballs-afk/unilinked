import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  FileText,
  Loader2,
  Plus,
  Save,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  inferUniversityGroup,
  UNIVERSITY_CATALOG,
  YEAR_LEVEL_OPTIONS,
} from '../../data/universities';
import {
  createProject,
  deleteProject,
  uploadPortfolioFile,
  upsertOwnProfile,
} from '../../lib/portfolioService';
import type {
  EducationItem,
  ExperienceItem,
  OrganizationItem,
  PortfolioTheme,
  ProfileRecord,
  ProjectRecord,
  SocialLinkItem,
} from '../../types';
import { Button } from '../ui/Button';

interface PortfolioEditorTabProps {
  userId: string;
  profile: ProfileRecord;
  projects: ProjectRecord[];
  hasActiveCard: boolean;
  onSwitchToNfc: () => void;
  onProfileUpdated: (profile: ProfileRecord) => void;
  onProjectsUpdated: (projects: ProjectRecord[]) => void;
  onNotify: (message: string) => void;
}

const SOCIAL_PLATFORMS = ['GitHub', 'LinkedIn', 'Dribbble', 'X', 'Website'];

export const PortfolioEditorTab: React.FC<PortfolioEditorTabProps> = ({
  userId,
  profile,
  projects,
  hasActiveCard,
  onSwitchToNfc,
  onProfileUpdated,
  onProjectsUpdated,
  onNotify,
}) => {
  const [fullName, setFullName] = useState(profile.full_name);
  const [username, setUsername] = useState(profile.username);
  const [title, setTitle] = useState(profile.professional_title);
  const [university, setUniversity] = useState(profile.university ?? '');
  const [course, setCourse] = useState(profile.course ?? '');
  const [yearLevel, setYearLevel] = useState(profile.year_level ?? '');
  const [location, setLocation] = useState(profile.location);
  const [contactEmail, setContactEmail] = useState(profile.contact_email);
  const [bio, setBio] = useState(profile.bio);
  const [theme, setTheme] = useState<PortfolioTheme>(profile.theme);
  const [isPublished, setIsPublished] = useState(profile.is_published);
  const [skills, setSkills] = useState<string[]>(profile.skills ?? []);
  const [skillInput, setSkillInput] = useState('');
  const [interests, setInterests] = useState<string[]>(
    Array.isArray(profile.interests) ? profile.interests : []
  );
  const [interestInput, setInterestInput] = useState('');
  const [achievements, setAchievements] = useState<string[]>(
    Array.isArray(profile.achievements) ? profile.achievements : []
  );
  const [achievementInput, setAchievementInput] = useState('');
  const [organizations, setOrganizations] = useState<OrganizationItem[]>(
    Array.isArray(profile.organizations) ? profile.organizations : []
  );
  const [orgName, setOrgName] = useState('');
  const [orgRole, setOrgRole] = useState('');
  const [orgPeriod, setOrgPeriod] = useState('');
  const [socialLinks, setSocialLinks] = useState<SocialLinkItem[]>(
    Array.isArray(profile.social_links) ? profile.social_links : []
  );
  const [socialPlatform, setSocialPlatform] = useState('GitHub');
  const [socialUrl, setSocialUrl] = useState('');

  const [experience, setExperience] = useState<ExperienceItem[]>(
    Array.isArray(profile.experience) ? profile.experience : []
  );
  const [expRole, setExpRole] = useState('');
  const [expCompany, setExpCompany] = useState('');
  const [expPeriod, setExpPeriod] = useState('');
  const [expSummary, setExpSummary] = useState('');

  const [education, setEducation] = useState<EducationItem[]>(
    Array.isArray(profile.education) ? profile.education : []
  );
  const [eduSchool, setEduSchool] = useState('');
  const [eduDegree, setEduDegree] = useState('');
  const [eduPeriod, setEduPeriod] = useState('');

  const [savingProfile, setSavingProfile] = useState(false);
  const [autoSaveStatus, setAutoSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const isFirstRender = useRef(true);

  // New project form state
  const [projTitle, setProjTitle] = useState('');
  const [projCategory, setProjCategory] = useState('');
  const [projYear, setProjYear] = useState(String(new Date().getFullYear()));
  const [projDesc, setProjDesc] = useState('');
  const [projOutcome, setProjOutcome] = useState('');
  const [projUrl, setProjUrl] = useState('');
  const [projTags, setProjTags] = useState('');
  const [projFile, setProjFile] = useState<File | null>(null);
  const [addingProject, setAddingProject] = useState(false);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    const cleanHandle = username.trim().toLowerCase();
    if (!/^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/.test(cleanHandle)) {
      setErrorMsg(
        'Handle must be 3–40 characters using lowercase letters, numbers, or hyphens.'
      );
      return;
    }

    // Auto-include any pending text typed into add-item boxes even if user didn't click "Add"
    const pendingSkills = skillInput
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s && !skills.includes(s));
    const nextSkills = [...skills, ...pendingSkills];

    const pendingInterests = interestInput
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s && !interests.includes(s));
    const nextInterests = [...interests, ...pendingInterests];

    const trimmedAchievement = achievementInput.trim();
    const nextAchievements =
      trimmedAchievement && !achievements.includes(trimmedAchievement)
        ? [...achievements, trimmedAchievement]
        : achievements;

    const nextOrganizations = orgName.trim()
      ? [
          ...organizations,
          {
            name: orgName.trim(),
            role: orgRole.trim(),
            period: orgPeriod.trim(),
          },
        ]
      : organizations;

    const nextExperience =
      expRole.trim() && expCompany.trim()
        ? [
            ...experience,
            {
              role: expRole.trim(),
              company: expCompany.trim(),
              period: expPeriod.trim(),
              summary: expSummary.trim(),
            },
          ]
        : experience;

    const nextEducation =
      eduSchool.trim() && eduDegree.trim()
        ? [
            ...education,
            {
              school: eduSchool.trim(),
              degree: eduDegree.trim(),
              period: eduPeriod.trim(),
            },
          ]
        : education;

    const trimmedSocial = socialUrl.trim();
    const nextSocialLinks = trimmedSocial
      ? [
          ...socialLinks.filter((item) => item.name !== socialPlatform),
          {
            name: socialPlatform,
            url: trimmedSocial.startsWith('http')
              ? trimmedSocial
              : `https://${trimmedSocial}`,
          },
        ]
      : socialLinks;

    try {
      setSavingProfile(true);
      const updated = await upsertOwnProfile(userId, {
        full_name: fullName.trim(),
        username: cleanHandle,
        professional_title: title.trim(),
        university: university.trim(),
        university_group: inferUniversityGroup(university),
        course: course.trim(),
        year_level: yearLevel.trim(),
        location: location.trim(),
        contact_email: contactEmail.trim(),
        bio: bio.trim(),
        theme,
        skills: nextSkills,
        interests: nextInterests,
        achievements: nextAchievements,
        organizations: nextOrganizations,
        experience: nextExperience,
        education: nextEducation,
        social_links: nextSocialLinks,
        is_published: isPublished,
      });

      setSkills(nextSkills);
      setSkillInput('');
      setInterests(nextInterests);
      setInterestInput('');
      setAchievements(nextAchievements);
      setAchievementInput('');
      setOrganizations(nextOrganizations);
      setOrgName('');
      setOrgRole('');
      setOrgPeriod('');
      setExperience(nextExperience);
      setExpRole('');
      setExpCompany('');
      setExpPeriod('');
      setExpSummary('');
      setEducation(nextEducation);
      setEduSchool('');
      setEduDegree('');
      setEduPeriod('');
      setSocialLinks(nextSocialLinks);
      setSocialUrl('');

      onProfileUpdated(updated);
      setAutoSaveStatus('saved');
      onNotify('Portfolio changes saved to Supabase.');
    } catch (err) {
      setAutoSaveStatus('idle');
      setErrorMsg(
        err instanceof Error ? err.message : 'Failed to save portfolio.'
      );
    } finally {
      setSavingProfile(false);
    }
  };

  // Auto-save changes to Supabase 700ms after typing or selecting a university/year/theme
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    const cleanHandle = username.trim().toLowerCase();
    if (!/^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/.test(cleanHandle)) {
      return;
    }

    setAutoSaveStatus('saving');
    const timer = window.setTimeout(async () => {
      try {
        const updated = await upsertOwnProfile(userId, {
          full_name: fullName.trim(),
          username: cleanHandle,
          professional_title: title.trim(),
          university: university.trim(),
          university_group: inferUniversityGroup(university),
          course: course.trim(),
          year_level: yearLevel.trim(),
          location: location.trim(),
          contact_email: contactEmail.trim(),
          bio: bio.trim(),
          theme,
          skills,
          interests,
          achievements,
          organizations,
          experience,
          education,
          social_links: socialLinks,
          is_published: isPublished,
        });
        onProfileUpdated(updated);
        setAutoSaveStatus('saved');
        setErrorMsg(null);
      } catch (err) {
        setAutoSaveStatus('idle');
        setErrorMsg(
          err instanceof Error ? err.message : 'Auto-save failed.'
        );
      }
    }, 700);

    return () => window.clearTimeout(timer);
  }, [
    userId,
    fullName,
    username,
    title,
    university,
    course,
    yearLevel,
    location,
    contactEmail,
    bio,
    theme,
    skills,
    interests,
    achievements,
    organizations,
    experience,
    education,
    socialLinks,
    isPublished,
    onProfileUpdated,
  ]);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    try {
      setUploadingAvatar(true);
      const publicUrl = await uploadPortfolioFile('avatars', userId, file);
      const updated = await upsertOwnProfile(userId, { avatar_url: publicUrl });
      onProfileUpdated(updated);
      onNotify('Profile photo updated.');
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Could not upload profile photo.'
      );
    } finally {
      setUploadingAvatar(false);
      e.target.value = '';
    }
  };

  const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setErrorMsg(null);
    try {
      setUploadingResume(true);
      const publicUrl = await uploadPortfolioFile('resumes', userId, file);
      const updated = await upsertOwnProfile(userId, { resume_url: publicUrl });
      onProfileUpdated(updated);
      onNotify('Resume uploaded to Supabase Storage.');
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Could not upload resume PDF.'
      );
    } finally {
      setUploadingResume(false);
      e.target.value = '';
    }
  };

  const handleAddSkill = () => {
    const items = skillInput
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s && !skills.includes(s));
    if (items.length === 0) return;
    setSkills((prev) => [...prev, ...items]);
    setSkillInput('');
  };

  const handleAddSocial = () => {
    const trimmed = socialUrl.trim();
    if (!trimmed) return;
    const normalized = trimmed.startsWith('http')
      ? trimmed
      : `https://${trimmed}`;
    setSocialLinks((prev) => [
      ...prev.filter((item) => item.name !== socialPlatform),
      { name: socialPlatform, url: normalized },
    ]);
    setSocialUrl('');
  };

  const handleAddProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projTitle.trim()) return;
    setErrorMsg(null);

    try {
      setAddingProject(true);
      let imageUrl: string | null = null;
      if (projFile) {
        imageUrl = await uploadPortfolioFile('project-images', userId, projFile);
      }

      const created = await createProject(userId, {
        title: projTitle.trim(),
        category: projCategory.trim() || 'Project',
        year: projYear.trim() || String(new Date().getFullYear()),
        description: projDesc.trim(),
        outcome: projOutcome.trim(),
        project_url: projUrl.trim(),
        image_url: imageUrl,
        tags: projTags
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
      });

      onProjectsUpdated([created, ...projects]);
      setProjTitle('');
      setProjCategory('');
      setProjDesc('');
      setProjOutcome('');
      setProjUrl('');
      setProjTags('');
      setProjFile(null);
      onNotify('Project added to your portfolio.');
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Could not create project.'
      );
    } finally {
      setAddingProject(false);
    }
  };

  const handleDeleteProject = async (projectId: string) => {
    try {
      await deleteProject(userId, projectId);
      onProjectsUpdated(projects.filter((p) => p.id !== projectId));
      onNotify('Project removed.');
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Could not delete project.'
      );
    }
  };

  return (
    <div className="space-y-8">
      {errorMsg && (
        <div
          role="alert"
          className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-200"
        >
          {errorMsg}
        </div>
      )}

      {/* Profile Identity & Customization Form */}
      <form
        onSubmit={handleSaveProfile}
        className="surface-panel rounded-2xl p-6 sm:p-8"
      >
        <div className="flex flex-col justify-between gap-4 border-b border-white/[0.08] pb-6 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-lg font-semibold text-white">
              Portfolio Profile & Theme
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Update the details shown on your live UniLinked URL.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {autoSaveStatus === 'saving' && (
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Saving...
              </span>
            )}
            {autoSaveStatus === 'saved' && (
              <span className="inline-flex items-center gap-1.5 text-xs text-emerald-400">
                <Check className="h-3.5 w-3.5" />
                Saved
              </span>
            )}
            <label
              className={`inline-flex items-center gap-2.5 rounded-lg border border-white/12 bg-[#070B14] px-3.5 py-2 text-xs font-medium ${
                hasActiveCard
                  ? 'cursor-pointer text-slate-200'
                  : 'cursor-not-allowed text-slate-500 opacity-75'
              }`}
            >
              <input
                type="checkbox"
                checked={hasActiveCard ? isPublished : false}
                disabled={!hasActiveCard}
                onChange={(e) => setIsPublished(e.target.checked)}
                className="h-4 w-4 accent-white"
              />
              Publish portfolio live
            </label>
          </div>
        </div>

        {!hasActiveCard && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-400/25 bg-amber-400/[0.06] px-4 py-3 text-xs text-amber-200">
            <span>Pair a UniLinked NFC Card to Go Live</span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onSwitchToNfc}
                className="cursor-pointer font-semibold text-white underline-offset-2 hover:underline"
              >
                Pair NFC Card
              </button>
              <a
                href="/#pricing"
                className="font-medium text-amber-100 underline-offset-2 hover:underline"
              >
                Pricing
              </a>
            </div>
          </div>
        )}

        {/* Media Uploads (Avatar + Resume) */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="flex items-center justify-between gap-4 rounded-xl border border-white/[0.08] bg-[#070B14] p-4">
            <div className="flex items-center gap-3">
              {profile.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt="Profile avatar"
                  className="h-12 w-12 rounded-xl object-cover"
                />
              ) : (
                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/12 bg-white/[0.04] text-sm font-semibold text-white">
                  {(fullName || username).slice(0, 1).toUpperCase()}
                </div>
              )}
              <div>
                <p className="text-xs font-semibold text-white">Profile Photo</p>
                <p className="text-[11px] text-slate-400">JPG, PNG, or WebP</p>
              </div>
            </div>
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.05] px-3 py-2 text-xs font-medium text-white transition hover:bg-white/[0.1]">
              {uploadingAvatar ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Upload className="h-3.5 w-3.5" />
              )}
              Upload
              <input
                type="file"
                accept="image/*"
                onChange={handleAvatarUpload}
                className="hidden"
              />
            </label>
          </div>

          <div className="flex items-center justify-between gap-4 rounded-xl border border-white/[0.08] bg-[#070B14] p-4">
            <div className="flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/12 bg-white/[0.04] text-slate-200">
                <FileText className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs font-semibold text-white">
                  Digital Resume (PDF)
                </p>
                <p className="text-[11px] text-slate-400">
                  {profile.resume_url ? 'Uploaded & ready' : 'No file uploaded yet'}
                </p>
              </div>
            </div>
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.05] px-3 py-2 text-xs font-medium text-white transition hover:bg-white/[0.1]">
              {uploadingResume ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Upload className="h-3.5 w-3.5" />
              )}
              Upload PDF
              <input
                type="file"
                accept="application/pdf"
                onChange={handleResumeUpload}
                className="hidden"
              />
            </label>
          </div>
        </div>

        {/* Basic Fields */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Full Name
            </label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Elena Vance"
              className="w-full rounded-lg border border-white/12 bg-[#070B14] px-3.5 py-2.5 text-sm text-white focus:border-white/30 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Portfolio Handle
            </label>
            <div className="flex items-center overflow-hidden rounded-lg border border-white/12 bg-[#070B14] focus-within:border-white/30">
              <span className="border-r border-white/10 bg-white/[0.03] px-3 py-2.5 text-xs text-slate-400">
                /u/
              </span>
              <input
                type="text"
                value={username}
                onChange={(e) =>
                  setUsername(
                    e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '')
                  )
                }
                className="w-full bg-transparent px-3 py-2.5 text-sm text-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Headline / Student Role
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Student Developer & UI Designer"
              className="w-full rounded-lg border border-white/12 bg-[#070B14] px-3.5 py-2.5 text-sm text-white focus:border-white/30 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              University or College
            </label>
            <input
              type="text"
              list="ph-universities-list"
              value={university}
              onChange={(e) => setUniversity(e.target.value)}
              placeholder="Select or type your university"
              className="w-full rounded-lg border border-white/12 bg-[#070B14] px-3.5 py-2.5 text-sm text-white focus:border-white/30 focus:outline-none"
            />
            <datalist id="ph-universities-list">
              {UNIVERSITY_CATALOG.map((u) => (
                <option key={u.id} value={u.name} />
              ))}
            </datalist>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Course / Degree Program
            </label>
            <input
              type="text"
              value={course}
              onChange={(e) => setCourse(e.target.value)}
              placeholder="BS Computer Science"
              className="w-full rounded-lg border border-white/12 bg-[#070B14] px-3.5 py-2.5 text-sm text-white focus:border-white/30 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Year Level
            </label>
            <select
              value={yearLevel}
              onChange={(e) => setYearLevel(e.target.value)}
              className="w-full rounded-lg border border-white/12 bg-[#070B14] px-3.5 py-2.5 text-sm text-white focus:border-white/30 focus:outline-none"
            >
              <option value="">Select year level</option>
              {YEAR_LEVEL_OPTIONS.map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Location
            </label>
            <input
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              placeholder="San Francisco, CA"
              className="w-full rounded-lg border border-white/12 bg-[#070B14] px-3.5 py-2.5 text-sm text-white focus:border-white/30 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Public Contact Email
            </label>
            <input
              type="email"
              value={contactEmail}
              onChange={(e) => setContactEmail(e.target.value)}
              placeholder="elena@studio.co"
              className="w-full rounded-lg border border-white/12 bg-[#070B14] px-3.5 py-2.5 text-sm text-white focus:border-white/30 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-slate-300">
              Portfolio Theme
            </label>
            <select
              value={theme}
              onChange={(e) => setTheme(e.target.value as PortfolioTheme)}
              className="w-full rounded-lg border border-white/12 bg-[#070B14] px-3.5 py-2.5 text-sm text-white focus:border-white/30 focus:outline-none"
            >
              <option value="navy">Midnight Navy</option>
              <option value="porcelain">Porcelain White</option>
              <option value="carbon">Carbon Black</option>
            </select>
          </div>
        </div>

        {/* Bio */}
        <div className="mt-4">
          <label className="mb-1.5 block text-xs font-medium text-slate-300">
            About Me
          </label>
          <textarea
            rows={4}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Describe what you build, design, or specialize in..."
            className="w-full resize-none rounded-lg border border-white/12 bg-[#070B14] px-3.5 py-2.5 text-sm text-white focus:border-white/30 focus:outline-none"
          />
        </div>

        {/* Skills */}
        <div className="mt-6">
          <label className="mb-1.5 block text-xs font-medium text-slate-300">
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
                  handleAddSkill();
                }
              }}
              placeholder="Add a skill (e.g. TypeScript)"
              className="w-full rounded-lg border border-white/12 bg-[#070B14] px-3.5 py-2 text-sm text-white focus:border-white/30 focus:outline-none"
            />
            <Button variant="secondary" size="md" onClick={handleAddSkill}>
              Add
            </Button>
          </div>
          {skills.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {skills.map((skill) => (
                <span
                  key={skill}
                  className="inline-flex items-center gap-1.5 rounded-md border border-white/12 bg-white/[0.04] px-2.5 py-1 text-xs text-slate-200"
                >
                  {skill}
                  <button
                    type="button"
                    onClick={() =>
                      setSkills((prev) => prev.filter((item) => item !== skill))
                    }
                    className="cursor-pointer text-slate-400 hover:text-white"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Interests */}
        <div className="mt-6">
          <label className="mb-1.5 block text-xs font-medium text-slate-300">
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
                  const items = interestInput
                    .split(',')
                    .map((s) => s.trim())
                    .filter((s) => s && !interests.includes(s));
                  if (items.length > 0) {
                    setInterests((prev) => [...prev, ...items]);
                    setInterestInput('');
                  }
                }
              }}
              placeholder="Add an interest (e.g. Hackathons, AI, Civic Tech)"
              className="w-full rounded-lg border border-white/12 bg-[#070B14] px-3.5 py-2 text-sm text-white focus:border-white/30 focus:outline-none"
            />
            <Button
              variant="secondary"
              size="md"
              onClick={() => {
                const items = interestInput
                  .split(',')
                  .map((s) => s.trim())
                  .filter((s) => s && !interests.includes(s));
                if (items.length > 0) {
                  setInterests((prev) => [...prev, ...items]);
                  setInterestInput('');
                }
              }}
            >
              Add
            </Button>
          </div>
          {interests.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {interests.map((item) => (
                <span
                  key={item}
                  className="inline-flex items-center gap-1.5 rounded-md border border-white/12 bg-white/[0.04] px-2.5 py-1 text-xs text-slate-200"
                >
                  {item}
                  <button
                    type="button"
                    onClick={() =>
                      setInterests((prev) => prev.filter((i) => i !== item))
                    }
                    className="cursor-pointer text-slate-400 hover:text-white"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Academic Achievements */}
        <div className="mt-6 border-t border-white/[0.08] pt-6">
          <label className="mb-1.5 block text-xs font-medium text-slate-300">
            Academic Achievements (optional)
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={achievementInput}
              onChange={(e) => setAchievementInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  const val = achievementInput.trim();
                  if (val && !achievements.includes(val)) {
                    setAchievements((prev) => [...prev, val]);
                    setAchievementInput('');
                  }
                }
              }}
              placeholder="e.g. Dean's Lister 2025, 1st Place Hackathon"
              className="w-full rounded-lg border border-white/12 bg-[#070B14] px-3.5 py-2 text-sm text-white focus:border-white/30 focus:outline-none"
            />
            <Button
              variant="secondary"
              size="md"
              onClick={() => {
                const val = achievementInput.trim();
                if (val && !achievements.includes(val)) {
                  setAchievements((prev) => [...prev, val]);
                  setAchievementInput('');
                }
              }}
            >
              Add
            </Button>
          </div>
          {achievements.length > 0 && (
            <div className="mt-3 space-y-2">
              {achievements.map((item, idx) => (
                <div
                  key={`${item}-${idx}`}
                  className="flex items-center justify-between gap-3 rounded-lg border border-white/10 bg-[#070B14] px-3.5 py-2 text-xs text-slate-200"
                >
                  <span>{item}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setAchievements((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="cursor-pointer text-slate-400 hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Student Organizations */}
        <div className="mt-6 border-t border-white/[0.08] pt-6">
          <label className="mb-2 block text-xs font-medium text-slate-300">
            Campus Organizations (optional)
          </label>
          <div className="flex flex-col gap-2.5 sm:flex-row">
            <input
              type="text"
              value={orgName}
              onChange={(e) => setOrgName(e.target.value)}
              placeholder="Organization name"
              className="flex-1 rounded-lg border border-white/12 bg-[#070B14] px-3 py-2 text-sm text-white focus:border-white/30 focus:outline-none"
            />
            <input
              type="text"
              value={orgRole}
              onChange={(e) => setOrgRole(e.target.value)}
              placeholder="Role (e.g. Member, VP)"
              className="flex-1 rounded-lg border border-white/12 bg-[#070B14] px-3 py-2 text-sm text-white focus:border-white/30 focus:outline-none"
            />
            <input
              type="text"
              value={orgPeriod}
              onChange={(e) => setOrgPeriod(e.target.value)}
              placeholder="Years (e.g. 2024 — Present)"
              className="rounded-lg border border-white/12 bg-[#070B14] px-3 py-2 text-sm text-white focus:border-white/30 focus:outline-none sm:w-44"
            />
            <Button
              variant="secondary"
              size="md"
              onClick={() => {
                if (!orgName.trim()) return;
                setOrganizations((prev) => [
                  ...prev,
                  {
                    name: orgName.trim(),
                    role: orgRole.trim(),
                    period: orgPeriod.trim(),
                  },
                ]);
                setOrgName('');
                setOrgRole('');
                setOrgPeriod('');
              }}
            >
              Add Org
            </Button>
          </div>
          {organizations.length > 0 && (
            <div className="mt-3 space-y-2">
              {organizations.map((org, idx) => (
                <div
                  key={`${org.name}-${idx}`}
                  className="flex items-center justify-between gap-3 rounded-lg border border-white/10 bg-[#070B14] px-3.5 py-2.5 text-xs"
                >
                  <div>
                    <p className="font-semibold text-white">
                      {org.name}
                      {org.role ? ` · ${org.role}` : ''}
                    </p>
                    {org.period && (
                      <p className="text-slate-400">{org.period}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setOrganizations((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="cursor-pointer text-slate-400 hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Social Links */}
        <div className="mt-6">
          <label className="mb-1.5 block text-xs font-medium text-slate-300">
            Social Links
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <select
              value={socialPlatform}
              onChange={(e) => setSocialPlatform(e.target.value)}
              className="rounded-lg border border-white/12 bg-[#070B14] px-3 py-2 text-sm text-white focus:border-white/30 focus:outline-none"
            >
              {SOCIAL_PLATFORMS.map((platform) => (
                <option key={platform} value={platform}>
                  {platform}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={socialUrl}
              onChange={(e) => setSocialUrl(e.target.value)}
              placeholder="https://github.com/username"
              className="flex-1 rounded-lg border border-white/12 bg-[#070B14] px-3.5 py-2 text-sm text-white focus:border-white/30 focus:outline-none"
            />
            <Button variant="secondary" size="md" onClick={handleAddSocial}>
              Add Link
            </Button>
          </div>
          {socialLinks.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {socialLinks.map((link) => (
                <span
                  key={link.name}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/12 bg-[#070B14] px-3 py-1.5 text-xs text-slate-200"
                >
                  <span className="font-semibold text-white">{link.name}:</span>
                  <span className="max-w-[180px] truncate text-slate-400">
                    {link.url}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setSocialLinks((prev) =>
                        prev.filter((item) => item.name !== link.name)
                      )
                    }
                    className="cursor-pointer text-slate-400 hover:text-white"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Experience (Optional) */}
        <div className="mt-6 border-t border-white/[0.08] pt-6">
          <label className="mb-2 block text-xs font-medium text-slate-300">
            Experience (optional)
          </label>
          <div className="grid gap-2.5 sm:grid-cols-3">
            <input
              type="text"
              value={expRole}
              onChange={(e) => setExpRole(e.target.value)}
              placeholder="Role (e.g. Product Designer)"
              className="rounded-lg border border-white/12 bg-[#070B14] px-3 py-2 text-sm text-white focus:border-white/30 focus:outline-none"
            />
            <input
              type="text"
              value={expCompany}
              onChange={(e) => setExpCompany(e.target.value)}
              placeholder="Company"
              className="rounded-lg border border-white/12 bg-[#070B14] px-3 py-2 text-sm text-white focus:border-white/30 focus:outline-none"
            />
            <input
              type="text"
              value={expPeriod}
              onChange={(e) => setExpPeriod(e.target.value)}
              placeholder="Period (e.g. 2023 — Present)"
              className="rounded-lg border border-white/12 bg-[#070B14] px-3 py-2 text-sm text-white focus:border-white/30 focus:outline-none"
            />
          </div>
          <div className="mt-2.5 flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={expSummary}
              onChange={(e) => setExpSummary(e.target.value)}
              placeholder="Brief summary (optional)"
              className="flex-1 rounded-lg border border-white/12 bg-[#070B14] px-3 py-2 text-sm text-white focus:border-white/30 focus:outline-none"
            />
            <Button
              variant="secondary"
              size="md"
              onClick={() => {
                if (!expRole.trim() || !expCompany.trim()) return;
                setExperience((prev) => [
                  ...prev,
                  {
                    role: expRole.trim(),
                    company: expCompany.trim(),
                    period: expPeriod.trim(),
                    summary: expSummary.trim(),
                  },
                ]);
                setExpRole('');
                setExpCompany('');
                setExpPeriod('');
                setExpSummary('');
              }}
            >
              Add Experience
            </Button>
          </div>
          {experience.length > 0 && (
            <div className="mt-3 space-y-2">
              {experience.map((item, idx) => (
                <div
                  key={`${item.company}-${idx}`}
                  className="flex items-center justify-between gap-3 rounded-lg border border-white/10 bg-[#070B14] px-3.5 py-2.5 text-xs"
                >
                  <div>
                    <p className="font-semibold text-white">
                      {item.role} · {item.company}
                    </p>
                    {item.period && (
                      <p className="text-slate-400">{item.period}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setExperience((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="cursor-pointer text-slate-400 hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Education (Optional) */}
        <div className="mt-6 border-t border-white/[0.08] pt-6">
          <label className="mb-2 block text-xs font-medium text-slate-300">
            Education (optional)
          </label>
          <div className="flex flex-col gap-2.5 sm:flex-row">
            <input
              type="text"
              value={eduSchool}
              onChange={(e) => setEduSchool(e.target.value)}
              placeholder="School / University"
              className="flex-1 rounded-lg border border-white/12 bg-[#070B14] px-3 py-2 text-sm text-white focus:border-white/30 focus:outline-none"
            />
            <input
              type="text"
              value={eduDegree}
              onChange={(e) => setEduDegree(e.target.value)}
              placeholder="Degree / Program"
              className="flex-1 rounded-lg border border-white/12 bg-[#070B14] px-3 py-2 text-sm text-white focus:border-white/30 focus:outline-none"
            />
            <input
              type="text"
              value={eduPeriod}
              onChange={(e) => setEduPeriod(e.target.value)}
              placeholder="Years (e.g. 2019 — 2023)"
              className="rounded-lg border border-white/12 bg-[#070B14] px-3 py-2 text-sm text-white focus:border-white/30 focus:outline-none sm:w-44"
            />
            <Button
              variant="secondary"
              size="md"
              onClick={() => {
                if (!eduSchool.trim() || !eduDegree.trim()) return;
                setEducation((prev) => [
                  ...prev,
                  {
                    school: eduSchool.trim(),
                    degree: eduDegree.trim(),
                    period: eduPeriod.trim(),
                  },
                ]);
                setEduSchool('');
                setEduDegree('');
                setEduPeriod('');
              }}
            >
              Add Education
            </Button>
          </div>
          {education.length > 0 && (
            <div className="mt-3 space-y-2">
              {education.map((item, idx) => (
                <div
                  key={`${item.school}-${idx}`}
                  className="flex items-center justify-between gap-3 rounded-lg border border-white/10 bg-[#070B14] px-3.5 py-2.5 text-xs"
                >
                  <div>
                    <p className="font-semibold text-white">
                      {item.degree} · {item.school}
                    </p>
                    {item.period && (
                      <p className="text-slate-400">{item.period}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setEducation((prev) => prev.filter((_, i) => i !== idx))
                    }
                    className="cursor-pointer text-slate-400 hover:text-white"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="mt-8 flex justify-end border-t border-white/[0.08] pt-5">
          <Button type="submit" variant="primary" size="lg" disabled={savingProfile}>
            {savingProfile ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Save Portfolio
              </>
            )}
          </Button>
        </div>
      </form>

      {/* Projects Manager */}
      <div className="surface-panel rounded-2xl p-6 sm:p-8">
        <h3 className="font-display text-lg font-semibold text-white">
          Portfolio Projects ({projects.length})
        </h3>
        <p className="mt-1 text-xs text-slate-400">
          Add projects to display on your public portfolio page.
        </p>

        {projects.length > 0 && (
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {projects.map((project) => (
              <div
                key={project.id}
                className="flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#070B14] p-4"
              >
                <div>
                  {project.image_url && (
                    <img
                      src={project.image_url}
                      alt={project.title}
                      className="mb-3 h-32 w-full rounded-lg object-cover"
                    />
                  )}
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs text-slate-400">
                        {project.category} · {project.year}
                      </p>
                      <h4 className="mt-0.5 font-display text-sm font-semibold text-white">
                        {project.title}
                      </h4>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteProject(project.id)}
                      aria-label={`Delete ${project.title}`}
                      className="cursor-pointer rounded-md p-1.5 text-slate-500 transition hover:bg-rose-500/10 hover:text-rose-300"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-slate-400">
                    {project.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}

        <form
          onSubmit={handleAddProject}
          className="mt-6 space-y-4 border-t border-white/[0.08] pt-6"
        >
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-slate-300">
            Add New Project
          </p>
          <div className="grid gap-3.5 sm:grid-cols-3">
            <input
              type="text"
              required
              value={projTitle}
              onChange={(e) => setProjTitle(e.target.value)}
              placeholder="Project title"
              className="rounded-lg border border-white/12 bg-[#070B14] px-3.5 py-2.5 text-sm text-white focus:border-white/30 focus:outline-none"
            />
            <input
              type="text"
              value={projCategory}
              onChange={(e) => setProjCategory(e.target.value)}
              placeholder="Category (e.g. Web App)"
              className="rounded-lg border border-white/12 bg-[#070B14] px-3.5 py-2.5 text-sm text-white focus:border-white/30 focus:outline-none"
            />
            <input
              type="text"
              value={projYear}
              onChange={(e) => setProjYear(e.target.value)}
              placeholder="Year"
              className="rounded-lg border border-white/12 bg-[#070B14] px-3.5 py-2.5 text-sm text-white focus:border-white/30 focus:outline-none"
            />
          </div>

          <textarea
            rows={2}
            value={projDesc}
            onChange={(e) => setProjDesc(e.target.value)}
            placeholder="Brief project summary..."
            className="w-full resize-none rounded-lg border border-white/12 bg-[#070B14] px-3.5 py-2.5 text-sm text-white focus:border-white/30 focus:outline-none"
          />

          <div className="grid gap-3.5 sm:grid-cols-3">
            <input
              type="text"
              value={projOutcome}
              onChange={(e) => setProjOutcome(e.target.value)}
              placeholder="Key outcome or metric (optional)"
              className="rounded-lg border border-white/12 bg-[#070B14] px-3.5 py-2.5 text-sm text-white focus:border-white/30 focus:outline-none"
            />
            <input
              type="text"
              value={projTags}
              onChange={(e) => setProjTags(e.target.value)}
              placeholder="Tags (comma-separated)"
              className="rounded-lg border border-white/12 bg-[#070B14] px-3.5 py-2.5 text-sm text-white focus:border-white/30 focus:outline-none"
            />
            <input
              type="url"
              value={projUrl}
              onChange={(e) => setProjUrl(e.target.value)}
              placeholder="Project URL (optional)"
              className="rounded-lg border border-white/12 bg-[#070B14] px-3.5 py-2.5 text-sm text-white focus:border-white/30 focus:outline-none"
            />
          </div>

          <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-white/12 bg-[#070B14] px-3.5 py-2 text-xs text-slate-300 hover:border-white/25">
              <Upload className="h-3.5 w-3.5" />
              {projFile ? projFile.name : 'Attach cover image (optional)'}
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setProjFile(e.target.files?.[0] ?? null)}
                className="hidden"
              />
            </label>

            <Button type="submit" variant="secondary" size="md" disabled={addingProject}>
              {addingProject ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Plus className="h-4 w-4" />
              )}
              Add Project
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
