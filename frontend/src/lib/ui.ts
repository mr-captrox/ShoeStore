export const CONTAINER = 'mx-auto w-full max-w-[1120px] px-5 sm:px-6';
export const PAGE = 'pb-16';

const BTN =
  'inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border px-5 py-2.5 text-center text-[0.92rem] leading-[1.3] font-semibold no-underline transition-all duration-200 hover:no-underline disabled:cursor-not-allowed disabled:opacity-55';
export const BTN_PRIMARY = `${BTN} border-transparent bg-accent text-white shadow-[0_14px_28px_-14px_rgba(211,84,0,0.9)] hover:-translate-y-0.5 hover:bg-accent-dark`;
export const BTN_SECONDARY = `${BTN} border-line-strong bg-white/80 text-ink hover:-translate-y-0.5 hover:border-accent hover:text-accent`;
export const BTN_GHOST = `${BTN} border-transparent bg-transparent px-4 text-ink hover:bg-well`;
export const BTN_BLOCK = 'flex w-full';
export const BTN_WIDE = 'w-full sm:w-auto sm:min-w-60';

const HERO_BASE =
  'relative overflow-hidden border-b border-line bg-paper bg-[radial-gradient(ellipse_at_15%_10%,#fff3e3_0%,transparent_55%),radial-gradient(ellipse_at_90%_85%,#fcece0_0%,transparent_50%)] text-center';
export const HERO = `${HERO_BASE} px-5 pt-14 pb-12`;
export const HERO_COMPACT = `${HERO_BASE} px-5 pt-11 pb-10`;
export const EYEBROW =
  'mb-3 inline-flex items-center gap-2 text-[0.76rem] font-bold tracking-[0.18em] text-accent uppercase';
export const HERO_TITLE =
  'mb-3 text-balance text-[clamp(2.3rem,5.5vw,3.6rem)] font-semibold tracking-[-0.03em]';
export const HERO_LEDE = 'mx-auto mb-7 max-w-[36rem] text-[1.05rem] leading-[1.7] text-muted';
export const HERO_LEDE_TIGHT = HERO_LEDE;

export const SECTION = 'my-12 sm:my-16';
export const SECTION_TITLE = 'text-balance text-[clamp(1.65rem,3vw,2.1rem)] font-semibold text-ink';
export const SECTION_FOOTER = 'mt-8 text-center font-semibold';

const LINK_TILE_BASE =
  'block border font-semibold transition-all duration-200 hover:-translate-y-0.5 hover:border-accent hover:text-accent hover:no-underline';
export const CATEGORY_TILE = `${LINK_TILE_BASE} rounded-2xl border-line bg-card p-5 text-left text-ink shadow-soft hover:shadow-card`;
export const CATEGORY_TILE_ACTIVE = `${LINK_TILE_BASE} rounded-2xl border-accent bg-accent-soft p-5 text-left text-accent shadow-soft`;
export const CATEGORY_CHIP =
  'inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-line bg-card px-4 py-2 text-[0.85rem] font-semibold text-ink no-underline transition duration-200 hover:-translate-y-0.5 hover:border-accent hover:text-accent hover:no-underline';
export const CATEGORY_CHIP_ACTIVE =
  'inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-accent bg-accent px-4 py-2 text-[0.85rem] font-semibold text-white no-underline shadow-[0_12px_22px_-14px_rgba(211,84,0,0.95)] hover:text-white hover:no-underline';
export const CATEGORY_COUNT = 'mt-1 block text-[0.78rem] font-medium text-muted';

export const LINK_MUTED =
  'inline-flex items-center gap-1.5 text-[0.9rem] font-medium text-muted transition-colors hover:text-accent';
export const LINK_BUTTON =
  'inline-flex cursor-pointer items-center gap-1 border-none bg-transparent p-0 text-[0.83rem] font-semibold text-muted transition-colors hover:text-danger';

export const ALERT_ERROR =
  'rounded-xl border border-[#f0c7c3] bg-[#fdf2f2] px-4 py-3 text-[0.92rem] text-danger';
export const ALERT_SUCCESS =
  'rounded-xl border border-[#bbf7d0] bg-[#f0fdf4] px-4 py-3 text-[0.92rem] text-success';

export const CART_EMPTY = 'px-4 py-16 text-center text-muted';
export const EMPTY_HEADING = 'mb-2 text-[2rem] font-bold text-ink';
export const EMPTY_TEXT = 'mb-6';

export const CARD = 'rounded-2xl border border-line bg-card shadow-soft';
export const SUMMARY_ROW = 'flex justify-between gap-4 py-1 text-[0.94rem]';
export const SUMMARY_TOTAL =
  'mt-2 flex justify-between gap-4 border-t border-line pt-3 pb-1 text-[1.08rem] font-bold text-ink';

export const TWO_COL_LAYOUT =
  'grid grid-cols-1 items-start gap-6 min-[860px]:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]';
export const ASIDE_STACK = 'flex flex-col gap-4 min-[860px]:sticky min-[860px]:top-24';

export const BADGE =
  'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[0.68rem] font-bold tracking-[0.08em] uppercase';
export const BADGE_ACCENT = `${BADGE} bg-accent-soft text-accent`;
export const BADGE_MUTED = `${BADGE} bg-well text-muted`;
export const BADGE_SUCCESS = `${BADGE} bg-[#eaf7ef] text-success`;
export const BADGE_WARN = `${BADGE} bg-[#fff6e0] text-[#9a6100]`;
export const BADGE_DANGER = `${BADGE} bg-[#fdeeee] text-danger`;

export const INPUT =
  'w-full rounded-xl border border-line-strong bg-white px-3.5 py-2.5 text-[0.94rem] text-ink shadow-[inset_0_1px_2px_rgba(26,26,26,0.04)] transition placeholder:text-muted/70 focus:border-accent focus:ring-2 focus:ring-accent/15 focus:outline-none';
