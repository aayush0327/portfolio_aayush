import { activities } from "@/data/site";
import SectionTitle from "../ui/SectionTitle";
import ActivityArt from "../ui/ActivityArt";

/** Card grid styled after the reference's "Recent Articles" blog cards. */
export default function Activities() {
  return (
    <section className="section">
      <div className="container-x">
        <SectionTitle eyebrow="Beyond Work" title="Education & Activities" align="center" />
        <div className="mt-14 grid gap-6 md:grid-cols-3">
          {activities.map((a, i) => (
            <article
              key={a.title}
              className="group overflow-hidden rounded-3xl border border-line bg-panel transition-colors duration-500 hover:border-accent/60"
              data-reveal="fade-up"
              style={{ "--d": `${i * 120}ms` } as React.CSSProperties}
            >
              <div className="zoom-img relative aspect-[16/10]">
                <ActivityArt index={i} />
                <span className="absolute bottom-0 left-6 translate-y-1/2 rounded-full bg-accent px-4 py-1.5 font-title text-xs font-bold uppercase tracking-wider text-white">
                  {a.tag}
                </span>
              </div>
              <div className="p-7 pt-9">
                <h3 className="text-xl font-bold transition-colors group-hover:text-accent">{a.title}</h3>
                <p className="mt-3 text-sm leading-relaxed">{a.text}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
