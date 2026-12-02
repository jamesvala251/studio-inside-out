import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ProjectFields, validateProject } from "../components/forms";
import { EmptyState, Modal, PageHeader, StatusBadge } from "../components/ui";
import { useStudio } from "../context/StudioContext";
import { useProjectsView } from "../selectors";
import { FEATURED_PROJECT_ID, STATUSES, inr } from "../utils";

export default function Projects() {
  const rows = useProjectsView();
  const { patchProject, deleteProject } = useStudio();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All");
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState("");
  const [removing, setRemoving] = useState(null);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((row) => {
      const statusOk = status === "All" || row.project.status === status;
      const text = `${row.project.name} ${row.client?.name || ""} ${row.project.location} ${row.project.quotationNo}`.toLowerCase();
      return statusOk && (!q || text.includes(q));
    });
  }, [rows, query, status]);

  function saveEdit(event) {
    event.preventDefault();
    const message = validateProject(editing);
    if (message) {
      setError(message);
      return;
    }
    const { id, rooms, milestones, ...patch } = editing;
    patchProject(id, {
      ...patch,
      name: patch.name.trim(),
      location: patch.location.trim(),
      validDays: Number(patch.validDays) || 30,
    });
    setEditing(null);
  }

  return (
    <div>
      <PageHeader
        eyebrow="Work in the studio"
        title="Projects"
        lede="The highlighted residence is Mrs. Avnee Makwana’s 3BHK in Vadodara. Create another project and the quotation builder opens with the standard rooms."
        actions={
          <Link to="/projects/new" className="btn btn-os">
            <i className="bi bi-plus-lg" /> Create project
          </Link>
        }
      />
      <div className="os-pills mb-3">
        {["All", ...STATUSES].map((item) => (
          <button key={item} type="button" className={`os-pill${status === item ? " is-on" : ""}`} onClick={() => setStatus(item)}>
            {item}
            <span>{item === "All" ? rows.length : rows.filter((row) => row.project.status === item).length}</span>
          </button>
        ))}
      </div>
      <section className="os-card">
        <div className="os-card-head">
          <input
            className="form-control os-filter"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search project, client or location"
            aria-label="Search projects"
          />
        </div>
        {visible.length === 0 ? (
          <EmptyState
            icon="bi-buildings"
            title="No projects in this view"
            text="Clear the filter, or create a project."
            action={
              <Link to="/projects/new" className="btn btn-os">
                Create project
              </Link>
            }
          />
        ) : (
          <div className="table-responsive">
            <table className="os-table">
              <thead>
                <tr>
                  <th>Project</th>
                  <th className="d-none d-lg-table-cell">Type</th>
                  <th>Status</th>
                  <th className="num">Quotation</th>
                  <th className="num d-none d-md-table-cell">Outstanding</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {visible.map((row) => (
                  <tr key={row.project.id} className={row.project.id === FEATURED_PROJECT_ID ? "is-featured" : ""}>
                    <td>
                      <Link className="os-link" to={`/quotation?project=${row.project.id}`}>
                        {row.project.name}
                      </Link>
                      {row.project.id === FEATURED_PROJECT_ID ? <span className="os-chip">Sample</span> : null}
                      <div className="os-sub">
                        {row.client?.name || "No client"} · {row.project.location}
                      </div>
                    </td>
                    <td className="d-none d-lg-table-cell">
                      {row.project.propertyType}
                      <div className="os-sub">{row.project.configuration}</div>
                    </td>
                    <td>
                      <select
                        className="status-select"
                        aria-label={`Status of ${row.project.name}`}
                        value={row.project.status}
                        onChange={(event) => patchProject(row.project.id, { status: event.target.value })}
                      >
                        {STATUSES.map((item) => (
                          <option key={item}>{item}</option>
                        ))}
                      </select>
                    </td>
                    <td className="num">{inr(row.total)}</td>
                    <td className="num d-none d-md-table-cell">{inr(row.outstanding)}</td>
                    <td className="num">
                      <div className="os-row-actions">
                        <Link className="os-iconbtn" to={`/preview?project=${row.project.id}`} aria-label="Preview quotation">
                          <i className="bi bi-file-earmark-text" />
                        </Link>
                        <Link className="os-iconbtn" to={`/payments?project=${row.project.id}`} aria-label="Payments">
                          <i className="bi bi-wallet2" />
                        </Link>
                        <button type="button" className="os-iconbtn" aria-label="Edit project" onClick={() => { setError(""); setEditing(row.project); }}>
                          <i className="bi bi-pencil" />
                        </button>
                        <button type="button" className="os-iconbtn danger" aria-label="Delete project" onClick={() => setRemoving(row.project)}>
                          <i className="bi bi-trash" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {editing ? (
        <Modal
          wide
          title="Edit project"
          onClose={() => setEditing(null)}
          footer={
            <>
              <button type="button" className="btn btn-os-ghost" onClick={() => setEditing(null)}>Cancel</button>
              <button type="submit" form="edit-project" className="btn btn-os">Save project</button>
            </>
          }
        >
          <form id="edit-project" onSubmit={saveEdit}>
            {error ? <div className="os-error" role="alert">{error}</div> : null}
            <ProjectFields mode="edit" value={editing} onChange={setEditing} />
          </form>
        </Modal>
      ) : null}

      {removing ? (
        <Modal
          title={`Remove ${removing.name}?`}
          onClose={() => setRemoving(null)}
          footer={
            <>
              <button type="button" className="btn btn-os-ghost" onClick={() => setRemoving(null)}>Keep it</button>
              <button
                type="button"
                className="btn btn-os-danger"
                onClick={() => {
                  deleteProject(removing.id);
                  setRemoving(null);
                }}
              >
                Remove project
              </button>
            </>
          }
        >
          <p>The quotation and any recorded payments for this project leave the demo. Reset demo brings the sample studio back.</p>
        </Modal>
      ) : null}
    </div>
  );
}
