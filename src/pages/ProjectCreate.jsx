import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ProjectFields, validateProject } from "../components/forms";
import { PageHeader, StatusBadge } from "../components/ui";
import { useStudio } from "../context/StudioContext";
import { STANDARD_ROOMS, formatDate, todayISO } from "../utils";

const SCHEDULE = [
  ["40%", "Advance"],
  ["30%", "Procurement"],
  ["20%", "Carpentry"],
  ["10%", "Handover"],
];

export default function ProjectCreate() {
  const { company, clients, createProject } = useStudio();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: "",
    clientId: "",
    propertyType: "Apartment",
    configuration: "3 BHK",
    location: "",
    area: "",
    status: "Design",
    designer: company.principal,
    startDate: todayISO(),
    targetDate: "",
    notes: "",
  });

  const client = clients.find((item) => item.id === form.clientId);
  const ready = Boolean(form.name.trim() && form.clientId && form.location.trim());

  function submit(event) {
    event.preventDefault();
    const message = validateProject(form);
    if (message) {
      setError(message);
      return;
    }
    const project = createProject({
      ...form,
      name: form.name.trim(),
      location: form.location.trim(),
    });
    navigate(`/quotation?project=${project.id}`);
  }

  return (
    <div className="os-create">
      <PageHeader
        eyebrow="New residence"
        title="Create a project"
        lede="The brief on the right updates as you type. Creating the project opens a quotation with the eight standard rooms."
        actions={
          <Link to="/projects" className="btn btn-os-ghost">
            Back to projects
          </Link>
        }
      />
      <form onSubmit={submit}>
        {error ? (
          <div className="os-error" role="alert">
            {error}
          </div>
        ) : null}
        <div className="os-split os-create-grid">
          <section className="os-card os-create-form">
            <div className="os-card-head">
              <h2>Project details</h2>
              <span className={ready ? "os-chip" : "os-count"}>{ready ? "Ready to create" : "Name, client and location"}</span>
            </div>
            <div className="os-pad">
              <ProjectFields presentation="page" value={form} onChange={setForm} />
              <div className="os-form-actions os-create-actions">
                <button type="submit" className="btn btn-os">
                  Create project and open quotation
                </button>
                <span className="os-help">Rooms start empty. Amounts stay at zero until you price the scope.</span>
              </div>
            </div>
          </section>
          <aside className="os-brief">
            <div className="os-brief-face">
              <div className="os-brief-kicker">
                <span>Project brief</span>
                <StatusBadge status={form.status} />
              </div>
              <h2>{form.name.trim() || "Untitled project"}</h2>
              <p>{client ? client.name : "Client not assigned yet"}</p>
              {client?.city ? <p className="os-brief-city">{client.city}</p> : null}
              <dl>
                <div>
                  <dt>Site</dt>
                  <dd>{form.location.trim() || "Location not set"}</dd>
                </div>
                <div>
                  <dt>Type</dt>
                  <dd>
                    {form.configuration || "Residence"} · {form.propertyType}
                  </dd>
                </div>
                <div>
                  <dt>Area</dt>
                  <dd>{form.area.trim() || "Not set"}</dd>
                </div>
                <div>
                  <dt>Designer</dt>
                  <dd>{form.designer || company.principal}</dd>
                </div>
                <div>
                  <dt>Starts</dt>
                  <dd>{formatDate(form.startDate)}</dd>
                </div>
                <div>
                  <dt>Handover</dt>
                  <dd>{form.targetDate ? formatDate(form.targetDate) : "Open"}</dd>
                </div>
              </dl>
              {form.notes.trim() ? <p className="os-brief-note">{form.notes.trim()}</p> : null}
            </div>
            <div className="os-brief-body">
              <h3>Rooms on the quotation</h3>
              <ol>
                {STANDARD_ROOMS.map((room, index) => (
                  <li key={room}>
                    <span>{String(index + 1).padStart(2, "0")}</span>
                    {room}
                  </li>
                ))}
              </ol>
              <h3>Payment schedule</h3>
              <div className="os-paysteps">
                {SCHEDULE.map(([share, label]) => (
                  <div key={label}>
                    <strong>{share}</strong>
                    <span>{label}</span>
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </form>
    </div>
  );
}
