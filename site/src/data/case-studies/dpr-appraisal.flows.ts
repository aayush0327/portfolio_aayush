import type { Flow, FlowNode } from "./types";

const n = (id: string, label: string, sub: string | undefined, c: number, r: number, shape?: FlowNode["shape"]): FlowNode => ({
  id, label, sub, c, r, shape,
});

export const servingFlow: Flow = {
  nodes: [
    n("app", "PARAKH app", "concurrency 10 → 32", 0, 0, "pill"),
    n("gw", "API gateway", "cap 20 → 64", 1, 0),
    n("sched", "vLLM scheduler", "max_num_seqs", 2, 0),
    n("prefill", "Prefill", "prompt tokens", 3, 0),
    n("decode", "Decode", "one token / step", 4, 0),
    n("stream", "Token stream", "back to caller", 5, 0, "pill"),
    n("kv", "GPU memory", "KV cache", 3, 1, "store"),
  ],
  groups: [
    { label: "Application layer", nodes: ["app", "gw"] },
    { label: "Model server: vLLM 0.19.1 on MI300X", nodes: ["sched", "prefill", "decode", "kv"] },
  ],
  edges: [
    { from: "app", to: "gw" },
    { from: "gw", to: "sched" },
    { from: "sched", to: "prefill" },
    { from: "prefill", to: "decode" },
    { from: "decode", to: "stream" },
    { from: "prefill", to: "kv" },
    // shifted right so it doesn't share the prefill → kv segment
    { from: "kv", to: "decode", dashed: true, offset: 40 },
  ],
  steps: [
    { node: "app", text: "PARAKH sends long document prompts: OCR pages, rule-book passages and extraction schemas. Its own concurrency cap was 10, raised to 32." },
    { node: "gw", text: "The API gateway in front of the model caps in-flight requests too: 20, raised to 64." },
    { node: "sched", text: "vLLM's scheduler decides how many sequences run per step (max_num_seqs) and how many prompt tokens each step may process." },
    { node: "prefill", text: "Prefill reads the whole prompt. For this workload it is most of the GPU's work." },
    { node: "kv", text: "Prefill writes the prompt's keys and values into the KV cache in GPU memory." },
    { node: "decode", text: "Decode reads the KV cache and emits one token per step, shared across every running sequence." },
    { node: "stream", text: "Tokens stream back to the caller. Concurrency was capped at three points on this path; two were outside the model server." },
  ],
};

export const tuningFlow: Flow = {
  nodes: [
    n("prompts", "Production prompts", "fixed concurrency", 0, 0, "pill"),
    n("e1", "Experiment 1", "token budget 8K → 20K", 1, 0),
    n("e2", "Experiment 2", "max_num_seqs 25 → 64", 2, 0),
    n("e3", "App + gateway", "10 → 32 · 20 → 64", 3, 0),
    n("r1", "TTFT P95", "39.4 → 4.9 s", 1, 1, "store"),
    n("r2", "Throughput 334 tok/s", "ITL P95 318 ms · KV 91%", 2, 1, "store"),
    n("r3", "App throughput", "221 → 890 tok/s", 3, 1, "store"),
  ],
  groups: [
    { label: "One change per experiment", nodes: ["e1", "e2", "e3"] },
    { label: "What moved", nodes: ["r1", "r2", "r3"] },
  ],
  edges: [
    { from: "prompts", to: "e1" },
    { from: "e1", to: "e2" },
    { from: "e2", to: "e3" },
    { from: "e1", to: "r1" },
    { from: "e2", to: "r2" },
    { from: "e3", to: "r3" },
  ],
  steps: [
    { node: "prompts", text: "Every run replays production prompts at a fixed concurrency and records TTFT, ITL, latency percentiles and peak KV-cache use." },
    { node: "e1", text: "First the scheduler's per-step token budget, at 25 concurrent requests." },
    { node: "r1", text: "In that run P95 time to first token fell from 39.4 s to 4.9 s, and output throughput rose from 121 to 269 tok/s." },
    { node: "e2", text: "Then the number of concurrent sequences, at 100 offered requests." },
    { node: "r2", text: "Throughput and TTFT improved, but inter-token latency got worse and the KV cache peaked at 91%." },
    { node: "e3", text: "Finally the concurrency caps in the application and the gateway, outside the model server." },
    { node: "r3", text: "A two-minute queue in front of the model disappeared, and application-level throughput rose from 221 to 890 tok/s." },
  ],
};
