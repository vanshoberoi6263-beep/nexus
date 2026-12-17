// Tiny user-agent parser — enough for analytics charts, no dependency.
export function parseUA(ua = "") {
  const s = ua.toLowerCase();
  const bot = /bot|crawl|spider|slurp|facebookexternalhit|preview|lighthouse|headless|python-requests|curl|wget|monitor/.test(s);

  let device = "Desktop";
  if (/ipad|tablet|(android(?!.*mobile))/.test(s)) device = "Tablet";
  else if (/mobi|iphone|ipod|android.*mobile|windows phone/.test(s)) device = "Mobile";

  let browser = "Other";
  if (/edg\//.test(s)) browser = "Edge";
  else if (/opr\/|opera/.test(s)) browser = "Opera";
  else if (/samsungbrowser/.test(s)) browser = "Samsung Internet";
  else if (/firefox|fxios/.test(s)) browser = "Firefox";
  else if (/chrome|crios/.test(s)) browser = "Chrome";
  else if (/safari/.test(s)) browser = "Safari";

  let os = "Other";
  if (/windows/.test(s)) os = "Windows";
  else if (/iphone|ipad|ipod/.test(s)) os = "iOS";
  else if (/mac os x|macintosh/.test(s)) os = "macOS";
  else if (/android/.test(s)) os = "Android";
  else if (/linux/.test(s)) os = "Linux";

  return { bot, device, browser, os };
}
