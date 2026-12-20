"use client";
import { useEffect, useState } from "react";
import { POLICY_LIMIT, RELEASE_LIMIT, versionFields } from "@/lib/releases";
import { api, Modal, ModalHeader, LoadingState } from "./ui";

const endpoint = "/api/admin/applications/releases";

export default function ReleaseEditor({ app, onClose }) {
  const [details, setDetails] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);
  useEffect(() => {
    let active = true;
    api(endpoint + "?id=" + encodeURIComponent(app.id)).then((result) => {
      if (!active) return;
      if (result.ok) setDetails(result.data);
      else setError(result.error);
    });
    return () => { active = false; };
  }, [app.id]);

  function close() {
    if (!busy && (!dirty || window.confirm("Discard unpublished changes?"))) onClose();
  }
  function update(changes) {
    setDetails({ ...details, ...changes });
    setDirty(true);
    setError("");
  }
  function change(index, key, value) {
    update({ versions: details.versions.map((v, i) => i === index ? { ...v, [key]: value } : v) });
  }
  async function publish(e) {
    e.preventDefault();
    if (busy || !dirty || !window.confirm("Publish these releases and policy texts to public file storage? This replaces the previous file.")) return;
    setBusy(true);
    const result = await api(endpoint, { method: "PUT", body: { id: app.id, details } });
    setBusy(false);
    if (!result.ok) setError(result.error);
    else onClose();
  }
  return (
    <Modal label="Releases and privacy" maxWidth="max-w-2xl" onClose={close}>
      <ModalHeader title={app.name + " · Releases & privacy"} onClose={close} />
      {!details && !error && <LoadingState />}
      {details && (
        <form onSubmit={publish}>
          <fieldset disabled={busy} className="space-y-5 min-w-0">
            <p className="text-sm">Newest release first. The main download still comes from Edit. Published files are public even for a hidden app. Never include private information.</p>
            <button className="btn btn-ghost btn-sm" type="button" disabled={details.versions.length >= RELEASE_LIMIT}
              onClick={() => update({ versions: [{ channel: "Stable" }, ...details.versions] })}>Add release</button>
            {details.versions.map((v, i) => (
              <fieldset key={i} className="min-w-0 border border-line p-4">
                <legend className="px-2 font-semibold">{i ? "Previous release " + i : "Current release"}</legend>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="field-label">Channel
                    <select className="admin-input" value={v.channel} onChange={(e) => change(i, "channel", e.target.value)}>
                      <option>Stable</option><option>Beta</option>
                    </select>
                  </label>
                  <label className="field-label">Release date
                    <input className="admin-input" type="date" value={v.date || ""} onChange={(e) => change(i, "date", e.target.value)} />
                  </label>
                  {versionFields.map(([key, label, limit]) => {
                    const Field = key === "notes" ? "textarea" : "input";
                    return (
                      <label key={key} className={"field-label " + (limit >= 1000 ? "sm:col-span-2" : "")}>{label}
                        <Field className="admin-input" required={key === "version"} maxLength={limit}
                          value={v[key] || ""} onChange={(e) => change(i, key, e.target.value)} />
                      </label>
                    );
                  })}
                </div>
                <button type="button" className="mt-3 text-sm text-bad underline" onClick={() => update({ versions: details.versions.filter((_, j) => j !== i) })}>Remove this release</button>
              </fieldset>
            ))}
            <p className="text-sm">Paste only reviewed, app-specific text. Blank fields stay unpublished.</p>
            {["privacy", "terms"].map((key) => (
              <label className="field-label block" key={key}>{key === "privacy" ? "Privacy policy" : "Terms of use"}
                <textarea rows={6} maxLength={POLICY_LIMIT} className="admin-input" value={details[key]} onChange={(e) => update({ [key]: e.target.value })} />
              </label>
            ))}
            <button className="btn btn-primary disabled:opacity-60" disabled={!dirty || busy}>{busy ? "Publishing…" : "Publish changes"}</button>
          </fieldset>
        </form>
      )}
      {error && <p role="alert" className="mt-3 text-bad">{error}</p>}
    </Modal>
  );
}
