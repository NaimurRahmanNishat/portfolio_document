"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { NavItem } from "./NavItems";

const MobileMenu = () => {
  const pathname = usePathname();

  return (
    <nav className="md:hidden fixed bottom-10 left-4 right-4 z-50 rounded-2xl border border-white/50 bg-background/80 backdrop-blur-md shadow-lg shadow-black/40">
      <ul className="flex items-center justify-around w-full px-2 py-2">
        {NavItem.map((item) => {
          const isActive = pathname === item.href;

          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-label={item.label}
                className={cn(
                  "relative flex items-center justify-center w-11 h-11 rounded-xl transition-colors",
                  isActive ? "text-white" : "text-slate-400 hover:text-white"
                )}
              >
                {isActive && (
                  <motion.span
                    layoutId="mobileActiveTab"
                    className="absolute inset-0 -z-10 rounded-xl bg-linear-to-r from-purple-600 via-violet-600 to-indigo-600 shadow-lg shadow-purple-500/30"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                  />
                )}
                <item.icon className="w-5 h-5" />
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};

export default MobileMenu;