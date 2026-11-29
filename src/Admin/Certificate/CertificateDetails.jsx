import React, { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Search, Award, Eye, FileText, Send, Settings2, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";
import { getCourseTeacherNames } from "../../utils/courseTeachers";
import {
  useGetCourseDetailsQuery,
  useGetCompletedStudentsQuery,
  useGetCertificateTemplatesQuery,
  useIssueCertificatesMutation,
} from "../../Api/adminApi";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import ManageTemplatesModal from "./ManageTemplatesModal";
import TemplatePreviewModal from "./TemplatePreviewModal";
import ReissueCertificateDialog from "./ReissueCertificateDialog";
import StudentDetailsModal from "../User/StudentDetailsModal";
import ConfirmDialog from "../../components/ConfirmDialog";
import { API_BASE_URL } from "../../Api/api";
import { fmtDate } from "../../utils/utcTime";

// Issued PDFs come back as a full CDN address in production, and as a
// /media/... path when files are stored locally.
const pdfUrl = (path) => (path ? new URL(path, API_BASE_URL).href : null);

// Issued: has a certificate. Not paid: a membership student who has not bought
// the certificate yet (the backend refuses to issue one). Ready: can be issued.
const certStatus = (enrollment) => {
  if (enrollment.has_certificate) return "Issued";
  if (enrollment.certificate_unlocked === false) return "Not paid";
  return "Ready";
};

const STATUS_STYLES = {
  Issued: "bg-green-50 border-green-200 text-green-700",
  Ready: "bg-yellow-50 border-yellow-200 text-yellow-700",
  "Not paid": "bg-neutral-100 border-neutral-200 text-neutral-500",
};

const FILTERS = ["All", "Ready", "Issued", "Not paid"];

const checkboxClass =
  "w-4 h-4 rounded border-neutral-300 accent-greenTeal cursor-pointer disabled:cursor-not-allowed disabled:opacity-30";

// Routed page: /admin/certificates/:courseId
const CertificateDetails = () => {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { data: course } = useGetCourseDetailsQuery(courseId);
  const courseTitle = course?.title || "";
  const instructorName = course ? getCourseTeacherNames(course) || "Unknown Instructor" : "";

  // Back to the course list, on the same page the admin came from.
  const onBack = () => {
    if (location.key !== "default") navigate(-1);
    else navigate("/admin/certificates", { replace: true });
  };

  const [selected, setSelected] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [filter, setFilter] = useState("All");
  const [selectedTemplateId, setSelectedTemplateId] = useState("");
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [previewTemplate, setPreviewTemplate] = useState(null);
  const [isManageOpen, setIsManageOpen] = useState(false);
  const [reissueTarget, setReissueTarget] = useState(null);
  const [studentToView, setStudentToView] = useState(null);

  const { data: enrollmentsData, isLoading: isEnrollmentsLoading } =
    useGetCompletedStudentsQuery({ course: courseId });
  const { data: templatesData, isLoading: isTemplatesLoading } =
    useGetCertificateTemplatesQuery({ page_size: 1000 });
  const [issueCertificates, { isLoading: isIssuing }] = useIssueCertificatesMutation();

  const enrollments = Array.isArray(enrollmentsData)
    ? enrollmentsData
    : enrollmentsData?.results || [];
  const templates = templatesData?.results || [];
  const selectedTemplate = templates.find((t) => String(t.id) === String(selectedTemplateId));

  // Pick the first template once they load, and again if the chosen one is deleted.
  useEffect(() => {
    if (templates.length > 0 && !selectedTemplate) setSelectedTemplateId(templates[0].id);
  }, [templates, selectedTemplate]);

  const counts = enrollments.reduce(
    (acc, e) => ({ ...acc, [certStatus(e)]: (acc[certStatus(e)] || 0) + 1 }),
    { All: enrollments.length },
  );

  const query = searchQuery.trim().toLowerCase();
  const visible = enrollments.filter((e) => {
    if (filter !== "All" && certStatus(e) !== filter) return false;
    if (!query) return true;
    return [e.student_name, e.student_email].some((v) => (v || "").toLowerCase().includes(query));
  });

  const readyIds = visible.filter((e) => certStatus(e) === "Ready").map((e) => e.enrollment_id);
  const allReadySelected = readyIds.length > 0 && readyIds.every((id) => selected.includes(id));

  const toggleOne = (id) =>
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  const toggleAllReady = () =>
    setSelected((prev) =>
      allReadySelected
        ? prev.filter((id) => !readyIds.includes(id))
        : [...new Set([...prev, ...readyIds])],
    );

  const handleIssueClick = () => {
    if (selected.length === 0) return;
    if (!selectedTemplate) {
      toast.error("Please choose a certificate template first.");
      return;
    }
    setIsConfirmOpen(true);
  };

  const confirmIssue = async () => {
    try {
      const result = await issueCertificates({
        enrollment_ids: selected,
        template_id: selectedTemplateId,
      }).unwrap();

      const issuedCount = result?.issued?.length || 0;
      const skipped = result?.skipped || [];
      const failed = result?.failed || [];
      const emailFailed = result?.email_failed || [];

      if (issuedCount > 0) {
        toast.success(`${issuedCount} certificate${issuedCount === 1 ? "" : "s"} issued and emailed.`);
      }
      if (skipped.length > 0) {
        toast(`Already had a certificate, not sent again: ${skipped.join(", ")}`);
      }
      if (failed.length > 0) {
        toast.error(
          `Could not create the certificate for: ${failed.map((f) => f.email).join(", ")}. Please try again.`,
          { duration: 8000 },
        );
      }
      if (emailFailed.length > 0) {
        toast.error(
          `Certificate issued, but the email could not be sent to: ${emailFailed.join(", ")}. They can still find it in their account.`,
          { duration: 8000 },
        );
      }
      setSelected([]);
    } catch (err) {
      toast.error(
        err?.data?.detail || err?.data?.error || "Could not issue the certificates. Please try again.",
      );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/50 p-8 space-y-6 animate-in fade-in duration-500">
      <button
        onClick={onBack}
        className="flex items-center gap-2 text-neutral-600 hover:text-neutral-900 transition-colors hover:bg-neutral-200/50 px-3 py-1.5 rounded-xl -ml-3"
      >
        <ArrowLeft size={18} />
        <span className="text-sm arimo-font">Back to courses</span>
      </button>

      {/* Course + template */}
      <div className="flex flex-col lg:flex-row justify-between lg:items-end gap-4">
        <div>
          <h1 className="text-neutral-800 text-2xl font-bold arimo-font">{courseTitle}</h1>
          <p className="text-neutral-500 text-sm arimo-font mt-1">Instructor: {instructorName}</p>
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="cert-template" className="text-neutral-500 text-xs font-bold arimo-font">
            Certificate template
          </label>
          <div className="flex gap-2">
            <select
              id="cert-template"
              value={selectedTemplateId}
              onChange={(e) => setSelectedTemplateId(e.target.value)}
              disabled={isTemplatesLoading || templates.length === 0}
              className="w-64 h-10 px-3 rounded-xl border border-neutral-300 bg-white text-neutral-800 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-greenTeal/20 focus:border-greenTeal cursor-pointer"
            >
              {templates.length === 0 ? (
                <option value="">
                  {isTemplatesLoading ? "Loading..." : "No templates yet"}
                </option>
              ) : (
                templates.map((tpl) => (
                  <option key={tpl.id} value={tpl.id}>
                    {tpl.name}
                  </option>
                ))
              )}
            </select>
            <button
              onClick={() => setPreviewTemplate(selectedTemplate)}
              disabled={!selectedTemplate}
              title="Preview template"
              aria-label="Preview template"
              className="w-10 h-10 flex items-center justify-center rounded-xl border border-neutral-300 bg-white text-neutral-600 hover:text-greenTeal hover:border-greenTeal transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Eye size={18} />
            </button>
            <button
              onClick={() => setIsManageOpen(true)}
              className="h-10 px-3 flex items-center gap-1.5 rounded-xl border border-neutral-300 bg-white text-neutral-700 text-sm font-medium hover:text-greenTeal hover:border-greenTeal transition-colors"
            >
              <Settings2 size={16} />
              Templates
            </button>
          </div>
        </div>
      </div>

      {/* Students table */}
      <div className="bg-white rounded-2xl border border-black/10 shadow-sm overflow-hidden">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3 px-5 py-4 border-b border-black/10">
          <div className="flex items-center gap-1 bg-neutral-100 rounded-xl p-1 w-fit">
            {FILTERS.map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                  filter === f
                    ? "bg-white text-neutral-900 shadow-sm"
                    : "text-neutral-500 hover:text-neutral-800"
                }`}
              >
                {f} <span className="text-neutral-400">{counts[f] || 0}</span>
              </button>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-2 sm:items-center">
            <div className="relative sm:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="search"
                placeholder="Search by name or email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-10 pl-9 pr-3 bg-zinc-50 border border-black/10 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-greenTeal/20 focus:border-greenTeal"
              />
            </div>
            <button
              onClick={handleIssueClick}
              disabled={selected.length === 0 || isIssuing}
              className="h-10 px-4 rounded-xl bg-greenTeal hover:bg-greenTeal/90 text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors disabled:bg-neutral-200 disabled:text-neutral-500 disabled:cursor-not-allowed"
            >
              {isIssuing ? (
                <div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" />
              ) : (
                <Award size={16} />
              )}
              {isIssuing
                ? "Issuing..."
                : selected.length > 0
                  ? `Issue ${selected.length} certificate${selected.length === 1 ? "" : "s"}`
                  : "Issue certificates"}
            </button>
          </div>
        </div>

        {selected.length > 0 && (
          <div className="px-5 py-2 bg-greenTeal/5 border-b border-black/10 text-sm text-neutral-700 flex items-center gap-3">
            <span>
              <b>{selected.length}</b> selected
            </span>
            <button onClick={() => setSelected([])} className="text-greenTeal font-medium hover:underline">
              Clear
            </button>
          </div>
        )}

        <Table>
          <TableHeader className="bg-[#F8FAFC]">
            <TableRow className="hover:bg-transparent">
              <TableHead className="w-12 px-5">
                <input
                  type="checkbox"
                  checked={allReadySelected}
                  disabled={readyIds.length === 0}
                  onChange={toggleAllReady}
                  aria-label="Select all ready students"
                  title={readyIds.length ? `Select all ready (${readyIds.length})` : "No students ready"}
                  className={checkboxClass}
                />
              </TableHead>
              <TableHead className="h-10 text-xs font-bold uppercase tracking-wide text-neutral-950">Student</TableHead>
              <TableHead className="h-10 text-xs font-bold uppercase tracking-wide text-neutral-950">Finished</TableHead>
              <TableHead className="h-10 text-xs font-bold uppercase tracking-wide text-neutral-950">Status</TableHead>
              <TableHead className="h-10 px-5 text-xs font-bold uppercase tracking-wide text-neutral-950 text-right">
                Certificate
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isEnrollmentsLoading ? (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={5} className="h-24 text-center text-neutral-500">
                  Loading students...
                </TableCell>
              </TableRow>
            ) : visible.length === 0 ? (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={5} className="h-24 text-center text-neutral-500 whitespace-normal">
                  {enrollments.length === 0
                    ? "No students have finished this course yet. You can mark a student as finished in Courses, on this course's Enrollments tab."
                    : query
                      ? `No students match "${searchQuery.trim()}".`
                      : `No ${filter.toLowerCase()} students.`}
                </TableCell>
              </TableRow>
            ) : (
              visible.map((e) => {
                const status = certStatus(e);
                const ready = status === "Ready";
                const isSelected = selected.includes(e.enrollment_id);
                const link = pdfUrl(e.pdf_file);
                const name = e.student_name || `Student #${e.enrollment_id}`;
                return (
                  <TableRow
                    key={e.enrollment_id}
                    onClick={() => ready && toggleOne(e.enrollment_id)}
                    className={`border-black/10 ${ready ? "cursor-pointer" : ""} ${
                      isSelected ? "bg-greenTeal/5 hover:bg-greenTeal/10" : "hover:bg-gray-50/60"
                    }`}
                  >
                    <TableCell className="px-5 py-2.5">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        disabled={!ready}
                        onChange={() => toggleOne(e.enrollment_id)}
                        onClick={(ev) => ev.stopPropagation()}
                        aria-label={`Select ${name}`}
                        className={checkboxClass}
                      />
                    </TableCell>
                    <TableCell className="py-2.5">
                      {e.student_profile_id ? (
                        <button
                          type="button"
                          onClick={(ev) => {
                            ev.stopPropagation();
                            setStudentToView({ id: e.student_profile_id, name });
                          }}
                          title="View or edit this student's details"
                          className="font-medium text-neutral-900 hover:text-greenTeal hover:underline underline-offset-2 text-left"
                        >
                          {name}
                        </button>
                      ) : (
                        <div className="font-medium text-neutral-900">{name}</div>
                      )}
                      {e.student_email && (
                        <div className="text-xs text-neutral-500">{e.student_email}</div>
                      )}
                    </TableCell>
                    <TableCell className="py-2.5 text-neutral-700 whitespace-nowrap">
                      {e.completed_at ? fmtDate(e.completed_at) : "-"}
                    </TableCell>
                    <TableCell className="py-2.5">
                      <span
                        title={
                          status === "Not paid"
                            ? "Membership student who has not bought the certificate yet. They can buy it from their course page."
                            : undefined
                        }
                        className={`inline-flex items-center px-2 py-0.5 rounded-full border text-xs font-medium whitespace-nowrap ${STATUS_STYLES[status]}`}
                      >
                        {status}
                      </span>
                    </TableCell>
                    <TableCell className="px-5 py-2.5 text-right">
                      {status === "Issued" ? (
                        <div className="inline-flex items-center gap-1.5">
                          {link && (
                            <a
                              href={link}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(ev) => ev.stopPropagation()}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-neutral-200 text-xs font-medium text-neutral-700 hover:border-greenTeal hover:text-greenTeal whitespace-nowrap"
                            >
                              <FileText size={14} />
                              View PDF
                            </a>
                          )}
                          <button
                            type="button"
                            onClick={(ev) => {
                              ev.stopPropagation();
                              setReissueTarget(e);
                            }}
                            disabled={templates.length === 0}
                            title="Make a new PDF, for example after fixing the student's name"
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-neutral-200 text-xs font-medium text-neutral-700 hover:border-greenTeal hover:text-greenTeal whitespace-nowrap disabled:opacity-50"
                          >
                            <RefreshCw size={14} />
                            Reissue
                          </button>
                        </div>
                      ) : (
                        <span className="text-neutral-300">-</span>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      <ConfirmDialog
        open={isConfirmOpen}
        onOpenChange={setIsConfirmOpen}
        tone="default"
        icon={Send}
        title={`Issue ${selected.length} certificate${selected.length === 1 ? "" : "s"}?`}
        description={`Using the "${selectedTemplate?.name || ""}" template. Each student gets an email with their certificate straight away. This can't be undone.`}
        confirmLabel="Issue and email"
        onConfirm={confirmIssue}
      />

      <StudentDetailsModal
        isOpen={!!studentToView}
        onClose={() => setStudentToView(null)}
        student={studentToView}
      />

      <ReissueCertificateDialog
        enrollment={reissueTarget}
        templates={templates}
        fallbackTemplateId={selectedTemplateId}
        onClose={() => setReissueTarget(null)}
      />

      <TemplatePreviewModal template={previewTemplate} onClose={() => setPreviewTemplate(null)} />

      <ManageTemplatesModal isOpen={isManageOpen} onClose={() => setIsManageOpen(false)} />
    </div>
  );
};

export default CertificateDetails;
