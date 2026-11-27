import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useTravelStore } from '@/stores/travel'
import { photoUrl } from '@/data/mock'
import IconBase from '@/components/ui/IconBase'
import SearchWidget from '@/components/travel/SearchWidget'
import DestinationCard from '@/components/travel/DestinationCard'
import PackageCard from '@/components/travel/PackageCard'

export default function HomePage() {
  const { t } = useTranslation()
  usePageTitle()
  const destinations = useTravelStore((s) => s.destinations)
  const packages = useTravelStore((s) => s.packages)

  const featuredDest = destinations.filter((d) => d.featured).slice(0, 6)
  const popular = packages.filter((p) => p.featured).slice(0, 3)
  const offers = packages.filter((p) => p.oldPrice > p.price).slice(0, 3)

  const stats = [
    { icon: 'globe', value: '120+', key: 'destinations' },
    { icon: 'users', value: '85k', key: 'travelers' },
    { icon: 'star', value: '4.8', key: 'rating' },
    { icon: 'message-circle', value: '24/7', key: 'support' },
  ]

  const testimonials = [
    { key: 't1', name: 'Marina A.', seed: 'rev1' },
    { key: 't2', name: 'Carlos P.', seed: 'rev2' },
    { key: 't3', name: 'Yuki T.', seed: 'rev3' },
  ]

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1920&h=1080&fit=crop&q=70&auto=format"
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-gray-950/70 to-gray-950/40" />
        <div className="relative mx-auto max-w-7xl px-4 pb-10 pt-20 sm:px-6 lg:px-8 lg:pt-28">
          <div className="max-w-2xl text-white">
            <h1 className="text-3xl font-bold leading-tight sm:text-5xl">{t('home.heroTitle')}</h1>
            <p className="mt-4 text-base text-white/85 sm:text-lg">{t('home.heroSubtitle')}</p>
          </div>
          <div className="mt-8">
            <SearchWidget variant="hero" />
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-b border-themed surface-card">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-8 sm:px-6 lg:grid-cols-4 lg:px-8">
          {stats.map((s) => (
            <div key={s.key} className="flex items-center gap-3">
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                <IconBase name={s.icon} size={22} />
              </span>
              <div>
                <p className="text-xl font-bold text-heading">{s.value}</p>
                <p className="text-xs text-muted">{t(`home.stats.${s.key}`)}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Featured destinations */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <SectionHeader title={t('home.featuredDestinations')} subtitle={t('home.featuredDestinationsSub')} to="/destinos" />
        <div className="mt-8 grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-6">
          {featuredDest.map((d) => (
            <DestinationCard key={d.slug} destination={d} />
          ))}
        </div>
      </section>

      {/* Popular packages */}
      <section className="surface-card border-y border-themed">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <SectionHeader title={t('home.popularPackages')} subtitle={t('home.popularPackagesSub')} to="/pacotes" />
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {popular.map((p) => (
              <PackageCard key={p.slug} pkg={p} />
            ))}
          </div>
        </div>
      </section>

      {/* Offers */}
      {offers.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <SectionHeader title={t('home.offers')} subtitle={t('home.offersSub')} to="/pacotes" />
          <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {offers.map((p) => (
              <PackageCard key={p.slug} pkg={p} />
            ))}
          </div>
        </section>
      )}

      {/* Testimonials */}
      <section className="surface-card border-y border-themed">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <h2 className="text-center text-2xl font-bold text-heading">{t('home.testimonials')}</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {testimonials.map((rev) => (
              <figure key={rev.key} className="rounded-2xl border border-themed p-6">
                <div className="flex gap-1 text-warning-400">
                  {Array.from({ length: 5 }, (_, i) => (
                    <IconBase key={i} name="star" size={16} />
                  ))}
                </div>
                <blockquote className="mt-4 text-sm text-body">"{t(`testimonials.${rev.key}`)}"</blockquote>
                <figcaption className="mt-4 flex items-center gap-3">
                  <img src={photoUrl(`testi-${rev.seed}`, 0, 80, 80)} alt="" className="h-10 w-10 rounded-full object-cover" />
                  <span className="text-sm font-medium text-heading">{rev.name}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-brand-600 px-6 py-12 text-center text-white sm:px-12">
          <h2 className="text-2xl font-bold sm:text-3xl">{t('home.ctaTitle')}</h2>
          <p className="mx-auto mt-3 max-w-xl text-white/85">{t('home.ctaSubtitle')}</p>
          <Link
            to="/registro"
            className="mt-6 inline-flex h-12 items-center gap-2 rounded-lg bg-white px-7 text-sm font-semibold text-brand-600 transition hover:bg-gray-100"
          >
            {t('home.ctaButton')} <IconBase name="arrow-right" size={16} />
          </Link>
        </div>
      </section>
    </div>
  )
}

function SectionHeader({ title, subtitle, to }: { title: string; subtitle: string; to: string }) {
  const { t } = useTranslation()
  return (
    <div className="flex items-end justify-between gap-4">
      <div>
        <h2 className="text-2xl font-bold text-heading">{title}</h2>
        <p className="mt-1 text-sm text-muted">{subtitle}</p>
      </div>
      <Link to={to} className="hidden shrink-0 items-center gap-1 text-sm font-medium text-brand-600 hover:text-brand-700 sm:flex">
        {t('common.viewAll')} <IconBase name="arrow-right" size={15} />
      </Link>
    </div>
  )
}
