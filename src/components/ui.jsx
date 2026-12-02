import { useEffect, useRef } from "react";
import { createPortal } from "react-dom";

export function Modal({ title, children, onClose, footer, wide = false }) {
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") closeRef.current();
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, []);

  return createPortal(
    <div className="os-modal-back" onMouseDown={onClose} role="presentation">
      <div
        className={`os-modal${wide ? " is-wide" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className="os-modal-head">
          <h2>{title}</h2>
          <button type="button" className="os-iconbtn" onClick={onClose} aria-label="Close">
            <i className="bi bi-x-lg" />
          </button>
        </header>
        <div className="os-modal-body">{children}</div>
        {footer ? <footer className="os-modal-foot">{footer}</footer> : null}
      </div>
    </div>,
    document.body,
  );
}

export function PageHeader({ eyebrow, title, lede, actions }) {
  return (
    <div className="os-pagehead">
      <div>
        {eyebrow ? <div className="os-eyebrow">{eyebrow}</div> : null}
        <h1>{title}</h1>
        {lede ? <p className="os-lede">{lede}</p> : null}
      </div>
      {actions ? <div className="os-pagehead-actions">{actions}</div> : null}
    </div>
  );
}

const TONES = {
  "In Execution": "green",
  Handover: "green",
  Completed: "ink",
  "On Hold": "warn",
  Quotation: "gold",
  Design: "gold",
  Lead: "muted",
  Received: "green",
  Partial: "gold",
  Pending: "warn",
};

export function StatusBadge({ status }) {
  return <span className={`os-badge tone-${TONES[status] || "muted"}`}>{status}</span>;
}

export function EmptyState({ icon = "bi-inboxes", title, text, action }) {
  return (
    <div className="os-empty">
      <i className={`bi ${icon}`} />
      <h2>{title}</h2>
      {text ? <p>{text}</p> : null}
      {action}
    </div>
  );
}

export function Field({ label, children, hint }) {
  return (
    <label className="os-field">
      <span className="os-label">{label}</span>
      {children}
      {hint ? <span className="os-help">{hint}</span> : null}
    </label>
  );
}
