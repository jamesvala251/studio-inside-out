import { useEffect, useMemo, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useStudio } from "../context/StudioContext";
import BrandLogo from "./BrandLogo";
import { FEATURED_PROJECT_ID } from "../utils";
import DemoFlow from "./DemoFlow";
import { Modal } from "./ui";

const NAV = [
  ["/", "Dashboard", "bi-grid-1x2"],
  ["/clients", "Clients", "bi-people"],
  ["/projects", "Projects", "bi-buildings"],
  ["/quotation", "Quotation", "bi-pencil-square"],
  ["/materials", "Materials", "bi-layers"],
  ["/preview", "Preview", "bi-file-earmark-text"],
  ["/payments", "Payments", "bi-wallet2"],
  ["/reports", "Reports", "bi-bar-chart"],
  ["/settings", "Settings", "bi-sliders"],
];

const TITLES = {
  "/": "Dashboard",
  "/clients": "Clients",
  "/projects": "Projects",
  "/projects/new": "New project",
  "/quotation": "Quotation builder",
  "/materials": "Material library",
  "/preview": "Quotation preview",
  "/payments": "Payments",
  "/reports": "Reports",
  "/settings": "Settings",
};

export default function Layout() {
  const { company, clients, projects, toasts, resetDemo } = useStudio();
  const { pathname } = useLocation();
  const pageKey = pathname === "/" ? "home" : pathname.slice(1).split("/")[0] || "home";
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const [query, setQuery] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    setDrawer(false);
    window.scrollTo(0, 0);
    document.title = `${TITLES[pathname] || "STUDIO INSIDE OUT"} · STUDIO INSIDE OUT`;
  }, [pathname]);

  function toggleMenu() {
    if (window.matchMedia("(max-width: 991px)").matches) setDrawer((value) => !value);
    else setCollapsed((value) => !value);
  }

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (q.length < 1) return [];
    const pages = NAV.filter(([, label]) => label.toLowerCase().includes(q)).map(([to, label]) => ({
      kind: "Page",
      label,
      to,
    }));
    const people = clients
      .filter((client) => `${client.name} ${client.city}`.toLowerCase().includes(q))
      .slice(0, 4)
      .map((client) => ({ kind: "Client", label: client.name, to: "/clients" }));
    const jobs = projects
      .filter((project) => `${project.name} ${project.location} ${project.quotationNo}`.toLowerCase().includes(q))
      .slice(0, 4)
      .map((project) => ({
        kind: "Project",
        label: project.name,
        to: `/quotation?project=${project.id}`,
      }));
    return [...jobs, ...people, ...pages].slice(0, 8);
  }, [query, clients, projects]);

  function go(to) {
    setQuery("");
    setSearchOpen(false);
    navigate(to);
  }

  return (
    <div className={`os-shell${collapsed ? " is-collapsed" : ""}`}>
      <button
        type="button"
        className={`os-backdrop${drawer ? " is-on" : ""}`}
        aria-label="Close menu"
        onClick={() => setDrawer(false)}
      />
      <aside className={`os-sidebar${drawer ? " is-open" : ""}`}>
        <Link to="/" className="os-brand" aria-label={company.name || "STUDIO INSIDE OUT"}>
          <BrandLogo className="os-brand-logo" />
          <span className="os-brand-sub">Studio management</span>
        </Link>
        <div className="os-demo-flag">Demo environment · sample data</div>
        <nav className="os-nav" aria-label="Studio">
          {NAV.map(([to, label, icon]) => (
            <NavLink key={to} to={to === "/quotation" || to === "/preview" || to === "/payments" ? `${to}?project=${FEATURED_PROJECT_ID}` : to} end={to === "/"}>
              <i className={`bi ${icon}`} />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="os-sidefoot">
          <strong>{company.principal}</strong>
          <span>{company.principalTitle}</span>
          <button type="button" className="btn btn-os-line btn-sm" onClick={() => setConfirmReset(true)}>
            Reset demo
          </button>
        </div>
      </aside>
      <div className="os-main">
        <header className="os-topbar no-print">
          <button type="button" className="os-iconbtn" onClick={toggleMenu} aria-label="Toggle menu">
            <i className="bi bi-list" />
          </button>
          <div className="os-search">
            <i className="bi bi-search" />
            <input
              value={query}
              placeholder="Search clients, projects, modules"
              aria-label="Search the demo"
              autoComplete="off"
              onChange={(event) => {
                setQuery(event.target.value);
                setSearchOpen(true);
              }}
              onFocus={() => setSearchOpen(true)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && results[0]) go(results[0].to);
                if (event.key === "Escape") setSearchOpen(false);
              }}
            />
            {searchOpen && query.trim() ? (
              <div className="os-search-results">
                {results.length === 0 ? <p>Nothing matches that search.</p> : null}
                {results.map((result) => (
                  <button type="button" key={`${result.kind}-${result.label}`} onClick={() => go(result.to)}>
                    <span>{result.kind}</span>
                    {result.label}
                  </button>
                ))}
              </div>
            ) : null}
          </div>
          <div className="os-top-meta">
            <span className="os-demo-pill">Demo</span>
            <span className="d-none d-md-inline">{company.city}</span>
          </div>
        </header>
        <div className={`os-content page-${pageKey}`}>
          <DemoFlow />
          <Outlet />
        </div>
      </div>
      <div className="os-toast-wrap no-print" aria-live="polite">
        {toasts.map((item) => (
          <div key={item.id} className={`os-toast tone-${item.tone}`}>
            {item.message}
          </div>
        ))}
      </div>
      {confirmReset ? (
        <Modal
          title="Restore the sample studio?"
          onClose={() => setConfirmReset(false)}
          footer={
            <>
              <button type="button" className="btn btn-os-ghost" onClick={() => setConfirmReset(false)}>
                Keep my edits
              </button>
              <button
                type="button"
                className="btn btn-os"
                onClick={() => {
                  resetDemo();
                  setConfirmReset(false);
                  navigate("/");
                }}
              >
                Restore sample
              </button>
            </>
          }
        >
          <p>
            This puts Mrs. Avnee Makwana’s 3BHK back to ₹24,80,000, with the original materials, collections and team. Edits stored in this browser are replaced.
          </p>
        </Modal>
      ) : null}
    </div>
  );
}
