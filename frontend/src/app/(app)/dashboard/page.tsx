"use client";

import { useEffect, useState, useCallback } from "react";
import { listCandidates, deleteCandidate, Candidate } from "@/lib/api";
import { getToken } from "@/lib/auth";
import CandidateCard from "@/components/CandidateCard";
import Link from "next/link";

function SkeletonCard() {
  return (
    <div
      style={{
        background: "var(--bg-card)",
        border: "1px solid var(--border-subtle)",
        borderRadius: 16,
        padding: 20,
      }}
    >
      <div style={{ display: "flex", gap: 14 }}>
        <div className="skeleton" style={{ width: 44, height: 44, borderRadius: 12, flexShrink: 0 }} />
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 8 }}>
          <div className="skeleton" style={{ height: 16, width: "60%" }} />
          <div className="skeleton" style={{ height: 13, width: "40%" }} />
          <div style={{ display: "flex", gap: 6, marginTop: 4 }}>
            <div className="skeleton" style={{ height: 20, width: 60, borderRadius: 20 }} />
            <div className="skeleton" style={{ height: 20, width: 50, borderRadius: 20 }} />
            <div className="skeleton" style={{ height: 20, width: 70, borderRadius: 20 }} />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);
  const [toast, setToast] = useState<{ msg: string; type: "success" | "error" } | null>(null);

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(t);
  }, [search]);

  const fetchCandidates = useCallback(async () => {
    const token = getToken();
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const data = await listCandidates(token, debouncedSearch || undefined);
      setCandidates(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load candidates");
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch]);

  useEffect(() => {
    fetchCandidates();
  }, [fetchCandidates]);

  function showToast(msg: string, type: "success" | "error") {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  }

  async function handleDelete(id: string) {
    const token = getToken();
    if (!token) return;
    try {
      await deleteCandidate(token, id);
      setCandidates((prev) => prev.filter((c) => c.id !== id));
      showToast("Candidate deleted", "success");
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Delete failed", "error");
    } finally {
      setDeleteConfirm(null);
    }
  }

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          marginBottom: 32,
          gap: 16,
          flexWrap: "wrap",
        }}
      >
        <div>
          <h1
            style={{
              fontSize: "1.8rem",
              fontWeight: 800,
              color: "var(--text-primary)",
              marginBottom: 4,
            }}
          >
            Candidates
          </h1>
          <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>
            {loading
              ? "Loading…"
              : `${candidates.length} candidate${candidates.length !== 1 ? "s" : ""}${debouncedSearch ? ` matching "${debouncedSearch}"` : ""}`}
          </p>
        </div>

        <Link href="/upload" className="btn-primary" style={{ textDecoration: "none" }}>
          <span>↑</span> Upload Resume
        </Link>
      </div>

      {/* Search bar */}
      <div style={{ position: "relative", marginBottom: 24 }}>
        <span
          style={{
            position: "absolute",
            left: 14,
            top: "50%",
            transform: "translateY(-50%)",
            color: "var(--text-muted)",
            fontSize: "1rem",
            pointerEvents: "none",
          }}
        >
          🔍
        </span>
        <input
          type="text"
          placeholder="Search by name or email…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input"
          style={{ paddingLeft: 42 }}
          aria-label="Search candidates"
        />
      </div>

      {/* Error */}
      {error && (
        <div
          style={{
            padding: "14px 18px",
            background: "rgba(239,68,68,0.1)",
            border: "1px solid rgba(239,68,68,0.25)",
            borderRadius: 12,
            color: "#fca5a5",
            marginBottom: 24,
            display: "flex",
            alignItems: "center",
            gap: 10,
          }}
        >
          <span>⚠</span> {error}
          <button
            onClick={fetchCandidates}
            style={{
              marginLeft: "auto",
              background: "transparent",
              border: "none",
              color: "#fca5a5",
              cursor: "pointer",
              fontSize: "0.85rem",
              textDecoration: "underline",
            }}
          >
            Retry
          </button>
        </div>
      )}

      {/* Candidate grid */}
      {loading ? (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))",
            gap: 16,
          }}
        >
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : candidates.length === 0 ? (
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
          <div
            style={{
              width: 80,
              height: 80,
              borderRadius: 20,
              background: "rgba(99,102,241,0.08)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 36,
            }}
          >
            {debouncedSearch ? "🔍" : "📋"}
          </div>
          <div>
            <p
              style={{
                fontWeight: 600,
                fontSize: "1.05rem",
                color: "var(--text-primary)",
                marginBottom: 6,
              }}
            >
              {debouncedSearch ? "No candidates found" : "No candidates yet"}
            </p>
            <p style={{ color: "var(--text-muted)", fontSize: "0.88rem", maxWidth: 340 }}>
              {debouncedSearch
                ? `No results for "${debouncedSearch}". Try a different search term.`
                : "Upload a PDF resume to get started. The AI will extract structured candidate data automatically."}
            </p>
          </div>
          {!debouncedSearch && (
            <Link href="/upload" className="btn-primary" style={{ textDecoration: "none", marginTop: 8 }}>
              Upload First Resume
            </Link>
          )}
        </div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))",
            gap: 16,
          }}
        >
          {candidates.map((candidate) => (
            <CandidateCard
              key={candidate.id}
              candidate={candidate}
              onDelete={(id) => setDeleteConfirm(id)}
            />
          ))}
        </div>
      )}

      {/* Delete confirmation modal */}
      {deleteConfirm && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(0,0,0,0.7)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 200,
            padding: 24,
          }}
          onClick={() => setDeleteConfirm(null)}
        >
          <div
            style={{
              background: "var(--bg-card)",
              border: "1px solid rgba(255,255,255,0.1)",
              borderRadius: 20,
              padding: "32px",
              maxWidth: 420,
              width: "100%",
              animation: "fadeIn 0.2s ease",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ fontSize: 36, marginBottom: 16 }}>🗑</div>
            <h2
              style={{
                fontWeight: 700,
                fontSize: "1.1rem",
                color: "var(--text-primary)",
                marginBottom: 8,
              }}
            >
              Delete Candidate?
            </h2>
            <p style={{ color: "var(--text-muted)", fontSize: "0.9rem", marginBottom: 24 }}>
              This will permanently remove the candidate and their uploaded resume. This action cannot be undone.
            </p>
            <div style={{ display: "flex", gap: 12 }}>
              <button
                className="btn-secondary"
                style={{ flex: 1 }}
                onClick={() => setDeleteConfirm(null)}
              >
                Cancel
              </button>
              <button
                className="btn-danger"
                style={{ flex: 1, padding: "10px 16px", fontSize: "0.9rem" }}
                onClick={() => handleDelete(deleteConfirm)}
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className={`toast toast-${toast.type}`}>
          <span>{toast.type === "success" ? "✓" : "⚠"}</span>
          {toast.msg}
        </div>
      )}
    </div>
  );
}
