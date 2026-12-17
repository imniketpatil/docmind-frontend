import {
  BookOpen,
  ChevronDown,
  Moon,
  Search,
  Sparkles,
  Sun,
} from "lucide-react";
export default function AppHeader({
  activeDoc,
  docCount,
  dark,
  onSelectAll,
  onSearch,
  onToggleTheme,
}) {
  return (
    <header className="topbar">
      <div className="brand">
        <div className="brand-mark">
          <BookOpen size={22} />
          <i />
        </div>
        <div>
          <div className="brand-title">
            DocMind{" "}
            <span className="ai-pill">
              <Sparkles size={14} /> AI RAG
            </span>
          </div>
          <div className="brand-sub">
            Spring AI <b>•</b> PostgreSQL pgvector <b>•</b> OpenAI
          </div>
        </div>
      </div>
      <button className="scope" onClick={onSelectAll}>
        <span className="live-dot" /> Scope:{" "}
        <strong>{activeDoc?.name ?? `All Documents (${docCount})`}</strong>
        <ChevronDown size={15} />
      </button>
      <div className="top-actions">
        <button className="search-launch" onClick={onSearch}>
          <Search size={17} /> Search chunks <kbd>⌘ K</kbd>
        </button>
        <a
          className="swagger"
          href={
            import.meta.env.VITE_SWAGGER_URL ||
            `${import.meta.env.VITE_API_BASE_URL || "http://localhost:8081"}/swagger-ui/index.html`
          }
          target="_blank"
          rel="noreferrer"
        >
          Swagger API <span>↗</span>
        </a>
        <button
          className="icon-button"
          aria-label="Toggle theme"
          onClick={onToggleTheme}
        >
          {dark ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </div>
    </header>
  );
}
