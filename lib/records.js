export function matchesLead(message, search, view) {
  if (view !== "all" && (message.status || "unread") !== view) return false;
  const query = search.trim().toLowerCase();
  return !query || ["name", "email", "phone", "service", "message", "notes"].some((key) =>
    String(message[key] || "").toLowerCase().includes(query));
}

// Explicit, local-only export. JSON retains decimal amounts, timestamps and multiline text.
export function exportRows(name, rows) {
  if (!rows.length || !window.confirm("Download " + rows.length + " private records to this device? Store this file securely.")) return;
  const file = new Blob([JSON.stringify(rows, null, 2)], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = "dws-" + name + "-" + new Date().toISOString().slice(0, 10) + ".json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}
