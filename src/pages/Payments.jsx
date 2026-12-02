import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { EmptyState, Field, Modal, PageHeader, StatusBadge } from "../components/ui";
import { useStudio } from "../context/StudioContext";
import { useProjectsView, useSelectedProject } from "../selectors";
import { PAYMENT_MODES, formatDate, inr, milestoneRows, nextOpenMilestone, todayISO } from "../utils";

export default function Payments() {
  const { payments, addPayment, deletePayment } = useStudio();
  const rows = useProjectsView();
  const selected = useSelectedProject();
  const { project, client, total, received, outstanding, missing } = selected;
  const [removing, setRemoving] = useState(null);
  const [error, setError] = useState("");

  const milestones = useMemo(() => (project ? milestoneRows(project, payments) : []), [project, payments]);
  const next = project ? nextOpenMilestone(project, payments) : null;
  const history = payments
    .filter((payment) => payment.projectId === project?.id)
    .slice()
    .sort((a, b) => b.date.localeCompare(a.date));

  const [form, setForm] = useState(() => ({
    amount: "",
    date: todayISO(),
    mode: "NEFT",
    reference: "",
    note: "",
    milestoneId: "",
  }));
  const [boundProject, setBoundProject] = useState(project?.id);
  if (project?.id !== boundProject) {
    setBoundProject(project?.id);
    setForm((current) => ({ ...current, milestoneId: "", amount: "" }));
  }

  const milestoneId = form.milestoneId || next?.id || milestones[0]?.id || "";

  function submit(event) {
    event.preventDefault();
    const amount = Number(form.amount);
    if (!(amount > 0)) {
      setError("Enter an amount greater than zero.");
      return;
    }
    if (!form.date) {
      setError("Choose the date the studio received it.");
      return;
    }
    const milestone = milestones.find((item) => item.id === milestoneId);
    addPayment({
      projectId: project.id,
      milestoneId,
      date: form.date,
      amount,
      mode: form.mode,
      reference: form.reference.trim(),
      note: form.note.trim() || milestone?.name || "Collection",
    });
    setForm({ amount: "", date: todayISO(), mode: form.mode, reference: "", note: "", milestoneId: "" });
    setError("");
  }

  if (missing) {
    return (
      <EmptyState
        icon="bi-wallet2"
        title="That project is not in the demo"
        action={
          <Link className="btn btn-os" to="/projects">
            Back to projects
          </Link>
        }
      />
    );
  }

  if (!project) {
    return (
      <EmptyState
        icon="bi-wallet2"
        title="No project to collect against"
        action={
          <Link className="btn btn-os" to="/projects/new">
            Create a project
          </Link>
        }
      />
    );
  }

  const progress = total ? Math.min(100, Math.round((received / total) * 100)) : 0;

  return (
    <div>
      <PageHeader
        eyebrow="Collections"
        title="Payment management"
        lede="Advance, procurement, carpentry and handover. Recording a receipt reduces the outstanding balance on the dashboard and the reports."
        actions={
          <Link className="btn btn-os-ghost" to={`/preview?project=${project.id}`}>
            Open quotation
          </Link>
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
        <div className="os-pay-client">
          <strong>{client?.name || "No client"}</strong>
          <span>{project.location}</span>
        </div>
      </div>

      <div className="row g-3 mb-3">
        {[
          ["Quotation", inr(total)],
          ["Received", inr(received)],
          ["Outstanding", inr(outstanding)],
          ["Collected", `${progress}%`],
        ].map(([label, value]) => (
          <div className="col-6 col-lg-3" key={label}>
            <article className="os-stat">
              <div className="os-eyebrow">{label}</div>
              <div className="os-stat-value">{value}</div>
            </article>
          </div>
        ))}
      </div>

      <div className="os-progress os-progress-lg mb-4" aria-hidden="true">
        <span style={{ width: `${progress}%` }} />
      </div>

      <div className="row g-3">
        <div className="col-lg-7">
          <section className="os-card mb-3">
            <div className="os-card-head">
              <h2>Milestones</h2>
              {next ? <span className="os-sub">Next open · {next.name}</span> : <span className="os-sub">Schedule complete</span>}
            </div>
            <div className="table-responsive">
              <table className="os-table">
                <thead>
                  <tr>
                    <th>Milestone</th>
                    <th className="num">Due</th>
                    <th className="num d-none d-md-table-cell">Received</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {milestones.map((milestone) => (
                    <tr key={milestone.id}>
                      <td>
                        <strong>{milestone.name}</strong>
                        <div className="os-sub">
                          {milestone.percent}% · {formatDate(milestone.dueDate)}
                        </div>
                        <div className="os-bar os-bar-slim" aria-hidden="true">
                          <span style={{ width: `${milestone.expected ? Math.min(100, (milestone.received / milestone.expected) * 100) : 0}%` }} />
                        </div>
                      </td>
                      <td className="num">{inr(milestone.expected)}</td>
                      <td className="num d-none d-md-table-cell">{inr(milestone.received)}</td>
                      <td>
                        <StatusBadge status={milestone.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="os-card">
            <div className="os-card-head">
              <h2>Receipts</h2>
            </div>
            {history.length === 0 ? (
              <EmptyState icon="bi-receipt" title="No receipts yet" text="Record the advance to start the collection trail." />
            ) : (
              <div className="table-responsive">
                <table className="os-table">
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Note</th>
                      <th className="num">Amount</th>
                      <th />
                    </tr>
                  </thead>
                  <tbody>
                    {history.map((payment) => (
                      <tr key={payment.id}>
                        <td>
                          {formatDate(payment.date)}
                          <div className="os-sub">
                            {payment.mode}
                            {payment.reference ? ` · ${payment.reference}` : ""}
                          </div>
                        </td>
                        <td>{payment.note || "Collection"}</td>
                        <td className="num">{inr(payment.amount)}</td>
                        <td className="num">
                          <button type="button" className="os-iconbtn danger" aria-label="Remove receipt" onClick={() => setRemoving(payment)}>
                            <i className="bi bi-trash" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>

        <div className="col-lg-5">
          <section className="os-card">
            <div className="os-card-head">
              <h2>Record a receipt</h2>
            </div>
            <form className="os-pad" onSubmit={submit}>
              {error ? (
                <div className="os-error" role="alert">
                  {error}
                </div>
              ) : null}
              <div className="row g-3">
                <div className="col-12">
                  <Field label="Milestone">
                    <select className="form-select" value={milestoneId} onChange={(event) => setForm({ ...form, milestoneId: event.target.value })}>
                      {milestones.map((milestone) => (
                        <option key={milestone.id} value={milestone.id}>
                          {milestone.name} · balance {inr(milestone.balance)}
                        </option>
                      ))}
                    </select>
                  </Field>
                </div>
                <div className="col-md-6">
                  <Field label="Amount ₹">
                    <input
                      className="form-control"
                      type="number"
                      min="1"
                      step="1"
                      value={form.amount}
                      placeholder={next ? String(next.balance) : ""}
                      onChange={(event) => setForm({ ...form, amount: event.target.value })}
                    />
                  </Field>
                </div>
                <div className="col-md-6">
                  <Field label="Date received">
                    <input className="form-control" type="date" value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} />
                  </Field>
                </div>
                <div className="col-md-6">
                  <Field label="Mode">
                    <select className="form-select" value={form.mode} onChange={(event) => setForm({ ...form, mode: event.target.value })}>
                      {PAYMENT_MODES.map((mode) => (
                        <option key={mode}>{mode}</option>
                      ))}
                    </select>
                  </Field>
                </div>
                <div className="col-md-6">
                  <Field label="Reference">
                    <input className="form-control" value={form.reference} onChange={(event) => setForm({ ...form, reference: event.target.value })} placeholder="UTR or cheque no." />
                  </Field>
                </div>
                <div className="col-12">
                  <Field label="Note">
                    <input className="form-control" value={form.note} onChange={(event) => setForm({ ...form, note: event.target.value })} placeholder="Advance, procurement, variation…" />
                  </Field>
                </div>
              </div>
              <div className="os-form-actions">
                <button type="submit" className="btn btn-os">
                  Record receipt
                </button>
              </div>
              <p className="os-help">This is a studio ledger for the meeting. Nothing is sent to a bank.</p>
            </form>
          </section>
        </div>
      </div>

      {removing ? (
        <Modal
          title="Remove this receipt?"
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
                  deletePayment(removing.id);
                  setRemoving(null);
                }}
              >
                Remove receipt
              </button>
            </>
          }
        >
          <p>
            {inr(removing.amount)} on {formatDate(removing.date)} comes off the received total. The outstanding balance goes back up.
          </p>
        </Modal>
      ) : null}
    </div>
  );
}
