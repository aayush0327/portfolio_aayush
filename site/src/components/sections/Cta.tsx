import { profile } from "@/data/site";
import Icon from "../ui/Icon";

export default function Cta() {
  return (
    <section className="container-x py-10">
      <div
        className="noise relative overflow-hidden rounded-[36px] bg-accent px-6 py-14 text-center sm:px-14 lg:py-20"
        data-reveal="zoom-in"
        data-parallax-wrap
      >
        <div data-depth="30" className="pointer-events-none absolute -left-16 -top-16 size-64 animate-spin-slow rounded-full border-[30px] border-white/10" />
        <div data-depth="-30" className="pointer-events-none absolute -bottom-20 -right-10 size-72 animate-spin-rev rounded-[60px] border-[30px] border-black/10" />
        <div className="relative">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 font-title text-sm font-bold uppercase tracking-widest text-white">
            <Icon name="hand" className="size-5 origin-bottom animate-shake" /> Open to opportunities
          </span>
          <h2 className="mx-auto mt-6 max-w-3xl text-4xl font-extrabold leading-tight sm:text-6xl">
            Let&apos;s build something intelligent together
          </h2>
          <div className="mt-9 flex flex-wrap justify-center gap-3">
            <a href={`mailto:${profile.email}`} className="btn !bg-ink hover:!text-ink">
              <Icon name="mail" className="size-4" /> Email Me
            </a>
            <a href={profile.resume} target="_blank" className="btn !border-white/40 btn-ghost hover:!border-ink [&::before]:!bg-ink">
              <Icon name="download" className="size-4" /> Resume PDF
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
