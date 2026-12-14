import { services, techStrip } from "@/data/site";
import SectionTitle from "../ui/SectionTitle";
import Icon from "../ui/Icon";
import Marquee from "../Marquee";
import TouchActivate from "../motion/TouchActivate";

export default function Services() {
  return (
    <section className="section bg-panel">
      {/* phones: play each card's hover animation as it scrolls through the middle of the screen */}
      <TouchActivate selector=".glow-card" />
      <div className="container-x">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <SectionTitle eyebrow="What I Do" title="Power Of Applied AI Engineering" />
          <p className="max-w-md" data-reveal="fade-left">
            From retrieval quality to GPU throughput: I work across the full stack of an AI product, not just the prompt.
          </p>
        </div>

        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((s, i) => (
            <article
              key={s.title}
              data-reveal="fade-up"
              style={{ "--d": `${i * 120}ms` } as React.CSSProperties}
              className="glow-card group overflow-hidden rounded-3xl p-8"
            >
              {/* Corner number that slides in on hover */}
              <span className="absolute right-6 top-5 font-title text-5xl font-extrabold text-white/5 transition-all duration-500 group-hover:text-accent/20 group-[.is-active]:text-accent/20">
                0{i + 1}
              </span>
              <div className="relative grid size-16 place-items-center rounded-2xl bg-panel-2 text-accent transition-all duration-500 group-hover:rotate-[360deg] group-hover:bg-accent group-hover:text-white group-[.is-active]:rotate-[360deg] group-[.is-active]:bg-accent group-[.is-active]:text-white">
                <Icon name={s.icon} className="size-8" strokeWidth={1.5} />
              </div>
              <h3 className="mt-8 text-xl font-bold transition-colors group-hover:text-accent group-[.is-active]:text-accent">{s.title}</h3>
              <p className="mt-3 text-[15px] leading-relaxed">{s.text}</p>
              {/* Bottom bar that draws across on hover */}
              <span className="absolute bottom-0 left-0 h-1 w-0 bg-accent transition-all duration-500 group-hover:w-full group-[.is-active]:w-full" />
            </article>
          ))}
        </div>
      </div>

      <div className="mt-20 border-y border-line py-6" data-reveal="fade-up">
        <Marquee items={techStrip} variant="outline" speed={45} />
      </div>
    </section>
  );
}
