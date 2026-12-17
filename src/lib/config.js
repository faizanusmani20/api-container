// Set these in a .env file or in the Vercel project settings (names must start with VITE_).
// VITE_DATA_URL: raw address of the "data" branch, e.g. https://raw.githubusercontent.com/YOUR_USER/YOUR_REPO/data
export const DATA_URL = (import.meta.env.VITE_DATA_URL || "").replace(/\/$/, "");
// VITE_CONTACT_EMAIL: shows a "Report a problem" button on API pages when set
export const CONTACT_EMAIL = import.meta.env.VITE_CONTACT_EMAIL || "";
