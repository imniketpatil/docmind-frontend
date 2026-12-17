import axios from "axios";
/** The backend's application-dev.yml runs Spring on port 8081. */
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:8081",
  timeout: 60000,
});
const dataOf = (response) =>
  response && typeof response === "object" && "data" in response
    ? response.data
    : response;
export const normalizeDoc = (doc) => ({
  id: String(doc.uuid ?? doc.id ?? doc.documentId ?? doc.name),
  name: doc.fileName ?? doc.name ?? doc.filename ?? "Untitled document",
  size: doc.fileSize ?? doc.size,
  status: doc.status ?? doc.state ?? "INDEXED",
  chunks:
    doc.totalChunks ??
    doc.chunksCreated ??
    doc.chunkCount ??
    doc.chunks?.length ??
    0,
  pages: doc.totalPages ?? doc.pageCount ?? doc.pages,
  uploadedAt: doc.createAt ?? doc.createdAt ?? doc.uploadedAt,
});
const normalizeCitation = (item) => ({
  id: item.chunkIndex ?? item.id,
  documentId: item.documentId,
  fileName: item.fileName,
  content: item.snippet ?? item.content ?? item.text ?? "",
  page: item.pageNumber ?? item.page,
  score: item.similarityScore ?? item.score,
  chunkIndex: item.chunkIndex,
});
export const getDocuments = async () => {
  const { data } = await api.get("/api/vi/document");
  const rows = dataOf(data);
  return (Array.isArray(rows) ? rows : []).map(normalizeDoc);
};
/** Uploads one file per request to preserve a separate progress bar for each file. */
export const uploadDocuments = (files, progress, done) =>
  Promise.all(
    files.map((file) => {
      const body = new FormData();
      body.append("file", file);
      return api
        .post("/api/vi/document/upload", body, {
          onUploadProgress: (event) =>
            progress(
              file.name,
              event.total ? Math.round((event.loaded * 100) / event.total) : 0,
            ),
        })
        .then(() => done(file.name));
    }),
  );
export async function ask(question, documentId) {
  const { data } = await api.post("/api/v1/chat/query", {
    question,
    // The backend DTO currently spells this field "doucmentId".
    ...(documentId ? { doucmentId: documentId } : {}),
  });
  const result = dataOf(data);
  return {
    content: result.answer ?? "The chat service returned an empty answer.",
    sources: (result.citations ?? []).map((source) => ({
      name: source.fileName ?? "Unknown document",
      page: source.pageNumber,
      score: source.similarityScore,
    })),
  };
}
/** GET stream endpoint; fetch reads the SSE response while sending query parameters. */
export async function streamAsk(question, documentId, onToken) {
  const baseUrl = api.defaults.baseURL || window.location.origin;
  const params = new URLSearchParams({ question });
  if (documentId) params.set("doucmentId", documentId);
  const response = await fetch(
    `${baseUrl.replace(/\/$/, "")}/api/v1/chat/stream?${params.toString()}`,
    { method: "GET", headers: { Accept: "text/event-stream" } },
  );
  if (!response.ok)
    throw new Error(`Streaming request failed (${response.status})`);
  if (!response.body)
    throw new Error("Streaming response body is unavailable in this browser.");
  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  const isEventStream =
    response.headers.get("content-type")?.includes("text/event-stream") ?? true;
  let pending = "";
  const emitEvent = (event) => {
    const token = event
      .split(/\r?\n/)
      .filter((line) => line.startsWith("data:"))
      .map((line) => line.slice(5).replace(/^ /, ""))
      .join("\n");
    if (token && token !== "[DONE]") onToken(token);
  };
  while (true) {
    const { value, done } = await reader.read();
    pending += decoder.decode(value, { stream: !done });
    if (!isEventStream) {
      if (pending) onToken(pending);
      pending = "";
    } else {
      const events = pending.split(/\r?\n\r?\n/);
      pending = events.pop() ?? "";
      events.forEach(emitEvent);
    }
    if (done) break;
  }
  if (isEventStream && pending.trim()) emitEvent(pending);
}
export async function searchChunks(query, documentId) {
  const { data } = await api.post("/api/v1/chat/search/similarity", {
    query,
    ...(documentId ? { documentId } : {}),
  });
  const result = dataOf(data);
  return (result.matches ?? []).map(normalizeCitation);
}
/** There is no raw chunk listing endpoint. Use similarity search scoped to this document for a sample. */
export const getChunks = (documentId, documentName) =>
  searchChunks(documentName, documentId);
