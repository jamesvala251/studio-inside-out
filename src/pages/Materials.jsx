import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { EmptyState, Field, Modal, PageHeader } from "../components/ui";
import { useStudio } from "../context/StudioContext";
import { FEATURED_PROJECT_ID, MATERIAL_CATEGORIES, UNITS, inr, materialUsage } from "../utils";

const blank = () => ({
  category: "Plywood",
  name: "",
  brand: "",
  spec: "",
  finish: "",
  unit: "Sq.ft.",
  rate: "",
  leadTime: "",
  standard: false,
});

export default function Materials() {
  const { materials, projects, addMaterial, updateMaterial, deleteMaterial } = useStudio();
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState("");
  const [removing, setRemoving] = useState(null);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return materials.filter((material) => {
      const categoryOk = category === "All" || material.category === category;
      const text = `${material.name} ${material.brand} ${material.spec} ${material.finish}`.toLowerCase();
      return categoryOk && (!q || text.includes(q));
    });
  }, [materials, category, query]);

  function openNew() {
    setError("");
    setEditing({ ...blank(), id: "" });
  }

  function save(event) {
    event.preventDefault();
    const name = editing.name.trim();
    const rate = Number(editing.rate);
    if (!name) {
      setError("Enter the material name.");
      return;
    }
    if (editing.rate === "" || Number.isNaN(rate) || rate < 0) {
      setError("Enter a reference rate of zero or more.");
      return;
    }
    const payload = {
      ...editing,
      name,
      brand: editing.brand.trim(),
      spec: editing.spec.trim(),
      finish: editing.finish.trim(),
      leadTime: editing.leadTime.trim(),
      rate,
      standard: Boolean(editing.standard),
    };
    if (payload.id) updateMaterial(payload);
    else {
      const { id: _id, ...rest } = payload;
      addMaterial(rest);
    }
    setEditing(null);
  }

  const usage = removing ? materialUsage(removing.id, projects) : [];

  return (
    <div>
      <PageHeader
        eyebrow="Specifications"
        title="Material library"
        lede="Plywood, laminate, hardware, paint, electrical, false ceiling and the other finishes the studio quotes against. Reference rates are supply rates. Installed rates live on the quotation."
        actions={
          <button type="button" className="btn btn-os" onClick={openNew}>
            <i className="bi bi-plus-lg" /> Add material
          </button>
        }
      />

      <div className="os-pills mb-3">
        {["All", ...MATERIAL_CATEGORIES].map((item) => (
          <button key={item} type="button" className={`os-pill${category === item ? " is-on" : ""}`} onClick={() => setCategory(item)}>
            {item}
            <span>{item === "All" ? materials.length : materials.filter((material) => material.category === item).length}</span>
          </button>
        ))}
      </div>

      <section className="os-card">
        <div className="os-card-head">
          <input
            className="form-control os-filter"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search name, brand or finish"
            aria-label="Search materials"
          />
          <Link className="btn btn-os-ghost btn-sm" to={`/quotation?project=${FEATURED_PROJECT_ID}`}>
            Use on Makwana quotation
          </Link>
        </div>
        {visible.length === 0 ? (
          <EmptyState icon="bi-layers" title="No materials in this view" text="Clear the filter, or add a specification." />
        ) : (
          <div className="table-responsive">
            <table className="os-table">
              <thead>
                <tr>
                  <th>Material</th>
                  <th className="d-none d-md-table-cell">Category</th>
                  <th className="d-none d-lg-table-cell">Finish</th>
                  <th className="num">Reference</th>
                  <th className="d-none d-xl-table-cell">Lead time</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {visible.map((material) => (
                  <tr key={material.id}>
                    <td>
                      <button
                        type="button"
                        className="os-link os-textbtn"
                        onClick={() => {
                          setError("");
                          setEditing(material);
                        }}
                      >
                        {material.name}
                      </button>
                      {material.standard ? <span className="os-chip">Standard</span> : null}
                      <div className="os-sub">
                        {material.brand}
                        <span className="d-md-none"> · {material.category}</span>
                      </div>
                    </td>
                    <td className="d-none d-md-table-cell">
                      <span className={`os-swatch cat-${material.category.split(/\s|&/)[0].toLowerCase()}`} />
                      {material.category}
                    </td>
                    <td className="d-none d-lg-table-cell">{material.finish || "—"}</td>
                    <td className="num">
                      {inr(material.rate)}
                      <div className="os-sub">/ {material.unit}</div>
                    </td>
                    <td className="d-none d-xl-table-cell">{material.leadTime || "—"}</td>
                    <td className="num">
                      <div className="os-row-actions">
                        <button
                          type="button"
                          className="os-iconbtn"
                          aria-label={`Edit ${material.name}`}
                          onClick={() => {
                            setError("");
                            setEditing({ ...material, rate: String(material.rate) });
                          }}
                        >
                          <i className="bi bi-pencil" />
                        </button>
                        <button type="button" className="os-iconbtn danger" aria-label={`Delete ${material.name}`} onClick={() => setRemoving(material)}>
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
          title={editing.id ? editing.name : "New material"}
          onClose={() => setEditing(null)}
          footer={
            <>
              <button type="button" className="btn btn-os-ghost" onClick={() => setEditing(null)}>
                Cancel
              </button>
              <button type="submit" form="material-form" className="btn btn-os">
                Save specification
              </button>
            </>
          }
        >
          <form id="material-form" onSubmit={save}>
            {error ? (
              <div className="os-error" role="alert">
                {error}
              </div>
            ) : null}
            <div className="row g-3">
              <div className="col-md-6">
                <Field label="Name">
                  <input className="form-control" value={editing.name} onChange={(event) => setEditing({ ...editing, name: event.target.value })} placeholder="Century Club Prime BWP 19 mm" />
                </Field>
              </div>
              <div className="col-md-6">
                <Field label="Brand">
                  <input className="form-control" value={editing.brand} onChange={(event) => setEditing({ ...editing, brand: event.target.value })} placeholder="Century Ply" />
                </Field>
              </div>
              <div className="col-md-4">
                <Field label="Category">
                  <select className="form-select" value={editing.category} onChange={(event) => setEditing({ ...editing, category: event.target.value })}>
                    {MATERIAL_CATEGORIES.map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>
                </Field>
              </div>
              <div className="col-md-4">
                <Field label="Finish">
                  <input className="form-control" value={editing.finish} onChange={(event) => setEditing({ ...editing, finish: event.target.value })} placeholder="Suede, antique brass, matt" />
                </Field>
              </div>
              <div className="col-md-4">
                <Field label="Lead time">
                  <input className="form-control" value={editing.leadTime} onChange={(event) => setEditing({ ...editing, leadTime: event.target.value })} placeholder="10–14 days" />
                </Field>
              </div>
              <div className="col-md-4">
                <Field label="Unit">
                  <select className="form-select" value={editing.unit} onChange={(event) => setEditing({ ...editing, unit: event.target.value })}>
                    {UNITS.map((unit) => (
                      <option key={unit}>{unit}</option>
                    ))}
                  </select>
                </Field>
              </div>
              <div className="col-md-4">
                <Field label="Reference rate ₹">
                  <input className="form-control" type="number" min="0" step="1" value={editing.rate} onChange={(event) => setEditing({ ...editing, rate: event.target.value })} />
                </Field>
              </div>
              <div className="col-md-4">
                <Field label="On the quotation spec sheet">
                  <label className="os-check">
                    <input type="checkbox" checked={Boolean(editing.standard)} onChange={(event) => setEditing({ ...editing, standard: event.target.checked })} />
                    Studio standard
                  </label>
                </Field>
              </div>
              <div className="col-12">
                <Field label="Specification">
                  <textarea className="form-control" rows="3" value={editing.spec} onChange={(event) => setEditing({ ...editing, spec: event.target.value })} placeholder="Where it is used, thickness, and what it replaces." />
                </Field>
              </div>
            </div>
          </form>
        </Modal>
      ) : null}

      {removing ? (
        <Modal
          title={`Remove ${removing.name}?`}
          onClose={() => setRemoving(null)}
          footer={
            <>
              <button type="button" className="btn btn-os-ghost" onClick={() => setRemoving(null)}>
                Keep it
              </button>
              <button
                type="button"
                className="btn btn-os-danger"
                onClick={() => {
                  deleteMaterial(removing.id);
                  setRemoving(null);
                }}
              >
                Remove material
              </button>
            </>
          }
        >
          <p>Work items that pointed at this specification stay on the quotation, with the material link cleared.</p>
          {usage.length ? (
            <ul className="os-plain">
              {usage.slice(0, 6).map((hit) => (
                <li key={`${hit.project}-${hit.room}-${hit.item}`}>
                  {hit.project} · {hit.room} · {hit.item}
                </li>
              ))}
            </ul>
          ) : (
            <p className="os-help">Nothing in the current quotations uses this item.</p>
          )}
        </Modal>
      ) : null}
    </div>
  );
}
