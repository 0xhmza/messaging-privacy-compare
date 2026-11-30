/*
 * Intelligence alliances and notable laws by headquarters country.
 * Information only: none of this changes the security score.
 */
const FIVE_EYES = ["US", "GB", "CA", "AU", "NZ"];
const NINE_EYES = [...FIVE_EYES, "DK", "FR", "NL", "NO"];
const FOURTEEN_EYES = [...NINE_EYES, "DE", "BE", "IT", "ES", "SE"];
/* Often described as cooperating with the Five Eyes; not members. */
const PARTNERS = ["JP", "KR", "IL", "SG"];
const EU = ["AT", "BE", "BG", "HR", "CY", "CZ", "DK", "EE", "FI", "FR", "DE", "GR", "HU", "IE", "IT", "LV", "LT", "LU", "MT", "NL", "PL", "PT", "RO", "SK", "SI", "ES", "SE"];

const TIERS = {
  five:     { label: "5 Eyes",   rank: 5, detail: "Member of the Five Eyes, the closest signals-intelligence sharing alliance." },
  nine:     { label: "9 Eyes",   rank: 4, detail: "Member of the wider Nine Eyes cooperation." },
  fourteen: { label: "14 Eyes",  rank: 3, detail: "Member of the Fourteen Eyes (SIGINT Seniors Europe) cooperation." },
  partner:  { label: "Partner",  rank: 2, detail: "Not a member, but often described as an intelligence partner. A formal sixth member does not exist." },
  outside:  { label: "Outside",  rank: 1, detail: "Not part of the Five, Nine or Fourteen Eyes. Other surveillance laws can still apply." },
  none:     { label: "No HQ",    rank: 0, detail: "No single headquarters country." }
};

const LAWS = {
  US: ["CLOUD Act: US providers can be compelled to produce data they control, wherever it is stored.", "FISA Section 702: surveillance of non-US persons abroad using US providers."],
  GB: ["Investigatory Powers Act: allows technical capability notices to providers."],
  AU: ["Assistance and Access Act 2018: allows requests for technical assistance, including on encrypted services."],
  CN: ["National Intelligence Law and Cybersecurity Law: organisations must assist state intelligence and security work."],
  AE: ["Broad state powers over communications, with limited independent oversight."],
  CH: ["Outside the EU and the Eyes alliances, but Swiss surveillance law and international legal assistance apply."],
  KR: ["Protection of Communications Secrets Act governs lawful interception and records requests."],
  RU: ["SORM and data localisation rules give security services broad access."]
};

function tierOf(iso2) {
  if (!iso2 || iso2 === "XX") return "none";
  if (FIVE_EYES.includes(iso2)) return "five";
  if (NINE_EYES.includes(iso2)) return "nine";
  if (FOURTEEN_EYES.includes(iso2)) return "fourteen";
  if (PARTNERS.includes(iso2)) return "partner";
  return "outside";
}

function lawsFor(iso2) {
  const laws = [...(LAWS[iso2] || [])];
  if (EU.includes(iso2)) laws.push("EU member: GDPR applies, alongside national security laws and EU evidence-sharing rules.");
  return laws;
}
