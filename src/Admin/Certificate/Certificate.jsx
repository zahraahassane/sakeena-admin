import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { BookOpen, ChevronRight, Search, Settings2 } from "lucide-react";
import useUrlParam, { useResetPage } from "../../hooks/useUrlParam";
import {
  useGetCoursesDataQuery,
  useGetCertificateCourseSummaryQuery,
} from "../../Api/adminApi";
import Pagination from "../../components/Pagination";
import { getCourseTeacherNames } from "../../utils/courseTeachers";
import ManageTemplatesModal from "./ManageTemplatesModal";

const CountPill = ({ count, label, className }) => (
  <span
    className={`inline-flex items-center px-2 py-0.5 rounded-full border text-xs font-medium whitespace-nowrap ${className}`}
  >
    {count} {label}
  </span>
);

const CourseRow = ({ course, summary, onClick }) => {
  const teacherName = getCourseTeacherNames(course) || "Unknown Instructor";
  const ready = summary?.ready || 0;
  const issued = summary?.issued || 0;
  const notPaid = summary?.not_paid || 0;

  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full px-4 py-3 rounded-xl bg-white border border-black/10 hover:border-greenTeal/60 hover:shadow-sm transition-all flex items-center gap-4 text-left group"
    >
      <div className="w-11 h-11 bg-gradient-to-b from-greenTeal to-stone-300 rounded-lg flex justify-center items-center text-white shrink-0 overflow-hidden">
        {course.thumbnail ? (
          <img src={course.thumbnail} alt="" className="w-full h-full object-cover" />
        ) : (
          <BookOpen size={22} strokeWidth={1.5} />
        )}
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-neutral-900 font-bold arimo-font truncate group-hover:text-greenTeal transition-colors">
          {course.title}
        </div>
        <div className="text-neutral-500 text-sm arimo-font truncate">Instructor: {teacherName}</div>
      </div>
      <div className="hidden sm:flex items-center gap-1.5 shrink-0">
        {ready > 0 && (
          <CountPill
            count={ready}
            label="ready"
            className="bg-yellow-50 border-yellow-200 text-yellow-700"
          />
        )}
        {issued > 0 && (
          <CountPill
            count={issued}
            label="issued"
            className="bg-green-50 border-green-200 text-green-700"
          />
        )}
        {notPaid > 0 && (
          <CountPill
            count={notPaid}
            label="not paid"
            className="bg-neutral-100 border-neutral-200 text-neutral-500"
          />
        )}
        {ready + issued + notPaid === 0 && (
          <span className="text-xs text-neutral-400">No finished students yet</span>
        )}
      </div>
      <ChevronRight size={20} className="text-neutral-300 group-hover:text-greenTeal shrink-0" />
    </button>
  );
};

const Certificate = () => {
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useUrlParam("page", 1);
  const [searchQuery, setSearchQuery] = useUrlParam("search", "");
  useResetPage(setCurrentPage, [searchQuery]);
  const [isTemplatesOpen, setIsTemplatesOpen] = useState(false);

  const { data: coursesData, isLoading, isFetching } = useGetCoursesDataQuery({
    page: currentPage,
    search: searchQuery.trim(),
  });
  const { data: summaryRows = [] } = useGetCertificateCourseSummaryQuery();
  const courses = coursesData?.results || [];

  const summaryByCourse = Object.fromEntries(summaryRows.map((row) => [row.course_id, row]));
  const totalReady = summaryRows.reduce((sum, row) => sum + row.ready, 0);
  const coursesWithReady = summaryRows.filter((row) => row.ready > 0).length;

  return (
    <div className="min-h-screen bg-slate-50/50 p-8 space-y-5 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-neutral-800 text-xl font-bold arimo-font flex items-center gap-3">
            Select a course
            {isFetching && (
              <div className="w-4 h-4 rounded-full border-b-2 border-greenTeal animate-spin" />
            )}
          </h2>
          <p className="text-neutral-500 text-sm arimo-font mt-1">
            Open a course, choose a template, select the finished students, then issue. Each
            student gets their certificate by email.
          </p>
          {totalReady > 0 && (
            <p className="text-sm arimo-font mt-2 text-yellow-800">
              <b>{totalReady}</b> student{totalReady === 1 ? " is" : "s are"} ready for a
              certificate in <b>{coursesWithReady}</b> course{coursesWithReady === 1 ? "" : "s"}.
            </p>
          )}
        </div>
        <div className="flex gap-2 w-full md:w-auto shrink-0">
          <div className="relative flex-1 md:w-[360px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search courses by title..."
              className="w-full h-10 pl-10 pr-4 bg-white border border-neutral-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-greenTeal/20 focus:border-greenTeal transition-all text-sm arimo-font"
            />
          </div>
          <button
            onClick={() => setIsTemplatesOpen(true)}
            className="h-10 px-3 flex items-center gap-1.5 rounded-xl border border-neutral-300 bg-white text-neutral-700 text-sm font-medium hover:text-greenTeal hover:border-greenTeal transition-colors whitespace-nowrap"
          >
            <Settings2 size={16} />
            Templates
          </button>
        </div>
      </div>

      {courses.length === 0 && !isLoading ? (
        <div className="p-8 text-center text-neutral-500 bg-white rounded-xl border border-neutral-200">
          {searchQuery.trim() ? `No courses match "${searchQuery.trim()}".` : "No courses found."}
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {courses.map((course) => (
            <CourseRow
              key={course.id}
              course={course}
              summary={summaryByCourse[course.id]}
              onClick={() => navigate(`/admin/certificates/${course.id}`)}
            />
          ))}
        </div>
      )}

      {coursesData?.total_pages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={coursesData.total_pages}
          onPageChange={setCurrentPage}
        />
      )}

      <ManageTemplatesModal isOpen={isTemplatesOpen} onClose={() => setIsTemplatesOpen(false)} />
    </div>
  );
};

export default Certificate;
