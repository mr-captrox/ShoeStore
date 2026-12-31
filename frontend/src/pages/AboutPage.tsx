import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Footprints,
  MapPin,
  PackageCheck,
  PhoneCall,
  ShieldCheck,
  ShoppingBag,
  Truck,
} from 'lucide-react';
import { Reveal } from '../components/Reveal';
import {
  BTN_PRIMARY,
  BTN_SECONDARY,
  CARD,
  CONTAINER,
  EYEBROW,
  HERO_LEDE,
  HERO_TITLE,
  PAGE,
  SECTION,
  SECTION_TITLE,
} from '../lib/ui';

const VALUES = [
  {
    icon: Footprints,
    title: 'Footwear, considered',
    text: 'Every pair is chosen for comfort, craft and how it carries you through the day.',
  },
  {
    icon: ShieldCheck,
    title: 'Quality checked',
    text: 'Each order is inspected in Agrabad before it is packed and sent on its way.',
  },
  {
    icon: MapPin,
    title: 'Local roots',
    text: 'We are an independent store rooted in Chittagong, serving customers across Bangladesh.',
  },
  {
    icon: Truck,
    title: 'Delivered nationwide',
    text: 'Careful delivery to your door, free on orders over ৳5,000.',
  },
];

const STEPS = [
  {
    icon: ShoppingBag,
    step: '01',
    title: 'Choose your pair',
    text: 'Browse the catalogue, pick your EU size and add your favourites to the cart.',
  },
  {
    icon: PackageCheck,
    step: '02',
    title: 'Place your order',
    text: 'Share your delivery details at checkout. No online payment is needed.',
  },
  {
    icon: PhoneCall,
    step: '03',
    title: 'We confirm & deliver',
    text: 'Our team calls to confirm your order and arrange delivery to your address.',
  },
];

export function AboutPage() {
  return (
    <div className={PAGE}>
      <section className="relative overflow-hidden border-b border-line">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_15%_10%,#fff3e3_0%,transparent_55%),radial-gradient(ellipse_at_88%_85%,#fcece0_0%,transparent_50%)]" />
        <div className="bg-grid-warm absolute inset-0 opacity-50 [mask-image:linear-gradient(to_bottom,black,transparent_90%)]" />
        <div className={`${CONTAINER} relative py-16 text-center sm:py-20`}>
          <p className={`${EYEBROW} justify-center`}>About ShoeStore</p>
          <h1 className={`${HERO_TITLE} mx-auto max-w-[42rem]`}>
            Footwear, <span className="text-accent italic">considered.</span>
          </h1>
          <p className={HERO_LEDE}>
            An independent footwear edit rooted in Chittagong, Bangladesh. Every pair is chosen
            for how it feels, how it wears and how it carries you through the day.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <Link to="/products" className={BTN_PRIMARY}>
              Explore the collection
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <a href="#visit" className={BTN_SECONDARY}>
              Visit the store
            </a>
          </div>
        </div>
      </section>

      <section className={SECTION}>
        <div className={CONTAINER}>
          <Reveal>
            <div className="mb-6 max-w-[38rem]">
              <p className={EYEBROW}>Our promise</p>
              <h2 className={`${SECTION_TITLE} m-0`}>Considered from shelf to doorstep</h2>
              <p className="mt-3 mb-0 text-[0.96rem] leading-[1.75] text-muted">
                We source considered footwear for everyday life — running shoes, loafers, boots
                and essentials that last. Orders are packed with care in Agrabad and delivered
                across Bangladesh.
              </p>
            </div>
          </Reveal>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {VALUES.map(({ icon: Icon, title, text }, index) => (
              <Reveal key={title} delay={0.05 * index}>
                <div className={`${CARD} h-full p-5`}>
                  <span className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-accent-soft text-accent">
                    <Icon size={20} strokeWidth={2.1} aria-hidden="true" />
                  </span>
                  <h3 className="m-0 mb-2 font-sans text-[0.98rem] font-bold tracking-normal text-ink">
                    {title}
                  </h3>
                  <p className="m-0 text-[0.86rem] leading-relaxed text-muted">{text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className={`${SECTION} pt-0`}>
        <div className={CONTAINER}>
          <Reveal>
            <div className="mb-6 max-w-[34rem]">
              <p className={EYEBROW}>How it works</p>
              <h2 className={`${SECTION_TITLE} m-0`}>Ordering is simple</h2>
            </div>
          </Reveal>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {STEPS.map(({ icon: Icon, step, title, text }, index) => (
              <Reveal key={step} delay={0.06 * index}>
                <div className={`${CARD} relative h-full overflow-hidden p-6`}>
                  <span className="absolute top-4 right-5 font-display text-[3.2rem] leading-none font-bold text-well">
                    {step}
                  </span>
                  <span className="relative mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-ink text-white">
                    <Icon size={20} strokeWidth={2.1} aria-hidden="true" />
                  </span>
                  <h3 className="relative m-0 mb-2 font-sans text-[1rem] font-bold tracking-normal text-ink">
                    {title}
                  </h3>
                  <p className="relative m-0 text-[0.88rem] leading-relaxed text-muted">{text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="pb-16" id="visit">
        <div className={CONTAINER}>
          <Reveal>
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.05fr_0.95fr]">
              <div className="relative overflow-hidden rounded-[2rem] bg-ink p-7 text-white sm:p-9">
                <div className="absolute -top-16 -right-16 h-52 w-52 rounded-full bg-accent/25 blur-3xl" />
                <p className="mb-2 inline-flex items-center gap-2 text-[0.72rem] font-bold tracking-[0.18em] text-nav-hover uppercase">
                  <MapPin size={14} aria-hidden="true" />
                  Visit us
                </p>
                <h2 className="m-0 font-display text-[1.8rem] font-semibold text-white">
                  Agrabad, Chittagong
                </h2>
                <p className="mt-3 mb-0 max-w-[26rem] text-[0.93rem] leading-[1.7] text-white/70">
                  Based in Agrabad, Chittagong, Bangladesh. Our team confirms every order
                  personally and delivers across the country.
                </p>
                <div className="mt-6 flex flex-wrap gap-2 text-[0.8rem] font-semibold text-white/80">
                  <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5">
                    Chittagong
                  </span>
                  <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5">
                    Nationwide delivery
                  </span>
                  <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5">
                    Order confirmation by phone
                  </span>
                </div>
              </div>

              <div className={`${CARD} p-7`}>
                <p className={EYEBROW}>The original project</p>
                <h2 className="m-0 mb-3 font-display text-[1.5rem] font-semibold text-ink">
                  Built with care
                </h2>
                <p className="mb-4 text-[0.9rem] leading-[1.75] text-muted">
                  ShoeStore began as a student project and has grown into a full storefront and
                  team operations dashboard.
                </p>
                <div className="rounded-2xl border border-line bg-well/50 p-4 text-[0.86rem] text-muted">
                  <div className="font-bold text-ink">Md Sourav Oyaj &amp; Ashadul Islam Rafi</div>
                  <div className="mt-1">
                    5th Semester, 5DM, Department of CSE — IDs C221126 and C231126
                  </div>
                  <div className="mt-1">Agrabad, Chittagong</div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
