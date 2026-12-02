import Background from "@/components/site/Background";
import Intro from "@/components/site/Intro";
import Nav from "@/components/site/Nav";
import Hero from "@/components/site/Hero";
import Stack from "@/components/site/Stack";
import Projects from "@/components/site/Projects";
import Journey from "@/components/site/Journey";
import Certs from "@/components/site/Certs";
import Milestones from "@/components/site/Milestones";
import Contact from "@/components/site/Contact";
import Footer from "@/components/site/Footer";

export default function Page() {
  return (
    <>
      <Background />
      <Intro />
      <Nav />
      <main>
        <Hero />
        <Stack />
        <Projects />
        <Journey />
        <Certs />
        <Milestones />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
