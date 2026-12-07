"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import AppShell from "@/components/AppShell";
import ProtectedRoute from "@/components/ProtectedRoute";
import { apiRequest } from "@/lib/api";
import {
  Upload,
  FileText,
  CheckCircle2,
  AlertCircle,
  Send,
} from "lucide-react";

interface DocumentItem {
  id: number;
  filename: string;
  status: "uploaded" | "processing" | "processed" | "failed";
  indexing_status: "pending" | "indexed" | "failed";
  uploaded_at: string;
  indexed_at?: string | null;
  chunk_count?: number;
}

export default function DocumentsPage() {
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [isLoadingDocs, setIsLoadingDocs] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [actionInProgress, setActionInProgress] = useState<number | null>(null);
  const [statusMessage, setStatusMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [query, setQuery] = useState("");
  const [ragAnswer, setRagAnswer] = useState<any | null>(null);
  const [searching, setSearching] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchDocuments = useCallback(async () => {
    setIsLoadingDocs(true);
    try {
      const data = await apiRequest<DocumentItem[]>("/documents");
      setDocuments(data || []);
    } catch {
      // ignore
    } finally {
      setIsLoadingDocs(false);
    }
  }, []);

  useEffect(() => {
    fetchDocuments();
  }, [fetchDocuments]);

  const handleProcessDoc = async (docId: number) => {
    setActionInProgress(docId);
    try {
      const processed = await apiRequest<DocumentItem>(`/documents/${docId}/process`, {
        method: "POST",
      });
      setDocuments((prev) =>
        prev.map((d) => (d.id === docId ? { ...d, status: processed.status } : d))
      );
      setStatusMessage({ type: "success", text: "Text extracted from PDF." });
    } catch (err: any) {
      setStatusMessage({
        type: "error",
        text: err.message || "Failed to process PDF text.",
      });
    } finally {
      setActionInProgress(null);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.toLowerCase().endsWith(".pdf")) {
      setStatusMessage({ type: "error", text: "Please select a valid PDF file." });
      return;
    }

    setIsUploading(true);
    setStatusMessage(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const uploadedDoc = await apiRequest<DocumentItem>("/documents/upload", {
        method: "POST",
        body: formData,
      });

      setDocuments((prev) => [uploadedDoc, ...prev]);
      setStatusMessage({
        type: "success",
        text: `Document "${uploadedDoc.filename}" uploaded.`,
      });

      await handleProcessDoc(uploadedDoc.id);
    } catch (err: any) {
      setStatusMessage({ type: "error", text: err.message || "Upload failed." });
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleIndexDoc = async (docId: number) => {
    setActionInProgress(docId);
    try {
      const res = await apiRequest<{
        id: number;
        indexing_status: "indexed" | "failed";
        indexed_at: string;
        chunk_count: number;
      }>(`/documents/${docId}/index`, {
        method: "POST",
      });

      setDocuments((prev) =>
        prev.map((d) =>
          d.id === docId
            ? {
                ...d,
                indexing_status: res.indexing_status,
                indexed_at: res.indexed_at,
                chunk_count: res.chunk_count,
              }
            : d
        )
      );

      setStatusMessage({
        type: "success",
        text: `Indexed into pgvector (${res.chunk_count} chunks).`,
      });
    } catch (err: any) {
      setStatusMessage({ type: "error", text: err.message || "Indexing failed." });
    } finally {
      setActionInProgress(null);
    }
  };

  const handleQuery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;

    setSearching(true);
    setStatusMessage(null);

    try {
      const res = await apiRequest("/advisor/analyze", {
        method: "POST",
        body: JSON.stringify({ question: query }),
      });
      setRagAnswer(res);
    } catch (err: any) {
      setStatusMessage({
        type: "error",
        text: err.message || "Hybrid RAG search failed.",
      });
    } finally {
      setSearching(false);
    }
  };

  return (
    <ProtectedRoute>
      <AppShell>
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-end justify-between pb-6 border-b border-[rgba(237,237,237,0.08)] gap-4 mb-8">
          <div>
            <div className="inline-flex items-center gap-2 text-xs text-[#a1a1a6] mb-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#4cc38a]" />
              <span>Hybrid RAG · pgvector + BM25</span>
              <span className="font-mono text-[11px] text-[#85858b]">768-DIM</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-medium text-[#ededed] tracking-[-0.02em]">
              Documents &amp; grounded Q&amp;A
            </h1>
            <p className="text-sm text-[#a1a1a6] max-w-2xl mt-1">
              Upload financial reports, fund factsheets, or brokerage statements to index chunks into pgvector for cited analysis.
            </p>
          </div>

          {statusMessage && (
            <div
              className={`px-4 py-2.5 rounded-lg flex items-center gap-2.5 text-xs ${
                statusMessage.type === "success"
                  ? "bg-[#4cc38a]/10 text-[#4cc38a] border border-[#4cc38a]/25"
                  : "bg-[#e5484d]/10 text-[#e5484d] border border-[#e5484d]/25"
              }`}
            >
              {statusMessage.type === "success" ? (
                <CheckCircle2 className="w-4 h-4 flex-shrink-0" strokeWidth={1.5} />
              ) : (
                <AlertCircle className="w-4 h-4 flex-shrink-0" strokeWidth={1.5} />
              )}
              <span>{statusMessage.text}</span>
            </div>
          )}
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 7 cols: Upload & Library */}
          <div className="lg:col-span-7 space-y-6">
            <section className="rounded-2xl bg-[#19191b] border border-[rgba(237,237,237,0.08)] p-6">
              <div className="pb-4 border-b border-[rgba(237,237,237,0.08)] mb-5">
                <h2 className="text-base font-medium text-[#ededed]">Upload PDF statement</h2>
                <p className="text-xs text-[#85858b] mt-0.5">
                  Supports 10-K filings, annual reports, fund factsheets, and account statements
                </p>
              </div>

              <div
                onClick={() => fileInputRef.current?.click()}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    fileInputRef.current?.click();
                  }
                }}
                className="p-8 border border-dashed border-[rgba(237,237,237,0.16)] hover:border-[#4cc38a] rounded-xl bg-[#141415] hover:bg-[#19191b] transition-colors text-center cursor-pointer"
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileUpload}
                  accept=".pdf,application/pdf"
                  className="hidden"
                />
                <div className="w-10 h-10 rounded-lg bg-[#232325] border border-[rgba(237,237,237,0.08)] text-[#a1a1a6] flex items-center justify-center mx-auto mb-3">
                  {isUploading ? (
                    <span className="w-4 h-4 border-2 border-[#a1a1a6]/40 border-t-[#4cc38a] rounded-full animate-spin" />
                  ) : (
                    <Upload className="w-4 h-4" strokeWidth={1.5} />
                  )}
                </div>
                <div className="text-sm font-medium text-[#ededed]">
                  {isUploading ? "Uploading and extracting text..." : "Select PDF file to upload"}
                </div>
                <p className="text-xs text-[#85858b] mt-1">
                  Automatic text extraction, chunking, and vector preparation
                </p>
              </div>
            </section>

            {/* Documents List */}
            <section className="rounded-2xl bg-[#19191b] border border-[rgba(237,237,237,0.08)] p-6">
              <div className="flex items-center justify-between pb-4 border-b border-[rgba(237,237,237,0.08)] mb-5">
                <div>
                  <h2 className="text-base font-medium text-[#ededed]">
                    Ingested documents
                  </h2>
                  <p className="text-xs text-[#85858b] mt-0.5">
                    Persisted in PostgreSQL with vector similarity indices
                  </p>
                </div>
                <span className="font-mono text-xs text-[#a1a1a6] tabular-nums">
                  {documents.length} files
                </span>
              </div>

              {isLoadingDocs ? (
                <div className="py-10 text-center text-xs text-[#85858b]">
                  Loading documents...
                </div>
              ) : documents.length === 0 ? (
                <div className="p-8 text-center rounded-xl bg-[#141415] border border-dashed border-[rgba(237,237,237,0.12)]">
                  <FileText className="w-5 h-5 text-[#85858b] mx-auto mb-2" strokeWidth={1.5} />
                  <p className="text-sm font-medium text-[#ededed]">No documents uploaded</p>
                  <p className="text-xs text-[#85858b] mt-1">
                    Upload a PDF statement above to enable document citations.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {documents.map((doc) => (
                    <div
                      key={doc.id}
                      className="p-4 rounded-xl bg-[#141415] border border-[rgba(237,237,237,0.08)] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-sm font-medium text-[#ededed] truncate">
                            {doc.filename}
                          </h3>
                          <span
                            className={`font-mono text-[11px] px-2 py-0.5 rounded border ${
                              doc.indexing_status === "indexed"
                                ? "bg-[#4cc38a]/10 text-[#4cc38a] border-[#4cc38a]/25"
                                : "bg-[#d99b26]/10 text-[#d99b26] border-[#d99b26]/25"
                            }`}
                          >
                            {doc.indexing_status === "indexed" ? "INDEXED" : "PENDING"}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 text-xs text-[#85858b] tabular-nums">
                          <span>
                            Status:{" "}
                            <span className="text-[#a1a1a6] capitalize">{doc.status}</span>
                          </span>
                          {doc.chunk_count !== undefined && (
                            <span>
                              Chunks:{" "}
                              <span className="text-[#ededed] font-mono">
                                {doc.chunk_count}
                              </span>
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 flex-shrink-0">
                        {doc.status !== "processed" && (
                          <button
                            type="button"
                            onClick={() => handleProcessDoc(doc.id)}
                            disabled={actionInProgress === doc.id}
                            className="btn-secondary h-8 px-3 text-xs cursor-pointer disabled:opacity-50"
                          >
                            Extract text
                          </button>
                        )}
                        {doc.status === "processed" && doc.indexing_status !== "indexed" && (
                          <button
                            type="button"
                            onClick={() => handleIndexDoc(doc.id)}
                            disabled={actionInProgress === doc.id}
                            className="btn-accent h-8 px-3 text-xs cursor-pointer disabled:opacity-50"
                          >
                            {actionInProgress === doc.id ? "Indexing..." : "Index embeddings"}
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Right 5 cols: Grounded Q&A */}
          <div className="lg:col-span-5">
            <section className="rounded-2xl bg-[#19191b] border border-[rgba(237,237,237,0.08)] p-6">
              <div className="pb-4 border-b border-[rgba(237,237,237,0.08)] mb-5">
                <h2 className="text-base font-medium text-[#ededed]">
                  Grounded document search
                </h2>
                <p className="text-xs text-[#85858b] mt-0.5">
                  Queries indexed chunks and returns cited answers
                </p>
              </div>

              <form onSubmit={handleQuery} className="space-y-4">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Ask about risk factors or allocations in your PDFs"
                    className="flex-1 h-10 px-3.5 ledger-input text-sm"
                  />
                  <button
                    type="submit"
                    disabled={searching || !query.trim()}
                    aria-label="Search documents"
                    className="h-10 px-4 btn-accent text-xs inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50 flex-shrink-0"
                  >
                    {searching ? (
                      <span className="w-4 h-4 border-2 border-[#081810]/40 border-t-[#081810] rounded-full animate-spin" />
                    ) : (
                      <Send className="w-3.5 h-3.5" strokeWidth={1.5} />
                    )}
                  </button>
                </div>

                {ragAnswer && (
                  <div className="p-4 rounded-xl bg-[#141415] border border-[rgba(237,237,237,0.08)] space-y-3">
                    <div className="flex items-center justify-between border-b border-[rgba(237,237,237,0.08)] pb-2.5">
                      <span className="flex items-center gap-2 text-xs font-medium text-[#ededed]">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#4cc38a]" />
                        <span>Grounded analysis</span>
                      </span>
                      <span className="font-mono text-[11px] text-[#4cc38a]">
                        CITED
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-[#ededed] leading-relaxed whitespace-pre-wrap">
                      {ragAnswer.summary_narrative ||
                        ragAnswer.recommendation ||
                        JSON.stringify(ragAnswer, null, 2)}
                    </p>
                  </div>
                )}
              </form>

              <div className="mt-6 pt-5 border-t border-[rgba(237,237,237,0.08)] space-y-2 text-xs text-[#85858b]">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#4cc38a] flex-shrink-0" strokeWidth={1.5} />
                  <span>Cosine similarity search over 768-dim embeddings</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#4cc38a] flex-shrink-0" strokeWidth={1.5} />
                  <span>BM25 lexical reranking filters off-topic sections</span>
                </div>
              </div>
            </section>
          </div>
        </div>
      </AppShell>
    </ProtectedRoute>
  );
}
