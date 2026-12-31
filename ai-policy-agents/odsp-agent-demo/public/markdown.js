// Turns the agent's reply into HTML. Everything is escaped first, so nothing
// in a reply can run as code, and only links to Ontario government pages
// become links.
const escapeHtml = (s) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

export function officialLink(raw) {
  try {
    const u = new URL(raw);
    const host = u.hostname;
    const ok = u.protocol === "https:" && !u.username && !u.password && !u.port &&
      ["ontario.ca", "gov.on.ca"].some((d) => host === d || host.endsWith("." + d));
    return ok ? u.href : null;
  } catch { return null; }
}

function inline(text) {
  const links = [];
  const hold = (label, url) => {
    const href = officialLink(url);
    if (!href) return label;
    links.push(`<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(label)}</a>`);
    return `\u0000${links.length - 1}\u0000`;
  };
  const marked = text.replace(/\u0000/g, "")
    .replace(/\[([^\[\]]{1,200})\]\((https?:\/\/[^\s()]{1,500})\)/g, (_, label, url) => hold(label, url))
    .replace(/https:\/\/[^\s<>()\[\]"']{4,500}/g, (url) => {
      const tail = url.match(/[.,;:!?]+$/)?.[0] ?? "";
      return hold(url.slice(0, url.length - tail.length), url.slice(0, url.length - tail.length)) + tail;
    });
  return escapeHtml(marked)
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^*])\*([^*\s][^*]*)\*(?!\*)/g, "$1<em>$2</em>")
    .replace(/\u0000(\d+)\u0000/g, (_, i) => links[Number(i)] ?? "");
}

export function toHtml(markdown) {
  const out = [];
  let para = [], list = null;
  const endPara = () => { if (para.length) out.push(`<p>${para.map(inline).join("<br>")}</p>`); para = []; };
  const endList = () => { if (list) out.push(`<${list.tag}>${list.items.map((i) => `<li>${inline(i)}</li>`).join("")}</${list.tag}>`); list = null; };
  for (const raw of String(markdown).split(/\r?\n/)) {
    const line = raw.trim();
    const bullet = line.match(/^[-*•]\s+(.*)$/), number = line.match(/^\d{1,2}[.)]\s+(.*)$/), head = line.match(/^#{1,6}\s+(.*)$/);
    if (!line || /^-{3,}$/.test(line)) { endPara(); if (!line) continue; endList(); }
    else if (head) { endPara(); endList(); out.push(`<h4>${inline(head[1])}</h4>`); }
    else if (bullet || number) {
      endPara();
      const tag = bullet ? "ul" : "ol";
      if (list?.tag !== tag) { endList(); list = { tag, items: [] }; }
      list.items.push((bullet ?? number)[1]);
    } else { endList(); para.push(line); }
  }
  endPara(); endList();
  return out.join("");
}
