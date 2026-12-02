import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { FEATURED_PROJECT_ID } from "../utils";

const STEPS = [
  {
    to: "/",
    label: "Dashboard",
    match: (path) => path === "/",
    hint: "Open the meeting on the studio snapshot, then the Makwana residence.",
  },
  {
    to: "/projects",
    label: "Projects",
    match: (path) => path.startsWith("/projects"),
    hint: "Create a project, or open Mrs. Avnee Makwana’s 3BHK in Vadodara.",
  },
  {
    to: `/quotation?project=${FEATURED_PROJECT_ID}`,
    label: "Quotation",
    match: (path) => path.startsWith("/quotation"),
    hint: "Room-wise scope. Change a quantity or rate and the total recalculates.",
  },
  {
    to: "/materials",
    label: "Materials",
    match: (path) => path.startsWith("/materials"),
    hint: "Plywood, laminate, hardware, paint, electrical and false ceiling.",
  },
  {
    to: `/preview?project=${FEATURED_PROJECT_ID}`,
    label: "PDF preview",
    match: (path) => path.startsWith("/preview"),
    hint: "A multi-page quotation with specifications, terms and signatures.",
  },
  {
    to: `/payments?project=${FEATURED_PROJECT_ID}`,
    label: "Payments",
    match: (path) => path.startsWith("/payments"),
    hint: "Advance and procurement are in. Carpentry and handover are still open.",
  },
];

export default function DemoFlow() {
  const { pathname } = useLocation();
  const [seen, setSeen] = useState(() => new Set());
  const current = STEPS.find((step) => step.match(pathname)) || null;

  useEffect(() => {
    const hit = STEPS.find((step) => step.match(pathname));
    if (!hit) return;
    setSeen((prev) => {
      if (prev.has(hit.label)) return prev;
      const next = new Set(prev);
      next.add(hit.label);
      return next;
    });
  }, [pathname]);

  return (
    <section className="os-flow-wrap no-print" aria-label="Demo walkthrough">
      <div className="os-flow-kicker">Demo walkthrough</div>
      <ol className="os-flow">
        {STEPS.map((step, index) => {
          const active = step.match(pathname);
          const done = seen.has(step.label) && !active;
          return (
            <li key={step.label} className={active ? "is-current" : done ? "is-done" : ""}>
              <Link to={step.to}>
                <span>{done ? "✓" : index + 1}</span>
                {step.label}
              </Link>
            </li>
          );
        })}
      </ol>
      {current ? <p className="os-flow-hint">{current.hint}</p> : null}
    </section>
  );
}
