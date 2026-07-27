// Optional Bangla-numeral formatting. Toggled from Settings (localStorage
// "rmf_bn"). Applied via formatters (NOT DOM mutation) so it's safe/stable.

export function bnOn(): boolean {
  try {
    return typeof localStorage !== "undefined" && localStorage.getItem("rmf_bn") === "1";
  } catch {
    return false;
  }
}

export function toBn(s: string): string {
  return s.replace(/[0-9]/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)]);
}

export function taka(n: number): string {
  const s = "৳ " + (Number(n) || 0).toLocaleString();
  return bnOn() ? toBn(s) : s;
}
