import { LoaderCircle, Search, Sparkles, X } from "lucide-react";
export default function SearchDialog({
  query,
  results,
  searching,
  onQueryChange,
  onSearch,
  onClose,
}) {
  return (
    <div
      className="overlay"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <section className="modal search-modal">
        <header className="modal-head">
          <div className="modal-title-icon">
            <Search size={19} />
          </div>
          <div>
            <h2>Semantic vector search</h2>
            <p>Find clauses, concepts and facts in your documents</p>
          </div>
          <button className="close" onClick={onClose}>
            <X />
          </button>
        </header>
        <form className="search-form" onSubmit={onSearch}>
          <Search size={18} />
          <input
            autoFocus
            value={query}
            onChange={(e) => onQueryChange(e.target.value)}
            placeholder="Search concepts, clauses, or facts across vector chunks..."
          />
          <button className="btn-primary" disabled={!query.trim() || searching}>
            {searching ? <LoaderCircle size={16} className="spin" /> : "Search"}
          </button>
        </form>
        <div className="search-results">
          {searching ? (
            <div className="search-empty">
              <LoaderCircle className="spin" />
              <p>Searching indexed chunks…</p>
            </div>
          ) : results.length ? (
            results.map((r, i) => (
              <article className="result-card" key={r.id ?? i}>
                <div>
                  <b>{r.documentName ?? r.fileName ?? "Matching document"}</b>
                  <span>
                    {r.page ? `Page ${r.page}` : ""}
                    {r.score ? ` · ${(r.score * 100).toFixed(0)}% match` : ""}
                  </span>
                </div>
                <p>{r.content ?? r.text ?? JSON.stringify(r)}</p>
              </article>
            ))
          ) : (
            <div className="search-empty">
              <Sparkles size={29} />
              <p>Type a search term to inspect matching vector chunks.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
