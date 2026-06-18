export type ModelOption = {
  id: string;
  label: string;
  /** Approximate download / VRAM footprint, shown to help users pick. */
  note: string;
};

// Hand-picked, browser-friendly models ordered from lightest to heaviest.
// Smaller models download faster and run on more devices; larger ones are
// noticeably smarter but need a capable GPU and more memory.
// All ids are taken from WebLLM's `prebuiltAppConfig.model_list`.
export const MODELS: ModelOption[] = [
  {
    id: "Qwen2.5-0.5B-Instruct-q4f16_1-MLC",
    label: "Qwen2.5 0.5B",
    note: "~0.5 GB · fastest, runs almost anywhere",
  },
  {
    id: "Llama-3.2-1B-Instruct-q4f32_1-MLC",
    label: "Llama 3.2 1B",
    note: "~1.1 GB · great lightweight default",
  },
  {
    id: "Qwen2.5-1.5B-Instruct-q4f16_1-MLC",
    label: "Qwen2.5 1.5B",
    note: "~1.3 GB · strong for its size",
  },
  {
    id: "gemma-2-2b-it-q4f16_1-MLC",
    label: "Gemma 2 2B",
    note: "~1.6 GB · balanced quality",
  },
  {
    id: "Llama-3.2-3B-Instruct-q4f16_1-MLC",
    label: "Llama 3.2 3B",
    note: "~2.3 GB · higher quality",
  },
  {
    id: "Phi-3.5-mini-instruct-q4f16_1-MLC",
    label: "Phi 3.5 Mini",
    note: "~2.5 GB · capable reasoning",
  },
  {
    id: "Llama-3.1-8B-Instruct-q4f32_1-MLC",
    label: "Llama 3.1 8B",
    note: "~5.3 GB · needs a strong GPU",
  },
];

export const DEFAULT_MODEL_ID = "Llama-3.2-1B-Instruct-q4f32_1-MLC";
