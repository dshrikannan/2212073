// LocalStorage-backed data store
const LINKS_KEY = "__links__"; // { [code]: LinkRecord }

export function loadLinks() {
  try { return JSON.parse(localStorage.getItem(LINKS_KEY) || "{}"); } catch { return {}; }
}
export function saveLinks(map) {
  localStorage.setItem(LINKS_KEY, JSON.stringify(map));
}

export function isValidUrl(str) {
  try { new URL(str); return true; } catch { return false; }
}
export function nowIso() { return new Date().toISOString(); }
export function minutesFromNow(mins) { return new Date(Date.now() + mins * 60000).toISOString(); }

const alphabet = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
function randomCode(len = 6) {
  let out = ""; for (let i = 0; i < len; i++) out += alphabet[Math.floor(Math.random() * alphabet.length)];
  return out;
}
export function generateUniqueCode(existingMap) {
  let attempt = 0;
  while (attempt < 1000) {
    const code = randomCode(6);
    if (!existingMap[code]) return code;
    attempt++;
  }
  throw new Error("Failed to generate unique code");
}

export const DEFAULT_VALID_MIN = 30;
export const CODE_REGEX = /^[A-Za-z0-9_-]{3,20}$/;

export function upsertLink({ code, longUrl, validityMins }) {
  const links = loadLinks();
  if (!code) code = generateUniqueCode(links);
  if (links[code]) throw new Error("Shortcode already in use");

  const createdAt = nowIso();
  const expireAt = minutesFromNow(validityMins ?? DEFAULT_VALID_MIN);
  links[code] = { code, longUrl, createdAt, expireAt, clicks: [] };
  saveLinks(links);
  return links[code];
}

export function findLink(code) {
  return loadLinks()[code];
}
export function updateLink(record) {
  const links = loadLinks();
  links[record.code] = record;
  saveLinks(links);
}

export function isExpired(link) {
  return !link || new Date(link.expireAt).getTime() < Date.now();
}
