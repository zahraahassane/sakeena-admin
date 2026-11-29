import React, { useState, useEffect } from "react";
import { X, Upload, Save, FileText, Copy } from "lucide-react";
import toast from "react-hot-toast";
import { useAddCertificateTemplateMutation, useUpdateCertificateTemplateMutation } from "../../Api/adminApi";

const CertificateTemplateModal = ({ isOpen, onClose, template = null }) => {
  const [name, setName] = useState("");
  const [file, setFile] = useState(null);
  const [addTemplate, { isLoading: isAdding }] = useAddCertificateTemplateMutation();
  const [updateTemplate, { isLoading: isUpdating }] = useUpdateCertificateTemplateMutation();

  useEffect(() => {
    if (template) {
      setName(template.name || "");
    } else {
      setName("");
      setFile(null);
    }
  }, [template, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!name.trim()) {
      toast.error("Please enter a name for the template.");
      return;
    }
    if (!template && !file) {
      toast.error("Please upload an HTML template file.");
      return;
    }

    const formData = new FormData();
    formData.append("name", name.trim());
    if (file) {
      formData.append("html_file", file);
    }

    try {
      if (template) {
        await updateTemplate({ id: template.id, body: formData }).unwrap();
        toast.success("Template saved.");
      } else {
        await addTemplate(formData).unwrap();
        toast.success("Template added.");
      }
      onClose();
    } catch (err) {
      toast.error(
        err?.data?.html_file?.[0] || err?.data?.name?.[0] || err?.data?.error || "Could not save the template. Please try again.",
      );
    }
  };

  const placeholders = [
    ["{{student_name}}", "Student's full name"],
    ["{{course_name}}", "Course title"],
    ["{{course_level}}", "Course level"],
    ["{{instructor_name}}", "Course teacher(s)"],
    ["{{issue_date}}", "Date issued"],
    ["{{certificate_id}}", "ID for verifying the certificate"],
  ];

  const copy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(`Copied ${text}`);
    } catch {
      toast.error("Could not copy. Please select it and copy it by hand.");
    }
  };

  const pickFile = (picked) => {
    if (!picked) return;
    if (!picked.name.endsWith(".html")) {
      toast.error("Please choose an .html file.");
      return;
    }
    setFile(picked);
  };

  return (
    <div className="fixed inset-0 !m-0 z-[120] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
        <div className="px-6 py-5 border-b border-black/10 flex justify-between items-center shrink-0">
          <h2 className="text-xl font-bold text-neutral-900 arimo-font">
            {template ? "Edit template" : "Add template"}
          </h2>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-neutral-100 transition-colors text-neutral-500"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-6">
          <div className="space-y-2">
            <label className="text-neutral-700 text-sm font-bold arimo-font">
              Name
            </label>
            <input
              type="text"
              placeholder="e.g. Coaching Mastery with accreditation stamps"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-2 rounded-xl border border-neutral-300 focus:outline-none focus:ring-2 focus:ring-[#7AA4A5] transition-all"
            />
          </div>

          <div className="space-y-2">
            <label className="text-neutral-700 text-sm font-bold arimo-font">
              HTML file
            </label>
            <div className="relative group">
              <input
                type="file"
                accept=".html"
                onChange={(e) => {
                  pickFile(e.target.files[0]);
                  e.target.value = "";
                }}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
              />
              <div className="w-full border-2 border-dashed border-neutral-300 rounded-xl p-6 flex flex-col items-center justify-center gap-2 group-hover:border-[#7AA4A5] transition-all bg-slate-50">
                <Upload size={32} className="text-neutral-400 group-hover:text-[#7AA4A5]" />
                <span className="text-sm font-medium text-neutral-600 text-center px-4 break-all">
                  {file
                    ? file.name
                    : template
                      ? "Click to replace the file (optional)"
                      : "Click to choose an HTML file"}
                </span>
                <span className="text-xs text-neutral-400">.html files only</span>
              </div>
            </div>
            {template?.html_file && !file && (
              <div className="flex items-center gap-2 px-1">
                <FileText size={14} className="text-[#7AA4A5]" />
                <span className="text-[11px] text-neutral-500">
                  Current file: <span className="text-[#7AA4A5] font-bold">{template.html_file.split('/').pop()}</span>
                </span>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <p className="text-neutral-700 text-sm font-bold arimo-font">Placeholders</p>
            <p className="text-neutral-500 text-xs">
              Put these in the HTML where the details should appear. Click one to copy it.
            </p>
            <div className="rounded-xl border border-black/10 divide-y divide-black/10">
              {placeholders.map(([code, meaning]) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => copy(code)}
                  className="w-full flex items-center justify-between gap-3 px-3 py-2 text-left hover:bg-neutral-50 group"
                >
                  <code className="text-xs font-mono text-neutral-800">{code}</code>
                  <span className="flex items-center gap-2 text-xs text-neutral-500">
                    {meaning}
                    <Copy size={12} className="text-neutral-300 group-hover:text-greenTeal" />
                  </span>
                </button>
              ))}
            </div>
          </div>
        </form>

        <div className="px-6 py-4 bg-neutral-50 border-t border-neutral-200 flex justify-end items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl border border-neutral-300 text-neutral-600 hover:bg-neutral-100 transition-all text-sm font-bold"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={isAdding || isUpdating}
            className="px-8 py-2.5 rounded-xl bg-[#7AA4A5] text-white hover:bg-[#6A9495] transition-all text-sm font-bold flex items-center justify-center gap-2 shadow-lg shadow-[#7AA4A5]/20 disabled:opacity-50"
          >
            {isAdding || isUpdating ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
            ) : (
              <Save size={18} />
            )}
            <span>{template ? "Save" : "Add template"}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default CertificateTemplateModal;
