import { Database, FileText, FileUp, Files, Layers, MoreHorizontal, Search, } from "lucide-react";
import { humanSize } from "../utils/format";
export default function DocumentSidebar({ docs, selected, filter, dragging, onFilter, onSelect, onDetails, onUpload, onDragOver, onDragLeave, onDrop, }) {
    return (<aside className="sidebar">
      <div className="side-heading">
        <div className="side-icon">
          <Database size={18}/>
        </div>
        <div>
          <strong>Knowledge Base</strong>
          <span>Indexed vector documents</span>
        </div>
        <button className="icon-button side-more" aria-label="More">
          <MoreHorizontal size={18}/>
        </button>
      </div>
      <div className="library-scroll">
        <button className={`dropzone ${dragging ? "dragging" : ""}`} onClick={onUpload} onDragOver={onDragOver} onDragLeave={onDragLeave} onDrop={onDrop}>
          <span className="upload-icon">
            <FileUp size={22}/>
          </span>
          <span>
            <b>Upload document</b> or drag here
          </span>
          <small>PDF, Word, Markdown, TXT, CSV · max 25 MB</small>
        </button>
        <button className={`all-docs ${!selected ? "is-active" : ""}`} onClick={() => onSelect(undefined)}>
          <span className="doc-stack">
            <Files size={20}/>
          </span>
          <span>
            <b>All Documents</b>
            <small>Search across complete corpus</small>
          </span>
          <em>{docs.length}</em>
        </button>
        <label className="filter">
          <Search size={16}/>
          <input placeholder="Filter files..." value={filter} onChange={(e) => onFilter(e.target.value)}/>
        </label>
        <div className="list-label">
          <span>DOCUMENTS ({docs.length})</span>
          <span>STATUS</span>
        </div>
        <div className="doc-list">
          {docs
            .filter((d) => d.name.toLowerCase().includes(filter.toLowerCase()))
            .map((doc) => (<button key={doc.id} className={`doc-card ${selected === doc.id ? "selected" : ""}`} onClick={() => onSelect(doc.id)} onDoubleClick={() => onDetails(doc)}>
                <div className="doc-name-row">
                  <span className="file-icon">
                    <FileText size={17}/>
                  </span>
                  <span className="doc-name">{doc.name}</span>
                  <span className="doc-menu" onClick={(e) => {
                e.stopPropagation();
                onDetails(doc);
            }}>
                    <MoreHorizontal size={15}/>
                  </span>
                </div>
                <span className="doc-meta">
                  {humanSize(doc.size)} <i>•</i> {doc.pages ?? "—"}p
                </span>
                <span className="doc-bottom">
                  <span>
                    <Layers size={14}/> {doc.chunks || 0} chunks
                  </span>
                  <b>◉ {doc.status || "Indexed"}</b>
                </span>
              </button>))}
        </div>
        {docs.length === 0 && (<div className="empty-library">
            Your library is ready.
            <br />
            Upload a document to begin.
          </div>)}
      </div>
      <div className="side-footer">
        <span className="avatar">A</span>
        <span>
          <b>Workspace</b>
          <small>Personal library</small>
        </span>
        <MoreHorizontal size={18}/>
      </div>
    </aside>);
}
