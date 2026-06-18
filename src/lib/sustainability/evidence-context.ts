import type { EvidenceFile } from "./types";

const CHUNK_SIZE = 900;
const CHUNK_OVERLAP = 120;
const MAX_SNIPPETS = 3;

function tokenize(text: string): Set<string> {
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length > 2),
  );
}

function keywordScore(query: string, chunk: string): number {
  const qTokens = tokenize(query);
  if (qTokens.size === 0) return 0;
  const cTokens = tokenize(chunk);
  let hits = 0;
  for (const t of qTokens) {
    if (cTokens.has(t)) hits++;
  }
  return hits / qTokens.size;
}

function chunkText(text: string): string[] {
  if (text.length <= CHUNK_SIZE) return [text];
  const chunks: string[] = [];
  let start = 0;
  while (start < text.length) {
    chunks.push(text.slice(start, start + CHUNK_SIZE));
    start += CHUNK_SIZE - CHUNK_OVERLAP;
  }
  return chunks;
}

export function rankSnippets(
  query: string,
  text: string,
  maxSnippets = MAX_SNIPPETS,
): string {
  const chunks = chunkText(text);
  const ranked = chunks
    .map((chunk) => ({ chunk, score: keywordScore(query, chunk) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, maxSnippets)
    .filter((c) => c.score > 0);

  if (ranked.length === 0) return text.slice(0, CHUNK_SIZE * maxSnippets);
  return ranked.map((r) => r.chunk).join("\n...\n");
}

export async function extractTextFromFile(file: File): Promise<string> {
  const mime = file.type || "application/octet-stream";
  const name = file.name.toLowerCase();

  if (
    mime.startsWith("text/") ||
    name.endsWith(".txt") ||
    name.endsWith(".md") ||
    name.endsWith(".csv") ||
    name.endsWith(".json")
  ) {
    return file.text();
  }

  if (mime === "application/pdf" || name.endsWith(".pdf")) {
    return extractPdfText(file);
  }

  return "";
}

async function extractPdfText(file: File): Promise<string> {
  try {
    const pdfjs = await import("pdfjs-dist");
    if (typeof window !== "undefined") {
      pdfjs.GlobalWorkerOptions.workerSrc = new URL(
        "pdfjs-dist/build/pdf.worker.min.mjs",
        import.meta.url,
      ).toString();
    }
    const buffer = await file.arrayBuffer();
    const doc = await pdfjs.getDocument({ data: buffer }).promise;
    const pages: string[] = [];
    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i);
      const content = await page.getTextContent();
      pages.push(content.items.map((item) => ("str" in item ? item.str : "")).join(" "));
    }
    return pages.join("\n");
  } catch {
    return "";
  }
}

export async function fileToEvidence(file: File, id: string): Promise<EvidenceFile> {
  const extractedText = await extractTextFromFile(file);
  return {
    id,
    name: file.name,
    mimeType: file.type || "application/octet-stream",
    extractedText,
  };
}

export function enrichEvidenceForQuestion(
  questionText: string,
  answer: string,
  files: EvidenceFile[],
): EvidenceFile[] {
  const query = `${questionText} ${answer}`;
  return files.map((f) => ({
    ...f,
    extractedText: f.extractedText
      ? rankSnippets(query, f.extractedText)
      : "",
  }));
}
