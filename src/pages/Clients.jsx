import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ClientFields, emptyClient, validateClient } from "../components/forms";
import { EmptyState, Modal, PageHeader } from "../components/ui";

const HONORIFICS = new Set(["mr", "mrs", "ms", "dr"]);

function initials(name) {
  const parts = String(name)
    .replace(/\./g, "")
    .split(/\s+/)
    .filter((part) => /^[A-Za-z]/.test(part) && !HONORIFICS.has(part.toLowerCase()));
  return `${parts[0]?.[0] || ""}${parts[1]?.[0] || ""}`.toUpperCase();
}
import { useStudio } from "../context/StudioContext";

export default function Clients() {
  const { clients, projects, addClient, updateClient } = useStudio();
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState("");

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return clients;
    return clients.filter((client) =>
      [client.name, client.city, client.phone, client.email, client.address].join(" ").toLowerCase().includes(q),
    );
  }, [clients, query]);

  function openNew() {
    setError("");
    setEditing({ ...emptyClient(), id: "" });
  }

  function save(event) {
    event.preventDefault();
    const message = validateClient(editing);
    if (message) {
      setError(message);
      return;
    }
    const payload = {
      ...editing,
      name: editing.name.trim(),
      email: editing.email.trim(),
      city: editing.city.trim(),
    };
    if (payload.id) updateClient(payload);
    else {
      const { id, ...rest } = payload;
      addClient(rest);
    }
    setEditing(null);
  }

  return (
    <div>
      <PageHeader
        eyebrow="Studio register"
        title="Clients"
        lede="Families and the way to reach them. Mrs. Avnee Makwana is the sample residence for this meeting."
        actions={
          <button type="button" className="btn btn-os" onClick={openNew}>
            <i className="bi bi-plus-lg" /> Add client
          </button>
        }
      />
      <section className="os-card">
        <div className="os-card-head">
          <input
            className="form-control os-filter"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search name, city, phone or email"
            aria-label="Search clients"
          />
          <span className="os-count">{visible.length} shown</span>
        </div>
        {visible.length === 0 ? (
          <EmptyState icon="bi-people" title="No clients match" text="Try another name, or add a new client." />
        ) : (
          <div className="table-responsive">
            <table className="os-table">
              <thead>
                <tr>
                  <th>Client</th>
                  <th>City</th>
                  <th className="d-none d-md-table-cell">Phone</th>
                  <th className="d-none d-lg-table-cell">Email</th>
                  <th className="num">Projects</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {visible.map((client) => {
                  const count = projects.filter((project) => project.clientId === client.id).length;
                  return (
                    <tr key={client.id}>
                      <td>
                        <div className="os-person">
                          <span className="os-mono" aria-hidden="true">{initials(client.name)}</span>
                          <div>
                            <button type="button" className="os-link os-textbtn" onClick={() => { setError(""); setEditing(client); }}>
                              {client.name}
                            </button>
                            <div className="os-sub d-md-none">{client.phone}</div>
                          </div>
                        </div>
                      </td>
                      <td>{client.city || "—"}</td>
                      <td className="d-none d-md-table-cell">
                        {client.phone ? <a className="os-link" href={`tel:${client.phone.replace(/\s/g, "")}`}>{client.phone}</a> : "—"}
                      </td>
                      <td className="d-none d-lg-table-cell">
                        {client.email ? <a className="os-link" href={`mailto:${client.email}`}>{client.email}</a> : "—"}
                      </td>
                      <td className="num">{count}</td>
                      <td className="num">
                        <button type="button" className="os-iconbtn" aria-label={`Open ${client.name}`} onClick={() => { setError(""); setEditing(client); }}>
                          <i className="bi bi-arrow-right" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {editing ? (
        <Modal
          wide
          title={editing.id ? editing.name : "New client"}
          onClose={() => setEditing(null)}
          footer={
            <>
              <button type="button" className="btn btn-os-ghost" onClick={() => setEditing(null)}>
                Cancel
              </button>
              <button type="submit" form="client-form" className="btn btn-os">
                Save client
              </button>
            </>
          }
        >
          <form id="client-form" onSubmit={save}>
            {error ? <div className="os-error" role="alert">{error}</div> : null}
            <ClientFields value={editing} onChange={setEditing} />
            {editing.id ? (
              <div className="os-related">
                <h3>Projects</h3>
                {projects.filter((project) => project.clientId === editing.id).length === 0 ? (
                  <p className="os-help">No project is assigned to this client yet.</p>
                ) : (
                  <ul>
                    {projects
                      .filter((project) => project.clientId === editing.id)
                      .map((project) => (
                        <li key={project.id}>
                          <Link to={`/quotation?project=${project.id}`} className="os-link">
                            {project.name}
                          </Link>
                          <span>
                            {project.location} · {project.status}
                          </span>
                        </li>
                      ))}
                  </ul>
                )}
              </div>
            ) : null}
          </form>
        </Modal>
      ) : null}
    </div>
  );
}
