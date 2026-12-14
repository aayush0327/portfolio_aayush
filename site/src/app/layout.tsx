import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Poppins } from "next/font/google";
import { profile, siteUrl } from "@/data/site";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  display: "swap",
});

const description =
  "Aayush Patel is an AI / ML Engineer in Ahmedabad building production GenAI systems: LLM orchestration, RAG, AI agents, MCP, self-hosted LLM inference on vLLM and document intelligence for enterprise platforms.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Aayush Patel · AI / ML Engineer", template: "%s · Aayush Patel" },
  description,
  applicationName: "Aayush Patel Portfolio",
  authors: [{ name: profile.name, url: profile.linkedin }],
  creator: profile.name,
  keywords: [
    "Aayush Patel", "AI Engineer", "ML Engineer", "Generative AI", "LLM", "RAG", "AI Agents", "MCP",
    "LLM inference", "vLLM", "AMD MI300X", "Document AI", "FastAPI", "Ahmedabad", "Portfolio", "Case studies",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: "Aayush Patel",
    title: "Aayush Patel · AI / ML Engineer",
    description,
    locale: "en_IN",
  },
  twitter: { card: "summary_large_image", title: "Aayush Patel · AI / ML Engineer", description },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#080B12",
  colorScheme: "dark",
};

// Structured data so search engines understand who the site is about
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `${siteUrl}/#person`,
      name: profile.name,
      jobTitle: profile.role,
      url: siteUrl,
      email: `mailto:${profile.email}`,
      sameAs: [profile.linkedin],
      worksFor: { "@type": "Organization", name: "Silver Touch Technologies Ltd." },
      alumniOf: { "@type": "CollegeOrUniversity", name: "Devang Patel Institute of Advance Technology and Research" },
      address: { "@type": "PostalAddress", addressLocality: "Ahmedabad", addressRegion: "Gujarat", addressCountry: "IN" },
      knowsAbout: ["Generative AI", "Large language models", "Retrieval-augmented generation", "AI agents", "LLM inference", "Document AI"],
    },
    { "@type": "WebSite", "@id": `${siteUrl}/#website`, url: siteUrl, name: "Aayush Patel", publisher: { "@id": `${siteUrl}/#person` } },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${jakarta.variable} ${poppins.variable}`}>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        {children}
      </body>
    </html>
  );
}
