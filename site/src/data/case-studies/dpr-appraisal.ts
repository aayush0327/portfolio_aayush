import type { CaseStudy } from "./types";
import { servingFlow, tuningFlow } from "./dpr-appraisal.flows";

// Source: case-study text supplied by the user (self-hosted Gemma 4 31B serving for PARAKH,
// the DPR appraisal platform). Numbers keep their evidence class: Benchmark (controlled runs),
// Observed (seen at the application) or Production. Experiments 1 and 2 are separate
// snapshots and are never combined. No code: the launch-flag diff is shown as a table.

export const dprAppraisal: CaseStudy = {
  slug: "dpr-appraisal",
  title: "Gemma 4 31B: Self-Hosted LLM Inference",
  subtitle: "Serving a 31B model for a prefill-heavy document workload on one AMD MI300X",
  category: "infra-docai",
  featured: true,
  summary:
    "Self-hosted serving of google/gemma-4-31B-it on vLLM for PARAKH, the DPR appraisal platform, and the document platforms around it. I benchmarked it with production prompts and tuned it, and found that the biggest bottleneck wasn't in the model server at all.",
  period: "2026",
  role: "Owned serving, benchmarking & tuning",
  status: "Production",
  tags: ["LLM Inference", "vLLM", "AMD MI300X", "ROCm", "Benchmarking", "Gemma"],
  preview: ["Prompts", "Gateway", "Scheduler", "Prefill", "Decode", "KV cache"],
  highlights: [
    {
      title: "P95 time to first token: 39.4 → 4.9 s",
      text: "Raising vLLM's per-step token budget for long document prompts, in a controlled run at 25 concurrent production prompts.",
    },
    {
      title: "Application throughput: 221 → 890 tok/s",
      text: "The largest gain came from two concurrency caps in front of the model: the application's and the gateway's.",
    },
    {
      title: "≈60 concurrent production requests",
      text: "Verified on the production deployment, on a single virtualised MI300X.",
    },
  ],
  sections: {
    overview: [
      {
        type: "p",
        text: "PARAKH and the document platforms send the model long inputs: pages of OCR text, rule-book passages and extraction schemas. They expect comparatively short answers. That makes the workload **prefill-dominated**: most of the GPU's work goes into reading the prompt, not generating tokens.",
      },
      {
        type: "p",
        text: "I owned the self-hosted serving of google/gemma-4-31B-it on vLLM 0.19.1, running in a container on an AMD Instinct MI300X virtual GPU at Silver Touch Technologies. I benchmarked it with production prompts and tuned it. The deployment was verified at roughly 60 concurrent production requests.",
      },
      {
        type: "p",
        text: "This case study covers three changes and what each one cost. Two were vLLM scheduler settings, measured in controlled runs. The third was outside the model server entirely: concurrency caps in the application and the API gateway.",
      },
    ],
    problem: [
      {
        type: "p",
        text: "Document-processing requests carry large prompts. When many arrive together, each needs its prefill pass before it can emit a first token. Under the initial configuration, requests waited a long time for a first token, and aggregate throughput was low.",
      },
      {
        type: "p",
        text: "Throughput, time to first token (TTFT) and inter-token latency (ITL) pull against each other: improving one usually moves another. So the goal wasn't one number, but a configuration whose trade-offs match how the applications actually use the model.",
      },
      {
        type: "table",
        head: ["", "Details"],
        rows: [
          ["Who felt it", "The internal applications calling the model, PARAKH's document pipeline first, and the engineers waiting on their batch jobs"],
          ["Why it mattered", "Slow first tokens and long queues held up every downstream stage; throughput set how fast large document sets could be processed at all"],
          ["Functional needs", "Serve the model behind an API used by several internal applications; handle concurrent requests with long document-derived prompts"],
          ["Non-functional needs", "Low TTFT at realistic concurrency; high aggregate throughput for batch jobs; usable ITL for streaming; predictable GPU memory with KV-cache headroom"],
          ["Constraints", "One MI300X virtual GPU on ROCm, not a cluster; input-heavy prompts; a shared serving stack where other traffic can affect a measurement"],
        ],
      },
    ],
    role: [
      {
        type: "table",
        head: ["", "What"],
        rows: [
          ["I designed", "The benchmarking approach (production prompts at fixed concurrency, recording TTFT, ITL, latency percentiles and KV-cache use per run) and the tuning sequence: token budget first, then concurrent sequences, then the application and gateway caps"],
          ["I implemented", "The containerised vLLM deployment on the MI300X; the benchmark runs and their analysis; the concurrency changes in PARAKH (10 → 32) and the gateway (20 → 64)"],
          ["I depended on", "GPU provisioning and the virtualised MI300X environment; PARAKH and the gateway as systems. My change was to their concurrency limits, not their design"],
        ],
      },
    ],
    architecture: [
      {
        type: "p",
        text: "A request crosses two layers that each limit concurrency on their own terms. The application layer (PARAKH and the gateway) decides how many requests are in flight. The model server decides how many sequences run per step and how many prompt tokens each step processes.",
      },
      { type: "flow", flow: servingFlow, caption: "The model-serving path and its three concurrency limits" },
      {
        type: "callout",
        tone: "note",
        title: "Two throughput numbers, two layers",
        text: "Model-server output throughput (tok/s from vLLM) and application-level throughput (tok/s as PARAKH sees it) are different measurements. The application figure includes queueing in the application and the gateway. This page always says which one a number is.",
      },
    ],
    decisions: [
      {
        type: "decision",
        id: "d1",
        title: "Benchmark with production prompts, not synthetic ones",
        problem: "The workload's defining property is its input-length distribution; fixed short synthetic prompts would mostly measure decode.",
        chosen: "Replay production prompts at fixed concurrency: 25 concurrent requests for the token-budget runs, 100 offered requests for the concurrency runs.",
        why: "Prefill cost scales with prompt length, so the prompt mix decides where the bottleneck sits. Results then describe this workload, not a generic one.",
        pros: ["Results match real traffic"],
        cons: ["Results don't generalise to other prompt distributions", "On a shared environment a run can pick up other traffic; the first baseline may have"],
      },
      {
        type: "decision",
        id: "d2",
        title: "Raise the per-step token budget for a prefill-heavy workload",
        problem: "Long prompts competed for a per-step budget of 8,192 tokens, so each request's prefill was spread across many scheduler steps.",
        chosen: "Raise max_num_batched_tokens from 8,192 to 20,480.",
        why: "Each step can now take a much larger share of a long prompt, so prefill finishes in fewer steps and first tokens arrive sooner.",
        pros: ["In the tested run, P95 TTFT 39.4 → 4.9 s and output throughput 121 → 269 tok/s"],
        cons: ["A single run whose baseline may have included interference, so the size of the gain is observed, not isolated"],
      },
      {
        type: "decision",
        id: "d3",
        title: "Accept higher ITL to cut queueing at high load",
        problem: "At 100 offered requests, queueing dominated latency.",
        chosen: "Raise max_num_seqs from 25 to 64.",
        why: "More sequences per step means fewer requests waiting outside the batch, which raises throughput and lowers time to first token.",
        pros: ["Higher output throughput (334 tok/s at 64)", "Lower P95 TTFT than at 25"],
        cons: ["Each decode step is shared by more sequences, so ITL P95 got worse (318 ms)", "Peak KV-cache use reached 91%, leaving little headroom"],
      },
      {
        type: "decision",
        id: "d4",
        title: "Fix the application and gateway caps, not just the model server",
        problem: "Requests queued for about two minutes before they ever reached the model.",
        chosen: "Raise PARAKH's concurrency from 10 to 32 and the gateway cap from 20 to 64.",
        why: "Tuning the model server can't help requests that are held back in front of it.",
        pros: ["The queue in front of the model disappeared", "Application-level throughput 221 → 890 tok/s"],
        cons: ["More load reaches the model server, so its own limits (and KV-cache headroom) matter more"],
      },
    ],
    challenges: [
      {
        type: "challenge",
        id: "c1",
        title: "First tokens took tens of seconds at moderate concurrency",
        cause: "At 25 concurrent production requests, long prompts competed for a per-step budget of 8,192 tokens, so prefill was spread across many steps. P95 TTFT was 39.4 s and P50 23.9 s.",
        fix: "Diagnosed with controlled runs comparing TTFT, ITL and request throughput across configurations; raised max_num_batched_tokens to 20,480.",
        outcome: "In the tested run, P95 TTFT fell to 4.9 s and P50 to 0.25 s, and output throughput rose from 121 to 269 tok/s. The baseline may have had interference, so this is an observed result, not a clean causal measurement.",
      },
      {
        type: "challenge",
        id: "c2",
        title: "Queueing dominated latency at 100 offered requests",
        cause: "With max_num_seqs at 25, most requests waited outside the running batch.",
        fix: "Raised max_num_seqs to 64 and recorded what it cost.",
        outcome: "Output throughput 334 tok/s and P95 TTFT 44 s, both better than at 25; ITL P95 318 ms, worse; peak KV cache 91%.",
      },
      {
        type: "challenge",
        id: "c3",
        title: "A two-minute queue that wasn't in the model server",
        cause: "PARAKH allowed 10 requests in flight and the gateway 20, so the application was the binding limit.",
        fix: "Raised the application's concurrency to 32 and the gateway cap to 64.",
        outcome: "The ≈120 s queue in front of the model went away, and application-level throughput rose from 221 to 890 tok/s (observed).",
      },
    ],
    implementation: [
      { type: "h3", text: "Deployment" },
      {
        type: "p",
        text: "vLLM 0.19.1 serves google/gemma-4-31B-it in a Docker container on an AMD Instinct MI300X virtual GPU under ROCm. Internal applications reach it through an API gateway.",
      },
      { type: "h3", text: "Benchmark method" },
      {
        type: "list",
        items: [
          "Each run replays production prompts at a fixed concurrency.",
          "Recorded per run: request throughput, aggregate output tokens per second, TTFT P50/P95, ITL P95, end-to-end latency P95 and peak KV-cache use.",
          "Batched-token runs used 25 concurrent requests; concurrency runs used 100 offered requests.",
          "One setting changes per experiment, and each experiment is a separate configuration snapshot.",
        ],
      },
      { type: "flow", flow: tuningFlow, caption: "The tuning sequence and what each step moved" },
      { type: "h3", text: "The two scheduler changes" },
      {
        type: "table",
        head: ["Experiment", "Workload", "vLLM setting", "Before", "After"],
        rows: [
          ["1", "25 concurrent requests", "max_num_batched_tokens", "8,192", "20,480"],
          ["2", "100 offered requests", "max_num_seqs", "25", "64"],
        ],
        caption: "Only the setting changed in each experiment is shown; the two are separate snapshots, not one combined configuration",
      },
    ],
    results: [
      {
        type: "callout",
        tone: "honest",
        title: "Read before comparing",
        text: "Experiment 1's baseline may have included interference from other traffic, so its improvement is an observed result, not an isolated effect. Experiments 1 and 2 used different workloads and separate snapshots; don't combine their numbers. Application-level throughput is measured at PARAKH and includes queueing; it is not model-server throughput.",
      },
      {
        type: "facts",
        items: [
          { value: "39.4 → 4.9 s", label: "P95 time to first token, experiment 1", kind: "Benchmark" },
          { value: "121 → 269 tok/s", label: "model-server output throughput, experiment 1", kind: "Benchmark" },
          { value: "221 → 890 tok/s", label: "application-level throughput at PARAKH", kind: "Observed" },
          { value: "≈120 s → none", label: "queue wait in front of the model", kind: "Observed" },
          { value: "≈60", label: "concurrent production requests", kind: "Production" },
          { value: "91%", label: "peak KV-cache use at max_num_seqs 64", kind: "Benchmark" },
        ],
      },
      {
        type: "table",
        head: ["Metric", "Before", "After", "Change"],
        rows: [
          ["Request throughput", "0.29 req/s", "0.64 req/s", "2.2×"],
          ["Output throughput", "121 tok/s", "269 tok/s", "2.2×"],
          ["TTFT P50", "23.9 s", "0.25 s", "95.6× lower"],
          ["TTFT P95", "39.4 s", "4.9 s", "8× lower"],
          ["ITL P95", "414 ms", "123 ms", "3.4× lower (this run only)"],
          ["End-to-end latency P95", "193 s", "164 s", "−15%"],
        ],
        caption: "Experiment 1: max_num_batched_tokens 8,192 → 20,480, 25 concurrent production prompts (benchmark)",
      },
      {
        type: "table",
        head: ["Metric at max_num_seqs = 64", "Value", "Compared with 25"],
        rows: [
          ["Output throughput", "334 tok/s", "Better"],
          ["TTFT P95", "44 s", "Better"],
          ["ITL P95", "318 ms", "Worse"],
          ["Peak KV-cache use", "91%", "Little headroom left"],
        ],
        caption: "Experiment 2: 100 offered requests (benchmark)",
      },
    ],
    learned: [
      {
        type: "list",
        items: [
          "**The largest gain was outside the model server.** Tuning vLLM got the attention, but the ≈4× application-level improvement came from two concurrency limits in front of it. When latency looks like a model problem, I now check every queue on the request's path before changing model settings.",
          "**Every setting moved a cost somewhere.** max_num_seqs = 64 bought lower TTFT and higher throughput by spending ITL and KV-cache headroom. Writing the trade-off down next to the gain is what makes the setting defensible.",
          "**One run is an observation.** The honest claim is “in this run, P95 TTFT went from 39.4 s to 4.9 s”, not “this flag makes TTFT 8× faster”. A clean causal claim needs repeated runs on an isolated environment.",
        ],
      },
    ],
  },
  technologies: [
    { group: "AI / ML", items: ["google/gemma-4-31B-it (served model)", "vLLM 0.19.1 (inference server and scheduler)"] },
    { group: "Infrastructure", items: ["AMD Instinct MI300X (virtual GPU)", "ROCm", "Docker"] },
    { group: "Backend", items: ["API gateway (front door and concurrency cap for internal callers)"] },
  ],
  reading: [
    { label: "vLLM engine arguments", href: "https://docs.vllm.ai/en/latest/configuration/engine_args.html", note: "max_num_batched_tokens, max_num_seqs and related settings" },
    { label: "vLLM optimization and tuning", href: "https://docs.vllm.ai/en/latest/configuration/optimization.html", note: "Chunked prefill and scheduler trade-offs" },
    { label: "AMD ROCm documentation", href: "https://rocm.docs.amd.com/", note: "The GPU software stack on MI300X" },
    { label: "Gemma models", href: "https://ai.google.dev/gemma", note: "The model family being served" },
    { label: "Benchmark runs and configuration snapshots", note: "Internal, available to discuss in interviews" },
  ],
  related: ["policy-impact", "mybotgenie"],
};
