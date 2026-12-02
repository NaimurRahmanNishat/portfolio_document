// src/components/shared/Footer.tsx
import Link from "next/link";
import {
  ArrowRight,
  Briefcase,
  ChevronRight,
  Code2,
  Leaf,
  Mail,
  MapPin,
  Phone,
  Server,
  type LucideIcon,
} from "lucide-react";
import { FaFacebookF, FaGithub, FaInstagram, FaLinkedinIn, FaXTwitter } from "react-icons/fa6";
import type { IconType } from "react-icons";
import { Suspense } from "react";
import CurrentYear from "./CurrentYear";

const SERVICES: { label: string; Icon: LucideIcon }[] = [
  { label: "Software Development", Icon: Code2 },
  { label: "Frontend Development", Icon: Leaf },
  { label: "Backend Development", Icon: Server },
  { label: "Full Stack Development", Icon: Briefcase },
  { label: "Software Quality Assurance", Icon: Code2 },
];

const QUICK_LINKS = [
  { label: "Home", href: "/" },
  { label: "About", href: "/about" },
  { label: "Projects", href: "/projects" },
  { label: "Blogs", href: "/blogs" },
  { label: "Contact", href: "/contact" },
  { label: "Dashboard", href: "/admin/login" },
];

// নিজের আসল লিংক বসান
const SOCIALS: { label: string; href: string; Icon: IconType; className: string }[] = [
  { label: "LinkedIn", href: "https://linkedin.com", Icon: FaLinkedinIn, className: "bg-blue-600 text-white" },
  { label: "GitHub", href: "https://github.com/NaimurRahmanNishat", Icon: FaGithub, className: "bg-slate-900 text-white" },
  { label: "Facebook", href: "https://facebook.com", Icon: FaFacebookF, className: "bg-blue-600 text-white" },
  { label: "Instagram", href: "https://instagram.com", Icon: FaInstagram, className: "bg-linear-to-tr from-fuchsia-500 to-pink-500 text-white" },
  { label: "X", href: "https://x.com", Icon: FaXTwitter, className: "bg-black text-white" },
];

const CONTACT = {
  email: "naimurrahmun34@gmail.com",
  phones: ["+880 1568-450889", "+880 1736-340278"],
  location: "Rangpur, Bangladesh",
};

function ColumnTitle({ children }: { children: React.ReactNode }) {
  return (
    <div className="mb-6">
      <h3 className="text-lg font-bold text-white">{children}</h3>
      <span className="mt-1.5 block h-0.5 w-14 rounded-full bg-linear-to-r from-violet-500 to-pink-500" />
    </div>
  );
}

function ContactRow({ icon, children }: { icon: React.ReactNode; children: React.ReactNode }) {
  return (
    <li className="flex items-center gap-4">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-violet-950/80 text-violet-400">
        {icon}
      </span>
      <div className="min-w-0 text-sm text-slate-200">{children}</div>
    </li>
  );
}

const Footer = () => {
  return (
    <footer className="w-full border-t border-white/5 bg-black text-slate-200">
      <div className="mx-auto max-w-7xl px-4 pb-6 pt-14 sm:px-6">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.1fr_1fr_0.9fr_1.2fr]">
          {/* Brand */}
          <div>
            <h2 className="bg-linear-to-r from-pink-500 via-sky-500 to-blue-600 bg-clip-text text-3xl font-bold text-transparent">
              Naimur Rahman
            </h2>
            <p className="mt-1 text-sm text-slate-500">Full Stack Developer</p>
            <p className="mt-5 max-w-xs text-sm font-bold leading-relaxed text-slate-500">
              I&apos;m a passionate full-stack developer dedicated to crafting modern, high-performance web
              applications with a seamless user experience.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              {SOCIALS.map(({ label, href, Icon, className }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  title={label}
                  className={`flex h-10 w-10 items-center justify-center rounded-full transition hover:-translate-y-0.5 hover:opacity-90 ${className}`}
                >
                  <Icon size={18} />
                </a>
              ))}
            </div>
          </div>

          {/* Services */}
          <div>
            <ColumnTitle>Services</ColumnTitle>
            <ul className="space-y-4">
              {SERVICES.map(({ label, Icon }) => (
                <li key={label} className="flex items-center gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-800/80 text-slate-300">
                    <Icon size={15} />
                  </span>
                  <span className="text-sm font-bold text-white">{label}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <ColumnTitle>Quick Links</ColumnTitle>
            <ul className="space-y-5">
              {QUICK_LINKS.map(({ label, href }) => (
                <li key={href}>
                  <Link
                    href={href}
                    className="group inline-flex items-center gap-3 text-sm font-bold text-white transition hover:text-violet-300"
                  >
                    <ChevronRight size={14} className="transition-transform group-hover:translate-x-0.5" />
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <ColumnTitle>Contact</ColumnTitle>
            <ul className="space-y-5">
              <ContactRow icon={<Mail size={16} />}>
                <Link href={`mailto:${CONTACT.email}`} className="break-all hover:text-violet-300">
                  {CONTACT.email}
                </Link>
              </ContactRow>
              <ContactRow icon={<Phone size={16} />}>
                {CONTACT.phones.map((p) => (
                  <Link key={p} href={`tel:${p.replace(/[^\d+]/g, "")}`} className="block hover:text-violet-300">
                    {p}
                  </Link>
                ))}
              </ContactRow>
              <ContactRow icon={<MapPin size={16} />}>{CONTACT.location}</ContactRow>
            </ul>

            {/* Email → Contact পেজে নিয়ে যায়, ইমেইলটা ফর্মে আগে থেকে বসে না, তবে সহজ পথ দেয় */}
            <Link
              href="/contact"
              className="mt-6 flex items-center justify-between rounded-lg border border-slate-700 bg-transparent py-1.5 pl-4 pr-1.5 text-sm text-slate-400 transition hover:border-violet-500/60"
            >
              Enter your email
              <span className="flex h-8 w-9 items-center justify-center rounded-md bg-linear-to-r from-violet-600 to-purple-600 text-white">
                <ArrowRight size={15} />
              </span>
            </Link>
          </div>
        </div>

        <div className="mt-12 border-t border-white/10 pt-5 text-center text-[11px] font-bold text-white">
          &copy;
          <Suspense fallback="2026">
            <CurrentYear />
          </Suspense>{" "}
          Naimur Rahman All rights reserved
        </div>
      </div>
    </footer>
  );
};

export default Footer;
