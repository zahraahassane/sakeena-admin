import React, { useEffect, useState } from "react";
import { Loader2, RefreshCw } from "lucide-react";
import toast from "react-hot-toast";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useReissueCertificateMutation } from "../../Api/adminApi";

/**
 * Makes an issued certificate again with the student's current name, for
 * example after fixing a typo in Users. The certificate keeps its ID and
 * issue date; only the PDF (and optionally the template) changes.
 */
const ReissueCertificateDialog = ({ enrollment, templates, fallbackTemplateId, onClose }) => {
  const [templateId, setTemplateId] = useState("");
  const [sendEmail, setSendEmail] = useState(true);
  const [reissue, { isLoading }] = useReissueCertificateMutation();

  useEffect(() => {
    if (!enrollment) return;
    const original = templates.find((t) => t.id === enrollment.template_id);
    setTemplateId(String(original ? original.id : fallbackTemplateId || ""));
    setSendEmail(true);
  }, [enrollment, templates, fallbackTemplateId]);

  const name = enrollment?.student_name || "";

  const submit = async (e) => {
    e.preventDefault();
    if (!templateId) {
      toast.error("Please choose a template.");
      return;
    }
    try {
      const result = await reissue({
        enrollment_id: enrollment.enrollment_id,
        template_id: Number(templateId),
        send_email: sendEmail,
      }).unwrap();
      if (result.email_sent === false) {
        toast.error(
          `New certificate made, but the email could not be sent to ${enrollment.student_email}. They can still find it in their account.`,
          { duration: 8000 },
        );
      } else {
        toast.success(
          sendEmail
            ? `New certificate made and emailed to ${name}.`
            : `New certificate made for ${name}.`,
        );
      }
      onClose();
    } catch (err) {
      toast.error(err?.data?.error || "Could not make the new certificate. Please try again.");
    }
  };

  return (
    <AlertDialog open={!!enrollment} onOpenChange={(open) => !open && !isLoading && onClose()}>
      <AlertDialogContent className="max-w-md rounded-2xl">
        <form onSubmit={submit} className="space-y-4">
          <AlertDialogHeader className="gap-3 text-left">
            <div className="flex size-11 items-center justify-center rounded-full bg-greenTeal/10 text-greenTeal">
              <RefreshCw className="size-5" />
            </div>
            <AlertDialogTitle>Reissue certificate</AlertDialogTitle>
            <AlertDialogDescription>
              Makes a new PDF that replaces the current one. The certificate ID, verification
              link and issue date stay the same.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="rounded-xl bg-neutral-50 border border-black/10 px-4 py-3">
            <div className="text-xs text-neutral-500">Name on the new certificate</div>
            <div className="font-bold text-neutral-900">{name}</div>
            <div className="text-xs text-neutral-500 mt-1">
              Wrong name? Fix it first in Users, then reissue.
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="reissue-template" className="text-sm font-bold text-neutral-700">
              Template
            </label>
            <select
              id="reissue-template"
              value={templateId}
              onChange={(e) => setTemplateId(e.target.value)}
              className="w-full h-10 px-3 rounded-xl border border-neutral-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-greenTeal/20 focus:border-greenTeal"
            >
              {templates.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                  {t.id === enrollment?.template_id ? " (used before)" : ""}
                </option>
              ))}
            </select>
          </div>

          <label className="flex items-center gap-2 text-sm text-neutral-700 cursor-pointer">
            <input
              type="checkbox"
              checked={sendEmail}
              onChange={(e) => setSendEmail(e.target.checked)}
              className="w-4 h-4 accent-greenTeal"
            />
            Email the student the new certificate
          </label>

          <AlertDialogFooter>
            <AlertDialogCancel type="button" disabled={isLoading}>
              Cancel
            </AlertDialogCancel>
            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex items-center justify-center gap-2 h-10 px-4 rounded-md bg-greenTeal hover:bg-greenTeal/90 text-white text-sm font-medium disabled:opacity-50"
            >
              {isLoading && <Loader2 className="size-4 animate-spin" />}
              Reissue
            </button>
          </AlertDialogFooter>
        </form>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default ReissueCertificateDialog;
