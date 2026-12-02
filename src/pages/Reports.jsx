import { Link } from "react-router-dom";
import { PageHeader, StatusBadge } from "../components/ui";
import { useStudio } from "../context/StudioContext";
import { useProjectsView } from "../selectors";
import { ACTIVE_STATUSES, STATUSES, formatDate, illustrativeMargin, inr, projectTotal } from "../utils";

export default function Reports() {
  const { payments } = useStudio();
  const rows = useProjectsView();
  const quoteValue = rows.reduce((sum, row) => sum + row.total, 0);
  const collected = rows.reduce((sum, row) => sum + row.received, 0);
  const outstanding = rows.reduce((sum, row) => sum + row.outstanding, 0);
  const live = rows.filter((row) => ACTIVE_STATUSES.includes(row.project.status));
  const liveValue = live.reduce((sum, row) => sum + row.total, 0);
  const margin = illustrativeMargin(quoteValue);
  const maxQuote = Math.max(...rows.map((row) => row.total), 1);
  const statusMax = Math.max(...STATUSES.map((status) => rows.filter((row) => row.project.status === status).length), 1);

  const months = [...payments]
    .sort((a, b) => a.date.localeCompare(b.date))
    .reduce((groups, payment) => {
      const key = payment.date.slice(0, 7);
      const current = groups.find((group) => group.key === key);
      if (current) current.amount += Number(payment.amount) || 0;
      else groups.push({ key, amount: Number(payment.amount) || 0, label: formatDate(`${key}-01`).replace(/^\d+\s/, "") });
      return groups;
    }, []);
  const maxMonth = Math.max(...months.map((month) => month.amount), 1);

  return (
    <div>
      <PageHeader
        eyebrow="Studio view"
        title="Reports"
        lede="Project status, quotation value, collections and a planning margin. The margin is a studio allowance of 28% on quotation value, for the meeting — not a set of accounts."
      />

      <div className="row g-3 mb-4">
        {[
          ["Quoted", inr(quoteValue), `${rows.length} projects`],
          ["Collected", inr(collected), quoteValue ? `${Math.round((collected / quoteValue) * 100)}% of quoted value` : "—"],
          ["Outstanding", inr(outstanding), "Across the register"],
          ["Active book", inr(liveValue), `${live.length} live projects`],
        ].map(([label, value, hint]) => (
          <div className="col-6 col-xl-3" key={label}>
            <article className="os-stat">
              <div className="os-eyebrow">{label}</div>
              <div className="os-stat-value">{value}</div>
              <div className="os-stat-hint">{hint}</div>
            </article>
          </div>
        ))}
      </div>

      <div className="row g-3 mb-3">
        <div className="col-lg-5">
          <section className="os-card h-100">
            <div className="os-card-head">
              <h2>Project status</h2>
            </div>
            <div className="os-pad">
              {STATUSES.map((status) => {
                const count = rows.filter((row) => row.project.status === status).length;
                const value = rows.filter((row) => row.project.status === status).reduce((sum, row) => sum + row.total, 0);
                return (
                  <div className="os-bar-row" key={status}>
                    <div className="os-bar-label">
                      <span>
                        <StatusBadge status={status} /> <em className="os-count-inline">{count}</em>
                      </span>
                      <span>{inr(value)}</span>
                    </div>
                    <div className="os-bar">
                      <span style={{ width: `${(count / statusMax) * 100}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
        <div className="col-lg-7">
          <section className="os-card h-100">
            <div className="os-card-head">
              <h2>Collections by month</h2>
            </div>
            <div className="os-pad">
              {months.map((month) => (
                <div className="os-bar-row" key={month.key}>
                  <div className="os-bar-label">
                    <span>{month.label}</span>
                    <span>{inr(month.amount)}</span>
                  </div>
                  <div className="os-bar">
                    <span style={{ width: `${(month.amount / maxMonth) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      <section className="os-card mb-3">
        <div className="os-card-head">
          <h2>Quotation value</h2>
          <Link to="/projects" className="os-link">
            Open projects
          </Link>
        </div>
        <div className="table-responsive">
          <table className="os-table">
            <thead>
              <tr>
                <th>Project</th>
                <th>Status</th>
                <th className="num">Quotation</th>
                <th className="num d-none d-md-table-cell">Collected</th>
                <th className="num">Outstanding</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.project.id}>
                  <td>
                    <Link className="os-link" to={`/quotation?project=${row.project.id}`}>
                      {row.project.name}
                    </Link>
                    <div className="os-sub">
                      {row.client?.name} · {row.project.location}
                    </div>
                    <div className="os-bar os-bar-slim">
                      <span style={{ width: `${(row.total / maxQuote) * 100}%` }} />
                    </div>
                  </td>
                  <td>
                    <StatusBadge status={row.project.status} />
                  </td>
                  <td className="num">{inr(row.total)}</td>
                  <td className="num d-none d-md-table-cell">{inr(row.received)}</td>
                  <td className="num">{inr(row.outstanding)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="os-card">
        <div className="os-card-head">
          <h2>Profitability overview</h2>
          <span className="os-chip">Planning figure</span>
        </div>
        <div className="os-pad">
          <div className="row g-3">
            <div className="col-md-4">
              <div className="os-eyebrow">Quotation value</div>
              <div className="os-stat-value">{inr(quoteValue)}</div>
            </div>
            <div className="col-md-4">
              <div className="os-eyebrow">Allowance for cost</div>
              <div className="os-stat-value">{inr(margin.cost)}</div>
            </div>
            <div className="col-md-4">
              <div className="os-eyebrow">Studio margin · 28%</div>
              <div className="os-stat-value">{inr(margin.margin)}</div>
            </div>
          </div>
          <p className="os-help mt-3">
            Each project below uses the same 28% planning margin on its current quotation. Changing a rate in the builder changes these figures.{" "}
            {rows
              .map((row) => `${row.project.name} ${inr(illustrativeMargin(projectTotal(row.project)).margin)}`)
              .join(" · ")}
            .
          </p>
        </div>
      </section>
    </div>
  );
}
