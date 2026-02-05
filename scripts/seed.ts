// scripts/seed.ts
import { Pinecone } from '@pinecone-database/pinecone';
import OpenAI from 'openai';
import * as dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import csv from 'csv-parser';

// Load environment variables
dotenv.config({ path: '.env.local' });

// Initialize Clients
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const pinecone = new Pinecone({ apiKey: process.env.PINECONE_API_KEY! });

type CSV_MOVIE = {
  movie_id: string;
  title: string;
  plot: string;
  genres: string;
  img: string;
};

type MovieRow = {
  id: string;
  title: string;
  plot: string;
  genre: string;
  poster: string;
}

// HELPER: Cleans "['Action', 'Adventure']" -> "Action, Adventure"
function normalizeGenre(raw: string): string {
  if (!raw) return "Unknown";
  try {
    // 1. If it looks like a python list ['A', 'B'], replace single quotes with double for JSON
    const clean = raw.replace(/'/g, '"'); 
    // 2. Try to parse it as a JSON array
    const parsed = JSON.parse(clean);
    if (Array.isArray(parsed)) {
      return parsed.join(", ");
    }
    return raw;
  } catch (e) {
    // 3. Fallback: simple regex to remove brackets and quotes
    return raw.replace(/[\[\]"']/g, "").trim();
  }
}

// Helper to fix TMDB paths
function getFullPosterUrl(path: string): string {
  if (!path) return "";
  // If it's already a full URL, leave it alone
  if (path.startsWith("http")) return path;
  // If it's a TMDB path (starts with /), prepend the domain
  return `https://image.tmdb.org/t/p/original${path}`;
}

async function seed() {
  console.log("Starting seeding process...");

  const indexName = process.env.PINECONE_INDEX_NAME || "netflix-semantic-search";
  const index = pinecone.index(indexName);

  const movies: MovieRow[] = [];

  console.log("Reading movies.csv...")
  await new Promise((resolve, reject) => {
    fs.createReadStream("movies.csv")
      .pipe(csv())
      .on('data', (row: CSV_MOVIE) => {
        if (row.title && row.plot && row.img) {
          movies.push({
            id: row.movie_id || `mv-${Date.now()}-${Math.random()}`,
            title: row.title,
            plot: row.plot,
            genre: normalizeGenre(row.genres),
            poster: getFullPosterUrl(row.img)
          })
        }
      }).on("end", () => resolve(true)).on("error", (error) => reject(error))
  });

  console.log(`CSV parsed. Found ${movies.length} valid movies.`);

  const moviesToProcess = movies.slice(1000);
  const BATCH_SIZE = 50;
  console.log(`Processing ${movies.length} movies...`);

  for (let i = 0; i < moviesToProcess.length; i += BATCH_SIZE) {
    const batch = movies.slice(i, i + BATCH_SIZE);

    const vectors = await Promise.all(batch.map(async (movie) => {
      try {
        
        const input = `${movie.title} ${movie.genre}: ${movie.plot}`;

        const res = await openai.embeddings.create({
          model: "text-embedding-3-small",
          input,
          encoding_format: 'float'
        });

        return {
          id: `${movie.id}`,
          values: res.data[0].embedding,
          metadata: {
            title: movie.title,
            genre: movie.genre,
            overview: movie.plot,
            poster_path: movie.poster
          }
        }
      } catch (error) {
        console.error(`Skipping ${movie.title}: Embedding failed.`)
        return null;
      }
        
    }));

    const validVectors = vectors.filter(v => v !== null) as any[];
    if (validVectors.length > 0) {
      await index.upsert(validVectors);
      const progress = Math.round(((i + BATCH_SIZE) / movies.length) * 100);
      console.log(`[${progress}%] Inserted batch ${i} - ${i + BATCH_SIZE}`)
    }
  }
  console.log("Seeding completed.");
}

seed().catch(console.error)