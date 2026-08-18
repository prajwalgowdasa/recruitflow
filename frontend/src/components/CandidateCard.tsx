"use client";

import Link from "next/link";
import { Candidate } from "@/lib/api";

interface Props {
  candidate: Candidate;
  onDelete?: (id: string) => void;
}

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

export default function CandidateCard({ candidate, onDelete }: Props) {
  const initials = getInitials(candidate.name);
  const color = avatarColor(candidate.name);
  const date = new Date(candidate.created_at).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  return (
    <Link
      href={`/candidates/${candidate.id}`}
      style={{ textDecoration: "none", display: "block" }}
    >
      <div
        className="card"
        style={{ padding: 20, cursor: "pointer" }}
      >
        <div style={{ display: "flex", alignItems: "flex-start", gap: 14 }}>
          {/* Avatar */}
          <div
            style={{
              flexShrink: 0,
              width: 44,
              height: 44,
              borderRadius: 12,
              background: color,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontWeight: 700,
              fontSize: "0.95rem",
              color: "white",
              boxShadow: "0 4px 12px rgba(0,0,0,0.3)",
            }}
          >
            {initials}
          </div>

          {/* Info */}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
              <h3
                style={{
                  fontWeight: 600,
                  fontSize: "0.95rem",
                  color: "var(--text-primary)",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {candidate.name}
              </h3>
              <span style={{ color: "var(--text-muted)", fontSize: "0.75rem", flexShrink: 0 }}>
                {date}
              </span>
            </div>

            <p
              style={{
                color: "var(--text-secondary)",
                fontSize: "0.82rem",
                marginTop: 2,
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {candidate.email}
            </p>

            {/* Skills */}
            {candidate.skill_set.length > 0 && (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginTop: 10 }}>
                {candidate.skill_set.slice(0, 4).map((skill) => (
                  <span key={skill} className="badge badge-purple">
                    {skill}
                  </span>
                ))}
                {candidate.skill_set.length > 4 && (
                  <span className="badge badge-purple">
                    +{candidate.skill_set.length - 4}
                  </span>
                )}
              </div>
            )}

            {/* Footer */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginTop: 10,
                paddingTop: 10,
                borderTop: "1px solid rgba(255,255,255,0.04)",
              }}
            >
              <div style={{ display: "flex", gap: 12 }}>
                {candidate.past_companies.length > 0 && (
                  <span style={{ color: "var(--text-muted)", fontSize: "0.78rem", display: "flex", alignItems: "center", gap: 4 }}>
                    🏢 {candidate.past_companies.length} company{candidate.past_companies.length > 1 ? "ies" : ""}
                  </span>
                )}
                {candidate.education.length > 0 && (
                  <span style={{ color: "var(--text-muted)", fontSize: "0.78rem", display: "flex", alignItems: "center", gap: 4 }}>
                    🎓 {candidate.education[0].degree || "Education"}
                  </span>
                )}
              </div>

              {candidate.screening_notes && (
                <span className="badge badge-green" style={{ fontSize: "0.7rem" }}>
                  ✓ Notes
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Delete button */}
        {onDelete && (
          <div
            style={{ display: "flex", justifyContent: "flex-end", marginTop: 12 }}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onDelete(candidate.id);
            }}
          >
            <button className="btn-danger" style={{ fontSize: "0.78rem", padding: "5px 12px" }}>
              🗑 Delete
            </button>
          </div>
        )}
      </div>
    </Link>
  );
}
