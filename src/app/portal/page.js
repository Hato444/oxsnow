import Link from "next/link";
import Reveal from "@/components/Reveal";

export const metadata = {
  title: "Studio Portal",
  description: "Enter the Oxsnow Studio portal as founder staff or as a customer.",
  robots: { index: false, follow: false },
};

const doors = [
  {
    label: "Studio Admin",
    copy: "Founder access to payments to verify, orders, films, hire and the community channel. Uses the studio's shared founder password — no personal accounts.",
    href: "/admin",
    action: "Open admin",
  },
  {
    label: "Customer",
    copy: "Your films, watchlist, rentals and Cultural Pass. Continue to your account to sign in or see what you have unlocked.",
    href: "/account",
    action: "Go to my account",
  },
];

export default function PortalPage() {
  return (
    <section className="mx-auto w-full max-w-5xl px-5 pb-24 pt-36 sm:px-8">
      <Reveal>
        <p className="eyebrow flex items-center gap-3">
          <span className="rule-fire" />
          Access
        </p>
        <h1 className="mt-5 text-4xl font-black tracking-tight text-metal sm:text-6xl">
          Choose your door.
        </h1>
        <p className="mt-5 max-w-xl text-sm leading-relaxed text-steel">
          Two ways in. Studio staff manage the operation; customers pick up where
          their films and payments left off.
        </p>
      </Reveal>

      <div className="mt-12 grid gap-6 sm:grid-cols-2">
        {doors.map((door) => (
          <article key={door.label} className="card flex flex-col p-7">
            <p className="text-[0.65rem] font-bold uppercase tracking-[0.24em] text-ember">
              {door.label}
            </p>
            <p className="mt-4 flex-1 text-sm leading-relaxed text-silver-2">
              {door.copy}
            </p>
            <Link href={door.href} className="btn btn-primary mt-7 w-fit">
              {door.action} →
            </Link>
          </article>
        ))}
      </div>
    </section>
  );
}
