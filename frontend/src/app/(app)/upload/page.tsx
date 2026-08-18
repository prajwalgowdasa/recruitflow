"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { uploadResume, Candidate, ApiError } from "@/lib/api";
import { getToken } from "@/lib/auth";
import UploadDropzone from "@/components/UploadDropzone";

type UploadState = "idle" | "uploading" | "success" | "error";

function ExtractedPreview({ candidate }: { candidate: Candidate }) {
  return (
    <div
      style={{
        background: "rgba(16,185,129,0.05)",
        border: "1px solid rgba(16,185,129,0.2)",
        borderRadius: 16,
        padding: 24,
        animation: "fadeIn 0.4s ease",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          marginBottom: 20,
          paddingBottom: 16,
          borderBottom: "1px solid rgba(255,255,255,0.05)",
        }}
      >
        <div
          style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            background: "rgba(16,185,129,0.2)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 18,
          }}
        >
          ✅
        </div>
        <div>
          <p style={{ fontWeight: 700, color: "#6ee7b7", fontSize: "0.95rem" }}>
            Extraction complete
          </p>
          <p style={{ color: "var(--text-muted)", fontSize: "0.8rem" }}>
            {candidate.original_filename}
          </p>
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
          gap: 16,
        }}
      >
        <InfoField label="Name" value={candidate.name} />
        <InfoField label="Email" value={candidate.email} />
        {candidate.phone && <InfoField label="Phone" value={candidate.phone} />}
      </div>

      {candidate.summary && (
        <div style={{ marginTop: 16 }}>
          <p className="label">Summary</p>
          <p
            style={{
              color: "var(--text-secondary)",
              fontSize: "0.88rem",
              lineHeight: 1.7,
              background: "rgba(255,255,255,0.03)",
              padding: "12px 14px",
              borderRadius: 8,
            }}
          >
            {candidate.summary}
          </p>
        </div>
      )}

      {candidate.skill_set.length > 0 && (
        <div style={{ marginTop: 16 }}>
          <p className="label">Skills</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 6 }}>
            {candidate.skill_set.map((skill) => (
              <span key={skill} className="badge badge-purple">
                {skill}
              </span>
            ))}
          </div>
        </div>
      )}

      {candidate.education.length > 0 && (
        <div style={{ marginTop: 16 }}>
          <p className="label">Education</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 6 }}>
            {candidate.education.map((edu, i) => (
              <div
                key={i}
                style={{
                  padding: "10px 14px",
                  background: "rgba(255,255,255,0.03)",
                  borderRadius: 8,
                  fontSize: "0.85rem",
                }}
              >
                <p style={{ fontWeight: 600, color: "var(--text-primary)" }}>
                  {edu.degree}
                </p>
                <p style={{ color: "var(--text-secondary)" }}>
                  {edu.university}
                  {edu.graduation_year ? ` · ${edu.graduation_year}` : ""}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {candidate.past_companies.length > 0 && (
        <div style={{ marginTop: 16 }}>
          <p className="label">Experience</p>
          <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 6 }}>
            {candidate.past_companies.map((co, i) => (
              <div
                key={i}
                style={{
                  padding: "10px 14px",
                  background: "rgba(255,255,255,0.03)",
                  borderRadius: 8,
                  fontSize: "0.85rem",
                }}
              >
                <p style={{ fontWeight: 600, color: "var(--text-primary)" }}>
                  {co.role} @ {co.name}
                </p>
                {co.duration && (
                  <p style={{ color: "var(--text-muted)" }}>{co.duration}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function InfoField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="label">{label}</p>
      <p style={{ color: "var(--text-primary)", fontSize: "0.9rem", fontWeight: 500 }}>
        {value}
      </p>
    </div>
  );
}

export default function UploadPage() {
  const router = useRouter();
  const [state, setState] = useState<UploadState>("idle");
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<Candidate | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  async function handleFile(file: File) {
    if (!file.name.endsWith(".pdf") && file.type !== "application/pdf") {
      setError("Only PDF files are supported.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError("File size must be under 10 MB.");
      return;
    }

    const token = getToken();
    if (!token) return;

    setSelectedFile(file);
    setState("uploading");
    setError(null);
    setResult(null);

    // Simulated progress
    let p = 0;
    const interval = setInterval(() => {
      p = Math.min(p + Math.random() * 15, 85);
      setProgress(Math.round(p));
    }, 200);

    try {
      const candidate = await uploadResume(token, file);
      clearInterval(interval);
      setProgress(100);
      setTimeout(() => {
        setState("success");
        setResult(candidate);
      }, 400);
    } catch (err: unknown) {
      clearInterval(interval);
      setState("error");
      if (err instanceof ApiError) {
        setError(err.message);
      } else {
        setError("Upload failed. Please try again.");
      }
    }
  }

  function reset() {
    setState("idle");
    setResult(null);
    setError(null);
    setProgress(0);
    setSelectedFile(null);
  }

  return (
    <div className="animate-fade-in" style={{ maxWidth: 720, margin: "0 auto" }}>
      {/* Header */}
      <div style={{ marginBottom: 32 }}>
        <h1
          style={{
            fontSize: "1.8rem",
            fontWeight: 800,
            color: "var(--text-primary)",
            marginBottom: 6,
          }}
        >
          Upload Resume
        </h1>
        <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>
          Upload a PDF resume and our AI will automatically extract structured candidate data.
        </p>
      </div>

      {/* Upload zone */}
      {state === "idle" && (
        <div
          style={{
            background: "var(--bg-card)",
            border: "1px solid var(--border-subtle)",
            borderRadius: 20,
            padding: 28,
          }}
        >
          <UploadDropzone onFile={handleFile} />
          {error && (
            <div
              style={{
                marginTop: 16,
                padding: "12px 16px",
                background: "rgba(239,68,68,0.1)",
                border: "1px solid rgba(239,68,68,0.25)",
                borderRadius: 10,
                color: "#fca5a5",
                fontSize: "0.875rem",
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <span>⚠</span> {error}
            </div>
          )}
        </div>
      )}

      {/* Uploading state */}
      {state === "uploading" && (
        <div
          style={{
            background: "var(--bg-card)",
            border: "1px solid var(--border-subtle)",
            borderRadius: 20,
            padding: 40,
            textAlign: "center",
          }}
        >
          <div
            style={{
              width: 64,
              height: 64,
              borderRadius: "50%",
              background: "rgba(99,102,241,0.1)",
              border: "3px solid rgba(99,102,241,0.2)",
              borderTopColor: "#6366f1",
              margin: "0 auto 20px",
              animation: "spin 0.8s linear infinite",
            }}
          />
          <p
            style={{
              fontWeight: 600,
              color: "var(--text-primary)",
              fontSize: "1rem",
              marginBottom: 6,
            }}
          >
            Extracting candidate data…
          </p>
          <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", marginBottom: 20 }}>
            {selectedFile?.name} · AI is analyzing the resume
          </p>

          {/* Progress bar */}
          <div
            style={{
              height: 6,
              background: "rgba(255,255,255,0.06)",
              borderRadius: 3,
              overflow: "hidden",
              maxWidth: 320,
              margin: "0 auto",
            }}
          >
            <div
              style={{
                height: "100%",
                width: `${progress}%`,
                background: "linear-gradient(90deg, #6366f1, #8b5cf6)",
                borderRadius: 3,
                transition: "width 0.3s ease",
              }}
            />
          </div>
          <p style={{ color: "#6366f1", fontSize: "0.8rem", marginTop: 8 }}>
            {progress}%
          </p>
        </div>
      )}

      {/* Error state */}
      {state === "error" && (
        <div
          style={{
            background: "rgba(239,68,68,0.05)",
            border: "1px solid rgba(239,68,68,0.2)",
            borderRadius: 20,
            padding: 36,
            textAlign: "center",
          }}
        >
          <div style={{ fontSize: 48, marginBottom: 16 }}>❌</div>
          <p style={{ fontWeight: 700, color: "var(--text-primary)", marginBottom: 8 }}>
            Upload Failed
          </p>
          <p style={{ color: "#fca5a5", fontSize: "0.9rem", marginBottom: 24 }}>
            {error}
          </p>
          <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
            <button className="btn-secondary" onClick={reset}>
              Try Again
            </button>
            <button className="btn-primary" onClick={() => router.push("/dashboard")}>
              Go to Dashboard
            </button>
          </div>
        </div>
      )}

      {/* Success state */}
      {state === "success" && result && (
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <ExtractedPreview candidate={result} />
          <div style={{ display: "flex", gap: 12 }}>
            <button className="btn-secondary" onClick={reset} style={{ flex: 1 }}>
              Upload Another
            </button>
            <button
              className="btn-primary"
              onClick={() => router.push(`/candidates/${result.id}`)}
              style={{ flex: 1 }}
            >
              View Full Profile →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
