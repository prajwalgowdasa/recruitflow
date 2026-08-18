"use client";

import { useState } from "react";
import { updateNotes } from "@/lib/api";
import { getToken } from "@/lib/auth";

interface Props {
  candidateId: string;
  initialNotes: string | null;
  onSaved: (notes: string) => void;
}

export default function NotesEditor({ candidateId, initialNotes, onSaved }: Props) {
  const [notes, setNotes] = useState(initialNotes ?? "");
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isDirty = notes !== (initialNotes ?? "");

  async function handleSave() {
    const token = getToken();
    if (!token) return;
    setSaving(true);
    setError(null);
    try {
      const updated = await updateNotes(token, candidateId, notes);
      onSaved(updated.screening_notes ?? "");
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to save notes");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <div style={{ position: "relative" }}>
        <textarea
          id="screening-notes"
          value={notes}
          onChange={(e) => {
            setNotes(e.target.value);
            setSaved(false);
          }}
          placeholder="Add your screening notes here… candidate strengths, concerns, interview thoughts."
          rows={6}
          style={{
            width: "100%",
            padding: "14px 16px",
            background: "rgba(255,255,255,0.03)",
            border: `1px solid ${isDirty ? "rgba(99,102,241,0.4)" : "rgba(255,255,255,0.06)"}`,
            borderRadius: 12,
            color: "var(--text-primary)",
            fontSize: "0.9rem",
            fontFamily: "inherit",
            lineHeight: 1.7,
            resize: "vertical",
            outline: "none",
            transition: "border-color 0.2s ease",
            minHeight: 140,
          }}
          onFocus={(e) => {
            e.currentTarget.style.borderColor = "rgba(99,102,241,0.5)";
            e.currentTarget.style.boxShadow = "0 0 0 3px rgba(99,102,241,0.1)";
          }}
          onBlur={(e) => {
            e.currentTarget.style.borderColor = isDirty
              ? "rgba(99,102,241,0.4)"
              : "rgba(255,255,255,0.06)";
            e.currentTarget.style.boxShadow = "none";
          }}
        />
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginTop: 12,
          gap: 12,
        }}
      >
        {/* Status */}
        <div>
          {error && (
            <p style={{ color: "#fca5a5", fontSize: "0.82rem", display: "flex", alignItems: "center", gap: 6 }}>
              <span>⚠</span> {error}
            </p>
          )}
          {saved && (
            <p style={{ color: "#6ee7b7", fontSize: "0.82rem", display: "flex", alignItems: "center", gap: 6 }}>
              <span>✓</span> Notes saved!
            </p>
          )}
          {isDirty && !saved && !error && (
            <p style={{ color: "var(--text-muted)", fontSize: "0.82rem" }}>
              Unsaved changes
            </p>
          )}
        </div>

        {/* Save button */}
        <button
          onClick={handleSave}
          disabled={saving || !isDirty}
          className="btn-primary"
          style={{
            padding: "9px 20px",
            fontSize: "0.85rem",
            opacity: !isDirty ? 0.4 : 1,
          }}
        >
          {saving ? (
            <>
              <span
                className="animate-spin"
                style={{
                  display: "inline-block",
                  width: 14,
                  height: 14,
                  border: "2px solid rgba(255,255,255,0.3)",
                  borderTopColor: "white",
                  borderRadius: "50%",
                }}
              />
              Saving…
            </>
          ) : (
            "Save Notes"
          )}
        </button>
      </div>
    </div>
  );
}
