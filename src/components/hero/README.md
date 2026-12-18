# Hero section

## Swap portrait
- Replace `/public/hero-portrait.webp` with a transparent-background cutout (WebP/PNG).
- Keep the filename the same, or update `src/components/hero/Hero.tsx` (`Image src`).
- The source portrait in this project is also kept as `/public/heropicture.png`.

## Swap text
- Name/marquee: `HERO_NAME` in `src/components/hero/Hero.tsx`.
- Role/tagline/caption: the right block in `src/components/hero/Hero.tsx`.
- Location badge: the left badge in `src/components/hero/Hero.tsx`.
- Nav/menu links: `links` array in `src/components/hero/Navbar.tsx` (shared by overlay).

## Motion map
- `src/components/hero/Preloader.tsx`: load counter (0-100) + upward clip-path wipe. Eases: `power4.out` / `power3.inOut`.
- `src/components/hero/Hero.tsx`: intro timeline (marquee mask/slide, portrait rise, UI stagger) and scroll effects (portrait parallax/scale, marquee parallax, badge/tagline fade, hero pin/scale/radius, darken overlay). Eases: `power4.out` / `power3.inOut`.
- `src/components/hero/Marquee.tsx`: infinite marquee loop + scroll-velocity speed/direction + skew.
- `src/components/hero/Navbar.tsx`: navbar hide/show on scroll and magnetic floating menu button.
- `src/components/hero/MenuOverlay.tsx`: fullscreen clip-path circle menu open/close with staggered text reveal.
- `src/components/hero/Cursor.tsx`: custom cursor (desktop pointer:fine only).
- `src/components/hero/ScrollCue.tsx`: rotating cue that fades on first scroll.
- `src/lib/smoothScroll.tsx`: Lenis synced to GSAP ticker/ScrollTrigger.
