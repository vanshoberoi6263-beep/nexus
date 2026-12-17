import sanitizeHtml from "sanitize-html";

// Rich HTML for blog posts & service pages. Admins can write almost any normal
// HTML (headings, tables, images, embeds, classes, inline styles) but scripts,
// event handlers and javascript: links are always stripped.
const OPTIONS = {
  allowedTags: sanitizeHtml.defaults.allowedTags.concat([
    "img", "figure", "figcaption", "iframe", "video", "source", "audio", "picture",
    "h1", "h2", "h3", "h4", "h5", "h6", "span", "div", "section", "article", "aside",
    "mark", "u", "s", "del", "ins", "sub", "sup", "small", "details", "summary",
    "table", "thead", "tbody", "tfoot", "tr", "th", "td", "caption", "colgroup", "col", "hr", "br",
  ]),
  allowedAttributes: {
    "*": ["class", "id", "style", "title", "align", "data-*", "aria-*", "role"],
    a: ["href", "name", "target", "rel"],
    img: ["src", "srcset", "sizes", "alt", "width", "height", "loading", "decoding"],
    iframe: ["src", "width", "height", "allow", "allowfullscreen", "frameborder", "loading", "referrerpolicy"],
    video: ["src", "controls", "autoplay", "muted", "loop", "playsinline", "poster", "width", "height"],
    audio: ["src", "controls"],
    source: ["src", "type", "srcset", "media"],
    td: ["colspan", "rowspan"],
    th: ["colspan", "rowspan", "scope"],
    col: ["span"],
    ol: ["start", "type"],
  },
  allowedSchemes: ["http", "https", "mailto", "tel"],
  allowedSchemesByTag: { img: ["http", "https", "data"] },
  allowedIframeHostnames: [
    "www.youtube.com", "youtube.com", "www.youtube-nocookie.com", "player.vimeo.com",
    "www.google.com", "maps.google.com", "open.spotify.com", "www.loom.com", "calendly.com",
  ],
  allowProtocolRelative: false,
  transformTags: {
    a: (tag, attribs) => {
      const ext = /^https?:\/\//i.test(attribs.href || "");
      return { tagName: "a", attribs: ext ? { ...attribs, target: "_blank", rel: "noopener noreferrer" } : attribs };
    },
    img: (tag, attribs) => ({ tagName: "img", attribs: { loading: "lazy", decoding: "async", ...attribs } }),
  },
};

export function cleanHtml(html) {
  return sanitizeHtml(String(html || ""), OPTIONS);
}

export function stripHtml(html) {
  return sanitizeHtml(String(html || ""), { allowedTags: [], allowedAttributes: {} }).replace(/\s+/g, " ").trim();
}

export function readingTime(html) {
  const words = stripHtml(html).split(" ").filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

// Adds id="…" to h2/h3 headings and returns a table of contents.
export function withHeadingIds(html) {
  const toc = [];
  const used = new Set();
  const out = String(html || "").replace(/<(h[23])([^>]*)>([\s\S]*?)<\/\1>/gi, (m, tag, attrs, inner) => {
    const text = inner.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&#39;|&apos;/g, "'").trim();
    let id = (attrs.match(/\sid="([^"]+)"/) || [])[1];
    if (!id) {
      const base = slugify(text) || "section";
      id = base;
      let n = 2;
      while (used.has(id)) id = `${base}-${n++}`;
    }
    used.add(id);
    toc.push({ id, text, level: tag.toLowerCase() === "h2" ? 2 : 3 });
    const cleanAttrs = attrs.replace(/\sid="[^"]*"/, "");
    return `<${tag}${cleanAttrs} id="${id}">${inner}</${tag}>`;
  });
  return { html: out, toc };
}

export function slugify(s) {
  return String(s || "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 90);
}

/** Apply admin alt-text overrides ({ src: alt }) to <img> tags. */
export function applyAlts(html, alts) {
  if (!alts || !Object.keys(alts).length) return html;
  const esc = (t) => String(t).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  return String(html || "").replace(/<img\b[^>]*>/gi, (tag) => {
    const src = (tag.match(/\ssrc="([^"]+)"/i) || [])[1];
    if (!src || !(src in alts)) return tag;
    const alt = esc(alts[src]);
    return /\salt="/i.test(tag) ? tag.replace(/\salt="[^"]*"/i, ` alt="${alt}"`) : tag.replace(/<img/i, `<img alt="${alt}"`);
  });
}
