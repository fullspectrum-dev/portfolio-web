import { Effects } from "@/components/Effects";
import { About } from "@/components/sections/About";
import { Footer } from "@/components/sections/Footer";
import { Hero } from "@/components/sections/Hero";
import { Menu } from "@/components/sections/Menu";
import { Process } from "@/components/sections/Process";
import { Stack } from "@/components/sections/Stack";
import { Standards } from "@/components/sections/Standards";
import { Used } from "@/components/sections/Used";
import { Work } from "@/components/sections/Work";

export default function Page() {
  return (
    <>
      <a href="#main" className="skip-link label">
        Skip to content
      </a>
      <Menu />
      <main id="main" tabIndex={-1}>
        <Hero />
        <About />
        <Work />
        <Process />
        <Stack />
        <Standards />
        <Used />
      </main>
      <Footer />
      <Effects />
    </>
  );
}
