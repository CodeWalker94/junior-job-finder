"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navLinks = [
  { href: "/", label: "Jobs" },
  { href: "/saved", label: "Saved" },
  { href: "/profile", label: "Profile" },
];

export const AppNav = () => {
  const pathname = usePathname();

  return (
    <nav className="app-nav" aria-label="Main">
      {navLinks.map((navLink) => (
        <Link
          key={navLink.href}
          className="nav-link"
          href={navLink.href}
          aria-current={pathname === navLink.href ? "page" : undefined}
        >
          {navLink.label}
        </Link>
      ))}
    </nav>
  );
};
