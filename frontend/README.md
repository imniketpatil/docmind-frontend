# DocMind frontend

React + JavaScript + Vite frontend styled with Tailwind CSS 4. The interface follows the provided DocMind screenshots and includes a document library, upload queue with per-file progress, grounded chat, prompt templates, semantic chunk search, and document chunk details.

## Start

1. Copy `.env.example` to `.env` and set `VITE_API_BASE_URL` to the backend origin.
2. Run `npm install` and `npm run dev` from this folder.

`VITE_SWAGGER_URL` optionally sets the Swagger API link. The backend's `application-dev.yml` sets port `8081`, which is the frontend default.

## Source layout

```text
src/
├── components/
│   ├── dialogs/              # Upload, semantic search, document details
│   ├── AppHeader.jsx         # Global navigation and actions
│   ├── ChatWorkspace.jsx     # Chat, prompt templates and composer
│   └── DocumentSidebar.jsx   # Knowledge base and document list
├── utils/
│   └── format.js             # Shared file size formatting
├── api.js                    # Backend client and endpoint calls
├── App.jsx                   # Application state and feature orchestration
├── main.jsx                  # React entry point
└── styles.css                # Theme and responsive styles
```

## Backend mapping

| Feature | Backend request / response |
| --- | --- |
| List documents | `GET /api/vi/document`; reads `ApiResponse.data[]` and maps `uuid`, `fileName`, `fileSize`, `totalPages`, `totalChunks`, `createAt`, `status` |
| Upload file | `POST /api/vi/document/upload`, multipart field `file`; one request per file for individual progress |
| Chat | `GET /api/v1/chat/stream`; sends `question` and optional `doucmentId` (backend DTO spelling) as query parameters; reads Server-Sent Events as answer tokens |
| Semantic search | `POST /api/v1/chat/search/similarity`; sends `query` and optional `documentId`; maps `matches[].snippet`, `fileName`, `pageNumber`, `similarityScore`, and `chunkIndex` |
| Document detail | Uses document metadata and semantic search scoped to the document for matching chunk samples |
| Delete | `DELETE /api/vi/document/{id}` |

The GET stream endpoint must bind `question` and optional `doucmentId` from query parameters (`@ModelAttribute` or `@RequestParam`), not `@RequestBody`; browser GET requests cannot carry a request body. Set `produces = MediaType.TEXT_EVENT_STREAM_VALUE` on the mapping for a reliable SSE response. The chat stream returns answer text only; it does not include the citations provided by `/api/v1/chat/query`. Other JSON endpoints return the backend `ApiResponse` wrapper, so the frontend unwraps its `data` field. The backend does not expose a raw chunk listing route; document details therefore show semantic matches (up to the backend's default top K), not every stored chunk. The frontend records successfully deleted document IDs in local storage and hides them from future list refreshes, which also avoids showing metadata rows if the backend leaves them behind.

The dev YAML puts multipart limits under `app.servlet.multipart`; Spring Boot expects them under `spring.servlet.multipart`, so the configured 25 MB / 50 B limits are not applied as written. Spring's defaults may reject larger documents. I left backend code untouched as requested. Also verify CORS in the active dev profile: it combines wildcard allowed origins with credentials enabled, which can be rejected by Spring's CORS validation in browsers.
