import {
  CheckCircle2,
  Copy,
  Database,
  FileText,
  Layers,
  LoaderCircle,
  MessageSquare,
  Trash2,
  X,
} from "lucide-react";
import { humanSize } from "../../utils/format";
export default function DocumentDetailsDialog({
  document,
  chunks,
  loading,
  onClose,
  onDelete,
  onChat,
}) {
  return (
    <div
      className="overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <section className="modal detail-modal">
        <header className="detail-head">
          <div className="file-big">
            <FileText size={25} />
          </div>
          <div className="detail-title">
            <h2>{document.name}</h2>
            <p>
              {document.id}{" "}
              <button
                onClick={() => navigator.clipboard?.writeText(document.id)}
              >
                <Copy size={13} />
              </button>
              <span className="pill-indexed">
                <CheckCircle2 size={13} /> {document.status || "INDEXED"}
              </span>
            </p>
          </div>
          <button className="close" onClick={onClose}>
            <X />
          </button>
        </header>
        <div className="stats-grid">
          <div className="stat">
            <span>
              <Database size={16} /> File size
            </span>
            <b>{humanSize(document.size)}</b>
          </div>
          <div className="stat">
            <span>
              <Layers size={16} /> Vector chunks
            </span>
            <b>{document.chunks ?? chunks.length} chunks</b>
          </div>
          <div className="stat">
            <span>
              <FileText size={16} /> Total pages
            </span>
            <b>{document.pages ?? "—"} pages</b>
          </div>
          <div className="stat">
            <span>◷ Uploaded</span>
            <b>
              {document.uploadedAt
                ? new Date(document.uploadedAt).toLocaleDateString()
                : "—"}
            </b>
          </div>
        </div>
        <div className="chunks-section">
          <div className="chunks-title">
            <b>Matching vector chunk samples</b>
            <span>
              {chunks.length
                ? `${chunks.length} of ${document.chunks ?? "top matches"}`
                : ""}
            </span>
          </div>
          {loading ? (
            <div className="loading-chunks">
              <LoaderCircle className="spin" /> Finding matching chunks…
            </div>
          ) : chunks.length ? (
            <div className="chunks-list">
              {chunks.map((c, i) => (
                <article className="chunk" key={c.id ?? i}>
                  <b>
                    Chunk #{c.chunkIndex ?? c.id ?? i}
                    {c.page ? ` · Page ${c.page}` : ""}
                    {c.score != null
                      ? ` · ${(c.score * 100).toFixed(0)}% similar`
                      : ""}
                  </b>
                  <p>{c.content ?? "No chunk text returned."}</p>
                </article>
              ))}
            </div>
          ) : (
            <div className="loading-chunks">
              No matching chunks were returned by semantic search.
            </div>
          )}
        </div>
        <footer className="detail-foot">
          <button className="delete-button" onClick={onDelete}>
            <Trash2 size={16} /> Delete document
          </button>
          <button className="btn-quiet" onClick={onClose}>
            Close
          </button>
          <button className="btn-primary" onClick={onChat}>
            <MessageSquare size={16} /> Chat with document
          </button>
        </footer>
      </section>
    </div>
  );
}
