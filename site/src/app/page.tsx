import MotionProvider from "@/components/motion/MotionProvider";
import Preloader from "@/components/Preloader";
import Header from "@/components/Header";
import BackToTop from "@/components/BackToTop";
import Footer from "@/components/Footer";
import Hero from "@/components/sections/Hero";
import Services from "@/components/sections/Services";
import About from "@/components/sections/About";
import Experience from "@/components/sections/Experience";
import Featured from "@/components/sections/Featured";
import Projects from "@/components/sections/Projects";
import Skills from "@/components/sections/Skills";
import Cta from "@/components/sections/Cta";
import Activities from "@/components/sections/Activities";
import Contact from "@/components/sections/Contact";

export default function Home() {
  return (
    <>
      <Preloader />
      <MotionProvider />
      <Header />
      <main>
        <Hero />
        <Services />
        <About />
        <Experience />
        <Featured />
        <Projects />
        <Skills />
        <Cta />
        <Activities />
        <Contact />
      </main>
      <Footer />
      <BackToTop />
    </>
  );
}
