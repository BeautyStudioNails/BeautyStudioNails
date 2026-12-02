// Run LOCALLY, never in the browser and never committed with keys.
//   npm i @supabase/supabase-js
//   SUPABASE_URL=https://xxxx.supabase.co SUPABASE_SERVICE_ROLE_KEY=... node setup-accounts.mjs
// Uses the service-role key from your shell environment only. Creates: (1) the admin invitation, (2) a demo CUSTOMER.
import { createClient } from "@supabase/supabase-js";
import { randomBytes } from "node:crypto";
const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY } = process.env;
if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) { console.error("Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in your shell."); process.exit(1); }
const sb = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false } });
const ADMIN = "admin@beautystudionails.com", DEMO = "demo.customer@beautystudionails.com";

// 1) Admin: invite by email (admin sets their own password), then promote to role 'admin'.
let { data: inv, error: e1 } = await sb.auth.admin.inviteUserByEmail(ADMIN);
if (e1 && !/already/i.test(e1.message)) throw e1;
const { data: list } = await sb.auth.admin.listUsers({ perPage: 1000 });
const adminUser = list.users.find(u => u.email?.toLowerCase() === ADMIN);
if (!adminUser) throw new Error("Admin user not found after invite.");
const { error: e2 } = await sb.from("profiles").update({ role: "admin" }).eq("id", adminUser.id);
if (e2) throw e2;
console.log("Admin ready (invite sent / account exists):", ADMIN);

// 2) Demo customer with a random password, printed once here. Role stays 'customer' (database default).
const password = randomBytes(12).toString("base64url");
const { error: e3 } = await sb.auth.admin.createUser({ email: DEMO, password, email_confirm: true, user_metadata: { full_name: "Demo Customer" } });
if (e3 && !/already/i.test(e3.message)) throw e3;
console.log(e3 ? "Demo customer already exists (password unchanged)." : `Demo customer created:\n  email: ${DEMO}\n  password: ${password}`);
