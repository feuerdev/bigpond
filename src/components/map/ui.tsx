import type { Photo } from "../../../pipeline/inat.ts";
import type { Kind } from "../../../pipeline/kinds.ts";
import type { Tier } from "../../../pipeline/danger.ts";
import { ui, type Lang } from "../../lib/i18n.ts";
import { kindSvg } from "../../lib/kindIcons.ts";
import { photoUrl } from "../../lib/photos.ts";

const tierIcons = {
  red: "M10 3L2 17h16L10 3zM10 8v4M10 14.5v.5",
  yellow:
    "M7 10V5a1.2 1.2 0 0 1 2.4 0v4M9.4 9V3.8a1.2 1.2 0 0 1 2.4 0V9M11.8 9V5a1.2 1.2 0 0 1 2.4 0v6.5a5.5 5.5 0 0 1-5.5 5.5h-.4a4.6 4.6 0 0 1-3.7-1.9L3.4 12a1.2 1.2 0 0 1 1.9-1.4L7 12.4",
  green: "M5 10.5l3 3 7-7",
};

export function TierIcon({
  tier,
  className = "size-5",
}: {
  tier: keyof typeof tierIcons;
  className?: string;
}) {
  return (
    <svg viewBox="0 0 20 20" className={`${className} shrink-0`} aria-hidden="true">
      <path
        d={tierIcons[tier]}
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function TierBadge({
  tier,
  lang,
  label,
  solid = false,
}: {
  tier: Tier | "green";
  lang: Lang;
  label?: string;
  solid?: boolean;
}) {
  const style = {
    red: solid ? "bg-coral text-white" : "bg-coral-soft text-coral-ink",
    yellow: "bg-sun text-navy",
    green: solid ? "bg-leaf text-white" : "bg-leaf-soft text-leaf-ink",
  }[tier];
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[0.8125rem] font-bold ${style}`}
    >
      <TierIcon tier={tier} className="size-3.5" />
      {label ?? ui[lang].tier[tier]}
    </span>
  );
}

export function Thumb({
  photo,
  kind,
  className,
}: {
  photo?: Photo;
  kind: Kind;
  className: string;
}) {
  if (photo) {
    return (
      <img
        src={photoUrl(photo, "small")}
        alt=""
        loading="lazy"
        className={`${className} shrink-0 rounded-full bg-sea-light/40 object-cover`}
      />
    );
  }
  return (
    <span
      className={`${className} grid shrink-0 place-items-center rounded-full bg-sea-light/50 text-sea-deep`}
    >
      <svg
        viewBox="0 0 64 64"
        className="size-3/5 fill-current"
        aria-hidden="true"
        dangerouslySetInnerHTML={{ __html: kindSvg[kind] }}
      />
    </span>
  );
}

export function Chevron({ className = "size-5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={`${className} shrink-0`} aria-hidden="true">
      <path
        d="M8 4l6 6-6 6"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function FishLoader({ label }: { label: string }) {
  return (
    <div role="status" className="flex flex-col items-center gap-3 py-6 text-center">
      <div className="relative h-16 w-40 overflow-hidden rounded-full bg-sea-light/50">
        <svg
          viewBox="0 0 30 20"
          className="fish-swim absolute top-3 h-10 w-16 text-sea-deep"
          aria-hidden="true"
        >
          <path d="M2 10c5-8 16-8 20 0-4 8-15 8-20 0z" fill="currentColor" />
          <path d="M22 10l7-6v12z" fill="currentColor" />
          <circle cx="7" cy="9" r="1.4" className="fill-cream" />
        </svg>
      </div>
      <p className="font-bold">{label}</p>
    </div>
  );
}
