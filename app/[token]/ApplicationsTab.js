"use client";
import { useState, useEffect, useCallback } from "react";
import { Plus, Pencil, Trash2, Smartphone, Upload, X, ArrowLeft, ArrowRight, ExternalLink } from "lucide-react";
import { inspectApk } from "@/lib/apk";
import dynamic from "next/dynamic";
import { createClient } from "@supabase/supabase-js";
import {
  adminFetch, api, LoadingState, EmptyState, ErrorState, Modal, ModalHeader, Switch, FOCUS,
} from "./ui";
import { APP_PLATFORMS, APP_STATUSES } from "@/lib/content";

const ReleaseEditor = dynamic(() => import("./ReleaseEditor"), { loading: () => <LoadingState /> });

/* ── Applications tab ─────────────────────────────────────────────────────────
   Apps you have built. Each one gets a card on /applications and its own page
   at /applications/<address>. Changes appear on the public site within seconds. */

const EMPTY = {
  name: "", slug: "", tagline: "", description: "",
  platform: APP_PLATFORMS[0], status: APP_STATUSES[0],
  icon_url: "", screenshots: [],
  apk_url: "", play_store_url: "", app_store_url: "", website_url: "",
  tags: "", display_order: 0, active: true,
};

/* ── Image upload (shrinks to a crisp WebP, then reuses the Projects upload route) ── */
async function prepareImage(file, maxW) {
  if (!/^image\/(png|jpeg|webp)$/.test(file.type)) return file;
  try {
    const bmp = await createImageBitmap(file);
    const targetW = Math.min(bmp.width, maxW);
    const targetH = Math.max(1, Math.round((bmp.height * targetW) / bmp.width));
    const draw = (src, w, h) => {
      const c = document.createElement("canvas");
      c.width = w; c.height = h;
      const ctx = c.getContext("2d");
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(src, 0, 0, w, h);
      return c;
    };
    let src = bmp, cw = bmp.width, ch = bmp.height;
    while (cw / 2 >= targetW) {
      const nw = Math.round(cw / 2), nh = Math.round(ch / 2);
      src = draw(src, nw, nh); cw = nw; ch = nh;
    }
    const out = draw(src, targetW, targetH);
    const blob = await new Promise((res) => out.toBlob(res, "image/webp", 0.84));
    if (!blob || blob.type !== "image/webp") return file;
    if (blob.size >= file.size && bmp.width <= maxW) return file;
    const base = (file.name.replace(/\.[^.]+$/, "") || "image").slice(0, 40);
    return new File([blob], `${base}.webp`, { type: "image/webp" });
  } catch {
    return file;
  }
}

async function uploadImage(file, maxW) {
  const prepared = await prepareImage(file, maxW);
  const fd = new FormData();
  fd.append("file", prepared);
  try {
    const res = await adminFetch("/api/admin/brands/upload", { method: "POST", body: fd });
    let data = {};
    try { data = await res.json(); } catch {}
    if (!res.ok) {
      return { error: res.status === 401 ? "Your session expired. Reload the page and log in again." : data.error || `Upload failed (HTTP ${res.status})` };
    }
    return { url: data.url };
  } catch {
    return { error: "Could not reach the server. Check your connection." };
  }
}

function UploadButton({ onFiles, busy, multiple = false, accept = "image/png,image/jpeg,image/webp,image/gif", children }) {
  return (
    <label className={`btn btn-ghost btn-sm inline-flex shrink-0 cursor-pointer items-center gap-1.5 focus-within:outline focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-ink ${busy ? "pointer-events-none opacity-60" : ""}`}>
      {busy ? <><span className="spinner" /> Uploading…</> : <><Upload size={13} aria-hidden="true" /> {children}</>}
      <input
        type="file"
        accept={accept}
        multiple={multiple}
        disabled={busy}
        className="sr-only"
        onChange={(e) => {
          const files = [...(e.target.files || [])];
          e.target.value = "";
          if (files.length) onFiles(files);
        }}
      />
    </label>
  );
}

/* APKs are too big for the site's own server, so the browser sends them straight to
   Supabase Storage using a one-time upload link that the server hands out. */
async function uploadApk(file, label) {
  let sha256;
  try {
    sha256 = await inspectApk(file);
  } catch (error) {
    return { error: error.message || "Could not inspect this file." };
  }
  const r = await api("/api/admin/applications/apk-upload", {
    method: "POST",
    body: { filename: file.name, size: file.size, label, sha256 },
  });
  if (!r.ok) return { error: r.error };
  try {
    const sb = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { error } = await sb.storage
      .from(r.data.bucket)
      .uploadToSignedUrl(r.data.path, r.data.token, file, { contentType: "application/vnd.android.package-archive" });
    if (error) return { error: error.message || "Upload failed." };
    return { url: r.data.publicUrl };
  } catch {
    return { error: "Upload failed. Check your connection and try again." };
  }
}

function ApkField({ value, onChange, label, busy, setBusy }) {
  const [err, setErr] = useState("");
  const [note, setNote] = useState("");
  const pick = async (files) => {
    const file = files[0];
    if (!file || busy) return;
    setErr(""); setNote("");
    if (!/\.apk$/i.test(file.name)) { setErr("Please choose a file that ends in .apk."); return; }
    if (file.size > 50 * 1024 * 1024) {
      setErr(`That file is ${(file.size / 1048576).toFixed(0)} MB, over the 50 MB upload limit. Host it elsewhere (for example a GitHub release) and paste the link above.`);
      return;
    }
    setBusy(true);
    const r = await uploadApk(file, label);
    setBusy(false);
    if (r.error) { setErr(r.error); return; }
    onChange(r.url);
    setNote(`Uploaded ${file.name} (${(file.size / 1048576).toFixed(1)} MB). Save the app to publish it.`);
  };
  return (
    <div>
      <label htmlFor="app-apk" className="field-label">Android APK (direct download)</label>
      <div className="flex gap-2">
        <input id="app-apk" disabled={busy} type="url" className="admin-input" maxLength={1000} placeholder="Upload an .apk, or paste a download link"
               value={value} onChange={(e) => { setNote(""); onChange(e.target.value); }} />
        <UploadButton onFiles={pick} busy={busy} accept="*/*">Upload APK</UploadButton>
      </div>
      <p className="mt-1.5 text-xs text-mute">
        Upload up to 50 MB here. For a bigger file, host it elsewhere (for example a GitHub release) and paste the link.
        {busy && " Uploading… keep this window open."}
      </p>
      {note && <p className="mt-1.5 text-xs text-ok" role="status">{note}</p>}
      {err && <p className="mt-1.5 text-xs text-bad" role="alert">{err}</p>}
      {value && (
        <button disabled={busy} type="button" onClick={() => { setNote(""); onChange(""); }}
                className={`mt-1.5 text-xs text-bad underline ${FOCUS}`}>Remove APK link</button>
      )}
    </div>
  );
}

function IconField({ value, onChange }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const pick = async (files) => {
    setBusy(true); setErr("");
    const r = await uploadImage(files[0], 384);
    setBusy(false);
    if (r.error) setErr(r.error); else onChange(r.url);
  };
  return (
    <div>
      <label htmlFor="app-icon" className="field-label">App icon</label>
      <div className="flex gap-2">
        <input id="app-icon" className="admin-input" maxLength={1000} placeholder="Paste an image link, or upload"
               value={value} onChange={(e) => onChange(e.target.value)} />
        <UploadButton onFiles={pick} busy={busy}>Upload</UploadButton>
      </div>
      <p className="mt-1.5 text-xs text-mute">Square image works best. It is shrunk automatically.</p>
      {err && <p className="mt-1.5 text-xs text-bad" role="alert">{err}</p>}
      {value && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={value} alt="" className="mt-2 h-16 w-16 rounded-[14px] border border-line object-cover"
             onError={(e) => { e.currentTarget.style.display = "none"; }} onLoad={(e) => { e.currentTarget.style.display = ""; }} />
      )}
    </div>
  );
}

const MAX_SHOTS = 10;

function ScreenshotsField({ value, onChange, landscape = false }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const add = async (files) => {
    setBusy(true); setErr("");
    const room = MAX_SHOTS - value.length;
    const urls = [];
    for (const f of files.slice(0, Math.max(0, room))) {
      const r = await uploadImage(f, landscape ? 1400 : 800); // phone shots show ~250px wide
      if (r.error) { setErr(r.error); break; }
      urls.push(r.url);
    }
    setBusy(false);
    if (urls.length) onChange([...value, ...urls]);
  };
  const move = (i, d) => {
    const j = i + d;
    if (j < 0 || j >= value.length) return;
    const next = [...value];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  const remove = (i) => onChange(value.filter((_, k) => k !== i));

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <span className="field-label !mb-0">Screenshots ({value.length}/{MAX_SHOTS})</span>
        {value.length < MAX_SHOTS && <UploadButton onFiles={add} busy={busy} multiple>Add screenshots</UploadButton>}
      </div>
      <p className="mt-1.5 text-xs text-mute">Shown in this order on the app page. Phone screenshots look best.</p>
      {err && <p className="mt-1.5 text-xs text-bad" role="alert">{err}</p>}
      {value.length > 0 && (
        <ul className="mt-3 grid grid-cols-3 gap-3 sm:grid-cols-4">
          {value.map((src, i) => (
            <li key={src} className="relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt={`Screenshot ${i + 1}`} className="aspect-[9/16] w-full rounded border border-line bg-sand object-cover" />
              <div className="mt-1.5 flex items-center justify-between gap-1">
                <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move screenshot ${i + 1} earlier`}
                        className={`rounded p-1 text-mute hover:bg-sand hover:text-ink disabled:opacity-30 ${FOCUS}`}>
                  <ArrowLeft size={13} aria-hidden="true" />
                </button>
                <button type="button" onClick={() => remove(i)} aria-label={`Remove screenshot ${i + 1}`}
                        className={`rounded p-1 text-bad hover:bg-sand ${FOCUS}`}>
                  <X size={13} aria-hidden="true" />
                </button>
                <button type="button" onClick={() => move(i, 1)} disabled={i === value.length - 1} aria-label={`Move screenshot ${i + 1} later`}
                        className={`rounded p-1 text-mute hover:bg-sand hover:text-ink disabled:opacity-30 ${FOCUS}`}>
                  <ArrowRight size={13} aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function ApplicationsTab() {
  const [releaseApp, setReleaseApp] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(null); // null | "new" | application
  const [form, setForm] = useState(EMPTY);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveErr, setSaveErr] = useState("");
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async () => {
    setLoading(true); setError("");
    const r = await api("/api/admin/applications");
    if (r.ok) setItems(Array.isArray(r.data) ? r.data : []);
    else setError(r.error);
    setLoading(false);
  }, []);
  useEffect(() => { load(); }, [load]);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const openNew = () => { setForm({ ...EMPTY, display_order: items.length + 1 }); setSaveErr(""); setEditing("new"); };
  const openEdit = (a) => {
    setForm({
      name: a.name || "", slug: a.slug || "", tagline: a.tagline || "", description: a.description || "",
      platform: a.platform || APP_PLATFORMS[0], status: a.status || APP_STATUSES[0],
      icon_url: a.icon_url || "", screenshots: Array.isArray(a.screenshots) ? a.screenshots : [],
      apk_url: a.apk_url || "", play_store_url: a.play_store_url || "", app_store_url: a.app_store_url || "", website_url: a.website_url || "",
      tags: a.tags || "", display_order: a.display_order ?? 0, active: a.active !== false,
    });
    setSaveErr(""); setEditing(a);
  };
  const close = () => { if (uploading || saving) return; setEditing(null); setSaveErr(""); };

  const save = async (e) => {
    e.preventDefault();
    if (saving || uploading) return;
    setSaving(true); setSaveErr("");
    const body = { ...form, display_order: Number(form.display_order) || 0 };
    const isNew = editing === "new";
    const r = await api("/api/admin/applications", { method: isNew ? "POST" : "PATCH", body: isNew ? body : { ...body, id: editing.id } });
    setSaving(false);
    if (!r.ok) { setSaveErr(r.error); return; }
    close(); load();
  };

  const toggleActive = async (a) => {
    setBusyId(a.id);
    const r = await api("/api/admin/applications", { method: "PATCH", body: { id: a.id, active: !a.active } });
    setBusyId(null);
    if (!r.ok) setError(r.error); else load();
  };

  const remove = async (a) => {
    if (!confirm(`Delete "${a.name}"? Its card and its page are removed. This cannot be undone.`)) return;
    setBusyId(a.id);
    const r = await api("/api/admin/applications", { method: "DELETE", body: { id: a.id } });
    setBusyId(null);
    if (!r.ok) setError(r.error); else load();
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div>
          <p className="text-sm text-mute">{items.length} applications</p>
          <p className="text-xs text-mute mt-0.5">Changes appear on the public Applications page within seconds.</p>
        </div>
        <button onClick={openNew} className={`btn btn-primary btn-sm inline-flex items-center gap-1.5 ${FOCUS}`}>
          <Plus size={14} aria-hidden="true" /> Add Application
        </button>
      </div>

      {releaseApp && <ReleaseEditor app={releaseApp} onClose={() => setReleaseApp(null)} />}
      {editing && (
        <Modal onClose={close} maxWidth="max-w-2xl" label={editing === "new" ? "Add application" : "Edit application"}>
          <ModalHeader title={editing === "new" ? "Add Application" : "Edit Application"} onClose={close} />
          <form onSubmit={save} className="space-y-3">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="app-name" className="field-label">Name *</label>
                <input id="app-name" className="admin-input" required maxLength={120} placeholder="e.g. Lipi" value={form.name}
                       onChange={(e) => set("name", e.target.value)} />
              </div>
              <div>
                <label htmlFor="app-slug" className="field-label">Page address</label>
                <input id="app-slug" className="admin-input" maxLength={120} placeholder="lipi" value={form.slug}
                       onChange={(e) => set("slug", e.target.value)} />
                <p className="mt-1 text-xs text-mute">/applications/{form.slug.trim() || "name"} — leave empty to use the name.</p>
              </div>
            </div>
            <div>
              <label htmlFor="app-tagline" className="field-label">One-line tagline</label>
              <input id="app-tagline" className="admin-input" maxLength={200} placeholder="What it does, in one sentence"
                     value={form.tagline} onChange={(e) => set("tagline", e.target.value)} />
            </div>
            <div>
              <label htmlFor="app-desc" className="field-label">About this app</label>
              <textarea id="app-desc" rows={6} maxLength={6000} className="admin-input" value={form.description}
                        onChange={(e) => set("description", e.target.value)} />
              <p className="mt-1 text-xs text-mute">Leave a blank line between paragraphs.</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="app-platform" className="field-label">Platform</label>
                <select id="app-platform" className="admin-input" value={form.platform} onChange={(e) => set("platform", e.target.value)}>
                  {APP_PLATFORMS.map((p) => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="app-status" className="field-label">Status</label>
                <select id="app-status" className="admin-input" value={form.status} onChange={(e) => set("status", e.target.value)}>
                  {APP_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>

            <IconField value={form.icon_url} onChange={(v) => set("icon_url", v)} />
            <ScreenshotsField value={form.screenshots} onChange={(v) => set("screenshots", v)} landscape={form.platform === "Web" || form.platform === "Desktop"} />

            <ApkField busy={uploading} setBusy={setUploading} value={form.apk_url} onChange={(v) => set("apk_url", v)} label={form.slug.trim() || form.name.trim()} />
            <div>
              <label htmlFor="app-play" className="field-label">Google Play link</label>
              <input id="app-play" type="url" className="admin-input" maxLength={1000} placeholder="https://play.google.com/store/apps/details?id=…"
                     value={form.play_store_url} onChange={(e) => set("play_store_url", e.target.value)} />
            </div>
            <div>
              <label htmlFor="app-ios" className="field-label">App Store link</label>
              <input id="app-ios" type="url" className="admin-input" maxLength={1000} placeholder="https://apps.apple.com/…"
                     value={form.app_store_url} onChange={(e) => set("app_store_url", e.target.value)} />
            </div>
            <div>
              <label htmlFor="app-web" className="field-label">Website or web app link</label>
              <input id="app-web" type="url" className="admin-input" maxLength={1000} placeholder="https://…"
                     value={form.website_url} onChange={(e) => set("website_url", e.target.value)} />
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="app-tags" className="field-label">Built with (comma separated)</label>
                <input id="app-tags" className="admin-input" maxLength={300} placeholder="Flutter, Firebase" value={form.tags}
                       onChange={(e) => set("tags", e.target.value)} />
              </div>
              <div>
                <label htmlFor="app-order" className="field-label">Display order</label>
                <input id="app-order" type="number" className="admin-input" value={form.display_order}
                       onChange={(e) => set("display_order", e.target.value)} />
              </div>
            </div>
            <div className="pt-1">
              <Switch label="Active (visible on the site)" checked={form.active} onChange={(v) => set("active", v)} />
            </div>
            {saveErr && <p className="text-bad text-sm bg-sand px-3 py-2 rounded-lg" role="alert">{saveErr}</p>}
            <div className="flex gap-3 pt-1">
              <button type="submit" disabled={saving || uploading}
                      className={`btn btn-primary flex-1 disabled:opacity-60 flex items-center justify-center gap-2 ${FOCUS}`}>
                {saving ? <><span className="spinner" /> Saving…</> : "Save"}
              </button>
              <button type="button" onClick={close} className={`btn btn-ghost flex-1 ${FOCUS}`}>Cancel</button>
            </div>
          </form>
        </Modal>
      )}

      {error && !loading && items.length > 0 && <p className="text-bad text-sm mb-4" role="alert">{error}</p>}

      {loading ? <LoadingState /> : error && items.length === 0 ? (
        <ErrorState title="Could not load applications" error={error} onRetry={load} />
      ) : items.length === 0 ? (
        <EmptyState icon={Smartphone} text="No applications yet. Add your first one; it appears on the Applications page of the site." />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((a) => (
            <div key={a.id} className="card p-5 flex flex-col" style={{ opacity: a.active ? 1 : 0.6 }}>
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex min-w-0 items-center gap-3">
                  {a.icon_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={a.icon_url} alt="" className="h-12 w-12 shrink-0 rounded-[12px] border border-line object-cover" />
                  ) : (
                    <span className="icon-tile shrink-0"><Smartphone size={16} aria-hidden="true" /></span>
                  )}
                  <div className="min-w-0">
                    <p className="font-display text-2xl text-ink truncate">{a.name}</p>
                    <p className="text-xs text-mute truncate">{a.platform} · {a.status}</p>
                  </div>
                </div>
                <button onClick={() => toggleActive(a)} disabled={busyId === a.id}
                        aria-label={`${a.active ? "Hide" : "Show"} ${a.name}`}
                        className={`badge ${a.active ? "badge-paid" : "badge-cancelled"} ${FOCUS}`}>
                  {a.active ? "Live" : "Hidden"}
                </button>
              </div>
              {a.tagline && <p className="text-xs text-mute line-clamp-2">{a.tagline}</p>}
              <p className="text-xs text-mute mt-2 mb-4">{(a.screenshots || []).length} screenshots</p>
              <button type="button" className="btn btn-ghost btn-sm mb-3 mt-auto" onClick={() => setReleaseApp(a)}>Releases &amp; privacy</button>
              <div className="flex flex-wrap gap-2">
                <button onClick={() => openEdit(a)}
                        className={`btn btn-ghost btn-sm flex-1 inline-flex items-center justify-center gap-1 ${FOCUS}`}>
                  <Pencil size={12} aria-hidden="true" /> Edit
                </button>
                {a.active && (
                  <a href={`/applications/${a.slug}`} target="_blank" rel="noopener noreferrer" aria-label={`View ${a.name} on the site`}
                     className={`btn btn-ghost btn-sm inline-flex items-center justify-center gap-1 ${FOCUS}`}>
                    <ExternalLink size={12} aria-hidden="true" /> View
                  </a>
                )}
                <button onClick={() => remove(a)} disabled={busyId === a.id} aria-label={`Delete ${a.name}`}
                        className={`btn btn-ghost btn-sm inline-flex items-center justify-center gap-1 text-bad ${FOCUS}`}>
                  <Trash2 size={12} aria-hidden="true" /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
