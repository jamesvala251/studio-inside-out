import { useState } from "react";
import { useStudio } from "../context/StudioContext";
import { PROPERTY_TYPES, STATUSES } from "../utils";
import { Field, Modal } from "./ui";

export const emptyClient = () => ({
  name: "",
  phone: "",
  email: "",
  city: "",
  address: "",
  source: "",
  notes: "",
});

export function validateClient(value) {
  if (!value.name.trim()) return "Enter the client name.";
  if (value.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.email.trim())) {
    return "Enter a valid email, or leave it blank.";
  }
  return "";
}

export function ClientFields({ value, onChange }) {
  const set = (key) => (event) => onChange({ ...value, [key]: event.target.value });
  return (
    <div className="row g-3">
      <div className="col-md-6">
        <Field label="Client name">
          <input className="form-control" value={value.name} onChange={set("name")} placeholder="Mrs. Avnee Makwana" autoComplete="off" />
        </Field>
      </div>
      <div className="col-md-6">
        <Field label="City">
          <input className="form-control" value={value.city} onChange={set("city")} placeholder="Vadodara" autoComplete="off" />
        </Field>
      </div>
      <div className="col-md-6">
        <Field label="Phone">
          <input className="form-control" value={value.phone} onChange={set("phone")} placeholder="+91 98790 44128" autoComplete="off" />
        </Field>
      </div>
      <div className="col-md-6">
        <Field label="Email">
          <input className="form-control" type="email" value={value.email} onChange={set("email")} placeholder="name@email.com" autoComplete="off" />
        </Field>
      </div>
      <div className="col-12">
        <Field label="Address">
          <input className="form-control" value={value.address} onChange={set("address")} placeholder="Flat, building, area" autoComplete="off" />
        </Field>
      </div>
      <div className="col-md-6">
        <Field label="Source">
          <input className="form-control" value={value.source} onChange={set("source")} placeholder="Referral, Instagram, architect" autoComplete="off" />
        </Field>
      </div>
      <div className="col-12">
        <Field label="Notes">
          <textarea className="form-control" rows="3" value={value.notes} onChange={set("notes")} placeholder="Palette, decision maker, site constraints" />
        </Field>
      </div>
    </div>
  );
}

export function validateProject(value) {
  if (!value.name.trim()) return "Enter a project name.";
  if (!value.clientId) return "Assign a client.";
  if (!value.location.trim()) return "Enter the site location.";
  return "";
}

export function ProjectFields({ value, onChange, mode = "create", presentation = "form" }) {
  const { clients, employees, addClient } = useStudio();
  const [clientOpen, setClientOpen] = useState(false);
  const [draft, setDraft] = useState(emptyClient);
  const [error, setError] = useState("");
  const set = (key) => (event) => onChange({ ...value, [key]: event.target.value });
  const page = presentation === "page";
  const choose = (key, next) => onChange({ ...value, [key]: next });

  function saveClient(event) {
    event.preventDefault();
    const message = validateClient(draft);
    if (message) {
      setError(message);
      return;
    }
    const client = addClient({
      ...draft,
      name: draft.name.trim(),
      email: draft.email.trim(),
    });
    onChange({ ...value, clientId: client.id });
    setClientOpen(false);
    setDraft(emptyClient());
    setError("");
  }

  return (
    <>
      {page ? (
        <div className="os-form-kicker">
          <h3>Client and residence</h3>
          <p>Name, family and the site. These three are required.</p>
        </div>
      ) : null}
      <div className="row g-3">
        <div className="col-md-6">
          <Field label="Project name">
            <input className="form-control" value={value.name} onChange={set("name")} placeholder="3BHK Interior" autoComplete="off" />
          </Field>
        </div>
        <div className="col-md-6">
          <Field label="Client">
            <div className="os-inline">
              <select className="form-select" value={value.clientId} onChange={set("clientId")}>
                <option value="">Assign a client</option>
                {clients.map((client) => (
                  <option key={client.id} value={client.id}>
                    {client.name}
                  </option>
                ))}
              </select>
              <button type="button" className="btn btn-os-ghost" onClick={() => setClientOpen(true)}>
                New
              </button>
            </div>
          </Field>
        </div>
        {page ? (
          <div className="col-12">
            <div className="os-field">
              <span className="os-label" id="property-type-label">Property type</span>
              <div className="os-choice" role="group" aria-labelledby="property-type-label">
                {PROPERTY_TYPES.map((type) => (
                  <button
                    key={type}
                    type="button"
                    className={value.propertyType === type ? "is-on" : ""}
                    onClick={() => choose("propertyType", type)}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="col-md-4">
            <Field label="Property type">
              <select className="form-select" value={value.propertyType} onChange={set("propertyType")}>
                {PROPERTY_TYPES.map((type) => (
                  <option key={type}>{type}</option>
                ))}
              </select>
            </Field>
          </div>
        )}
        <div className="col-md-4">
          <Field label="Configuration">
            <input className="form-control" value={value.configuration} onChange={set("configuration")} placeholder="3 BHK" list="configurations" autoComplete="off" />
            <datalist id="configurations">
              {["1 BHK", "2 BHK", "3 BHK", "4 BHK", "Duplex", "Penthouse", "Villa", "Studio", "Office"].map((item) => (
                <option key={item} value={item} />
              ))}
            </datalist>
          </Field>
        </div>
        <div className="col-md-4">
          <Field label="Area">
            <input className="form-control" value={value.area} onChange={set("area")} placeholder="1,640 sq.ft." autoComplete="off" />
          </Field>
        </div>
        <div className={page ? "col-md-4" : "col-md-6"}>
          <Field label="Location">
            <input className="form-control" value={value.location} onChange={set("location")} placeholder="Bhayli, Vadodara" autoComplete="off" />
          </Field>
        </div>
        {page ? (
          <div className="col-12">
            <div className="os-form-kicker is-split">
              <h3>Studio</h3>
              <p>Who is leading it, and where it sits in the studio.</p>
            </div>
          </div>
        ) : null}
        {page ? (
          <div className="col-12">
            <div className="os-field">
              <span className="os-label" id="project-status-label">Status</span>
              <div className="os-choice" role="group" aria-labelledby="project-status-label">
                {STATUSES.map((status) => (
                  <button
                    key={status}
                    type="button"
                    className={value.status === status ? "is-on" : ""}
                    onClick={() => choose("status", status)}
                  >
                    {status}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="col-md-3">
            <Field label="Status">
              <select className="form-select" value={value.status} onChange={set("status")}>
                {STATUSES.map((status) => (
                  <option key={status}>{status}</option>
                ))}
              </select>
            </Field>
          </div>
        )}
        <div className={page ? "col-md-4" : "col-md-3"}>
          <Field label="Designer">
            <input className="form-control" value={value.designer} onChange={set("designer")} list="designers" autoComplete="off" />
            <datalist id="designers">
              {employees.map((employee) => (
                <option key={employee.id} value={employee.name} />
              ))}
            </datalist>
          </Field>
        </div>
        <div className={page ? "col-md-4" : "col-md-6"}>
          <Field label="Start date">
            <input className="form-control" type="date" value={value.startDate} onChange={set("startDate")} />
          </Field>
        </div>
        <div className={page ? "col-md-4" : "col-md-6"}>
          <Field label="Target handover">
            <input className="form-control" type="date" value={value.targetDate} onChange={set("targetDate")} />
          </Field>
        </div>
        {mode === "edit" ? (
          <>
            <div className="col-md-4">
              <Field label="Quotation number">
                <input className="form-control" value={value.quotationNo} onChange={set("quotationNo")} autoComplete="off" />
              </Field>
            </div>
            <div className="col-md-4">
              <Field label="Quotation date">
                <input className="form-control" type="date" value={value.quotationDate} onChange={set("quotationDate")} />
              </Field>
            </div>
            <div className="col-md-4">
              <Field label="Valid for (days)">
                <input className="form-control" type="number" min="1" value={value.validDays} onChange={set("validDays")} />
              </Field>
            </div>
          </>
        ) : null}
        <div className="col-12">
          <Field label="Design note">
            <textarea className="form-control" rows="3" value={value.notes} onChange={set("notes")} placeholder="Palette, exclusions, what the family cares about" />
          </Field>
        </div>
      </div>
      {clientOpen ? (
        <Modal
          title="New client"
          onClose={() => setClientOpen(false)}
          footer={
            <>
              <button type="button" className="btn btn-os-ghost" onClick={() => setClientOpen(false)}>
                Cancel
              </button>
              <button type="submit" form="new-client-mini" className="btn btn-os">
                Save client
              </button>
            </>
          }
        >
          <form id="new-client-mini" onSubmit={saveClient}>
            {error ? <div className="os-error" role="alert">{error}</div> : null}
            <ClientFields value={draft} onChange={setDraft} />
          </form>
        </Modal>
      ) : null}
    </>
  );
}
