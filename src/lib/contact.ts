// ─────────────────────────────────────────────────────────────
// Centralised Bangladeshi phone-number helpers.
// Single source of truth so the wa.me / tel formatting can never
// drift between the admin list, customer dashboard and the
// floating support widget again.
//
// Bangladesh country code is +880. Local mobiles are 11 digits and
// start with "0" (e.g. 01890047742) -> international 8801890047742.
// ─────────────────────────────────────────────────────────────

/** Normalise any BD number into international digits WITHOUT the "+". */
export function waNum(m: string): string {
  let d = (m || "").replace(/\D/g, "");
  if (d.length === 11 && d.startsWith("0")) d = "880" + d.slice(1); // 0189... -> 880189...
  else if (d.length === 11 && d.startsWith("1")) d = "880" + d; // 189... (missing 0)
  else if (d.length === 10) d = "880" + d; // 1890047742
  // 13 digits already starting with 880 -> leave as-is
  return d;
}

/** Build a wa.me deep link. Returns "#" when the number is empty. */
export function waLink(m: string, text?: string): string {
  const n = waNum(m);
  if (!n) return "#";
  const base = "https://wa.me/" + n;
  return text ? base + "?text=" + encodeURIComponent(text) : base;
}

/** Build a tel: link with a proper +880 prefix. */
export function telLink(m: string): string {
  const n = waNum(m);
  return n ? "tel:+" + n : "#";
}

/** Build an sms: link that opens the phone SMS app. */
export function smsLink(m: string, body?: string): string {
  const n = waNum(m);
  if (!n) return "#";
  const href = "sms:+" + n;
  return body ? href + "?body=" + encodeURIComponent(body) : href;
}

/** Pretty local display: 01890-047742 */
export function fmtBD(m: string): string {
  const d = (m || "").replace(/\D/g, "");
  return d.length === 11 ? d.slice(0, 5) + "-" + d.slice(5) : m || "";
}
