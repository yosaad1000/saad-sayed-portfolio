import { Contact } from "@/components/Contact";
import { Hero } from "@/components/Hero";
import { Practice } from "@/components/Practice";
import { Projects } from "@/components/Projects";
import { Record } from "@/components/Record";
import { Statement } from "@/components/Statement";

export default function Home() {
  return (
    <main id="content">
      <Hero />
      <Statement />
      <Projects />
      <Practice />
      <Record />
      <Contact />
    </main>
  );
}
