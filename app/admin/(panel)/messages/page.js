import { redirect } from "next/navigation";

// Old address → Leads
export default function MessagesRedirect() {
  redirect("/admin/leads");
}
