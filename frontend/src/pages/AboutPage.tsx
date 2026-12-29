import { CONTAINER, EYEBROW, HERO, HERO_LEDE, HERO_TITLE, PAGE, SECTION, SECTION_TITLE } from '../lib/ui';

export function AboutPage() {
  return (
    <section className={PAGE}>
      <section className={HERO}>
        <div className={CONTAINER}>
          <p className={EYEBROW}>About ShoeStore</p>
          <h1 className={HERO_TITLE}>Footwear, considered.</h1>
          <p className={HERO_LEDE}>
            Independent footwear edit rooted in Chittagong, Bangladesh. Every pair is chosen for
            how it feels, how it wears and how it carries you through the day.
          </p>
        </div>
      </section>

      <section className={SECTION}>
        <div className={CONTAINER}>
          <h2 className={SECTION_TITLE}>Our promise</h2>
          <p className="my-4">
            We source considered footwear for everyday life — running shoes, loafers, boots and
            essentials that last. Orders are packed with care in Agrabad and delivered across
            Bangladesh.
          </p>
          <h3 className={SECTION_TITLE}>Visit us</h3>
          <address className="text-muted italic">Agrabad, Chittagong, Bangladesh</address>
        </div>
      </section>
    </section>
  );
}
