"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type {
  ChatCompletionMessageParam,
  MLCEngineInterface,
} from "@mlc-ai/web-llm";

export type EngineStatus =
  | "idle"
  | "loading"
  | "ready"
  | "generating"
  | "error";

export type LoadProgress = {
  text: string;
  /** 0–100 */
  percent: number;
};

type ChatOpts = {
  onDelta: (delta: string, full: string) => void;
  signal?: AbortSignal;
};

export function useWebLLM() {
  const workerRef = useRef<Worker | null>(null);
  const engineRef = useRef<MLCEngineInterface | null>(null);

  const [status, setStatus] = useState<EngineStatus>("idle");
  const [activeModelId, setActiveModelId] = useState<string | null>(null);
  const [progress, setProgress] = useState<LoadProgress | null>(null);
  const [error, setError] = useState<string | null>(null);

  const ensureWorker = useCallback(() => {
    if (!workerRef.current) {
      workerRef.current = new Worker(
        new URL("../worker/llm.worker.ts", import.meta.url),
        { type: "module" },
      );
    }
    return workerRef.current;
  }, []);

  useEffect(() => {
    return () => {
      workerRef.current?.terminate();
      workerRef.current = null;
      engineRef.current = null;
    };
  }, []);

  const load = useCallback(async (modelId: string) => {
    const worker = ensureWorker();
    if (typeof navigator !== "undefined" && !("gpu" in navigator)) {
      setStatus("error");
      setError(
        "WebGPU is not available in this browser. Try the latest Chrome or Edge on desktop.",
      );
      return;
    }

    setStatus("loading");
    setError(null);
    setProgress({ text: "Preparing…", percent: 0 });

    const initProgressCallback = (report: {
      progress: number;
      text: string;
    }) => {
      setProgress({
        text: report.text,
        percent: Math.round((report.progress ?? 0) * 100),
      });
    };

    try {
      const { CreateWebWorkerMLCEngine } = await import("@mlc-ai/web-llm");

      if (engineRef.current) {
        // Engine already exists — just swap the loaded weights.
        engineRef.current.setInitProgressCallback(initProgressCallback);
        await engineRef.current.reload(modelId);
      } else {
        engineRef.current = await CreateWebWorkerMLCEngine(worker, modelId, {
          initProgressCallback,
        });
      }
      setActiveModelId(modelId);
      setStatus("ready");
      setProgress(null);
    } catch (err) {
      console.error(err);
      setStatus("error");
      setError(err instanceof Error ? err.message : String(err));
    }
  }, [ensureWorker]);

  const chat = useCallback(
    async (messages: ChatCompletionMessageParam[], opts: ChatOpts) => {
      const engine = engineRef.current;
      if (!engine) throw new Error("Model is not loaded yet.");

      setStatus("generating");
      let full = "";
      try {
        const chunks = await engine.chat.completions.create({
          messages,
          stream: true,
          stream_options: { include_usage: true },
          temperature: 0.7,
        });

        for await (const chunk of chunks) {
          if (opts.signal?.aborted) {
            await engine.interruptGenerate();
            break;
          }
          const delta = chunk.choices[0]?.delta.content ?? "";
          if (delta) {
            full += delta;
            opts.onDelta(delta, full);
          }
        }
      } finally {
        setStatus("ready");
      }
      return full;
    },
    [],
  );

  /** Non-streaming JSON completion for structured evaluation steps. */
  const completeJson = useCallback(
    async (prompt: string, temperature = 0) => {
      const engine = engineRef.current;
      if (!engine) throw new Error("Model is not loaded yet.");

      setStatus("generating");
      try {
        const reply = await engine.chat.completions.create({
          messages: [{ role: "user", content: prompt }],
          temperature,
          stream: false,
          response_format: { type: "json_object" },
        });
        return reply.choices[0]?.message?.content ?? "";
      } finally {
        setStatus("ready");
      }
    },
    [],
  );

  const interrupt = useCallback(async () => {
    await engineRef.current?.interruptGenerate();
  }, []);

  return {
    status,
    activeModelId,
    progress,
    error,
    load,
    chat,
    completeJson,
    interrupt,
  };
}
