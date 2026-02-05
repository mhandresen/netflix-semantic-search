import { OpenAI } from "openai";
import { Pinecone } from "@pinecone-database/pinecone";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

export const dynamic = "force-dynamic";

export const runtime = "nodejs";

const SearchSchema = z.object({
  query: z.string().min(1).max(200), // Cap length to prevent token abuse
});

interface MovieMetadata {
  title: string;
  genre: string;
  overview: string;
  poster_path: string;
}

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const pinecone = new Pinecone({ apiKey: process.env.PINECONE_API_KEY! });

export async function POST(req: NextRequest) {
  const startTime = performance.now();

  try {

    const body = await req.json();
    const validation = SearchSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { error: "Invalid Input", details: validation.error },
        { status: 400 }
      );
    }

    const { query } = validation.data;

    // 2. Generate Embedding (OpenAI)
    const embeddingResponse = await openai.embeddings.create({
      model: "text-embedding-3-small",
      input: query,
    });

    const embedding = embeddingResponse.data[0].embedding;

    // 3. Query Pinecone
    const indexName = process.env.PINECONE_INDEX_NAME || "netflix-semantic-search";
    const index = pinecone.index(indexName);

    const searchResponse = await index.query({
      vector: embedding,
      topK: 10,
      includeMetadata: true,
    });

    // 4. Transform Data
    const matches = searchResponse.matches.map((match) => ({
      id: match.id,
      score: match.score,
      title: (match.metadata as unknown as MovieMetadata).title,
      overview: (match.metadata as unknown as MovieMetadata).overview,
      genre: (match.metadata as unknown as MovieMetadata).genre,
      poster_path: (match.metadata as unknown as MovieMetadata).poster_path
    }));

    // 5. Create Response & Attach Telemetry
    const endTime = performance.now();
    const duration = Math.round(endTime - startTime);

    const response = NextResponse.json({ data: matches });

    response.headers.set("Server-Timing", `search;dur=${duration}`);

    return response;

  } catch (error) {
    console.error("[API Error]", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}