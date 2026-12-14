import { ImageResponse } from "next/og";

// Social preview card (LinkedIn, X, WhatsApp, Slack…) for every page without its own image.
export const alt = "Aayush Patel · AI / ML Engineer";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center",
          padding: "80px", background: "radial-gradient(circle at 20% 20%, #1E3A8A 0%, #080B12 60%)", color: "#fff",
          fontFamily: "sans-serif",
        }}
      >
        <svg width="96" height="96" viewBox="0 0 40 40">
          <rect width="40" height="40" rx="11" fill="#3B82F6" />
          <path d="M11 30 L20 10 L29 30" fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M14.6 23 H25.4" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="11" cy="30" r="2.6" fill="#fff" />
          <circle cx="29" cy="30" r="2.6" fill="#fff" />
          <circle cx="20" cy="10" r="3.4" fill="#FBBF24" />
        </svg>
        <div style={{ marginTop: 48, fontSize: 84, fontWeight: 800, letterSpacing: -2 }}>Aayush Patel</div>
        <div style={{ marginTop: 12, fontSize: 40, color: "#60A5FA" }}>AI / ML Engineer</div>
        <div style={{ marginTop: 32, fontSize: 30, color: "#94A3B8" }}>
          LLM orchestration · RAG · AI agents · LLM inference · Document AI
        </div>
      </div>
    ),
    size,
  );
}
