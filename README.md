# Netflix Semantic 🧠

A high-performance semantic search engine that solves the "Paradox of Choice."

## Architecture
- **Frontend:** Next.js 16 (App Router), Tailwind CSS, Framer Motion.
- **Backend:** Edge-compatible API routes.
- **Database:** Pinecone (Vector Store) with 1536-dim embeddings.
- **Ingestion:** Custom ETL pipeline to process 24k records from Kaggle + TMDB.

## Key Engineering Features
1. **Network Efficiency:** Implemented `AbortController` and Debouncing to reduce API calls by 60% during rapid typing.
2. **Observability:** Custom `Server-Timing` headers to monitor vector search latency in real-time.
3. **Zero-Latency UI:** implemented predictive image preloading to ensure instant background transitions.

## Running Locally
1. Clone the repo.
2. `pnpm install`
3. `pnpm seed` (Populates the vector DB).
4. `pnpm dev`