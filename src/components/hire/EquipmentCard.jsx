"use client";

import Link from "next/link";
import EquipmentGallery from "./EquipmentGallery";
import GetEquipment from "./GetEquipment";

export default function EquipmentCard({ item }) {
  return (
    <article className="card group flex h-full flex-col overflow-hidden">
      <div className="relative">
        <EquipmentGallery name={item.name} images={item.images} variant="card" />
        <div className="pointer-events-none absolute left-3 top-3 z-20 flex flex-wrap gap-2">
          <span className="rounded-full bg-ink/90 px-2.5 py-1 text-[0.55rem] font-bold uppercase tracking-[0.14em] text-silver backdrop-blur">
            Available to enquire
          </span>
        </div>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <p className="text-[0.6rem] uppercase tracking-[0.2em] text-ash">{item.categoryLabel}</p>
        <h3 className="mt-2 text-lg font-bold text-metal">{item.name}</h3>
        <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-steel">
          {item.description}
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/8 pt-4">
          <Link
            href={`/hire/${item.slug}`}
            className="text-[0.65rem] font-semibold uppercase tracking-[0.14em] text-silver-2 transition-colors hover:text-ember"
          >
            View details →
          </Link>
          <GetEquipment item={item} />
        </div>
      </div>
    </article>
  );
}
