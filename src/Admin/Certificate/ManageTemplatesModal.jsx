import React, { useEffect, useState } from "react";
import { X, Plus, Pencil, Trash2, FileText, Eye, Download } from "lucide-react";
import toast from "react-hot-toast";
import {
  useGetCertificateTemplatesQuery,
  useDeleteCertificateTemplateMutation,
  useLazyGetCertificateTemplatePreviewQuery,
} from "../../Api/adminApi";
import CertificateTemplateModal from "./CertificateTemplateModal";
import TemplatePreviewModal from "./TemplatePreviewModal";
import ConfirmDialog from "../../components/ConfirmDialog";
import { fmtDate } from "../../utils/utcTime";

const iconButton =
  "w-8 h-8 flex items-center justify-center rounded-lg text-neutral-500 hover:bg-neutral-100 hover:text-neutral-900 transition-colors";

const ManageTemplatesModal = ({ isOpen, onClose }) => {
  const { data: templatesData, isLoading } = useGetCertificateTemplatesQuery({ page_size: 1000 });
  const [deleteTemplate] = useDeleteCertificateTemplateMutation();
  const [fetchTemplateHtml] = useLazyGetCertificateTemplatePreviewQuery();

  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [previewTemplate, setPreviewTemplate] = useState(null);
  const [templateToDelete, setTemplateToDelete] = useState(null);

  const templates = templatesData?.results || [];
  const childOpen = isEditorOpen || !!previewTemplate || !!templateToDelete;

  useEffect(() => {
    if (!isOpen || childOpen) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen, childOpen, onClose]);

  if (!isOpen) return null;

  const openEditor = (template) => {
    setEditingTemplate(template);
    setIsEditorOpen(true);
  };

  // Saves the template's HTML file so it can be edited and uploaded again.
  const handleDownload = async (template) => {
    try {
      const html = await fetchTemplateHtml(template.id).unwrap();
      const url = URL.createObjectURL(new Blob([html], { type: "text/html" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = `${template.name.replace(/[^\w\- ]+/g, "").trim() || "certificate-template"}.html`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      toast.error("Could not download the template file. Please try again.");
    }
  };

  const handleDelete = async () => {
    try {
      await deleteTemplate(templateToDelete.id).unwrap();
      toast.success(`"${templateToDelete.name}" deleted.`);
    } catch {
      toast.error("Could not delete the template. Please try again.");
    }
  };

  return (
    <>
      <div
        className="fixed inset-0 !m-0 z-[110] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200"
        onClick={onClose}
      >
        <div
          className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[85vh] overflow-hidden flex flex-col"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="px-6 py-5 border-b border-black/10 flex justify-between items-start gap-4">
            <div>
              <h2 className="text-xl font-bold text-neutral-900 arimo-font">Certificate templates</h2>
              <p className="text-neutral-500 text-sm mt-1 arimo-font">
                Each template is an HTML file. To change one, download it, edit it, then use Edit
                to upload the new file.
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-neutral-100 text-neutral-500 shrink-0"
              aria-label="Close"
            >
              <X size={20} />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto">
            {isLoading ? (
              <p className="p-10 text-center text-sm text-neutral-500">Loading templates...</p>
            ) : templates.length === 0 ? (
              <div className="p-10 flex flex-col items-center text-center gap-3">
                <FileText className="w-10 h-10 text-neutral-300" />
                <p className="text-neutral-500 text-sm">No templates yet.</p>
              </div>
            ) : (
              <ul className="divide-y divide-black/10">
                {templates.map((tpl) => (
                  <li key={tpl.id} className="flex items-center gap-3 px-6 py-3 hover:bg-gray-50/60">
                    <FileText size={18} className="text-neutral-400 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="font-medium text-neutral-900 truncate">{tpl.name}</div>
                      <div className="text-xs text-neutral-500">
                        Added {fmtDate(tpl.created_at)}
                        {tpl.updated_at && fmtDate(tpl.updated_at) !== fmtDate(tpl.created_at)
                          ? ` · Updated ${fmtDate(tpl.updated_at)}`
                          : ""}
                      </div>
                    </div>
                    <div className="flex items-center gap-0.5 shrink-0">
                      <button
                        onClick={() => setPreviewTemplate(tpl)}
                        className={iconButton}
                        title="Preview"
                        aria-label={`Preview ${tpl.name}`}
                      >
                        <Eye size={16} />
                      </button>
                      <button
                        onClick={() => handleDownload(tpl)}
                        className={iconButton}
                        title="Download HTML file"
                        aria-label={`Download ${tpl.name}`}
                      >
                        <Download size={16} />
                      </button>
                      <button
                        onClick={() => openEditor(tpl)}
                        className={iconButton}
                        title="Edit name or replace file"
                        aria-label={`Edit ${tpl.name}`}
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        onClick={() => setTemplateToDelete(tpl)}
                        className="w-8 h-8 flex items-center justify-center rounded-lg text-neutral-500 hover:bg-red-50 hover:text-red-600 transition-colors"
                        title="Delete"
                        aria-label={`Delete ${tpl.name}`}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="px-6 py-4 border-t border-black/10 flex justify-between items-center bg-neutral-50">
            <button
              onClick={() => openEditor(null)}
              className="h-10 px-4 flex items-center gap-2 rounded-xl bg-greenTeal hover:bg-greenTeal/90 text-white text-sm font-bold transition-colors"
            >
              <Plus size={16} />
              Add template
            </button>
            <button
              onClick={onClose}
              className="h-10 px-5 rounded-xl border border-neutral-300 bg-white text-neutral-700 text-sm font-medium hover:bg-neutral-100"
            >
              Done
            </button>
          </div>
        </div>
      </div>

      <CertificateTemplateModal
        isOpen={isEditorOpen}
        onClose={() => setIsEditorOpen(false)}
        template={editingTemplate}
      />

      <TemplatePreviewModal template={previewTemplate} onClose={() => setPreviewTemplate(null)} />

      <ConfirmDialog
        elevated
        open={!!templateToDelete}
        onOpenChange={(open) => !open && setTemplateToDelete(null)}
        title={`Delete "${templateToDelete?.name || ""}"?`}
        description="Certificates already issued with this template keep their PDF. You won't be able to issue new ones with it."
        confirmLabel="Delete template"
        onConfirm={handleDelete}
      />
    </>
  );
};

export default ManageTemplatesModal;
