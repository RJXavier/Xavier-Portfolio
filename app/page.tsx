import LiquidShell from "@/components/liquid/LiquidShell";
import Nav from "@/components/liquid/sections/Nav";
import Hero from "@/components/liquid/sections/Hero";
import Stack from "@/components/liquid/sections/Stack";
import Projects from "@/components/liquid/sections/Projects";
import Journey from "@/components/liquid/sections/Journey";
import Certs from "@/components/liquid/sections/Certs";
import Milestones from "@/components/liquid/sections/Milestones";
import Contact from "@/components/liquid/sections/Contact";

export default function Page() {
  return (
    <LiquidShell>
      <Nav />
      <main data-glass-fade>
        <Hero />
        <Stack />
        <Projects />
        <Journey />
        <Certs />
        <Milestones />
        <Contact />
      </main>
    </LiquidShell>
  );
}
