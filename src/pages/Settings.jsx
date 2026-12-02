import { useState } from "react";
import { Field, Modal, PageHeader } from "../components/ui";
import { useStudio } from "../context/StudioContext";
import { ROLES } from "../utils";

const blankEmployee = () => ({
  name: "",
  role: "Senior Designer",
  email: "",
  phone: "",
});

export default function Settings() {
  const { company, employees, updateCompany, addEmployee, updateEmployee, deleteEmployee, resetDemo } = useStudio();
  const [profile, setProfile] = useState(company);
  const [source, setSource] = useState(company);
  const [saved, setSaved] = useState(false);
  if (company !== source) {
    setSource(company);
    setProfile(company);
  }
  const [draft, setDraft] = useState(blankEmployee);
  const [error, setError] = useState("");
  const [removing, setRemoving] = useState(null);

  function saveCompany(event) {
    event.preventDefault();
    if (!profile.name.trim()) return;
    updateCompany({
      ...profile,
      name: profile.name.trim(),
      legalName: profile.legalName.trim(),
      city: profile.city.trim(),
      principal: profile.principal.trim(),
    });
    setSaved(true);
  }

  function saveEmployee(event) {
    event.preventDefault();
    if (!draft.name.trim()) {
      setError("Enter the team member’s name.");
      return;
    }
    addEmployee({
      name: draft.name.trim(),
      role: draft.role,
      email: draft.email.trim(),
      phone: draft.phone.trim(),
    });
    setDraft(blankEmployee());
    setError("");
  }

  const set = (key) => (event) => {
    setSaved(false);
    setProfile({ ...profile, [key]: event.target.value });
  };

  return (
    <div>
      <PageHeader
        eyebrow="Studio"
        title="Settings"
        lede="Company identity prints on every quotation. Roles are the people who appear as designers and on the signature block."
        actions={
          <button
            type="button"
            className="btn btn-os-ghost"
            onClick={() => {
              resetDemo();
              setSaved(false);
            }}
          >
            Reset demo data
          </button>
        }
      />

      <div className="os-split">
        <section className="os-card">
          <div className="os-card-head">
            <h2>Company profile</h2>
            {saved ? <span className="os-chip">Saved in this browser</span> : null}
          </div>
          <form className="os-pad" onSubmit={saveCompany}>
            <div className="row g-3">
              <div className="col-md-6">
                <Field label="Studio name">
                  <input className="form-control" value={profile.name} onChange={set("name")} />
                </Field>
              </div>
              <div className="col-md-6">
                <Field label="Legal name">
                  <input className="form-control" value={profile.legalName} onChange={set("legalName")} />
                </Field>
              </div>
              <div className="col-12">
                <Field label="Tagline">
                  <input className="form-control" value={profile.tagline} onChange={set("tagline")} />
                </Field>
              </div>
              <div className="col-12">
                <Field label="Address">
                  <input className="form-control" value={profile.address} onChange={set("address")} />
                </Field>
              </div>
              <div className="col-md-4">
                <Field label="City">
                  <input className="form-control" value={profile.city} onChange={set("city")} />
                </Field>
              </div>
              <div className="col-md-4">
                <Field label="Phone">
                  <input className="form-control" value={profile.phone} onChange={set("phone")} />
                </Field>
              </div>
              <div className="col-md-4">
                <Field label="GSTIN">
                  <input className="form-control" value={profile.gstin} onChange={set("gstin")} />
                </Field>
              </div>
              <div className="col-md-6">
                <Field label="Email">
                  <input className="form-control" type="email" value={profile.email} onChange={set("email")} />
                </Field>
              </div>
              <div className="col-md-6">
                <Field label="Website">
                  <input className="form-control" value={profile.website} onChange={set("website")} />
                </Field>
              </div>
              <div className="col-md-6">
                <Field label="Principal">
                  <input className="form-control" value={profile.principal} onChange={set("principal")} />
                </Field>
              </div>
              <div className="col-md-6">
                <Field label="Title on quotations">
                  <input className="form-control" value={profile.principalTitle} onChange={set("principalTitle")} />
                </Field>
              </div>
            </div>
            <div className="os-form-actions">
              <button type="submit" className="btn btn-os">
                Save company profile
              </button>
            </div>
          </form>
        </section>

        <section className="os-card">
          <div className="os-card-head">
            <h2>Team & roles</h2>
          </div>
          <ul className="os-team">
            {employees.map((employee) => (
              <li key={employee.id}>
                <div>
                  <strong>{employee.name}</strong>
                  <span>
                    {employee.email || "No email"}
                    {employee.phone ? ` · ${employee.phone}` : ""}
                  </span>
                </div>
                <select
                  className="form-select"
                  aria-label={`Role of ${employee.name}`}
                  value={employee.role}
                  onChange={(event) => updateEmployee({ ...employee, role: event.target.value })}
                >
                  {ROLES.map((role) => (
                    <option key={role}>{role}</option>
                  ))}
                </select>
                <button type="button" className="os-iconbtn danger" aria-label={`Remove ${employee.name}`} onClick={() => setRemoving(employee)}>
                  <i className="bi bi-trash" />
                </button>
              </li>
            ))}
          </ul>
          <form className="os-pad os-team-form" onSubmit={saveEmployee}>
            <h3>Add a team member</h3>
            {error ? (
              <div className="os-error" role="alert">
                {error}
              </div>
            ) : null}
            <div className="row g-2">
              <div className="col-md-6">
                <input className="form-control" placeholder="Name" value={draft.name} onChange={(event) => setDraft({ ...draft, name: event.target.value })} />
              </div>
              <div className="col-md-6">
                <select className="form-select" value={draft.role} onChange={(event) => setDraft({ ...draft, role: event.target.value })}>
                  {ROLES.map((role) => (
                    <option key={role}>{role}</option>
                  ))}
                </select>
              </div>
              <div className="col-md-6">
                <input className="form-control" placeholder="Email" value={draft.email} onChange={(event) => setDraft({ ...draft, email: event.target.value })} />
              </div>
              <div className="col-md-6">
                <input className="form-control" placeholder="Phone" value={draft.phone} onChange={(event) => setDraft({ ...draft, phone: event.target.value })} />
              </div>
            </div>
            <div className="os-form-actions">
              <button type="submit" className="btn btn-os">
                Add to team
              </button>
            </div>
          </form>
        </section>
      </div>

      {removing ? (
        <Modal
          title={`Remove ${removing.name}?`}
          onClose={() => setRemoving(null)}
          footer={
            <>
              <button type="button" className="btn btn-os-ghost" onClick={() => setRemoving(null)}>
                Keep them
              </button>
              <button
                type="button"
                className="btn btn-os-danger"
                onClick={() => {
                  deleteEmployee(removing.id);
                  setRemoving(null);
                }}
              >
                Remove
              </button>
            </>
          }
        >
          <p>They leave the team list in this demo. Projects that already name them as designer stay as they are.</p>
        </Modal>
      ) : null}
    </div>
  );
}
