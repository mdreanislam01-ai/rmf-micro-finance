import type { CapacitorConfig } from "@capacitor/cli";

// When APP_URL is set (production / CI), the Android APK acts as a
// secure WebView wrapper around the deployed web app.
// When APP_URL is empty, Capacitor falls back to the bundled `www/` folder.
const serverUrl = process.env.APP_URL || "";

const config: CapacitorConfig = {
  appId: "com.rmf.microfinance",
  appName: "RMF Micro Finance",
  webDir: "www",
  backgroundColor: "#065f46",
  appendUserAgent: "RMFNative/1",
  android: {
    allowMixedContent: false,
  },
  ...(serverUrl
    ? {
        server: {
          url: serverUrl,
          cleartext: false,
          androidScheme: "https",
        },
      }
    : {}),
};

export default config;
