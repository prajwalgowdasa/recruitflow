"use client";

import { useCallback, useRef, useState } from "react";

interface Props {
  onFile: (file: File) => void;
  disabled?: boolean;
}

export default function UploadDropzone({ onFile, disabled }: Props) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);
      if (disabled) return;
      const file = e.dataTransfer.files[0];
      if (file) onFile(file);
    },
    [onFile, disabled]
  );

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onFile(file);
    e.target.value = "";
  };

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        if (!disabled) setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      onClick={() => !disabled && inputRef.current?.click()}
      style={{
        border: `2px dashed ${isDragging ? "#6366f1" : "rgba(255,255,255,0.1)"}`,
        borderRadius: 20,
        padding: "48px 32px",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 12,
        cursor: disabled ? "not-allowed" : "pointer",
        transition: "all 0.25s ease",
        background: isDragging
          ? "rgba(99,102,241,0.06)"
          : "rgba(255,255,255,0.02)",
        opacity: disabled ? 0.5 : 1,
        boxShadow: isDragging ? "0 0 40px rgba(99,102,241,0.12)" : "none",
        userSelect: "none",
      }}
    >
      {/* Icon */}
      <div
        style={{
          width: 64,
          height: 64,
          borderRadius: 16,
          background: isDragging
            ? "rgba(99,102,241,0.2)"
            : "rgba(99,102,241,0.08)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 28,
          transition: "all 0.25s ease",
          transform: isDragging ? "scale(1.1)" : "scale(1)",
        }}
      >
        📄
      </div>

      <div style={{ textAlign: "center" }}>
        <p
          style={{
            fontWeight: 600,
            fontSize: "1rem",
            color: "var(--text-primary)",
            marginBottom: 4,
          }}
        >
          {isDragging ? "Drop your PDF here" : "Drag & drop a PDF resume"}
        </p>
        <p style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>
          or{" "}
          <span style={{ color: "#6366f1", textDecoration: "underline" }}>
            click to browse
          </span>
        </p>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          marginTop: 4,
        }}
      >
        <span
          className="badge badge-purple"
          style={{ fontSize: "0.75rem" }}
        >
          PDF only
        </span>
        <span
          className="badge badge-blue"
          style={{ fontSize: "0.75rem" }}
        >
          Max 10 MB
        </span>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept=".pdf,application/pdf"
        style={{ display: "none" }}
        onChange={handleChange}
        disabled={disabled}
        aria-label="Upload PDF resume"
      />
    </div>
  );
}
