// src/components/contact/ContactView.tsx
import { Clock, ExternalLink, Mail, MapPin, MessageCircle, Phone, PhoneCall, Users } from "lucide-react";
import { FaFacebookF, FaGithub, FaLinkedinIn } from "react-icons/fa";
import type { ContactData } from "@/lib/contact-schema";
import CopyButton from "./CopyButton";
import MessageForm from "./MessageForm";

function Card({ children }: { children: React.ReactNode }) {
  return (
    <section className="relative overflow-hidden rounded-xl border border-white/10 bg-black/60 p-5 backdrop-blur-md">
      <span className="absolute inset-x-0 top-0 h-0.75 bg-linear-to-r from-pink-500 via-sky-500 to-indigo-500" />
      {children}
    </section>
  );
}

function Heading({ icon, text, big }: { icon: React.ReactNode; text: string; big?: boolean }) {
  return (
    <h2 className={`mb-5 flex items-center gap-3 font-semibold text-green-500 ${big ? "text-2xl" : "text-xl"}`}>
      <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-violet-950/70 text-violet-300">
        {icon}
      </span>
      {text}
    </h2>
  );
}

function InfoRow({
  icon,
  label,
  value,
  action,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  action?: React.ReactNode;
}) {
  return (
    <li className="flex items-center gap-4">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-violet-950/70 text-violet-300">
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-semibold text-white">{label}</p>
        <p className="break-all text-xs text-slate-300">{value}</p>
      </div>
      {action}
    </li>
  );
}

export default function ContactView({ contact }: { contact: ContactData }) {
  const { email, phone, location, availability, socials } = contact;

  const socialItems = [
    { key: "github", label: "Github", href: socials.github, Icon: FaGithub },
    { key: "linkedin", label: "Linkedin", href: socials.linkedin, Icon: FaLinkedinIn },
    { key: "facebook", label: "Facebook", href: socials.facebook, Icon: FaFacebookF },
  ].filter((s) => s.href);

  const hasInfo = email || phone || location || availability;

  return (
    <div>
      <div className="mb-12 text-center">
        <h1 className="bg-linear-to-r from-violet-500 to-purple-600 bg-clip-text text-4xl font-bold text-transparent md:text-5xl">
          {contact.title}
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-sm leading-relaxed text-slate-200 md:text-base">
          {contact.subtitle}
        </p>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Card>
          <Heading icon={<MessageCircle size={18} />} text={contact.formHeading} />
          <MessageForm />
        </Card>

        <div className="space-y-6">
          {hasInfo && (
            <Card>
              <Heading icon={<PhoneCall size={18} />} text={contact.infoHeading} big />
              <ul className="space-y-5">
                {email && (
                  <InfoRow
                    icon={<Mail size={18} />}
                    label="Email"
                    value={email}
                    action={<CopyButton value={email} label="email" />}
                  />
                )}
                {phone && (
                  <InfoRow
                    icon={<Phone size={18} />}
                    label="Phone"
                    value={phone}
                    action={<CopyButton value={phone} label="phone" />}
                  />
                )}
                {location && (
                  <InfoRow
                    icon={<MapPin size={18} />}
                    label="Location"
                    value={location}
                    action={
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label="Open in Google Maps"
                        title="Open in Google Maps"
                        className="rounded-md p-1.5 text-violet-400 transition hover:bg-white/10 hover:text-violet-300"
                      >
                        <ExternalLink size={14} />
                      </a>
                    }
                  />
                )}
                {availability && <InfoRow icon={<Clock size={18} />} label="Availability" value={availability} />}
              </ul>
            </Card>
          )}

          {(socialItems.length > 0 || contact.responseTime) && (
            <Card>
              <Heading icon={<Users size={18} />} text={contact.socialHeading} big />
              {socialItems.length > 0 && (
                <div className="flex flex-wrap gap-3">
                  {socialItems.map(({ key, label, href, Icon }) => (
                    <a
                      key={key}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex min-w-28 flex-1 items-center justify-center gap-2 rounded-md border border-white/10 bg-black/40 py-3.5 text-sm font-medium text-white transition hover:border-violet-500/60 hover:bg-violet-500/10"
                    >
                      <Icon className="text-violet-400" size={14} /> {label}
                    </a>
                  ))}
                </div>
              )}
              {contact.responseTime && (
                <p className="mt-6 inline-block rounded-md bg-violet-950/70 px-3 py-1.5 text-xs font-semibold text-slate-200">
                  {contact.responseTime}
                </p>
              )}
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
