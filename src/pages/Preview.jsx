import { useState } from "react";
import { Link } from "react-router-dom";
import QuotationDocument from "../components/QuotationDocument";
import { EmptyState, PageHeader, StatusBadge } from "../components/ui";
import { useStudio } from "../context/StudioContext";
import { useProjectsView, useSelectedProject } from "../selectors";
import { downloadFile, quotationPdfFile } from "../shareQuotation";
import { inr } from "../utils";

const WHATSAPP_NUMBER = "919313480008";

function quotationMessage({ company, project, client, total }) {
  return [
    company?.name || "STUDIO INSIDE OUT",
    `Interior quotation ${project.quotationNo}`,
    "",
    client?.name || "Client",
    `${project.name} · ${project.configuration || project.propertyType} · ${project.location}`,
    "",
    `Quotation value: ${inr(total)}`,
    "Exclusive of GST.",
    "",
    `Prepared by ${project.designer || company?.principal || "the studio"}`,
  ].join("\n");
}

export default function Preview() {
  const { company, toast } = useStudio();
  const rows = useProjectsView();
  const selected = useSelectedProject();
  const { project, client, total, missing } = selected;
  const [sharing, setSharing] = useState(false);

  async function shareWhatsApp() {
    const text = quotationMessage({ company, project, client, total });
    const filename = `${project.quotationNo || "quotation"}.pdf`;
    setSharing(true);
    try {
      if (window.atelieros?.shareQuotationPdf) {
        const result = await window.atelieros.shareQuotationPdf({
          phone: WHATSAPP_NUMBER,
          text,
          filename,
        });
        toast(
          result?.attached
            ? "Quotation PDF is attached in WhatsApp for +91 93134 80008. Press send."
            : "WhatsApp is open for +91 93134 80008. Attach the PDF from the folder that opened, then send.",
        );
        return;
      }

      const file = await quotationPdfFile(filename);
      const shareData = { files: [file], text, title: filename };
      if (navigator.canShare?.(shareData)) {
        await navigator.share(shareData);
        return;
      }

      downloadFile(file);
      window.open(
        `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`,
        "_blank",
        "noopener,noreferrer",
      );
      toast("The quotation PDF was saved. Attach that file in the WhatsApp chat, then send.");
    } catch (error) {
      if (error?.name !== "AbortError") toast("Could not attach the quotation PDF");
    } finally {
      setSharing(false);
    }
  }

  if (missing) {
    return (
      <EmptyState
        icon="bi-file-earmark-text"
        title="That quotation is not in the demo"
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
        icon="bi-file-earmark-text"
        title="No quotation to preview"
        action={
          <Link className="btn btn-os" to="/projects/new">
            Create a project
          </Link>
        }
      />
    );
  }

  return (
    <div>
      <div className="no-print">
        <PageHeader
          eyebrow="PDF preview"
          title="Quotation document"
          lede="A multi-page studio quotation: cover, room-wise scope, material specifications, terms, payment schedule and signatures. Print saves it as a PDF from the browser."
          actions={
            <>
              <Link className="btn btn-os-ghost" to={`/quotation?project=${project.id}`}>
                Edit scope
              </Link>
              <button type="button" className="btn btn-whatsapp" onClick={shareWhatsApp} disabled={sharing}>
                <i className="bi bi-whatsapp" /> {sharing ? "Preparing PDF…" : "WhatsApp"}
              </button>
              <button type="button" className="btn btn-os" onClick={() => window.print()}>
                <i className="bi bi-printer" /> Print / Save PDF
              </button>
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
              <span>{client?.name || "Client"}</span>
              <strong>{project.location}</strong>
            </div>
            <div>
              <span>Quotation value</span>
              <strong>{inr(total)}</strong>
            </div>
            <StatusBadge status={project.status} />
          </div>
        </div>
      </div>
      <div className="os-desk">
        <QuotationDocument project={project} client={client} total={total} />
      </div>
    </div>
  );
}
