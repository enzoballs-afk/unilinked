import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, GraduationCap, MapPin } from 'lucide-react';
import { Footer } from '../components/layout/Footer';
import { Navbar } from '../components/layout/Navbar';
import {
  UNIVERSITY_CATALOG,
  UNIVERSITY_GROUPS,
} from '../data/universities';
import { fetchPublishedStudents } from '../lib/portfolioService';
import { isSupabaseConfigured } from '../lib/supabase';
import type { ProfileRecord } from '../types';

export const UniversitiesPage: React.FC = () => {
  const [students, setStudents] = useState<ProfileRecord[]>([]);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    fetchPublishedStudents()
      .then(setStudents)
      .catch(() => {
        // Non-blocking: campus directory still renders university groups
      });
  }, []);

  const countsByUniversity = useMemo(() => {
    const counts = new Map<string, number>();
    students.forEach((student) => {
      const key = (student.university ?? '').trim().toLowerCase();
      if (!key) return;
      counts.set(key, (counts.get(key) ?? 0) + 1);
    });
    return counts;
  }, [students]);

  return (
    <div className="min-h-screen bg-[#060911] text-slate-100">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 pb-20 pt-28 sm:px-6 lg:px-8">
        <div className="border-b border-white/[0.08] pb-8">
          <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
            University Communities
          </span>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-white">
            Explore participating Philippine campuses.
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-400">
            Browse student communities across Metro Manila, Luzon, Visayas, and
            Mindanao universities and colleges. Select any school to view
            published student portfolios.
          </p>
          <p className="mt-3 text-[11px] text-slate-500">
            University names indicate student-reported campus affiliation only and do not imply official university endorsement.
          </p>
        </div>

        <div className="mt-10 space-y-14">
          {UNIVERSITY_GROUPS.map((groupInfo) => {
            const schools = UNIVERSITY_CATALOG.filter(
              (u) => u.group === groupInfo.group
            );
            const anchorId = groupInfo.group
              .toLowerCase()
              .replace(/[^a-z0-9]/g, '-');

            return (
              <section key={groupInfo.group} id={anchorId}>
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
                  <div>
                    <h2 className="font-display text-xl font-semibold text-white">
                      {groupInfo.title}
                    </h2>
                    <p className="mt-1 text-sm text-slate-400">
                      {groupInfo.description}
                    </p>
                  </div>
                </div>

                <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {schools.map((school) => {
                    const count =
                      countsByUniversity.get(school.name.toLowerCase()) ?? 0;

                    return (
                      <Link
                        key={school.id}
                        to={`/discover?university=${encodeURIComponent(school.name)}`}
                        className="surface-panel group flex flex-col justify-between rounded-2xl p-5 transition-colors hover:border-white/20"
                      >
                        <div>
                          <div className="flex items-center justify-between">
                            <span
                              className="flex h-8 w-8 items-center justify-center rounded-lg border border-white/12 bg-[#070B14]"
                              style={{ borderColor: `${school.accentHex}66` }}
                            >
                              <GraduationCap
                                className="h-4 w-4"
                                style={{ color: school.accentHex }}
                              />
                            </span>
                            <span className="text-[11px] font-medium text-slate-400">
                              {count} {count === 1 ? 'student' : 'students'}
                            </span>
                          </div>

                          <h3 className="mt-4 font-display text-sm font-semibold text-white">
                            {school.name}
                          </h3>
                          <p className="mt-1 inline-flex items-center gap-1 text-xs text-slate-400">
                            <MapPin className="h-3 w-3" />
                            {school.city}
                          </p>
                        </div>

                        <div className="mt-5 flex items-center justify-between border-t border-white/[0.08] pt-3 text-xs font-medium text-slate-300 group-hover:text-white">
                          <span>Explore profiles</span>
                          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      </main>

      <Footer onOpenModal={() => {}} />
    </div>
  );
};
