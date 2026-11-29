import React, { useEffect, useState } from "react";
import { X, BookOpen, Pencil } from "lucide-react";
import {
  useGetStudentProfileQuery,
  useGetEnrollmentsQuery,
  useUpdateStudentNameMutation,
} from "../../Api/adminApi";
import { toast } from "react-hot-toast";

const SOURCE_LABELS = {
  purchase: "Purchase",
  membership: "Membership",
  free: "Free",
  admin: "Admin",
  legacy: "Legacy",
};

const formatDate = (value) => {
  const date = new Date(value);
  if (!value || isNaN(date.getTime())) return "N/A";
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const StudentDetailsModal = ({ isOpen, onClose, student }) => {
  const isActive = isOpen && !!student;

  const [updateName, { isLoading: isSavingName }] = useUpdateStudentNameMutation();
  const [editingName, setEditingName] = useState(false);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");

  // Never carry an open edit form over to another student.
  useEffect(() => {
    setEditingName(false);
  }, [student?.id, isOpen]);

  const { data: studentDetails } = useGetStudentProfileQuery(student?.id, {
    skip: !isActive,
  });
  // The filter has to be an object: a bare id sends no `user` filter at all,
  // which returns everyone's enrollments (first page of 9).
  const { data: enrollments } = useGetEnrollmentsQuery(
    { user: studentDetails?.user.id, page_size: 100 },
    { skip: !isActive || !studentDetails },
  );

  const courses = [...(enrollments?.results || [])].sort(
    (a, b) => new Date(b.enrolled_at) - new Date(a.enrolled_at),
  );

  if (!isActive) return null;

  return (
    <div className="fixed inset-0 !m-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="w-full max-w-[600px] bg-white rounded-[10px] shadow-2xl outline outline-1 outline-black/10 overflow-hidden animate-in fade-in zoom-in duration-200">
        {/* Header */}
        <div className="p-6 pb-4 border-b border-black/5 relative">
          <button
            onClick={onClose}
            className="absolute right-6 top-6 p-1 rounded-sm hover:bg-gray-100 transition-colors opacity-70"
          >
            <X className="w-4 h-4 text-neutral-950" />
          </button>
          <h2 className="text-neutral-950 text-xl font-bold arimo-font leading-none mb-2">
            Student Details
          </h2>
          <p className="text-gray-500 text-sm font-normal arimo-font">
            View detailed information about the student
          </p>
        </div>

        {/* Content */}
        <div className="p-6 flex flex-col gap-8">
          {/* Info Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <label className="text-neutral-950 text-sm font-normal arimo-font">
                  Full Name
                </label>
                {studentDetails && !editingName && (
                  <button
                    type="button"
                    onClick={() => {
                      setFirstName(studentDetails.user.first_name || "");
                      setLastName(studentDetails.user.last_name || "");
                      setEditingName(true);
                    }}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#7AA4A5] hover:underline"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Edit
                  </button>
                )}
              </div>
              {editingName ? (
                <form
                  className="flex flex-col gap-2"
                  onSubmit={async (e) => {
                    e.preventDefault();
                    if (!firstName.trim()) {
                      toast.error("First name is required.");
                      return;
                    }
                    try {
                      await updateName({
                        id: student.id,
                        firstName: firstName.trim(),
                        lastName: lastName.trim(),
                      }).unwrap();
                      toast.success("Name updated. New certificates will use this name.");
                      setEditingName(false);
                    } catch (err) {
                      toast.error(
                        err?.data?.first_name?.[0] ||
                          err?.data?.last_name?.[0] ||
                          "Could not update the name. Please try again.",
                      );
                    }
                  }}
                >
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="First name"
                      maxLength={150}
                      autoFocus
                      className="px-3 py-2.5 bg-white rounded-lg text-neutral-950 text-base arimo-font border border-black/15 focus:outline-none focus:border-[#7AA4A5]"
                    />
                    <input
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="Last name"
                      maxLength={150}
                      className="px-3 py-2.5 bg-white rounded-lg text-neutral-950 text-base arimo-font border border-black/15 focus:outline-none focus:border-[#7AA4A5]"
                    />
                  </div>
                  <p className="text-xs text-neutral-500 arimo-font">
                    This is the name printed on certificates.
                  </p>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingName(false)}
                      className="px-3 py-1.5 rounded-lg text-sm text-neutral-600 hover:bg-gray-100"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSavingName}
                      className="px-3 py-1.5 rounded-lg text-sm text-white bg-[#7AA4A5] hover:opacity-90 disabled:opacity-50"
                    >
                      {isSavingName ? "Saving..." : "Save name"}
                    </button>
                  </div>
                </form>
              ) : (
                <div className="px-3 py-3.5 bg-gray-50 rounded-lg text-neutral-950 text-base arimo-font border border-black/5">
                  {studentDetails
                    ? `${studentDetails.user.first_name} ${studentDetails.user.last_name}`.trim() ||
                    studentDetails.user.email.split("@")[0]
                    : student.name}
                </div>
              )}
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-neutral-950 text-sm font-normal arimo-font">
                Email Address
              </label>
              <div className="px-3 py-3.5 bg-gray-50 rounded-lg text-neutral-950 text-base arimo-font border border-black/5">
                {studentDetails?.user.email || student.email}
              </div>
            </div>

          </div>

          {/* Enrolled Courses Section */}
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2">
              <div className="p-1 rounded bg-blue-50">
                <BookOpen className="w-5 h-5 text-blue-600" />
              </div>
              <h3 className="text-neutral-950 text-base font-normal arimo-font">
                Enrolled Courses ({courses.length})
              </h3>
            </div>

            <div className="rounded-[10px] border border-black/10 overflow-hidden max-h-[250px] overflow-y-auto">
              <table className="w-full text-sm text-left arimo-font">
                <thead className="border-b border-black/10 sticky top-0 bg-white">
                  <tr>
                    <th className="py-2.5 px-4 font-normal text-neutral-950">
                      Course
                    </th>
                    <th className="py-2.5 px-4 font-normal text-neutral-950 whitespace-nowrap">
                      Enrolled on
                    </th>
                    <th className="py-2.5 px-4 font-normal text-neutral-950">
                      Access
                    </th>
                    <th className="py-2.5 px-4 font-normal text-neutral-950">
                      Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-black/10">
                  {courses.map((enrollment) => (
                    <tr key={enrollment.id} className="hover:bg-gray-50/50">
                      <td className="py-3 px-4 text-neutral-950">
                        {enrollment?.course?.title}
                      </td>
                      <td className="py-3 px-4 text-neutral-950 whitespace-nowrap">
                        {formatDate(enrollment.enrolled_at)}
                      </td>
                      <td className="py-3 px-4 text-neutral-950">
                        {SOURCE_LABELS[enrollment.source] || enrollment.source}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-block whitespace-nowrap px-2.5 py-0.5 rounded-full text-xs font-bold ${
                            enrollment.is_completed
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-amber-50 text-amber-700"
                          }`}
                        >
                          {enrollment.is_completed ? "Completed" : "In Progress"}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {courses.length === 0 && (
                    <tr>
                      <td
                        colSpan="4"
                        className="py-8 text-center text-gray-400 italic"
                      >
                        No courses enrolled
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 pt-2 border-t border-black/5 flex justify-end">
          <button
            onClick={onClose}
            className="px-6 py-2 bg-white border border-black/10 rounded-lg hover:bg-gray-50 text-neutral-950 text-sm arimo-font transition-colors shadow-sm"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default StudentDetailsModal;
