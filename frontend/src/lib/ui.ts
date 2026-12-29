export const CONTAINER = 'mx-auto w-full max-w-[1040px] px-5';
export const PAGE = 'pb-12';

const BTN =
  'inline-block cursor-pointer rounded-[0.45rem] border px-5 py-[0.65rem] text-center text-[0.95rem] leading-[1.3] font-semibold no-underline transition duration-150 hover:no-underline disabled:cursor-not-allowed disabled:opacity-[0.55]';
export const BTN_PRIMARY = `${BTN} border-transparent bg-accent text-white hover:bg-accent-dark`;
export const BTN_SECONDARY = `${BTN} border-line bg-transparent text-ink hover:border-accent hover:text-accent`;
export const BTN_BLOCK = 'block w-full';
export const BTN_WIDE = 'min-w-48';

const HERO_BASE =
  'border-b border-line bg-paper bg-[radial-gradient(ellipse_at_15%_10%,#fff3e3_0%,transparent_55%),radial-gradient(ellipse_at_90%_85%,#fcece0_0%,transparent_50%)] text-center';
export const HERO = `${HERO_BASE} px-5 pt-14 pb-12`;
export const HERO_COMPACT = `${HERO_BASE} px-5 pt-10 pb-9`;
export const EYEBROW = 'mb-[0.6rem] text-[0.85rem] font-bold tracking-[0.14em] text-accent uppercase';
export const HERO_TITLE = 'mb-2 text-[clamp(2.3rem,5.5vw,3.4rem)] font-semibold tracking-[-0.02em]';
export const HERO_LEDE = 'mx-auto mb-6 max-w-[34rem] text-[1.08rem] text-muted';

export const SECTION = 'my-10';
export const SECTION_TITLE = 'mb-4 text-[1.6rem] font-semibold text-ink';
export const SECTION_FOOTER = 'mt-5 text-center font-semibold';

const LINK_TILE_BASE =
  'block border font-semibold transition duration-150 hover:-translate-y-0.5 hover:border-accent hover:text-accent hover:no-underline';
export const CATEGORY_TILE = `${LINK_TILE_BASE} rounded-[0.6rem] border-line bg-card p-4 text-center text-ink`;
export const CATEGORY_TILE_ACTIVE = `${LINK_TILE_BASE} rounded-[0.6rem] border-accent bg-accent-soft p-4 text-center text-accent`;
export const CATEGORY_CHIP = `${LINK_TILE_BASE} rounded-full border-line bg-card px-[0.9rem] py-[0.45rem] text-[0.85rem] text-ink`;
export const CATEGORY_CHIP_ACTIVE = `${LINK_TILE_BASE} rounded-full border-accent bg-accent-soft px-[0.9rem] py-[0.45rem] text-[0.85rem] text-accent`;
export const CATEGORY_COUNT = 'mt-[0.2rem] block text-[0.78rem] font-normal text-muted';

export const LINK_MUTED = 'text-[0.9rem] text-muted hover:text-accent';
export const LINK_BUTTON =
  'cursor-pointer border-none bg-transparent p-0 text-[0.85rem] text-accent underline';

export const ALERT_ERROR =
  'rounded-[0.4rem] border border-[#ecc7c7] bg-[#fdf2f2] px-4 py-3 text-[0.92rem] text-danger';
export const ALERT_SUCCESS =
  'rounded-[0.4rem] border border-[#bbf7d0] bg-[#f0fdf4] px-4 py-3 text-[0.92rem] text-success';

export const CART_EMPTY = 'px-4 py-14 text-center text-muted';
export const EMPTY_HEADING = 'mb-2 text-[2rem] font-bold text-ink';
export const EMPTY_TEXT = 'mb-5';

export const CARD = 'rounded-[0.75rem] border border-line bg-card';
export const SUMMARY_ROW = 'flex justify-between gap-4 py-[0.22rem] text-[0.94rem]';
export const SUMMARY_TOTAL =
  'mt-[0.55rem] flex justify-between gap-4 border-t border-line pt-[0.65rem] pb-[0.22rem] text-[1.05rem] font-bold';

export const TWO_COL_LAYOUT =
  'grid grid-cols-1 items-start gap-6 min-[821px]:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]';
export const ASIDE_STACK = 'flex flex-col gap-[0.85rem]';
