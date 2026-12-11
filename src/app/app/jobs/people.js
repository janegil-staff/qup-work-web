// src/app/app/jobs/people.js
// What the job forms choose from: active customers and the active people in the company.
import { allPages } from "@/lib/office";

export async function formChoices(call) {
  const [customers, { users }] = await Promise.all([allPages(call, "/customers", "customers", { max: 1000 }), call("/users")]);
  return {
    customers: customers.map((c) => ({ id: c.id, name: c.name })),
    // workers first, then the office; only those who can sign in
    people: users
      .filter((u) => u.status === "active")
      .sort((a, b) => (a.role === "worker" ? 0 : 1) - (b.role === "worker" ? 0 : 1) || a.name.localeCompare(b.name, "nb"))
      .map((u) => ({ id: u.id, name: u.name })),
  };
}
