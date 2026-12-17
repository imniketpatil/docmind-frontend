import { useEffect, useRef, useState } from "react";
import { CircleHelp, X } from "lucide-react";
import {
  api,
  ask,
  getChunks,
  getDocuments,
  searchChunks,
  streamAsk,
  uploadDocuments,
} from "./api";
import AppHeader from "./components/AppHeader";
import ChatWorkspace from "./components/ChatWorkspace";
import DocumentSidebar from "./components/DocumentSidebar";
import DocumentDetailsDialog from "./components/dialogs/DocumentDetailsDialog";
import SearchDialog from "./components/dialogs/SearchDialog";
import UploadDialog from "./components/dialogs/UploadDialog";

const hiddenDocumentsKey = "docmind.hiddenDocumentIds";
const getHiddenDocumentIds = () => {
  try {
    return JSON.parse(localStorage.getItem(hiddenDocumentsKey) || "[]");
  } catch {
    return [];
  }
};
const hideDeletedDocuments = (documents) => {
  const hiddenIds = new Set(getHiddenDocumentIds());
  return documents.filter((document) => !hiddenIds.has(document.id));
};

export default function App() {
  const [docs, setDocs] = useState([]);
  const [selected, setSelected] = useState();
  const [filter, setFilter] = useState("");
  const [messages, setMessages] = useState([]);
  const [prompt, setPrompt] = useState("");
  const [busy, setBusy] = useState(false);
  const [streaming, setStreaming] = useState(true);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [files, setFiles] = useState([]);
  const [progress, setProgress] = useState({});
  const [uploading, setUploading] = useState(false);
  const [drag, setDrag] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [detail, setDetail] = useState(null);
  const [chunks, setChunks] = useState([]);
  const [chunkBusy, setChunkBusy] = useState(false);
  const [dark, setDark] = useState(true);
  const [notice, setNotice] = useState("");
  const inputRef = useRef(null);
  const activeDoc = docs.find((document) => document.id === selected);
  useEffect(() => {
    getDocuments()
      .then((documents) => setDocs(hideDeletedDocuments(documents)))
      .catch(() =>
        setNotice(
          "Could not connect to the API. Check VITE_API_BASE_URL and backend availability.",
        ),
      );
  }, []);
  useEffect(() => {
    const handleShortcuts = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
      }
      if (event.key === "Escape") {
        setUploadOpen(false);
        setSearchOpen(false);
        setDetail(null);
      }
    };
    window.addEventListener("keydown", handleShortcuts);
    return () => window.removeEventListener("keydown", handleShortcuts);
  }, []);
  const openDetails = async (document) => {
    setDetail(document);
    setChunkBusy(true);
    try {
      setChunks(await getChunks(document.id, document.name));
    } catch {
      setChunks([]);
      setNotice("Could not load chunks for this document.");
    } finally {
      setChunkBusy(false);
    }
  };
  const queueFiles = (list) => {
    const accepted = Array.from(list).filter(
      (file) =>
        /\.(pdf|docx?|md|txt|csv)$/i.test(file.name) &&
        file.size <= 25 * 1024 * 1024,
    );
    setFiles((current) => [
      ...current,
      ...accepted.filter(
        (file) =>
          !current.some(
            (item) => item.name === file.name && item.size === file.size,
          ),
      ),
    ]);
    if (accepted.length !== list.length)
      setNotice("Choose PDF, Word, Markdown, TXT or CSV files under 25 MB.");
  };
  const handleUpload = async () => {
    if (!files.length) return;
    setUploading(true);
    try {
      await uploadDocuments(
        files,
        (name, value) =>
          setProgress((current) => ({ ...current, [name]: value })),
        (name) => setProgress((current) => ({ ...current, [name]: 100 })),
      );
      setFiles([]);
      setProgress({});
      setUploadOpen(false);
      setNotice("Documents uploaded successfully.");
      setDocs(hideDeletedDocuments(await getDocuments()));
    } catch {
      setNotice("Upload failed. Confirm the upload endpoint and try again.");
    } finally {
      setUploading(false);
    }
  };
  const send = async (text = prompt) => {
    const clean = text.trim();
    if (!clean || busy) return;
    const next = [...messages, { role: "user", content: clean }];
    setMessages(next);
    setPrompt("");
    setBusy(true);
    let answer = "";
    setMessages([...next, { role: "assistant", content: "" }]);
    try {
      if (streaming) {
        await streamAsk(clean, selected, (token) => {
          answer += token;
          setMessages([...next, { role: "assistant", content: answer }]);
        });
        if (!answer)
          setMessages([
            ...next,
            {
              role: "assistant",
              content: "The stream completed without returning an answer.",
            },
          ]);
      } else {
        const response = await ask(clean, selected);
        setMessages([...next, { role: "assistant", ...response }]);
      }
    } catch {
      setMessages([
        ...next,
        {
          role: "assistant",
          content:
            answer ||
            "I could not reach the chat stream. Check the API connection and try again.",
        },
      ]);
    } finally {
      setBusy(false);
    }
  };
  const doSearch = async (event) => {
    event.preventDefault();
    if (!searchText.trim()) return;
    setSearching(true);
    try {
      setResults(await searchChunks(searchText, selected));
    } catch {
      setResults([]);
      setNotice("Search failed. Check the semantic search endpoint.");
    } finally {
      setSearching(false);
    }
  };
  const handleDrop = (event) => {
    event.preventDefault();
    setDrag(false);
    queueFiles(event.dataTransfer.files);
  };
  const deleteDocument = async () => {
    if (!detail) return;
    try {
      await api.delete(`/api/vi/document/${encodeURIComponent(detail.id)}`);
      const hiddenIds = new Set(getHiddenDocumentIds());
      hiddenIds.add(detail.id);
      try {
        localStorage.setItem(
          hiddenDocumentsKey,
          JSON.stringify([...hiddenIds]),
        );
      } catch {
        // Keep the document removed for this session if browser storage is unavailable.
      }
      setDocs((current) =>
        current.filter((document) => document.id !== detail.id),
      );
      if (selected === detail.id) setSelected(undefined);
      setDetail(null);
      setNotice("Document removed from this workspace.");
    } catch {
      setNotice("Could not delete this document.");
    }
  };
  const startDocumentChat = () => {
    if (!detail) return;
    setSelected(detail.id);
    setDetail(null);
    setMessages([]);
  };
  return (
    <div className={`app ${dark ? "theme-dark" : "theme-light"}`}>
      <AppHeader
        activeDoc={activeDoc}
        docCount={docs.length}
        dark={dark}
        onSelectAll={() => setSelected(undefined)}
        onSearch={() => setSearchOpen(true)}
        onToggleTheme={() => setDark((value) => !value)}
      />
      <div className="workspace">
        <DocumentSidebar
          docs={docs}
          selected={selected}
          filter={filter}
          dragging={drag}
          onFilter={setFilter}
          onSelect={setSelected}
          onDetails={openDetails}
          onUpload={() => setUploadOpen(true)}
          onDragOver={(event) => {
            event.preventDefault();
            setDrag(true);
          }}
          onDragLeave={() => setDrag(false)}
          onDrop={handleDrop}
        />
        <ChatWorkspace
          activeDoc={activeDoc}
          messages={messages}
          prompt={prompt}
          busy={busy}
          streaming={streaming}
          onStreamingChange={setStreaming}
          onPromptChange={setPrompt}
          onSend={(value) => void send(value)}
          onUpload={() => setUploadOpen(true)}
          onSource={(name) => {
            const document = docs.find((item) => item.name === name);
            if (document) void openDetails(document);
          }}
        />
      </div>
      {notice && (
        <button className="toast" onClick={() => setNotice("")}>
          <CircleHelp size={15} />
          {notice}
          <X size={14} />
        </button>
      )}
      {uploadOpen && (
        <UploadDialog
          files={files}
          progress={progress}
          uploading={uploading}
          drag={drag}
          inputRef={inputRef}
          onClose={() => setUploadOpen(false)}
          onUpload={() => void handleUpload()}
          onSelectFiles={queueFiles}
          onDrop={handleDrop}
          onDragOver={(event) => {
            event.preventDefault();
            setDrag(true);
          }}
          onDragLeave={() => setDrag(false)}
          onRemove={(index) =>
            setFiles((current) => current.filter((_, i) => i !== index))
          }
        />
      )}
      {searchOpen && (
        <SearchDialog
          query={searchText}
          results={results}
          searching={searching}
          onQueryChange={setSearchText}
          onSearch={(event) => void doSearch(event)}
          onClose={() => setSearchOpen(false)}
        />
      )}
      {detail && (
        <DocumentDetailsDialog
          document={detail}
          chunks={chunks}
          loading={chunkBusy}
          onClose={() => setDetail(null)}
          onDelete={() => void deleteDocument()}
          onChat={startDocumentChat}
        />
      )}
    </div>
  );
}
