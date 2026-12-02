import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { hideToast } from "../features/toasts/toastsSlice.js";

const ICONS = { success: "✓", error: "!", info: "i" };

function Toast({ toast }) {
  const dispatch = useDispatch();

  // Every message hides itself after 4 seconds (an error stays a bit longer)
  useEffect(() => {
    const timer = setTimeout(() => dispatch(hideToast(toast.id)), toast.kind === "error" ? 6000 : 4000);
    return () => clearTimeout(timer);
  }, [dispatch, toast.id, toast.kind]);

  return (
    <li className={`toast toast-${toast.kind}`} role={toast.kind === "error" ? "alert" : "status"}>
      <span className="toast-icon" aria-hidden="true">
        {ICONS[toast.kind]}
      </span>
      <p>{toast.text}</p>
      <button type="button" className="toast-close" aria-label="Close message" onClick={() => dispatch(hideToast(toast.id))}>
        ✕
      </button>
    </li>
  );
}

// Messages after create / update / delete / expedition, shown on every page
export default function Toasts() {
  const toasts = useSelector((state) => state.toasts);
  return (
    <ul className="toasts" aria-live="polite">
      {toasts.map((toast) => (
        <Toast key={toast.id} toast={toast} />
      ))}
    </ul>
  );
}
