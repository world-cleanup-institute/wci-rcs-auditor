// Web Worker that hosts the WebLLM inference engine.
// Running the engine off the main thread keeps the UI responsive while the
// model loads (downloading hundreds of MB) and during token generation.
import { WebWorkerMLCEngineHandler } from "@mlc-ai/web-llm";

const handler = new WebWorkerMLCEngineHandler();

self.onmessage = (msg: MessageEvent) => {
  handler.onmessage(msg);
};
