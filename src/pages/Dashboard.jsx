import { Link } from "react-router-dom";
import { useStudio } from "../context/StudioContext";
import { useProjectsView } from "../selectors";
import { PageHeader, StatusBadge } from "../components/ui";
import {
  ACTIVE_STATUSES,
  FEATURED_PROJECT_ID,
  LIVE_STATUSES,
  firstName,
  formatDate,
  formatLongDate,
  greeting,
  inr,
  nextOpenMilestone,
  roomTotal,
} from "../utils";

export default function Dashboard() {
  const { company, payments } = useStudio();
  const rows = useProjectsView();
  const quoteValue = rows.reduce((sum, row) => sum + row.total, 0);
  const collected = rows.reduce((sum, row) => sum + row.received, 0);
  const active = rows.filter((row) => ACTIVE_STATUSES.includes(row.project.status)).length;
  const pending = rows
    .filter((row) => LIVE_STATUSES.includes(row.project.status))
    .reduce((sum, row) => sum + row.outstanding, 0);
  const featured = rows.find((row) => row.project.id === FEATURED_PROJECT_ID) || rows[0];
  const next = featured ? nextOpenMilestone(featured.project, payments) : null;
  const progress = featured?.total ? Math.min(100, Math.round((featured.received / featured.total) * 100)) : 0;
  const activity = [...payments]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 5)
    .map((payment) => {
      const row = rows.find((item) => item.project.id === payment.projectId);
      return { ...payment, client: row?.client?.name, project: row?.project.name };
    });

  const cards = [
    ["bi-buildings", "Total projects", String(rows.length), "On the studio register"],
    ["bi-brush", "Active projects", String(active), "Design, quotation and execution"],
    ["bi-receipt", "Quotations", inr(quoteValue), `${rows.length} proposals`],
    ["bi-wallet2", "Revenue", inr(collected), "Collected to date"],
    ["bi-hourglass-split", "Pending payments", inr(pending), "Still to collect on live work"],
  ];

  return (
    <div>
      <PageHeader
        eyebrow={formatLongDate(new Date())}
        title={`${greeting()}, ${firstName(company.principal)}`}
        lede="Studio desk for STUDIO INSIDE OUT. These figures are sample data for a client meeting, and they move when the quotation changes."
        actions={
          <>
            <Link to="/projects/new" className="btn btn-os-ghost">
              Create a project
            </Link>
            <Link to={`/quotation?project=${FEATURED_PROJECT_ID}`} className="btn btn-os">
              Open Makwana quotation
            </Link>
          </>
        }
      />

      <div className="row row-cols-1 row-cols-sm-2 row-cols-xl-5 g-3 mb-4">
        {cards.map(([icon, label, value, hint], index) => (
          <div className="col" key={label}>
            <article className={`os-stat${index === cards.length - 1 ? " is-alert" : ""}`}>
              <div className="os-stat-icon">
                <i className={`bi ${icon}`} />
              </div>
              <div className="os-eyebrow">{label}</div>
              <div className="os-stat-value">{value}</div>
              <div className="os-stat-hint">{hint}</div>
            </article>
          </div>
        ))}
      </div>

      {featured ? (
        <section className="os-hero">
          <div className="os-hero-grid">
            <div>
              <div className="os-eyebrow">Sample project</div>
              <h2>{featured.project.name}</h2>
              <p className="os-hero-client">
                {featured.client?.name} · {featured.project.location}
              </p>
              <div className="os-hero-meta">
                <StatusBadge status={featured.project.status} />
                <span>{featured.project.configuration}</span>
                <span>{featured.project.area}</span>
                <span>{featured.project.quotationNo}</span>
              </div>
              {next ? (
                <p className="os-hero-next">
                  Next milestone: {next.name} · {formatDate(next.dueDate)} · {inr(next.balance)}
                </p>
              ) : (
                <p className="os-hero-next">All milestones on this project are received.</p>
              )}
              <div className="os-hero-actions">
                <Link to={`/quotation?project=${featured.project.id}`} className="btn btn-os-line">
                  Room-wise scope
                </Link>
                <Link to={`/preview?project=${featured.project.id}`} className="btn btn-os-line">
                  Preview PDF
                </Link>
                <Link to={`/payments?project=${featured.project.id}`} className="btn btn-os-line">
                  Track payments
                </Link>
              </div>
            </div>
            <div className="os-hero-figure">
              <span>Quotation value</span>
              <strong>{inr(featured.total)}</strong>
              <div className="os-progress" aria-hidden="true">
                <span style={{ width: `${progress}%` }} />
              </div>
              <div className="os-hero-split">
                <div>
                  <span>Received</span>
                  <b>{inr(featured.received)}</b>
                </div>
                <div>
                  <span>Outstanding</span>
                  <b>{inr(featured.outstanding)}</b>
                </div>
              </div>
              <em>{progress}% collected</em>
            </div>
          </div>
        </section>
      ) : null}

      <div className="row g-3">
        <div className="col-lg-7">
          <section className="os-card">
            <div className="os-card-head">
              <h2>Project register</h2>
              <Link to="/projects" className="os-link">
                View all
              </Link>
            </div>
            <div className="table-responsive">
              <table className="os-table">
                <thead>
                  <tr>
                    <th>Project</th>
                    <th>Status</th>
                    <th className="num">Quotation</th>
                    <th className="num d-none d-md-table-cell">Outstanding</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.project.id} className={row.project.id === FEATURED_PROJECT_ID ? "is-featured" : ""}>
                      <td>
                        <Link to={`/quotation?project=${row.project.id}`} className="os-link">
                          {row.project.name}
                        </Link>
                        <div className="os-sub">
                          {row.client?.name} · {row.project.location}
                        </div>
                      </td>
                      <td>
                        <StatusBadge status={row.project.status} />
                      </td>
                      <td className="num">{inr(row.total)}</td>
                      <td className="num d-none d-md-table-cell">{inr(row.outstanding)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
        <div className="col-lg-5">
          <section className="os-card mb-3">
            <div className="os-card-head">
              <h2>Makwana rooms</h2>
            </div>
            {featured
              ? featured.project.rooms.map((room) => {
                  const amount = roomTotal(room);
                  const width = featured.total ? (amount / featured.total) * 100 : 0;
                  return (
                    <div className="os-bar-row" key={room.id}>
                      <div className="os-bar-label">
                        <span>{room.name}</span>
                        <span>{inr(amount)}</span>
                      </div>
                      <div className="os-bar">
                        <span style={{ width: `${width}%` }} />
                      </div>
                    </div>
                  );
                })
              : null}
          </section>
          <section className="os-card">
            <div className="os-card-head">
              <h2>Recent collections</h2>
            </div>
            <ul className="os-activity">
              {activity.map((payment) => (
                <li key={payment.id}>
                  <strong>{inr(payment.amount)}</strong>
                  <span>
                    {payment.client} · {payment.note || payment.mode}
                  </span>
                  <em>{formatDate(payment.date)}</em>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
