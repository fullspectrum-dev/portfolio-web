import { Contact } from "@/components/home/Contact";
import { Doors } from "@/components/home/Doors";
import { Hero } from "@/components/home/Hero";
import { HowWeWork } from "@/components/home/HowWeWork";
import { LiveDemo } from "@/components/home/LiveDemo";
import { Projects } from "@/components/home/Projects";
import { Services } from "@/components/home/Services";
import { ScrollLine } from "@/components/shared/ScrollLine";
import { SectionsWhenIdle } from "@/components/shared/SectionsWhenIdle";

export default function Home() {
  return (
    <main id="main" className="relative isolate">
      <ScrollLine />
      <Hero />
      <Doors />
      <Services />
      <LiveDemo />
      <Projects />
      <HowWeWork />
      <Contact />
      <SectionsWhenIdle />
    </main>
  );
}
