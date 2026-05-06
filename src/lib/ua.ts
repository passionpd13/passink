export function detectBrowser(ua: string | null | undefined): string {
  if (!ua) return "Unknown";
  if (/edg\//i.test(ua)) return "Edge";
  if (/opr\/|opera/i.test(ua)) return "Opera";
  if (/whale/i.test(ua)) return "Whale";
  if (/samsungbrowser/i.test(ua)) return "Samsung";
  if (/chrome\//i.test(ua) && !/edg\//i.test(ua)) return "Chrome";
  if (/firefox\//i.test(ua)) return "Firefox";
  if (/safari/i.test(ua) && !/chrome/i.test(ua)) return "Safari";
  return "Other";
}

export function detectOS(ua: string | null | undefined): string {
  if (!ua) return "Unknown";
  if (/iphone|ipad|ipod/i.test(ua)) return "iOS";
  if (/android/i.test(ua)) return "Android";
  if (/windows/i.test(ua)) return "Windows";
  if (/mac os|macintosh/i.test(ua)) return "macOS";
  if (/linux/i.test(ua)) return "Linux";
  return "Other";
}

export function parseRefHost(refer: string | null | undefined): string {
  if (!refer) return "Direct";
  try {
    const u = new URL(refer);
    return u.hostname.replace(/^www\./, "") || "Direct";
  } catch {
    return "Direct";
  }
}
