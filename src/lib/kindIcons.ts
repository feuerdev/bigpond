import type { Kind } from "../../pipeline/kinds.ts";

const line = `fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round"`;
const eye = `class="fill-cream"`;

export const kindSvg: Record<Kind, string> = {
  fish: `<path d="M6 32c6-10 15-15 25-15 9 0 15 5 19 9l9-9c2-2 4-1 4 1v28c0 2-2 3-4 1l-9-9c-4 4-10 9-19 9-10 0-19-5-25-15z" /><circle cx="19" cy="29" r="3" ${eye} />`,
  shark: `<path d="M3 36c9-7 20-10 30-10l6-12c1-2 3-2 3 0l1 13c4 1 7 2 10 4l6-8c1-2 3-1 3 1l-2 12 2 12c0 2-2 3-3 1l-6-8c-6 4-16 7-28 6l-4 6c-1 1-3 1-3-1v-6c-6-1-11-4-15-7z" /><circle cx="13" cy="34" r="2.5" ${eye} />`,
  ray: `<path d="M32 12c4 0 8 4 12 9 6 7 13 11 17 13-6 3-15 5-22 8-2 1-4 3-7 3s-5-2-7-3c-7-3-16-5-22-8 4-2 11-6 17-13 4-5 8-9 12-9z" /><path d="M32 46v14" ${line} stroke-width="3" /><circle cx="28" cy="22" r="2" ${eye} /><circle cx="36" cy="22" r="2" ${eye} />`,
  jellyfish: `<path d="M10 32c0-12 10-22 22-22s22 10 22 22c0 3-2 4-4 4H14c-2 0-4-1-4-4z" /><path d="M18 39c-3 6 3 10 0 17M28 39c-3 7 3 11 0 19M37 39c3 7-3 11 0 19M46 39c3 6-3 10 0 17" ${line} stroke-width="3.5" />`,
  anemone: `<path d="M18 60c0-12 5-21 14-21s14 9 14 21z" /><path d="M32 40C30 30 22 24 13 22M32 40c-3-10-3-19 0-28M32 40c3-10 3-19 0-28M32 40c2-10 10-16 19-18M32 40c-6-7-15-9-23-6M32 40c6-7 15-9 23-6" ${line} stroke-width="4.5" />`,
  urchin: `<path d="M32 4v12M32 48v12M4 32h12M48 32h12M12 12l9 9M43 43l9 9M52 12l-9 9M21 43l-9 9M19 6l5 11M40 47l5 11M6 45l11-5M47 24l11-5M45 6l-5 11M24 47l-5 11M58 45l-11-5M17 24 6 19" ${line} stroke-width="3" /><circle cx="32" cy="32" r="17" />`,
  star: `<path d="M32 6l7 17 18 1-14 12 5 18-16-10-16 10 5-18L7 24l18-1z" stroke="currentColor" stroke-width="5" stroke-linejoin="round" />`,
  snail: `<path d="M6 52c0-3 2-5 5-5h37l6-10c1-2 4-1 4 1v6c0 5-4 8-9 8z" /><circle cx="29" cy="31" r="17" /><path d="M29 31c0-3 4-3 4 0 0 5-8 5-8 0 0-7 12-7 12 0 0 9-16 9-16 0" ${line} stroke-width="2.5" class="stroke-cream" /><path d="M53 38l-2-11M57 37l3-10" ${line} stroke-width="2.5" />`,
  shell: `<path d="M32 52 9 30C9 18 19 10 32 10s23 8 23 20z" /><path d="M26 52h12v6H26z" /><path d="M32 50V14M32 50 20 16M32 50 44 16M32 50 12 25M32 50l20-25" ${line} stroke-width="2" class="stroke-cream" />`,
  octopus: `<path d="M16 30c0-11 7-20 16-20s16 9 16 20v8H16z" /><path d="M19 37c-2 9-8 11-13 8M27 38c0 11-4 16-10 17M37 38c0 11 4 16 10 17M45 37c2 9 8 11 13 8" ${line} stroke-width="5" /><circle cx="26" cy="28" r="3" ${eye} /><circle cx="38" cy="28" r="3" ${eye} />`,
  crab: `<ellipse cx="32" cy="38" rx="17" ry="11" /><path d="M19 44l-9 6M18 39l-11 1M45 44l9 6M46 39l11 1M22 30 15 20M42 30l7-10M27 28v-6M37 28v-6" ${line} stroke-width="3.5" /><path d="M8 18c0-6 6-9 10-6l-4 4 6 2c-1 4-5 6-9 5-2-1-3-3-3-5zM56 18c0-6-6-9-10-6l4 4-6 2c1 4 5 6 9 5 2-1 3-3 3-5z" /><circle cx="27" cy="21" r="2.5" /><circle cx="37" cy="21" r="2.5" />`,
  turtle: `<path d="M16 22c-5-6-12-5-12 0 0 3 4 5 10 6zM16 46c-5 6-12 5-12 0 0-3 4-5 10-6zM42 22c3-6 9-6 10-2 1 3-3 6-8 7zM42 46c3 6 9 6 10 2 1-3-3-6-8-7z" /><ellipse cx="29" cy="34" rx="18" ry="14" /><circle cx="53" cy="34" r="7" /><path d="M29 22v24M18 28l22 12M18 40l22-12" ${line} stroke-width="2" class="stroke-cream" /><circle cx="55" cy="32" r="1.8" ${eye} />`,
  snake: `<path d="M6 44c6-12 12-12 16-2s10 10 14 0 10-12 15-4" ${line} stroke-width="7" /><ellipse cx="54" cy="40" rx="7" ry="5" transform="rotate(35 54 40)" /><circle cx="55" cy="38" r="1.6" ${eye} />`,
  mammal: `<path d="M4 40c7-13 20-20 33-19l6-8c1-1 3-1 3 1l-1 8c6 3 10 8 12 14l4 1c1 0 1 2 0 2l-5 2c-4 1-8 0-11-1l-7 6c-1 1-3 0-2-2l2-5c-10 1-21 1-34 1z" /><circle cx="49" cy="33" r="2" ${eye} />`,
  worm: `<path d="M10 48c4-12 12-14 16-4s12 12 16 2 8-16 13-18" ${line} stroke-width="8" /><path d="M55 28l3-6M55 28l6-2M55 28l2 7" ${line} stroke-width="2.5" />`,
  other: `<circle cx="24" cy="38" r="12" /><circle cx="43" cy="22" r="8" /><circle cx="46" cy="44" r="5" />`,
};
