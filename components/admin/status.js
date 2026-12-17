// Post status helper shared by the blog list and editor
export function statusOf(p) {
  if (p.status !== "published") return { cls: "draft", label: "Draft" };
  if (p.published_at && new Date(p.published_at) > new Date()) return { cls: "sched", label: "Scheduled" };
  return { cls: "pub", label: "Published" };
}
