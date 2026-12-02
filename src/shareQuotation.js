import html2canvas from "html2canvas";
import { jsPDF } from "jspdf";

const A4_WIDTH = 794;
const A4_HEIGHT = 1123;

export async function quotationPdfFile(filename) {
  const sheets = [...document.querySelectorAll(".quote-doc .sheet")];
  if (!sheets.length) throw new Error("Quotation is not on screen");

  const host = document.createElement("div");
  host.setAttribute("aria-hidden", "true");
  host.style.cssText = `position:fixed;left:0;top:0;width:${A4_WIDTH}px;z-index:-1;pointer-events:none;background:#fffdf8;`;
  document.body.appendChild(host);

  const pdf = new jsPDF({ unit: "px", format: [A4_WIDTH, A4_HEIGHT], compress: true });
  try {
    for (let index = 0; index < sheets.length; index += 1) {
      const clone = sheets[index].cloneNode(true);
      clone.style.width = `${A4_WIDTH}px`;
      clone.style.minHeight = `${A4_HEIGHT}px`;
      clone.style.boxShadow = "none";
      clone.style.margin = "0";
      host.replaceChildren(clone);
      const canvas = await html2canvas(clone, {
        scale: 2,
        backgroundColor: "#fffdf8",
        useCORS: true,
        width: A4_WIDTH,
        height: Math.max(clone.scrollHeight, A4_HEIGHT),
        windowWidth: A4_WIDTH,
      });
      const image = canvas.toDataURL("image/jpeg", 0.92);
      if (index) pdf.addPage([A4_WIDTH, A4_HEIGHT], "portrait");
      const height = Math.min((canvas.height / canvas.width) * A4_WIDTH, A4_HEIGHT);
      pdf.addImage(image, "JPEG", 0, 0, A4_WIDTH, height);
    }
  } finally {
    host.remove();
  }

  return new File([pdf.output("blob")], filename, { type: "application/pdf" });
}

export function downloadFile(file) {
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = file.name;
  link.click();
  URL.revokeObjectURL(url);
}
