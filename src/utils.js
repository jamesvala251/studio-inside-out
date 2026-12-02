export const FEATURED_PROJECT_ID = "PRJ-1042";

export const STATUSES = [
  "Lead",
  "Design",
  "Quotation",
  "In Execution",
  "Handover",
  "Completed",
  "On Hold",
];

export const ACTIVE_STATUSES = ["Design", "Quotation", "In Execution", "Handover"];

export const LIVE_STATUSES = ["In Execution", "Handover", "Completed"];

export const PROPERTY_TYPES = [
  "Apartment",
  "Villa",
  "Penthouse",
  "Row House",
  "Studio",
  "Office",
  "Retail",
];

export const UNITS = ["Nos", "Sq.ft.", "R.ft.", "Set", "Lot", "Sq.m."];

export const MATERIAL_CATEGORIES = [
  "Plywood",
  "Laminate",
  "Hardware",
  "Paint",
  "Electrical",
  "False Ceiling",
  "Stone & Surface",
  "Other",
];

export const ROLES = [
  "Principal Designer",
  "Studio Manager",
  "Project Lead",
  "Senior Designer",
  "Site Supervisor",
  "Accounts",
  "Intern",
];

export const PAYMENT_MODES = ["NEFT", "RTGS", "UPI", "Cheque", "Cash", "Card"];

export const STANDARD_ROOMS = [
  "Entrance",
  "Living Room",
  "Dining",
  "Kitchen",
  "Master Bedroom",
  "Bedroom 2",
  "Bedroom 3",
  "Bathrooms & Passage",
];

export const MARGIN_RATE = 0.28;

export const QUOTATION_TERMS = [
  "This quotation is valid for the period stated on the cover and is exclusive of GST. GST will be charged extra, as applicable.",
  "The commercial schedule is 40% advance on design sign-off, 30% before material procurement, 20% on carpentry installation and 10% on handover.",
  "Site measurements govern final quantities. Variation beyond 5% on a measured item is charged at the quoted rate.",
  "Timber, veneer and stone are natural materials. Grain, tone and veining will vary from the approved sample.",
  "One set of working drawings and one round of minor revisions are included. A change of layout, finish or dimension after sign-off is treated as a variation.",
  "Civil work, plumbing points, electrical points and client-supplied appliances are excluded unless a line item says otherwise.",
  "The working timeline for a full residence is 14 to 16 weeks from receipt of the advance and frozen drawings, subject to site readiness.",
  "Materials procured against the advance are cut to size and are not returnable once ordered.",
  "This document is a studio quotation for discussion and acceptance. It is not a tax invoice.",
];

export function uid(prefix) {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`;
}

export function inr(value) {
  const n = Math.round(Number(value) || 0);
  const sign = n < 0 ? "-" : "";
  return `${sign}₹${Math.abs(n).toLocaleString("en-IN")}`;
}

export function formatQty(value) {
  const n = Number(value) || 0;
  return n.toLocaleString("en-IN", { maximumFractionDigits: 2 });
}

export function parseISODate(iso) {
  if (!iso) return null;
  const [y, m, d] = String(iso).split("-").map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}

export function formatDate(iso) {
  const date = parseISODate(iso);
  if (!date) return "—";
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function formatLongDate(date) {
  return date.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export function todayISO() {
  const date = new Date();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${m}-${d}`;
}

export function addDays(iso, days) {
  const date = parseISODate(iso) || new Date();
  date.setDate(date.getDate() + days);
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${m}-${d}`;
}

export function greeting(date = new Date()) {
  const hour = date.getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export function firstName(full) {
  const clean = String(full || "").trim();
  return clean ? clean.split(/\s+/)[0] : "there";
}

export function itemAmount(item) {
  return Math.round((Number(item?.qty) || 0) * (Number(item?.rate) || 0));
}

export function roomTotal(room) {
  return (room?.items || []).reduce((sum, item) => sum + itemAmount(item), 0);
}

export function projectTotal(project) {
  return (project?.rooms || []).reduce((sum, room) => sum + roomTotal(room), 0);
}

export function projectReceived(projectId, payments) {
  return (payments || [])
    .filter((payment) => payment.projectId === projectId)
    .reduce((sum, payment) => sum + (Number(payment.amount) || 0), 0);
}

export function milestoneRows(project, payments) {
  const total = projectTotal(project);
  const milestones = project?.milestones || [];
  let allocated = 0;
  return milestones.map((milestone, index) => {
    const last = index === milestones.length - 1;
    const raw = last ? total - allocated : Math.round((total * Number(milestone.percent || 0)) / 100);
    const expected = Math.max(0, raw);
    allocated += expected;
    const received = (payments || [])
      .filter((payment) => payment.projectId === project.id && payment.milestoneId === milestone.id)
      .reduce((sum, payment) => sum + (Number(payment.amount) || 0), 0);
    let status = "Pending";
    if (expected > 0 && received >= expected) status = "Received";
    else if (received > 0) status = "Partial";
    return {
      ...milestone,
      expected,
      received,
      balance: Math.max(0, expected - received),
      status,
    };
  });
}

export function nextOpenMilestone(project, payments) {
  return milestoneRows(project, payments).find((row) => row.status !== "Received") || null;
}

export function illustrativeMargin(total) {
  const margin = Math.round((Number(total) || 0) * MARGIN_RATE);
  return { margin, cost: (Number(total) || 0) - margin };
}

export function emptyRooms() {
  return STANDARD_ROOMS.map((name) => ({
    id: uid("RM"),
    name,
    items: [],
  }));
}

export function defaultMilestones(from = todayISO()) {
  return [
    ["Advance on design sign-off", 40, 0],
    ["On material procurement", 30, 30],
    ["On carpentry installation", 20, 75],
    ["On handover", 10, 110],
  ].map(([name, percent, offset]) => ({
    id: uid("MS"),
    name,
    percent,
    dueDate: addDays(from, offset),
  }));
}

export function rupeesInWords(amount) {
  const ones = [
    "",
    "One",
    "Two",
    "Three",
    "Four",
    "Five",
    "Six",
    "Seven",
    "Eight",
    "Nine",
    "Ten",
    "Eleven",
    "Twelve",
    "Thirteen",
    "Fourteen",
    "Fifteen",
    "Sixteen",
    "Seventeen",
    "Eighteen",
    "Nineteen",
  ];
  const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

  const two = (n) => {
    if (n < 20) return ones[n];
    return `${tens[Math.floor(n / 10)]}${n % 10 ? ` ${ones[n % 10]}` : ""}`.trim();
  };
  const three = (n) => {
    const hundred = Math.floor(n / 100);
    const rest = n % 100;
    return [hundred ? `${ones[hundred]} Hundred` : "", rest ? two(rest) : ""].filter(Boolean).join(" ");
  };

  const n = Math.round(Math.abs(Number(amount) || 0));
  if (!n) return "Zero Rupees Only";
  const crore = Math.floor(n / 10000000);
  const lakh = Math.floor((n % 10000000) / 100000);
  const thousand = Math.floor((n % 100000) / 1000);
  const rest = n % 1000;
  const parts = [];
  if (crore) parts.push(`${three(crore)} Crore`);
  if (lakh) parts.push(`${two(lakh)} Lakh`);
  if (thousand) parts.push(`${two(thousand)} Thousand`);
  if (rest) parts.push(three(rest));
  return `${parts.join(" ")} Rupees Only`;
}

export function materialUsage(materialId, projects) {
  const hits = [];
  projects.forEach((project) => {
    project.rooms.forEach((room) => {
      room.items.forEach((item) => {
        if (item.materialId === materialId) {
          hits.push({ project: project.name, room: room.name, item: item.description });
        }
      });
    });
  });
  return hits;
}
