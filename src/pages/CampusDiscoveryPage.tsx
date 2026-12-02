import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  GraduationCap,
  Loader2,
  Search,
  Users,
  X,
} from 'lucide-react';
import { Footer } from '../components/layout/Footer';
import { Navbar } from '../components/layout/Navbar';
import { Button } from '../components/ui/Button';
import {
  getUniversityAccent,
  inferUniversityGroup,
  UNIVERSITY_CATALOG,
} from '../data/universities';
import { fetchPublishedStudents } from '../lib/portfolioService';
import { isSupabaseConfigured } from '../lib/supabase';
import type { ProfileRecord } from '../types';

export const CampusDiscoveryPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();

  const [students, setStudents] = useState<ProfileRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [query, setQuery] = useState(searchParams.get('q') ?? '');
  const [universityFilter, setUniversityFilter] = useState(
    searchParams.get('university') ?? ''
  );
  const [groupFilter, setGroupFilter] = useState(
    searchParams.get('group') ?? ''
  );
  const [courseFilter, setCourseFilter] = useState('');
  const [tagFilter, setTagFilter] = useState('');

  useEffect(() => {
    const paramUni = searchParams.get('university') ?? '';
    const paramGroup = searchParams.get('group') ?? '';
    const paramQ = searchParams.get('q') ?? '';
    setUniversityFilter(paramUni);
    setGroupFilter(paramGroup);
    setQuery(paramQ);
  }, [searchParams]);

  useEffect(() => {
    let active = true;

    const load = async () => {
      if (!isSupabaseConfigured) {
        setErrorMsg('Supabase is not configured in this environment.');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setErrorMsg(null);
        const rows = await fetchPublishedStudents();
        if (active) setStudents(rows);
      } catch (err) {
        if (active) {
          setErrorMsg(
            err instanceof Error
              ? err.message
              : 'Could not load student directory.'
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void load();
    return () => {
      active = false;
    };
  }, []);

  const availableCourses = useMemo(() => {
    const set = new Set<string>();
    students.forEach((s) => {
      if (s.course?.trim()) set.add(s.course.trim());
    });
    return Array.from(set).sort();
  }, [students]);

  const availableUniversities = useMemo(() => {
    const set = new Set<string>(UNIVERSITY_CATALOG.map((u) => u.name));
    students.forEach((s) => {
      if (s.university?.trim()) set.add(s.university.trim());
    });
    return Array.from(set);
  }, [students]);

  const filteredStudents = useMemo(() => {
    const q = query.trim().toLowerCase();
    const uni = universityFilter.trim().toLowerCase();
    const grp = groupFilter.trim().toLowerCase();
    const course = courseFilter.trim().toLowerCase();
    const tag = tagFilter.trim().toLowerCase();

    return students.filter((student) => {
      const matchesQuery =
        !q ||
        student.full_name.toLowerCase().includes(q) ||
        student.username.toLowerCase().includes(q) ||
        student.professional_title.toLowerCase().includes(q) ||
        (student.university ?? '').toLowerCase().includes(q);

      const matchesUni =
        !uni || (student.university ?? '').toLowerCase() === uni;

      const resolvedGroup = (
        inferUniversityGroup(student.university ?? '') ||
        student.university_group ||
        ''
      ).toLowerCase();
      const matchesGroup = !grp || resolvedGroup === grp;

      const matchesCourse =
        !course || (student.course ?? '').toLowerCase().includes(course);

      const allTags = [
        ...(student.skills ?? []),
        ...(Array.isArray(student.interests) ? student.interests : []),
      ].map((t) => t.toLowerCase());

      const matchesTag =
        !tag || allTags.some((item) => item.includes(tag));

      return (
        matchesQuery && matchesUni && matchesGroup && matchesCourse && matchesTag
      );
    });
  }, [
    students,
    query,
    universityFilter,
    groupFilter,
    courseFilter,
    tagFilter,
  ]);

  const clearFilters = () => {
    setQuery('');
    setUniversityFilter('');
    setGroupFilter('');
    setCourseFilter('');
    setTagFilter('');
    setSearchParams({});
  };

  return (
    <div className="min-h-screen bg-[#060911] text-slate-100">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 pb-20 pt-28 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col justify-between gap-4 border-b border-white/[0.08] pb-8 md:flex-row md:items-end">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
              Campus Discovery
            </span>
            <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-white">
              Discover students across Philippine campuses.
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-slate-400">
              Search real published student profiles by name, username, university,
              course, skills, or interests.
            </p>
          </div>

          <Link to="/universities">
            <Button variant="secondary" size="sm">
              <GraduationCap className="h-4 w-4" />
              Browse by University
            </Button>
          </Link>
        </div>

        {/* Search & Filter Controls */}
        <div className="mt-8 grid gap-3 rounded-2xl border border-white/[0.08] bg-[#0A0F1D] p-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name or @username"
              className="w-full rounded-lg border border-white/12 bg-[#060911] py-2.5 pl-10 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-white/30 focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter by university"
            value={universityFilter}
            onChange={(e) => {
              const val = e.target.value;
              setUniversityFilter(val);
              const next = new URLSearchParams(searchParams);
              if (val) {
                next.set('university', val);
              } else {
                next.delete('university');
              }
              setSearchParams(next);
            }}
            className="w-full rounded-lg border border-white/12 bg-[#060911] px-3.5 py-2.5 text-sm text-white focus:border-white/30 focus:outline-none"
          >
            <option value="">All Universities</option>
            {availableUniversities.map((uni) => (
              <option key={uni} value={uni}>
                {uni}
              </option>
            ))}
          </select>

          <input
            type="text"
            list="course-suggestions"
            value={courseFilter}
            onChange={(e) => setCourseFilter(e.target.value)}
            placeholder="Filter by course (e.g. BS CS)"
            className="w-full rounded-lg border border-white/12 bg-[#060911] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-white/30 focus:outline-none"
          />
          <datalist id="course-suggestions">
            {availableCourses.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>

          <input
            type="text"
            value={tagFilter}
            onChange={(e) => setTagFilter(e.target.value)}
            placeholder="Filter by skill or interest"
            className="w-full rounded-lg border border-white/12 bg-[#060911] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:border-white/30 focus:outline-none"
          />
        </div>

        {(query || universityFilter || groupFilter || courseFilter || tagFilter) && (
          <div className="mt-4 flex items-center justify-between text-xs text-slate-400">
            <span>
              Showing {filteredStudents.length} of {students.length} published
              student{students.length === 1 ? '' : 's'}
              {groupFilter ? ` · ${groupFilter}` : ''}
            </span>
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex cursor-pointer items-center gap-1 text-slate-300 hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
              Clear filters
            </button>
          </div>
        )}

        {/* Directory Results */}
        {loading ? (
          <div className="flex min-h-[260px] items-center justify-center">
            <div className="flex items-center gap-3 text-sm text-slate-400">
              <Loader2 className="h-4 w-4 animate-spin text-white" />
              <span>Loading published student profiles...</span>
            </div>
          </div>
        ) : errorMsg ? (
          <div className="surface-panel mt-8 flex items-start gap-3 rounded-2xl p-6 text-sm text-rose-200">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
            <span>{errorMsg}</span>
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="surface-panel mt-8 rounded-2xl p-10 text-center">
            <Users className="mx-auto h-7 w-7 text-slate-500" />
            <h2 className="mt-4 font-display text-lg font-semibold text-white">
              No matching student profiles yet
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-slate-400">
              {students.length === 0
                ? 'Be one of the first students to publish a UniLinked profile.'
                : 'Try adjusting your search or clearing the active university/course filters.'}
            </p>
            <div className="mt-6 flex justify-center gap-3">
              {(query || universityFilter || courseFilter || tagFilter) && (
                <Button variant="secondary" size="sm" onClick={clearFilters}>
                  Reset Filters
                </Button>
              )}
              <Link to="/signup">
                <Button variant="primary" size="sm">
                  Create Your Student Profile
                </Button>
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filteredStudents.map((student) => {
              const accentHex = getUniversityAccent(student.university);
              const combinedTags = [
                ...(student.skills ?? []),
                ...(Array.isArray(student.interests) ? student.interests : []),
              ].slice(0, 4);

              return (
                <article
                  key={student.id}
                  className="surface-panel flex flex-col justify-between rounded-2xl p-6"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3.5">
                        {student.avatar_url ? (
                          <img
                            src={student.avatar_url}
                            alt={student.full_name || student.username}
                            className="h-12 w-12 rounded-xl border border-white/15 object-cover"
                          />
                        ) : (
                          <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-white/12 bg-white/[0.04] font-display text-base font-semibold text-white">
                            {(student.full_name || student.username)
                              .slice(0, 1)
                              .toUpperCase()}
                          </div>
                        )}
                        <div className="min-w-0">
                          <h2 className="truncate font-display text-base font-semibold text-white">
                            {student.full_name || student.username}
                          </h2>
                          <p className="truncate font-mono text-xs text-slate-400">
                            @{student.username}
                          </p>
                        </div>
                      </div>
                    </div>

                    {student.university && (
                      <div className="mt-4">
                        <span className="inline-flex items-center gap-1.5 rounded-md border border-white/12 bg-[#070B14] px-2.5 py-1 text-[11px] font-medium text-slate-200">
                          <span
                            className="h-2 w-2 rounded-full"
                            style={{ backgroundColor: accentHex }}
                          />
                          {student.university}
                        </span>
                      </div>
                    )}

                    {(student.course || student.year_level || student.professional_title) && (
                      <p className="mt-3 text-xs font-medium text-slate-300">
                        {student.course || student.professional_title}
                        {student.year_level ? ` · ${student.year_level}` : ''}
                      </p>
                    )}

                    {student.bio && (
                      <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-400">
                        {student.bio}
                      </p>
                    )}

                    {combinedTags.length > 0 && (
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {combinedTags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded border border-white/10 bg-white/[0.03] px-2 py-0.5 text-[10px] text-slate-300"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="mt-6 border-t border-white/[0.08] pt-4">
                    <Link to={`/u/${student.username}`}>
                      <Button variant="secondary" size="sm" className="w-full">
                        View Profile
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Button>
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      <Footer onOpenModal={() => {}} />
    </div>
  );
};
