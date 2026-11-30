import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Compass, GraduationCap, Users } from 'lucide-react';
import { SAMPLE_STUDENT_PREVIEWS } from '../../data/tapfolioData';
import { UNIVERSITY_CATALOG, UNIVERSITY_GROUPS } from '../../data/universities';
import { Button } from '../ui/Button';
import { SectionHeading } from '../ui/SectionHeading';

export const CampusCommunitiesSection: React.FC = () => {
  return (
    <section
      id="communities"
      className="relative border-t border-white/[0.06] py-20 sm:py-24 lg:py-28"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="Campus Communities"
          title="Connect across universities, U-Belt, and Philippine campuses."
          subtitle="Discover student developers, designers, org leaders, and collaborators by university, course, or shared interests."
        />

        {/* University Groups Showcase */}
        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          {UNIVERSITY_GROUPS.map((groupInfo) => {
            const schools = UNIVERSITY_CATALOG.filter(
              (u) => u.group === groupInfo.group
            );

            return (
              <div
                key={groupInfo.group}
                className="surface-panel flex flex-col justify-between rounded-2xl p-6"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 rounded-md border border-white/12 bg-white/[0.04] px-2.5 py-1 text-[11px] font-semibold text-slate-200">
                      <GraduationCap className="h-3.5 w-3.5 text-sky-300" />
                      {groupInfo.group}
                    </span>
                    <span className="text-xs text-slate-500">
                      {schools.length} schools
                    </span>
                  </div>

                  <h3 className="mt-4 font-display text-lg font-semibold text-white">
                    {groupInfo.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                    {groupInfo.description}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {schools.slice(0, 6).map((school) => (
                      <Link
                        key={school.id}
                        to={`/discover?university=${encodeURIComponent(school.name)}`}
                        className="inline-flex items-center gap-1.5 rounded-md border border-white/10 bg-[#070B14] px-2.5 py-1 text-[11px] font-medium text-slate-200 transition hover:border-white/25 hover:text-white"
                      >
                        <span
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: school.accentHex }}
                        />
                        {school.shortName}
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="mt-6 border-t border-white/[0.08] pt-4">
                  <Link
                    to={`/universities#${groupInfo.group.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300 transition hover:text-white"
                  >
                    View all {groupInfo.group} campuses
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {/* Sample Student Profiles (Design Preview) */}
        <div className="mt-14">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-400">
                Design Preview · Sample Student Profiles
              </span>
              <h3 className="mt-1.5 font-display text-xl font-semibold text-white">
                How student identities look on UniLinked
              </h3>
            </div>
            <Link to="/discover">
              <Button variant="secondary" size="sm">
                <Users className="h-3.5 w-3.5" />
                Browse Real Students
              </Button>
            </Link>
          </div>

          <div className="mt-5 grid gap-5 md:grid-cols-3">
            {SAMPLE_STUDENT_PREVIEWS.map((student) => (
              <div
                key={student.name}
                className="surface-panel rounded-2xl p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-md border border-white/12 bg-white/[0.04] px-2.5 py-1 text-[11px] font-medium text-slate-200">
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: student.accentHex }}
                    />
                    {student.university}
                  </span>
                  <span className="text-[11px] text-slate-500">
                    {student.group} · Preview
                  </span>
                </div>

                <h4 className="mt-4 font-display text-base font-semibold text-white">
                  {student.name}
                </h4>
                <p className="text-xs font-medium text-slate-400">
                  {student.course}
                </p>
                <p className="mt-2.5 text-xs leading-relaxed text-slate-400">
                  {student.bio}
                </p>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {student.skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded border border-white/10 bg-[#070B14] px-2 py-0.5 text-[10px] text-slate-300"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <p className="mt-4 text-center text-[11px] text-slate-500">
            University names indicate student-reported campus affiliation only and do not imply official university endorsement.
          </p>
        </div>

        <div className="mt-8 flex justify-center">
          <Link to="/discover">
            <Button variant="primary" size="lg">
              <Compass className="h-4 w-4" />
              Open Campus Discovery
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
};
