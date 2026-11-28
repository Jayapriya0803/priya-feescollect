"use client";
import { useState } from "react";

// Big UPI ID box with a Copy button. The ID is also selectable text in case copying is blocked.
export default function CopyUpi({ id }: { id: string }) {
  const [done, setDone] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(id);
    } catch {
      const t = document.createElement("textarea");
      t.value = id; document.body.appendChild(t); t.select(); document.execCommand("copy"); t.remove();
    }
    setDone(true);
    setTimeout(() => setDone(false), 2500);
  };
  return (
    <div style={{ display: "flex", gap: 8, alignItems: "stretch" }}>
      <div style={{ flex: 1, minWidth: 0, border: "2px dashed var(--accent)", borderRadius: 10, padding: "10px 12px",
        fontFamily: "monospace", fontSize: 17, fontWeight: 700, userSelect: "all", overflowWrap: "anywhere" }}>{id}</div>
      <button type="button" className="btn" onClick={copy} style={{ width: "auto", padding: "0 18px", whiteSpace: "nowrap" }}>
        {done ? "✓ Copied" : "Copy"}
      </button>
    </div>
  );
}
