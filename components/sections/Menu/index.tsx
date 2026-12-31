import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { footer, nav, site } from "@/content/site";
import { MobileMenu } from "./MobileMenu";
import { StatusDot } from "./StatusDot";

/** Stays at the top of the screen. The page shows through it, blurred. */
export function Menu() {
  return (
    <header className="page-x label fixed inset-x-0 top-0 z-30 flex items-center justify-between border-b border-line/60 bg-surface/70 py-4 text-fg backdrop-blur-md">
      <div className="flex items-center gap-2">
        <a href="#main" className="tap flex items-center gap-2" data-cube="link">
          <span id="menu-logo" data-cube="logo" className="size-[1.875rem] flex-none">
            {/* eslint-disable-next-line @next/next/no-img-element -- a small SVG has nothing to optimise */}
            <img src="/brand/mark-small-on-dark.svg" alt="" width={30} height={30} className="logo-on-dark size-full" />
            {/* eslint-disable-next-line @next/next/no-img-element -- the same, for light mode */}
            <img src="/brand/mark-small-on-light.svg" alt="" width={30} height={30} className="logo-on-light size-full" />
          </span>
          <span>
            {site.name}
            <span className="max-md:hidden">:</span>
          </span>
        </a>
        {/* The visible line gets typed, so screen readers have their own. */}
        <span className="text-fg-secondary max-md:hidden">
          <span className="sr-only">{site.taglines.join(", ")}</span>
          <span aria-hidden="true" data-typewriter="">
            {site.taglines[0]}
          </span>
        </span>
      </div>

      <div className="flex items-center gap-8 max-md:gap-6">
        <div className="flex items-center gap-8 max-lg:hidden">
          <nav aria-label="Main">
            <ul className="flex gap-8">
              {nav.map((item) => (
                <li key={item.href}>
                  <a href={item.href} className="tap block" data-cube="link">
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <p className="flex items-center gap-3">
            <StatusDot />
            {site.status}
          </p>
        </div>

        <ThemeToggle />
        <MobileMenu />
      </div>
      {/* Without JavaScript the panel cannot open. Then phones and tablets get the links in a row. */}
      <noscript>
        <nav aria-label="Main" className="page-x absolute inset-x-0 top-full lg:hidden">
          <ul className="flex flex-wrap gap-x-5">
            {[...nav, { label: footer.label, href: "#contact" }].map((item) => (
              <li key={item.href}>
                <a href={item.href} className="flex min-h-11 items-center">
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </noscript>
    </header>
  );
}
