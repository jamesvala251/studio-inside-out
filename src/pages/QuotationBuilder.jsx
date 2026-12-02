import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ProjectFields, validateProject } from "../components/forms";
import { EmptyState, Modal, PageHeader } from "../components/ui";
import { useStudio } from "../context/StudioContext";
import { useProjectsView, useSelectedProject } from "../selectors";
import {
  FEATURED_PROJECT_ID,
  MATERIAL_CATEGORIES,
  UNITS,
  formatQty,
  inr,
  itemAmount,
  roomTotal,
} from "../utils";

const blankItem = () => ({
  description: "",
  spec: "",
  qty: "",
  unit: "Nos",
  rate: "",
  materialId: "",
});

export default function QuotationBuilder() {
  const studio = useStudio();
  const rows = useProjectsView();
  const selected = useSelectedProject();
  const project = selected.project;
  const [roomId, setRoomId] = useState("");
  const [editor, setEditor] = useState(null);
  const [formError, setFormError] = useState("");
  const [roomName, setRoomName] = useState("");
  const [renaming, setRenaming] = useState(null);
  const [details, setDetails] = useState(null);
  const [detailError, setDetailError] = useState("");
  const [pendingDelete, setPendingDelete] = useState(null);

  useEffect(() => {
    if (!project) return;
    if (!project.rooms.some((room) => room.id === roomId)) {
      setRoomId(project.rooms[0]?.id || "");
      setEditor(null);
    }
  }, [project, roomId]);

  const room = project?.rooms.find((item) => item.id === roomId) || null;
  const groupedMaterials = useMemo(
    () =>
      MATERIAL_CATEGORIES.map((category) => ({
        category,
        items: studio.materials.filter((material) => material.category === category),
      })).filter((group) => group.items.length),
    [studio.materials],
  );
  const chosenMaterial = studio.materials.find((material) => material.id === editor?.materialId);

  function openEditor(item) {
    setFormError("");
    setEditor(
      item
        ? { ...item, qty: String(item.qty), rate: String(item.rate) }
        : blankItem(),
    );
  }

  function saveItem(event) {
    event.preventDefault();
    if (!room) return;
    const description = editor.description.trim();
    const qty = Number(editor.qty);
    const rate = Number(editor.rate);
    if (!description) {
      setFormError("Describe the work item.");
      return;
    }
    if (!(qty > 0)) {
      setFormError("Enter a quantity greater than zero.");
      return;
    }
    if (editor.rate === "" || Number.isNaN(rate) || rate < 0) {
      setFormError("Enter a rate of zero or more.");
      return;
    }
    studio.saveItem(project.id, room.id, {
      id: editor.id,
      description,
      spec: editor.spec.trim(),
      qty,
      unit: editor.unit,
      rate,
      materialId: editor.materialId,
    });
    setEditor(null);
  }

  function saveDetails(event) {
    event.preventDefault();
    const message = validateProject(details);
    if (message) {
      setDetailError(message);
      return;
    }
    const { id, rooms, milestones, ...patch } = details;
    studio.patchProject(id, {
      ...patch,
      name: patch.name.trim(),
      location: patch.location.trim(),
      validDays: Number(patch.validDays) || 30,
    });
    setDetails(null);
  }

  if (selected.missing) {
    return (
      <EmptyState
        icon="bi-compass"
        title="That project is not in the demo"
        text="It may have been removed. Restore the sample, or choose another project."
        action={<Link className="btn btn-os" to="/projects">Back to projects</Link>}
      />
    );
  }

  if (!project) {
    return (
      <EmptyState
        icon="bi-pencil-square"
        title="No project to price yet"
        action={<Link className="btn btn-os" to="/projects/new">Create a project</Link>}
      />
    );
  }

  const liveAmount = Math.round((Number(editor?.qty) || 0) * (Number(editor?.rate) || 0));

  return (
    <div>
      <PageHeader
        eyebrow={project.id === FEATURED_PROJECT_ID ? "Sample quotation · ATQ-2026-118" : project.quotationNo}
        title="Quotation builder"
        lede="Amount is quantity × rate. The project total updates the dashboard, the PDF and the outstanding balance."
        actions={
          <>
            <button type="button" className="btn btn-os-ghost" onClick={() => { setDetailError(""); setDetails(project); }}>
              Project details
            </button>
            <Link className="btn btn-os" to={`/preview?project=${project.id}`}>
              Preview PDF
            </Link>
          </>
        }
      />

      <div className="os-card os-selector mb-3">
        <label>
          <span className="os-label">Project</span>
          <select className="form-select" value={project.id} onChange={(event) => selected.select(event.target.value)}>
            {rows.map((row) => (
              <option key={row.project.id} value={row.project.id}>
                {row.project.name} · {row.client?.name || "No client"}
              </option>
            ))}
          </select>
        </label>
        <div className="os-totalstrip">
          <div>
            <span>{room ? room.name : "No room"}</span>
            <strong>{room ? inr(roomTotal(room)) : "—"}</strong>
          </div>
          <div>
            <span>Quotation total</span>
            <strong>{inr(selected.total)}</strong>
          </div>
        </div>
      </div>

      <div className="os-quote-layout">
        <aside className="os-card os-rooms">
          <div className="os-card-head">
            <h2>Rooms</h2>
          </div>
          <div className="os-roomlist">
            {project.rooms.map((item) => (
              <div key={item.id} className={`os-room${item.id === roomId ? " is-active" : ""}`}>
                {renaming === item.id ? (
                  <input
                    className="form-control"
                    autoFocus
                    value={roomName}
                    aria-label="Room name"
                    onChange={(event) => setRoomName(event.target.value)}
                    onBlur={() => {
                      if (roomName.trim()) studio.renameRoom(project.id, item.id, roomName.trim());
                      setRenaming(null);
                    }}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") event.currentTarget.blur();
                      if (event.key === "Escape") setRenaming(null);
                    }}
                  />
                ) : (
                  <button type="button" onClick={() => { setRoomId(item.id); setEditor(null); }}>
                    <span>{item.name}</span>
                    <small>{item.items.length} items</small>
                    <strong>{inr(roomTotal(item))}</strong>
                  </button>
                )}
                <div className="os-room-tools">
                  <button
                    type="button"
                    aria-label={`Rename ${item.name}`}
                    onClick={() => {
                      setRenaming(item.id);
                      setRoomName(item.name);
                    }}
                  >
                    <i className="bi bi-pencil" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${item.name}`}
                    onClick={() => setPendingDelete({ type: "room", room: item })}
                  >
                    <i className="bi bi-trash" />
                  </button>
                </div>
              </div>
            ))}
          </div>
          <form
            className="os-add-room"
            onSubmit={(event) => {
              event.preventDefault();
              if (!roomName.trim() || renaming) return;
              const created = studio.addRoom(project.id, roomName.trim());
              setRoomId(created.id);
              setRoomName("");
              setEditor(blankItem());
            }}
          >
            <input
              className="form-control"
              value={renaming ? "" : roomName}
              onChange={(event) => setRoomName(event.target.value)}
              placeholder="Add a room"
              aria-label="New room name"
              disabled={Boolean(renaming)}
            />
            <button className="btn btn-os" type="submit" disabled={Boolean(renaming)}>
              Add
            </button>
          </form>
        </aside>

        <section className="os-card">
          {!room ? (
            <EmptyState icon="bi-door-open" title="Add a room to start the scope" />
          ) : (
            <>
              <div className="os-card-head">
                <h2>{room.name}</h2>
                <button type="button" className="btn btn-os" onClick={() => openEditor(null)}>
                  <i className="bi bi-plus-lg" /> Add work item
                </button>
              </div>
              {editor ? (
                <form className="os-editor" onSubmit={saveItem}>
                  {formError ? <div className="os-error" role="alert">{formError}</div> : null}
                  <div className="row g-3">
                    <div className="col-12">
                      <label className="os-field">
                        <span className="os-label">Description</span>
                        <input className="form-control" value={editor.description} onChange={(event) => setEditor({ ...editor, description: event.target.value })} placeholder="Floor-to-ceiling wardrobe" />
                      </label>
                    </div>
                    <div className="col-12">
                      <label className="os-field">
                        <span className="os-label">Specification</span>
                        <input className="form-control" value={editor.spec} onChange={(event) => setEditor({ ...editor, spec: event.target.value })} placeholder="BWP carcass, oak laminate, soft-close" />
                      </label>
                    </div>
                    <div className="col-md-6">
                      <label className="os-field">
                        <span className="os-label">Material</span>
                        <select className="form-select" value={editor.materialId} onChange={(event) => setEditor({ ...editor, materialId: event.target.value })}>
                          <option value="">Not linked</option>
                          {groupedMaterials.map((group) => (
                            <optgroup key={group.category} label={group.category}>
                              {group.items.map((material) => (
                                <option key={material.id} value={material.id}>
                                  {material.name}
                                </option>
                              ))}
                            </optgroup>
                          ))}
                        </select>
                        {chosenMaterial ? (
                          <span className="os-help">
                            Reference supply rate {inr(chosenMaterial.rate)} / {chosenMaterial.unit}.{" "}
                            <button
                              type="button"
                              className="os-textbtn"
                              onClick={() =>
                                setEditor({
                                  ...editor,
                                  rate: String(chosenMaterial.rate),
                                  unit: UNITS.includes(chosenMaterial.unit) ? chosenMaterial.unit : editor.unit,
                                })
                              }
                            >
                              Use this rate
                            </button>
                          </span>
                        ) : null}
                      </label>
                    </div>
                    <div className="col-6 col-md-2">
                      <label className="os-field">
                        <span className="os-label">Qty</span>
                        <input className="form-control" type="number" min="0" step="0.01" value={editor.qty} onChange={(event) => setEditor({ ...editor, qty: event.target.value })} />
                      </label>
                    </div>
                    <div className="col-6 col-md-2">
                      <label className="os-field">
                        <span className="os-label">Unit</span>
                        <select className="form-select" value={editor.unit} onChange={(event) => setEditor({ ...editor, unit: event.target.value })}>
                          {UNITS.map((unit) => (
                            <option key={unit}>{unit}</option>
                          ))}
                        </select>
                      </label>
                    </div>
                    <div className="col-md-2">
                      <label className="os-field">
                        <span className="os-label">Rate ₹</span>
                        <input className="form-control" type="number" min="0" step="1" value={editor.rate} onChange={(event) => setEditor({ ...editor, rate: event.target.value })} />
                      </label>
                    </div>
                  </div>
                  <div className="os-editor-foot">
                    <strong>Line amount {inr(liveAmount)}</strong>
                    <div>
                      <button type="button" className="btn btn-os-ghost" onClick={() => setEditor(null)}>
                        Cancel
                      </button>
                      <button type="submit" className="btn btn-os">
                        {editor.id ? "Save changes" : `Add to ${room.name}`}
                      </button>
                    </div>
                  </div>
                </form>
              ) : null}

              {room.items.length === 0 ? (
                <EmptyState icon="bi-plus-square" title={`No work items in ${room.name}`} text="Add a description, quantity, unit and rate." />
              ) : (
                <div className="table-responsive">
                  <table className="os-table">
                    <thead>
                      <tr>
                        <th>Description</th>
                        <th className="d-none d-lg-table-cell">Material</th>
                        <th className="num">Qty</th>
                        <th className="d-none d-md-table-cell">Unit</th>
                        <th className="num">Rate</th>
                        <th className="num">Amount</th>
                        <th />
                      </tr>
                    </thead>
                    <tbody>
                      {room.items.map((item) => {
                        const material = studio.materials.find((entry) => entry.id === item.materialId);
                        return (
                          <tr key={item.id}>
                            <td>
                              <strong>{item.description}</strong>
                              {item.spec ? <div className="os-sub">{item.spec}</div> : null}
                            </td>
                            <td className="d-none d-lg-table-cell">{material?.name || "—"}</td>
                            <td className="num">{formatQty(item.qty)}</td>
                            <td className="d-none d-md-table-cell">{item.unit}</td>
                            <td className="num">{inr(item.rate)}</td>
                            <td className="num">{inr(itemAmount(item))}</td>
                            <td className="num">
                              <div className="os-row-actions">
                                <button type="button" className="os-iconbtn" aria-label="Edit item" onClick={() => openEditor(item)}>
                                  <i className="bi bi-pencil" />
                                </button>
                                <button type="button" className="os-iconbtn danger" aria-label="Delete item" onClick={() => setPendingDelete({ type: "item", item })}>
                                  <i className="bi bi-trash" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                    <tfoot>
                      <tr>
                        <td colSpan={5}>{room.name} total</td>
                        <td className="num">{inr(roomTotal(room))}</td>
                        <td />
                      </tr>
                    </tfoot>
                  </table>
                </div>
              )}
            </>
          )}
        </section>
      </div>

      {details ? (
        <Modal
          wide
          title="Project details"
          onClose={() => setDetails(null)}
          footer={
            <>
              <button type="button" className="btn btn-os-ghost" onClick={() => setDetails(null)}>Cancel</button>
              <button type="submit" form="quote-details" className="btn btn-os">Save details</button>
            </>
          }
        >
          <form id="quote-details" onSubmit={saveDetails}>
            {detailError ? <div className="os-error" role="alert">{detailError}</div> : null}
            <ProjectFields mode="edit" value={details} onChange={setDetails} />
          </form>
        </Modal>
      ) : null}

      {pendingDelete ? (
        <Modal
          title={pendingDelete.type === "room" ? `Remove ${pendingDelete.room.name}?` : "Delete this work item?"}
          onClose={() => setPendingDelete(null)}
          footer={
            <>
              <button type="button" className="btn btn-os-ghost" onClick={() => setPendingDelete(null)}>Cancel</button>
              <button
                type="button"
                className="btn btn-os-danger"
                onClick={() => {
                  if (pendingDelete.type === "room") studio.deleteRoom(project.id, pendingDelete.room.id);
                  else studio.deleteItem(project.id, room.id, pendingDelete.item.id);
                  setPendingDelete(null);
                  setEditor(null);
                }}
              >
                Delete
              </button>
            </>
          }
        >
          <p>
            {pendingDelete.type === "room"
              ? "The room and its work items leave the quotation. The total is recalculated."
              : "The line is removed and the quotation total updates everywhere in the demo."}
          </p>
        </Modal>
      ) : null}
    </div>
  );
}
