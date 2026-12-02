import BrandLogo from "./BrandLogo";
import { useStudio } from "../context/StudioContext";
import {
  QUOTATION_TERMS,
  addDays,
  formatDate,
  formatQty,
  inr,
  itemAmount,
  milestoneRows,
  roomTotal,
  rupeesInWords,
} from "../utils";

function chunkRooms(rooms) {
  const chunks = [];
  let current = [];
  let weight = 0;
  rooms.forEach((room) => {
    const nextWeight = 2 + room.items.length;
    if (current.length && weight + nextWeight > 12) {
      chunks.push(current);
      current = [];
      weight = 0;
    }
    current.push(room);
    weight += nextWeight;
  });
  if (current.length) chunks.push(current);
  return chunks;
}

function Sheet({ page, count, company, quotationNo, children, cover = false }) {
  return (
    <article className={`sheet${cover ? " cover" : ""}`}>
      <header className="sheet-head">
        <BrandLogo className="sheet-logo" />
        <span>{quotationNo}</span>
      </header>
      <div className="sheet-body">{children}</div>
      <footer className="sheet-foot">
        <span>
          {company.name} · {company.city}
        </span>
        <span>{company.gstin ? `GSTIN ${company.gstin}` : company.website}</span>
        <span>
          Page {page} of {count}
        </span>
      </footer>
    </article>
  );
}

export default function QuotationDocument({ project, client, total }) {
  const { company, materials, payments } = useStudio();
  const materialName = (id) => materials.find((material) => material.id === id)?.name || "";
  const pricedRooms = project.rooms.filter((room) => room.items.length > 0);
  const chunks = chunkRooms(pricedRooms);
  const milestones = milestoneRows(project, payments);
  const validUntil = addDays(project.quotationDate, Number(project.validDays) || 30);
  const standards = materials.filter((material) => material.standard);
  const pages = [
    { type: "cover" },
    { type: "summary" },
    ...chunks.map((rooms) => ({ type: "scope", rooms })),
    { type: "materials" },
    { type: "terms" },
  ];

  return (
    <div className="quote-doc">
      {pages.map((page, index) => {
        const shared = {
          page: index + 1,
          count: pages.length,
          company,
          quotationNo: project.quotationNo,
        };
        if (page.type === "cover") {
          return (
            <Sheet key="cover" {...shared} cover>
              <p className="cover-kicker">Interior quotation</p>
              <h2>{project.name}</h2>
              <p className="cover-client">{client?.name || "Client to be assigned"}</p>
              <p className="cover-loc">
                {project.configuration} · {project.propertyType} · {project.location}
              </p>
              <dl className="cover-meta">
                <div>
                  <dt>Quotation</dt>
                  <dd>{project.quotationNo}</dd>
                </div>
                <div>
                  <dt>Date</dt>
                  <dd>{formatDate(project.quotationDate)}</dd>
                </div>
                <div>
                  <dt>Valid until</dt>
                  <dd>{formatDate(validUntil)}</dd>
                </div>
                <div>
                  <dt>Area</dt>
                  <dd>{project.area || "—"}</dd>
                </div>
                <div>
                  <dt>Prepared by</dt>
                  <dd>{project.designer}</dd>
                </div>
                <div>
                  <dt>Address</dt>
                  <dd>{client?.address || project.location}</dd>
                </div>
              </dl>
              <div className="cover-total">
                <span>Quotation value, exclusive of GST</span>
                <strong>{inr(total)}</strong>
                <em>{rupeesInWords(total)}</em>
              </div>
            </Sheet>
          );
        }
        if (page.type === "summary") {
          return (
            <Sheet key="summary" {...shared}>
              <p className="sheet-kicker">Commercial summary</p>
              <h3>Room-wise value</h3>
              <table className="q-table">
                <thead>
                  <tr>
                    <th>Room</th>
                    <th>Items</th>
                    <th className="num">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {project.rooms.map((room) => (
                    <tr key={room.id}>
                      <td>{room.name}</td>
                      <td>{room.items.length}</td>
                      <td className="num">{inr(roomTotal(room))}</td>
                    </tr>
                  ))}
                  <tr className="grand">
                    <td colSpan={2}>Quotation total</td>
                    <td className="num">{inr(total)}</td>
                  </tr>
                </tbody>
              </table>
              <p className="words">{rupeesInWords(total)}. GST extra as applicable.</p>
              {project.notes ? (
                <div className="note-block">
                  <strong>Design note</strong>
                  <p>{project.notes}</p>
                </div>
              ) : null}
              <div className="note-block">
                <strong>How to read the rates</strong>
                <p>
                  Line rates are installed rates for the described scope, including standard hardware and labour at the Vadodara workshop. They are not the supply-only reference rates in the material library. Loose furniture, sanitary ware and civil work are excluded unless a line says otherwise.
                </p>
              </div>
            </Sheet>
          );
        }
        if (page.type === "scope") {
          return (
            <Sheet key={page.rooms.map((room) => room.id).join("-")} {...shared}>
              <p className="sheet-kicker">Scope of work</p>
              {page.rooms.map((room) => (
                <section key={room.id} className="room-block">
                  <div className="room-block-head">
                    <h3>{room.name}</h3>
                    <span>{inr(roomTotal(room))}</span>
                  </div>
                  <table className="q-table">
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Description</th>
                        <th className="num">Qty</th>
                        <th>Unit</th>
                        <th className="num">Rate</th>
                        <th className="num">Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {room.items.map((item, itemIndex) => (
                        <tr key={item.id}>
                          <td>{itemIndex + 1}</td>
                          <td>
                            <strong>{item.description}</strong>
                            <div className="spec">
                              {[materialName(item.materialId), item.spec].filter(Boolean).join(" · ")}
                            </div>
                          </td>
                          <td className="num">{formatQty(item.qty)}</td>
                          <td>{item.unit}</td>
                          <td className="num">{inr(item.rate)}</td>
                          <td className="num">{inr(itemAmount(item))}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </section>
              ))}
            </Sheet>
          );
        }
        if (page.type === "materials") {
          return (
            <Sheet key="materials" {...shared}>
              <p className="sheet-kicker">Material specification</p>
              <h3>Studio standard, unless a line item differs</h3>
              <table className="q-table">
                <thead>
                  <tr>
                    <th>Category</th>
                    <th>Specification</th>
                    <th>Finish</th>
                    <th className="num">Reference</th>
                  </tr>
                </thead>
                <tbody>
                  {standards.map((material) => (
                    <tr key={material.id}>
                      <td>{material.category}</td>
                      <td>
                        <strong>
                          {material.brand} · {material.name}
                        </strong>
                        <div className="spec">{material.spec}</div>
                      </td>
                      <td>{material.finish}</td>
                      <td className="num">
                        {inr(material.rate)}
                        <div className="spec">{material.unit}</div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="words">
                Reference rates are supply rates for discussion. The quotation total uses the installed line rates in the scope, not a sum of these references.
              </p>
            </Sheet>
          );
        }
        return (
          <Sheet key="terms" {...shared}>
            <p className="sheet-kicker">Terms & acceptance</p>
            <h3>Payment schedule</h3>
            <table className="q-table">
              <thead>
                <tr>
                  <th>Milestone</th>
                  <th className="num">%</th>
                  <th>Due</th>
                  <th className="num">Amount</th>
                </tr>
              </thead>
              <tbody>
                {milestones.map((milestone) => (
                  <tr key={milestone.id}>
                    <td>{milestone.name}</td>
                    <td className="num">{milestone.percent}</td>
                    <td>{formatDate(milestone.dueDate)}</td>
                    <td className="num">{inr(milestone.expected)}</td>
                  </tr>
                ))}
                <tr className="grand">
                  <td colSpan={3}>Quotation total, exclusive of GST</td>
                  <td className="num">{inr(total)}</td>
                </tr>
              </tbody>
            </table>
            <ol className="terms">
              {QUOTATION_TERMS.map((term) => (
                <li key={term}>{term}</li>
              ))}
            </ol>
            <div className="sig-grid">
              <div>
                <span>For {company.name}</span>
                <strong>{company.principal}</strong>
                <em>{company.principalTitle}</em>
                <i>Signature & date</i>
              </div>
              <div>
                <span>Accepted by the client</span>
                <strong>{client?.name || "Client"}</strong>
                <em>I accept the scope, specifications and payment schedule.</em>
                <i>Signature & date</i>
              </div>
            </div>
            <p className="words">Demonstration document prepared for {company.name}. Not a tax invoice.</p>
          </Sheet>
        );
      })}
    </div>
  );
}
