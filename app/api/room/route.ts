import { NextResponse } from "next/server";
export const dynamic = "force-dynamic";
const U = process.env.SUPABASE_URL, K = process.env.SUPABASE_KEY;
const g = globalThis as any;
const mem: { notes: any[]; visits: Record<string, number> } = (g.__lr ||= { notes: [], visits: {} });
const sb = (p: string, init: RequestInit & { headers?: Record<string, string> } = {}) =>
  fetch(`${U}/rest/v1/${p}`, { ...init, cache: "no-store", headers: { apikey: K!, Authorization: `Bearer ${K}`, "Content-Type": "application/json", Prefer: "count=exact", ...(init.headers || {}) } });
const clean = (s: unknown) => String(s ?? "").replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 60);
const num = (v: unknown) => Math.min(1, Math.max(0, Number(v) || 0));
const hits: Record<string, number> = {};

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams, path = (q.get("path") || "/").slice(0, 200), count = q.get("visit") !== "0";
  const e = encodeURIComponent(path);
  try {
    if (U && K) {
      if (count) await sb("visits", { method: "POST", body: JSON.stringify({ path }), headers: { Prefer: "return=minimal" } });
      const [n, v] = await Promise.all([sb(`notes?path=eq.${e}&select=text,x,y&order=id.desc&limit=12`), sb(`visits?path=eq.${e}&select=id`, { headers: { Range: "0-0" } })]);
      return NextResponse.json({ notes: await n.json(), visits: Number(v.headers.get("content-range")?.split("/")[1] || 1), db: true });
    }
  } catch {}
  if (count) mem.visits[path] = (mem.visits[path] || 0) + 1;
  return NextResponse.json({ notes: mem.notes.filter((n) => n.path === path).slice(-12), visits: mem.visits[path] || 1, db: false });
}

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for") || "local", now = Date.now();
  if (now - (hits[ip] || 0) < 4000) return NextResponse.json({ error: "slow down" }, { status: 429 });
  hits[ip] = now;
  const b = await req.json().catch(() => ({})), text = clean(b.text), path = String(b.path || "/").slice(0, 200);
  if (!text) return NextResponse.json({ error: "empty" }, { status: 400 });
  const row = { path, text, x: num(b.x), y: num(b.y) };
  try {
    if (U && K) { await sb("notes", { method: "POST", body: JSON.stringify(row), headers: { Prefer: "return=minimal" } }); return NextResponse.json({ ok: true, db: true }); }
  } catch {}
  mem.notes.push(row);
  return NextResponse.json({ ok: true, db: false });
}
