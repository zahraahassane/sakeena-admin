import React, { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { useLazyGetCertificateTemplatePreviewQuery } from "../../Api/adminApi";

// Sized to match the backend's US Letter landscape render (11in x 8.5in) in
// certificates/utils.py.
const PAGE_W = 1056;
const PAGE_H = 816;

const messageHtml = (title, text) => `
  <div style="text-align:center;font-family:sans-serif;padding:80px;color:#555">
    <h3>${title}</h3><p>${text}</p>
  </div>`;

/** Shows a certificate template at page size. Pass template = { id, name }. */
const TemplatePreviewModal = ({ template, onClose }) => {
  const [fetchPreview] = useLazyGetCertificateTemplatePreviewQuery();
  const [html, setHtml] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const containerRef = useRef(null);
  const [scale, setScale] = useState(0.65);

  useEffect(() => {
    if (!template) return;
    let cancelled = false;
    setIsLoading(true);
    setHtml("");
    fetchPreview(template.id)
      .unwrap()
      .then((text) => !cancelled && setHtml(text))
      .catch(() => {
        if (!cancelled) {
          setHtml(messageHtml("Could not load this template", "Please try again, or upload the file again."));
        }
      })
      .finally(() => !cancelled && setIsLoading(false));
    return () => {
      cancelled = true;
    };
  }, [template, fetchPreview]);

  useEffect(() => {
    if (!template || !containerRef.current) return;
    const observer = new ResizeObserver(([entry]) => {
      setScale(Math.min((entry.contentRect.width - 64) / PAGE_W, 1));
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, [template]);

  useEffect(() => {
    if (!template) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [template, onClose]);

  if (!template) return null;

  return (
    <div
      className="fixed inset-0 !m-0 z-[130] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl h-[85vh] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 border-b border-neutral-100 flex justify-between items-center">
          <div>
            <h3 className="text-neutral-800 text-lg font-bold arimo-font">{template.name}</h3>
            <p className="text-neutral-500 text-xs arimo-font">
              Placeholders like the student's name are filled in when the certificate is issued.
            </p>
          </div>
          <button
            onClick={onClose}
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-neutral-100 text-neutral-500"
            aria-label="Close preview"
          >
            <X size={22} />
          </button>
        </div>

        <div
          ref={containerRef}
          className="flex-1 bg-neutral-200 p-8 overflow-auto flex justify-center items-start"
        >
          {isLoading ? (
            <div className="flex flex-col items-center justify-center h-full text-neutral-500 gap-3">
              <div className="w-8 h-8 rounded-full border-2 border-neutral-300 border-t-greenTeal animate-spin" />
              <p className="text-sm">Loading template...</p>
            </div>
          ) : (
            <div style={{ width: PAGE_W * scale, height: PAGE_H * scale, flexShrink: 0 }}>
              <div
                className="shadow-2xl bg-white overflow-hidden"
                style={{
                  width: PAGE_W,
                  height: PAGE_H,
                  transform: `scale(${scale})`,
                  transformOrigin: "top left",
                }}
              >
                <iframe
                  title="Certificate preview"
                  srcDoc={`<style>body,html{margin:0!important;padding:0!important;box-sizing:border-box;overflow:hidden!important;}</style>\n${html}`}
                  style={{ width: PAGE_W, height: PAGE_H }}
                  className="border-none bg-white block"
                  scrolling="no"
                  sandbox="allow-same-origin"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TemplatePreviewModal;
