import Link from "next/link";
import { Logo } from "./Logo";
import { MenuIcon } from "./Icons";
import { mainNav } from "@/lib/site";
import { Suspense } from "react";
import { AccountLink } from "./AccountLink";

const desktopLink = "hidden px-2 py-2 text-[15px] font-medium hover:text-lime sm:inline";
const mobileLink = "block rounded-xl px-4 py-3 font-medium hover:bg-lavender";

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-white/10 bg-navy/95 text-white backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:gap-6 sm:px-6 lg:px-8">
        <div className="flex items-center gap-8">
          <Logo tone="light" />
          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex items-center gap-6 text-[15px] font-medium">
              {mainNav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="hover:text-lime">
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-3">
          <Suspense fallback={<Link href="/employer/sign-in" className={desktopLink}>Sign in</Link>}>
            <AccountLink className={desktopLink} />
          </Suspense>
          <Link
            href="/post-a-job"
            className="whitespace-nowrap rounded-full bg-lime px-4 py-2.5 text-sm font-bold text-navy shadow-sm transition hover:brightness-95 sm:px-5 sm:text-[15px]"
          >
            Post a job
          </Link>

          {/* Mobile menu: works without JavaScript */}
          <details className="group relative lg:hidden">
            <summary className="flex h-11 w-11 cursor-pointer list-none items-center justify-center rounded-full hover:bg-white/10 [&::-webkit-details-marker]:hidden">
              <MenuIcon />
              <span className="sr-only">Open menu</span>
            </summary>
            <nav
              aria-label="Mobile"
              className="absolute right-0 mt-2 w-64 rounded-2xl border border-navy/10 bg-white p-2 text-navy shadow-xl"
            >
              <ul className="flex flex-col">
                {mainNav.map((item) => (
                  <li key={item.href}>
                    <Link href={item.href} className="block rounded-xl px-4 py-3 font-medium hover:bg-lavender">
                      {item.label}
                    </Link>
                  </li>
                ))}
                <li>
                  <Suspense fallback={<Link href="/employer/sign-in" className={mobileLink}>Sign in</Link>}>
                    <AccountLink className={mobileLink} />
                  </Suspense>
                </li>
              </ul>
            </nav>
          </details>
        </div>
      </div>
    </header>
  );
}
