"use client";

import { useEffect, useRef, useState } from "react";
import { AppNav } from "@/components/AppNav";
import { ModelControls } from "@/components/ModelControls";
import { RotatingTip } from "@/components/RotatingTip";
import { useWebLLM } from "@/hooks/useWebLLM";
import { MODELS, DEFAULT_MODEL_ID } from "@/lib/models";
import { CHAT_STARTER_PROMPTS, MODEL_LOAD_TIPS } from "@/lib/ui/delight-copy";

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

const SYSTEM_PROMPT =
  "You are a helpful, concise AI assistant running entirely in the user's browser.";

const uid = () => Math.random().toString(36).slice(2);

export default function Home() {
  const { status, activeModelId, progress, error, load, chat, interrupt } =
    useWebLLM();

  const [selectedModel, setSelectedModel] = useState(DEFAULT_MODEL_ID ?? "");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");

  const abortRef = useRef<AbortController | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const isLoading = status === "loading";
  const isGenerating = status === "generating";
  const isReady = status === "ready" || status === "generating";

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: reduced ? "auto" : "smooth",
    });
  }, [messages]);

  async function handleSend() {
    const text = input.trim();
    if (!text || !isReady || isGenerating) return;

    const userMsg: ChatMessage = { id: uid(), role: "user", content: text };
    const assistantId = uid();
    const history = [...messages, userMsg];

    setMessages([
      ...history,
      { id: assistantId, role: "assistant", content: "" },
    ]);
    setInput("");

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      await chat(
        [
          { role: "system", content: SYSTEM_PROMPT },
          ...history.map((m) => ({ role: m.role, content: m.content })),
        ],
        {
          signal: controller.signal,
          onDelta: (_delta, full) => {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantId ? { ...m, content: full } : m,
              ),
            );
          },
        },
      );
    } catch (err) {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === assistantId
            ? {
                ...m,
                content: `⚠️ ${err instanceof Error ? err.message : String(err)}`,
              }
            : m,
        ),
      );
    } finally {
      abortRef.current = null;
    }
  }

  function handleStop() {
    abortRef.current?.abort();
    interrupt();
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  const activeLabel =
    MODELS.find((m) => m.id === activeModelId)?.label ?? activeModelId;

  return (
    <div className="flex h-dvh flex-col bg-canvas">
      <AppNav
        actions={
          <ModelControls
            compact
            selectedModel={selectedModel}
            onModelChange={setSelectedModel}
            onLoad={() => load(selectedModel)}
            isLoading={isLoading}
            isReady={isReady}
            activeModelId={activeModelId}
          />
        }
      />

      {isLoading && progress && (
        <div className="border-b border-border bg-surface px-4 py-3 sm:px-6">
          <div className="mx-auto max-w-2xl">
            <div className="mb-1 flex justify-between text-xs text-text-muted">
              <span className="truncate pr-2">{progress.text}</span>
              <span className="tabular-nums">{progress.percent}%</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-border">
              <div
                className="motion-bar h-full rounded-full bg-accent"
                style={{ width: `${progress.percent}%` }}
              />
            </div>
            <RotatingTip active tips={MODEL_LOAD_TIPS} className="mt-2" />
          </div>
        </div>
      )}

      {error && (
        <div className="border-b border-red-200 bg-danger-bg px-4 py-3 text-sm text-danger sm:px-6">
          {error}
        </div>
      )}

      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-8 sm:px-6">
        <div className="mx-auto flex max-w-2xl flex-col gap-4">
          {messages.length === 0 && (
            <div className="mt-16 text-center">
              <h2 className="text-2xl font-semibold tracking-tight text-brand text-balance">
                {activeModelId
                  ? `Chatting with ${activeLabel}`
                  : "Browser-local AI"}
              </h2>
              <p className="mx-auto mt-2 max-w-md text-sm text-text-muted text-pretty">
                {activeModelId
                  ? "Ask anything — inference runs on your device and messages never leave this browser."
                  : "Pick a model above and press Load. Weights download once, then stay cached locally."}
              </p>
              {isReady && (
                <div className="mx-auto mt-6 flex max-w-md flex-wrap justify-center gap-2">
                  {CHAT_STARTER_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => setInput(prompt)}
                      className="motion-press motion-transition rounded-full border border-border bg-surface px-3.5 py-1.5 text-left text-xs text-text-muted hover:border-accent/30 hover:text-text focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {messages.map((m) => (
            <div
              key={m.id}
              className={
                m.role === "user" ? "flex justify-end" : "flex justify-start"
              }
            >
              <div
                className={`motion-fade-in ${
                  m.role === "user"
                    ? "max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-md bg-brand px-4 py-2.5 text-sm text-white"
                    : "max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-bl-md border border-border bg-surface px-4 py-2.5 text-sm text-text shadow-sm"
                }`}
              >
                {m.content || (
                  <span className="inline-flex gap-1">
                    <Dot delay={0} />
                    <Dot delay={150} />
                    <Dot delay={300} />
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-border bg-surface px-4 py-4 sm:px-6">
        <div className="mx-auto flex max-w-2xl items-end gap-2">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            rows={1}
            placeholder={
              isReady ? "Type a message…" : "Load a model to start chatting"
            }
            disabled={!isReady}
            className="max-h-40 min-h-[44px] flex-1 resize-none rounded-xl border border-border bg-canvas px-3.5 py-2.5 text-sm text-text outline-none placeholder:text-text-muted focus:border-accent focus:ring-2 focus:ring-accent/20 disabled:opacity-50"
          />
          {isGenerating ? (
            <button
              type="button"
              onClick={handleStop}
              className="motion-press motion-transition h-[44px] shrink-0 rounded-xl border border-border bg-surface px-4 text-sm font-medium text-text-muted hover:text-text"
            >
              Stop
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSend}
              disabled={!isReady || !input.trim()}
              className="motion-press motion-transition h-[44px] shrink-0 rounded-xl bg-brand px-4 text-sm font-medium text-white hover:bg-brand-hover disabled:cursor-not-allowed disabled:opacity-40"
            >
              Send
            </button>
          )}
        </div>
        <p className="mx-auto mt-2 max-w-2xl text-center text-[11px] text-text-muted">
          {MODELS.find((m) => m.id === selectedModel)?.note}
        </p>
      </div>
    </div>
  );
}

function Dot({ delay = 0 }: { delay?: number }) {
  return (
    <span
      className="motion-pulse-soft inline-block h-1.5 w-1.5 rounded-full bg-text-muted"
      style={{ animationDelay: `${delay}ms` }}
    />
  );
}
