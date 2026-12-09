import { Chapters } from "@/components/Chapters";
import { FilmStage } from "@/components/FilmStage";
import { Preloader } from "@/components/Preloader";

export default function Home() {
  return (
    <main id="content">
      <Preloader />
      <div id="reel">
        <FilmStage />
        <Chapters />
      </div>
    </main>
  );
}
