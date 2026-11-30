# Vouchfolio

Sai Teja Batta's portfolio, at [battasaiteja.dev](https://battasaiteja.dev). Ask it about the work: every sentence it
writes is checked against the passage it cites, and sentences that fail are withheld.

- **Eight measured stages:** route, embed, vector search, word search, fuse, select, write, verify (`src/lib/rag`)
- **Knowledge map:** a 2-D PCA of the real passage embeddings; your question is projected into the same space
- **Honest fallbacks:** no model, quoted sources; no vectors, word search; no evidence, it says so
- **Owner console:** `/admin`, with row-level security in Supabase

Next.js, TypeScript, Supabase (Postgres, pgvector), Gemini.

```bash
npm install
npm run dev
npm test
```

Formerly NEXUS.
