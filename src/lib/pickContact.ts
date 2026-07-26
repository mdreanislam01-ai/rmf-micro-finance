// ─────────────────────────────────────────────────────────────
// Device contact picker.
//
// In the Android APK the browser "Contact Picker" (navigator.contacts)
// does NOT exist inside the Capacitor WebView, so we open the NATIVE
// contact chooser via @calvinckho/capacitor-contact-picker. On a normal
// mobile browser we fall back to the Web Contact Picker API.
//
// Both plugin and @capacitor/core are dynamically imported so the web
// bundle never hard-depends on native code paths.
// ─────────────────────────────────────────────────────────────

export type PickedContact = { name: string; phone: string } | null;

/** Is a native contact chooser available on this device right now? */
export async function contactPickerSupported(): Promise<boolean> {
  try {
    const { Capacitor } = await import("@capacitor/core");
    if (Capacitor.isNativePlatform()) return true;
  } catch {
    /* not native */
  }
  const nav: any = typeof navigator !== "undefined" ? navigator : {};
  return !!(nav.contacts && typeof nav.contacts.select === "function");
}

/**
 * Open the device contact chooser and return the selected name + phone.
 * Returns null when the user cancels. Throws when unsupported / denied.
 */
export async function pickContactFromDevice(): Promise<PickedContact> {
  // 1) Native (Android APK / iOS) → Capacitor plugin
  try {
    const { Capacitor } = await import("@capacitor/core");
    if (Capacitor.isNativePlatform()) {
      const mod: any = await import("@calvinckho/capacitor-contact-picker");
      const ContactPicker = mod.ContactPicker;
      const contact: any = await ContactPicker.open();
      if (!contact) return null; // user cancelled
      const phone =
        (contact.phoneNumbers && contact.phoneNumbers[0] && contact.phoneNumbers[0].phoneNumber) ||
        contact.phoneNumber ||
        "";
      const name =
        contact.displayName ||
        [contact.givenName, contact.familyName].filter(Boolean).join(" ").trim() ||
        "";
      if (!phone) throw new Error("এই কন্টাক্টে কোনো নম্বর নেই।");
      return { name, phone };
    }
  } catch (e: any) {
    // Permission denied or plugin error on native — surface a clear message.
    if (e && /permission|denied|cancel/i.test(String(e?.message || ""))) throw e;
    // otherwise fall through to the web attempt
  }

  // 2) Web fallback (mobile Chrome with the Contact Picker API)
  const nav: any = typeof navigator !== "undefined" ? navigator : {};
  if (nav.contacts && typeof nav.contacts.select === "function") {
    const cs = await nav.contacts.select(["name", "tel"], { multiple: false });
    if (!cs || !cs.length) return null;
    const phone = (cs[0].tel && cs[0].tel[0]) || "";
    const name = (cs[0].name && cs[0].name[0]) || "";
    if (!phone) throw new Error("এই কন্টাক্টে কোনো নম্বর নেই।");
    return { name, phone };
  }

  throw new Error("এই ডিভাইসে কন্টাক্ট পিকার সাপোর্ট নেই।");
}
