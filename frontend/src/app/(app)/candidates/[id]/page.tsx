"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { getCandidate, deleteCandidate, Candidate } from "@/lib/api";
import { getToken } from "@/lib/auth";
import NotesEditor from "@/components/NotesEditor";
import Link from "next/link";

function getInitials(name: string): string {
  return name
    .split(" ")
    .slice(0, 2)
    .map((n) => n[0])
    .join("")
    .toUpperCase();
}

function avatarColor(name: string): string {
  const colors = [
    "linear-gradient(135deg, #6366f1, #8b5cf6)",
    "linear-gradient(135deg, #3b82f6, #06b6d4)",
    "linear-gradient(135deg, #10b981, #059669)",
    "linear-gradient(135deg, #f59e0b, #ef4444)",
    "linear-gradient(135deg, #ec4899, #8b5cf6)",
  ];
  const idx = name.charCodeAt(0) % colors.length;
  return colors[idx];
}

function SectionCard({
  icon,
  title,
  children,
}: {
  icon: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div
      style={{
        background: "var(--bg-card)",
        border: "1px solid var(--border-subtle)",
        borderRadius: 16,
        padding: 24,
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          marginBottom: 18,
          paddingBottom: 14,
          borderBottom: "1px solid rgba(255,255,255,0.04)",
        }}
      >
        <span style={{ fontSize: "1.1rem" }}>{icon}</span>
        <h2
          style={{
            fontSize: "0.85rem",
            fontWeight: 700,
            color: "var(--text-muted)",
            textTransform: "uppercase",
            letterSpacing: "0.08em",
          }}
        >
          {title}
        </h2>
      </div>
      {children}
    </div>
  );
}

export default function CandidateDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [candidate, setCandidate] = useState<Candidate | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const token = getToken();
    if (!token) return;
    setLoading(true);
    getCandidate(token, params.id)
      .then(setCandidate)
      .catch((err: unknown) =>
        setError(err instanceof Error ? err.message : "Failed to load")
      )
      .finally(() => setLoading(false));
  }, [params.id]);

  async function handleDelete() {
    const token = getToken();
    if (!token) return;
    setDeleting(true);
    try {
      await deleteCandidate(token, params.id);
      router.push("/dashboard");
    } catch (err: unknown) {
      setDeleting(false);
      setShowDeleteModal(false);
      setToast(err instanceof Error ? err.message : "Delete failed");
      setTimeout(() => setToast(null), 3000);
    }
  }

  if (loading) {
    return (
      <div style={{ maxWidth: 900, margin: "0 auto" }}>
        <div
          className="skeleton"
          style={{ height: 160, borderRadius: 20, marginBottom: 24 }}
        />
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: 16,
          }}
        >
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="skeleton"
              style={{ height: 140, borderRadius: 16 }}
            />
          ))}
        </div>
      </div>
    );
  }

  if (error || !candidate) {
    return (
      <div
        style={{
          textAlign: "center",
          padding: "80px 24px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 16,
        }}
      >
        <div style={{ fontSize: 48 }}>😕</div>
        <p
          style={{
            fontWeight: 600,
            fontSize: "1.1rem",
            color: "var(--text-primary)",
          }}
        >
          {error ?? "Candidate not found"}
        </p>
        <Link href="/dashboard" className="btn-primary" style={{ textDecoration: "none" }}>
          ← Back to Dashboard
        </Link>
      </div>
    );
  }

  const initials = getInitials(candidate.name);
  const color = avatarColor(candidate.name);

  const createdAt = new Date(candidate.created_at).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="animate-fade-in" style={{ maxWidth: 900, margin: "0 auto" }}>
      {/* Breadcrumb */}
      <div style={{ marginBottom: 20 }}>
        <Link
          href="/dashboard"
          style={{
            color: "var(--text-muted)",
            textDecoration: "none",
            fontSize: "0.85rem",
            display: "inline-flex",
            alignItems: "center",
            gap: 6,
            transition: "color 0.2s ease",
          }}
          onMouseEnter={(e) =>
            ((e.currentTarget as HTMLAnchorElement).style.color = "#6366f1")
          }
          onMouseLeave={(e) =>
            ((e.currentTarget as HTMLAnchorElement).style.color = "var(--text-muted)")
          }
        >
          ← All Candidates
        </Link>
      </div>

      {/* Hero card */}
      <div
        style={{
          background: "var(--bg-card)",
          border: "1px solid var(--border-subtle)",
          borderRadius: 20,
          padding: 28,
          marginBottom: 20,
          display: "flex",
          alignItems: "flex-start",
          gap: 20,
          flexWrap: "wrap",
        }}
      >
        {/* Avatar */}
        <div
          style={{
            flexShrink: 0,
            width: 72,
            height: 72,
            borderRadius: 20,
            background: color,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontWeight: 800,
            fontSize: "1.4rem",
            color: "white",
            boxShadow: "0 8px 24px rgba(0,0,0,0.3)",
          }}
        >
          {initials}
        </div>

        {/* Info */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              display: "flex",
              alignItems: "flex-start",
              justifyContent: "space-between",
              gap: 12,
              flexWrap: "wrap",
            }}
          >
            <div>
              <h1
                style={{
                  fontSize: "1.6rem",
                  fontWeight: 800,
                  color: "var(--text-primary)",
                  marginBottom: 4,
                }}
              >
                {candidate.name}
              </h1>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 16,
                  flexWrap: "wrap",
                }}
              >
                <a
                  href={`mailto:${candidate.email}`}
                  style={{
                    color: "#6366f1",
                    fontSize: "0.9rem",
                    textDecoration: "none",
                  }}
                >
                  ✉ {candidate.email}
                </a>
                {candidate.phone && (
                  <span style={{ color: "var(--text-secondary)", fontSize: "0.9rem" }}>
                    📞 {candidate.phone}
                  </span>
                )}
              </div>
            </div>

            {/* Actions */}
            <div style={{ display: "flex", gap: 10, flexShrink: 0 }}>
              <button
                className="btn-danger"
                onClick={() => setShowDeleteModal(true)}
              >
                🗑 Delete
              </button>
            </div>
          </div>

          {/* Meta */}
          <div
            style={{
              display: "flex",
              gap: 16,
              marginTop: 14,
              paddingTop: 14,
              borderTop: "1px solid rgba(255,255,255,0.04)",
              flexWrap: "wrap",
              alignItems: "center",
            }}
          >
            <span style={{ color: "var(--text-muted)", fontSize: "0.8rem" }}>
              📄 {candidate.original_filename}
            </span>
            <span style={{ color: "var(--text-muted)", fontSize: "0.8rem" }}>
              🕐 Added {createdAt}
            </span>
            {candidate.screening_notes && (
              <span className="badge badge-green">✓ Notes added</span>
            )}
          </div>
        </div>
      </div>

      {/* Content grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 16,
          marginBottom: 16,
        }}
      >
        {/* Summary */}
        {candidate.summary && (
          <SectionCard icon="📝" title="Summary">
            <p
              style={{
                color: "var(--text-secondary)",
                fontSize: "0.88rem",
                lineHeight: 1.75,
              }}
            >
              {candidate.summary}
            </p>
          </SectionCard>
        )}

        {/* Skills */}
        <SectionCard icon="⚡" title="Skills">
          {candidate.skill_set.length > 0 ? (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {candidate.skill_set.map((skill) => (
                <span key={skill} className="badge badge-purple">
                  {skill}
                </span>
              ))}
            </div>
          ) : (
            <p style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>
              No skills extracted
            </p>
          )}
        </SectionCard>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 16,
          marginBottom: 16,
        }}
      >
        {/* Education */}
        <SectionCard icon="🎓" title="Education">
          {candidate.education.length > 0 ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {candidate.education.map((edu, i) => (
                <div
                  key={i}
                  style={{
                    padding: "12px 14px",
                    background: "rgba(255,255,255,0.03)",
                    borderRadius: 10,
                    borderLeft: "3px solid #6366f1",
                  }}
                >
                  <p
                    style={{
                      fontWeight: 600,
                      color: "var(--text-primary)",
                      fontSize: "0.9rem",
                    }}
                  >
                    {edu.degree}
                  </p>
                  <p style={{ color: "var(--text-secondary)", fontSize: "0.82rem", marginTop: 2 }}>
                    {edu.university}
                  </p>
                  {edu.graduation_year && (
                    <p style={{ color: "var(--text-muted)", fontSize: "0.78rem", marginTop: 2 }}>
                      Class of {edu.graduation_year}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>
              No education extracted
            </p>
          )}
        </SectionCard>

        {/* Experience */}
        <SectionCard icon="🏢" title="Experience">
          {candidate.past_companies.length > 0 ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {candidate.past_companies.map((co, i) => (
                <div
                  key={i}
                  style={{
                    padding: "12px 14px",
                    background: "rgba(255,255,255,0.03)",
                    borderRadius: 10,
                    borderLeft: "3px solid #8b5cf6",
                  }}
                >
                  <p
                    style={{
                      fontWeight: 600,
                      color: "var(--text-primary)",
                      fontSize: "0.9rem",
                    }}
                  >
                    {co.role}
                  </p>
                  <p style={{ color: "var(--text-secondary)", fontSize: "0.82rem", marginTop: 2 }}>
                    {co.name}
                  </p>
                  {co.duration && (
                    <p style={{ color: "var(--text-muted)", fontSize: "0.78rem", marginTop: 2 }}>
                      {co.duration}
                    </p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: "var(--text-muted)", fontSize: "0.85rem" }}>
              No experience extracted
            </p>
          )}
        </SectionCard>
      </div>

      {/* Screening Notes */}
      <SectionCard icon="🗒" title="Screening Notes">
        <NotesEditor
          candidateId={candidate.id}
          initialNotes={candidate.screening_notes}
          onSaved={(notes) =>
            setCandidate((prev) =>
              prev ? { ...prev, screening_notes: notes } : prev
            )
          }
        />
      </SectionCard>

      {/* Delete confirmation */}
      {showDeleteModal && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.75)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 200,
            padding: 24,
          }}
          onClick={() => !deleting && setShowDeleteModal(false)}
        >
          <div
            style={{
              background: "var(--bg-card)",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: 20,
              padding: 32,
              maxWidth: 420,
              width: "100%",
              animation: "fadeIn 0.2s ease",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ fontSize: 36, marginBottom: 16 }}>⚠️</div>
            <h2
              style={{
                fontWeight: 700,
                fontSize: "1.1rem",
                color: "var(--text-primary)",
                marginBottom: 8,
              }}
            >
              Delete {candidate.name}?
            </h2>
            <p style={{ color: "var(--text-muted)", fontSize: "0.9rem", marginBottom: 24 }}>
              This will permanently remove the candidate profile and their uploaded resume. This cannot be undone.
            </p>
            <div style={{ display: "flex", gap: 12 }}>
              <button
                className="btn-secondary"
                style={{ flex: 1 }}
                onClick={() => setShowDeleteModal(false)}
                disabled={deleting}
              >
                Cancel
              </button>
              <button
                className="btn-danger"
                style={{ flex: 1, padding: "10px 16px", fontSize: "0.9rem" }}
                onClick={handleDelete}
                disabled={deleting}
              >
                {deleting ? "Deleting…" : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className="toast toast-error">
          <span>⚠</span> {toast}
        </div>
      )}
    </div>
  );
}
