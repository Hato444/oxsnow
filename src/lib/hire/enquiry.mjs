import { site } from "../site.js";

export const AUDIENCES = [
  { id: "student", label: "Student", phrase: "a student filmmaker" },
  { id: "independent", label: "Independent creator", phrase: "an independent, self-taught filmmaker" },
  { id: "working", label: "Working professional", phrase: "a working professional" },
  { id: "studio", label: "Production house / brand", phrase: "a production house or brand" },
];

export function buildHireEnquiry({ itemName = "", audience = "", note = "" } = {}) {
  const selected = AUDIENCES.find((entry) => entry.id === audience || entry.label === audience);
  const phrase = selected ? selected.phrase : "a filmmaker";
  const name = String(itemName || "the equipment").trim().slice(0, 160) || "the equipment";
  const extra = String(note || "").trim().slice(0, 500);
  const text =
    `Hi Oxsnow Studio, I want ${name}. How much is it for a day, and is it available? ` +
    `I'm ${phrase}.${extra ? `\n\nA little more: ${extra}` : ""}\n\nPlease let me know the details. Thanks!`;
  const subject = `Equipment enquiry — ${name}`;
  const digits = String(site.phone || "").replace(/\D/g, "");
  return {
    text,
    subject,
    whatsappUrl: digits ? `https://wa.me/${digits}?text=${encodeURIComponent(text)}` : "",
    emailUrl: `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`,
  };
}
