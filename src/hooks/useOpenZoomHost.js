import { useState } from "react";
import toast from "react-hot-toast";
import { getApiErrorMessage } from "../utils/apiError";
import {
  useLazyGetLessonStartLinkQuery,
  useLazyGetSlotStartLinkQuery,
} from "../Api/adminApi";

// Zoom host links (start_url) carry a token that expires about 2 hours after the
// meeting is created, so a stored link stops working. Ask the backend for a fresh
// one every time the host clicks, then open it.
//
// The tab is opened synchronously in the click handler and pointed at the link
// once it arrives; opening it after the request would be blocked as a pop-up.
//
//   const { openLesson, openSlot, loadingKey } = useOpenZoomHost();
//   <button onClick={() => openLesson(lesson.id)} disabled={loadingKey === `lesson:${lesson.id}`}>
export function useOpenZoomHost() {
  const [fetchLesson] = useLazyGetLessonStartLinkQuery();
  const [fetchSlot] = useLazyGetSlotStartLinkQuery();
  const [loadingKey, setLoadingKey] = useState(null);

  const open = async (key, request) => {
    if (loadingKey) return;
    setLoadingKey(key);
    const tab = window.open("", "_blank");
    try {
      const { url } = await request().unwrap();
      if (tab) {
        tab.opener = null;
        tab.location.href = url;
      } else {
        window.open(url, "_blank", "noopener,noreferrer");
      }
    } catch (err) {
      if (tab) tab.close();
      toast.error(
        getApiErrorMessage(err, "Could not get the Zoom host link. Please try again.")
      );
    } finally {
      setLoadingKey(null);
    }
  };

  return {
    loadingKey,
    openLesson: (id) => open(`lesson:${id}`, () => fetchLesson(id, false)),
    openSlot: (id) => open(`slot:${id}`, () => fetchSlot(id, false)),
  };
}
