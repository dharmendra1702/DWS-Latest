import { allRecords } from "@/lib/all-records";
import { NextResponse } from "next/server";
import { auth, unauthorized, readJson, bad, dbError } from "../_util";

const statuses = ["pending", "partial", "paid", "cancelled"];
const textFields = ["client_name", "client_email", "client_phone", "service_type", "package_name",
  "payment_method", "payment_status", "project_url", "notes", "deadline"];

function transactionFields(body, partial) {
  if (!body) return { error: "Invalid transaction." };
  const fields = {};
  for (const field of textFields) {
    if (!(field in body)) continue;
    if (body[field] !== null && typeof body[field] !== "string") return { error: "Invalid transaction field." };
    fields[field] = body[field]?.trim() || "";
  }
  if ((!partial || "client_name" in fields) && !fields.client_name) return { error: "Client name is required." };
  if ("payment_status" in fields && !statuses.includes(fields.payment_status)) return { error: "Invalid payment status." };
  if ("deadline" in fields) {
    if (!fields.deadline) fields.deadline = null;
    else if (!/^\d{4}-\d{2}-\d{2}$/.test(fields.deadline) || !Number.isFinite(Date.parse(fields.deadline)) ||
      new Date(fields.deadline).toISOString().slice(0, 10) !== fields.deadline) return { error: "Invalid deadline." };
  }
  if (fields.project_url && !/^https?:\/\/\S+$/i.test(fields.project_url)) return { error: "Use a full project URL." };
  if (!partial || "amount" in body) {
    if (!["number", "string"].includes(typeof body.amount) || !/^\d{1,8}(\.\d{1,2})?$/.test(String(body.amount))) {
      return { error: "Enter a non-negative amount with at most two decimal places." };
    }
    fields.amount = Number(body.amount);
  }
  if (!Object.keys(fields).length) return { error: "Nothing to update." };
  return { fields };
}

export async function GET(req) {
  const db = await auth();
  if (!db) return unauthorized();
  const status = new URL(req.url).searchParams.get("status");
  const filtered = status && status !== "all";
  if (filtered && !statuses.includes(status)) return bad("Invalid payment status.");
  const { data, error } = await allRecords((options) => {
    const query = db.from("transactions").select("*", options);
    return filtered ? query.eq("payment_status", status) : query;
  });
  return error ? dbError(error) : NextResponse.json(data);
}

export async function POST(req) {
  const db = await auth();
  if (!db) return unauthorized();
  const { fields, error } = transactionFields(await readJson(req), false);
  if (error) return bad(error);
  const invoice_number = `DWS-${Date.now().toString().slice(-6)}`;
  const result = await db.from("transactions").insert([{ ...fields, invoice_number }]).select().single();
  return result.error ? dbError(result.error) : NextResponse.json(result.data);
}

export async function PATCH(req) {
  const db = await auth();
  if (!db) return unauthorized();
  const body = await readJson(req);
  if (!body?.id) return bad("Transaction ID is required");
  const { fields, error } = transactionFields(body, true);
  if (error) return bad(error);
  const result = await db.from("transactions").update(fields).eq("id", body.id).select().maybeSingle();
  if (result.error) return dbError(result.error);
  return result.data ? NextResponse.json(result.data) : bad("Transaction not found", 404);
}

export async function DELETE(req) {
  const db = await auth();
  if (!db) return unauthorized();
  const body = await readJson(req);
  if (!body?.id) return bad("Transaction ID is required");
  const { error } = await db.from("transactions").delete().eq("id", body.id);
  return error ? dbError(error) : NextResponse.json({ ok: true });
}
