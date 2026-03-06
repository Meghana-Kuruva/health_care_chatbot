// Dynamically resolve the API host based on the browser's current hostname.
// When accessed via localhost → uses localhost
// When accessed via LAN IP (e.g. 192.168.x.x) → uses that same IP
// Note: Backend servers run on HTTP. Modern browsers allow mixed content for private IPs.
const HOST = window.location.hostname;

export const API_BASE = `http://${HOST}:3000`;
export const LLM_BASE = `http://${HOST}:5001`;
