import { MobileMenu } from "@/components/layout/MobileMenu";
import { navigationLinks } from "@/lib/navigation";

export function Navigation() {
  return (
    <header className="site-header">
      <div className="nav-inner">
        <a
          href="#top"
          className="nav-wordmark"
          aria-label="Ayan Humayoun, back to top"
        >
          Ayan Humayoun
        </a>

        <nav aria-label="Primary" className="hidden md:block">
          <ul className="flex items-center gap-8 lg:gap-10">
            {navigationLinks.map((link) => (
              <li key={link.href}>
                <a href={link.href} className="nav-link">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <MobileMenu />
      </div>
    </header>
  );
}
