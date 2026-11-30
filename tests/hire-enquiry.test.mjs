import test from "node:test";
import assert from "node:assert/strict";
import { AUDIENCES, buildHireEnquiry } from "../src/lib/hire/enquiry.mjs";

test("audience choices cover students, independent creators, professionals and studios", () => {
  assert.deepEqual(
    AUDIENCES.map((entry) => entry.id),
    ["student", "independent", "working", "studio"]
  );
  assert.match(AUDIENCES.find((entry) => entry.id === "independent").phrase, /self-taught/i);
});

test("hire enquiry prefills WhatsApp and email with the item and audience", () => {
  const enquiry = buildHireEnquiry({
    itemName: "Sony ZV-E10 Ready-to-Shoot Kit",
    audience: "student",
    note: "Shoot in Maseru next week",
  });
  assert.match(enquiry.text, /Sony ZV-E10 Ready-to-Shoot Kit/);
  assert.match(enquiry.text, /student filmmaker/);
  assert.match(enquiry.text, /Maseru next week/);
  assert.match(enquiry.subject, /Equipment enquiry/);
  assert.match(enquiry.whatsappUrl, /^https:\/\/wa\.me\/26662797598\?text=/);
  assert.ok(decodeURIComponent(enquiry.whatsappUrl.split("?text=")[1]).includes("student filmmaker"));
  assert.match(enquiry.emailUrl, /^mailto:oxsnowstudio@gmail\.com\?subject=/);
  assert.ok(decodeURIComponent(enquiry.emailUrl.split("&body=")[1]).includes("How much"));
});

test("an unselected audience never produces a blank or misleading message", () => {
  const enquiry = buildHireEnquiry({ itemName: "Sony ZV-E10", audience: "" });
  assert.match(enquiry.text, /I'm a filmmaker/);
  assert.ok(enquiry.whatsappUrl);
});
