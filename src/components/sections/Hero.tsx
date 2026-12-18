import Image from "next/image";
import { HeroIntro } from "@/components/effects/HeroIntro";
import { HeroActions } from "@/components/ui/HeroActions";

const marqueeText = "Ayan Humayoun — ";

function MarqueeTrack({ hidden }: { hidden?: boolean }) {
  return (
    <div className="hero-marquee-track" aria-hidden={hidden}>
      {Array.from({ length: 6 }).map((_, index) => (
        <span className="hero-marquee-item" key={index}>
          {marqueeText}
        </span>
      ))}
    </div>
  );
}

export function Hero() {
  return (
    <section id="top" className="hero-shell">
      <HeroIntro>
        <div className="hero-stage">
          <div className="hero-marquee" data-hero-marquee>
            <p className="sr-only">Ayan Humayoun</p>
            <div className="hero-marquee-inner">
              <MarqueeTrack />
              <MarqueeTrack hidden />
            </div>
          </div>

          <div className="hero-portrait" data-hero-portrait>
            <div className="hero-portrait-media" data-hero-image>
              <Image
                src="/images/ayan-portrait-cutout.png"
                alt="Portrait of Ayan Humayoun"
                fill
                priority
                fetchPriority="high"
                sizes="(min-width: 1280px) 38vw, (min-width: 1024px) 46vw, (min-width: 768px) 58vw, 92vw"
                className="hero-portrait-image"
              />
            </div>
          </div>

          <aside className="hero-side" data-hero-reveal>
            <p className="hero-side-label">Ayan Humayoun</p>
            <p className="hero-side-role">
              AI Engineer
              <br />
              Software Engineer
            </p>
            <p className="hero-side-copy">
              I build intelligent software and the systems behind it.
            </p>
            <p className="hero-side-location">Karachi, Pakistan</p>
            <HeroActions />
          </aside>

          <div className="hero-bottom" data-hero-reveal>
            <p className="hero-bottom-left">Freelance &bull; AI / Software</p>
            <a href="#work" className="hero-scroll">
              <span className="hero-scroll-line" aria-hidden="true" />
              <span>Scroll down</span>
            </a>
          </div>
        </div>
      </HeroIntro>
    </section>
  );
}
