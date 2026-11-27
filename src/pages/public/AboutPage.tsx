import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import IconBase from '@/components/ui/IconBase'

export default function AboutPage() {
  const { t } = useTranslation()
  usePageTitle(t('about.title'))

  const values = [
    { icon: 'shield-check', key: 'trust' },
    { icon: 'heart', key: 'care' },
    { icon: 'sparkles', key: 'passion' },
  ]

  const stats = [
    { value: '120+', key: 'destinations' },
    { value: '85k', key: 'travelers' },
    { value: '4.8', key: 'rating' },
    { value: '24/7', key: 'support' },
  ]

  return (
    <div>
      <section className="relative overflow-hidden border-b border-themed">
        <img src="https://images.unsplash.com/photo-1530789253388-582c481c54b0?w=1920&h=700&fit=crop&q=70&auto=format" alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-gray-950/80 to-gray-950/40" />
        <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold text-white sm:text-4xl">{t('about.title')}</h1>
          <p className="mt-3 max-w-xl text-white/85">{t('about.subtitle')}</p>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-14 text-center sm:px-6 lg:px-8">
        <h2 className="text-2xl font-bold text-heading">{t('about.missionTitle')}</h2>
        <p className="mt-4 text-base leading-relaxed text-body">{t('about.missionText')}</p>
      </section>

      <section className="surface-card border-y border-themed">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <h2 className="text-center text-2xl font-bold text-heading">{t('about.valuesTitle')}</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {values.map((v) => (
              <div key={v.key} className="rounded-2xl border border-themed p-6 text-center">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-500 dark:bg-brand-500/15">
                  <IconBase name={v.icon} size={26} />
                </span>
                <h3 className="mt-4 text-lg font-semibold text-heading">{t(`about.values.${v.key}`)}</h3>
                <p className="mt-2 text-sm text-muted">{t(`about.values.${v.key}Text`)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <h2 className="text-center text-2xl font-bold text-heading">{t('about.statsTitle')}</h2>
        <div className="mt-8 grid grid-cols-2 gap-6 lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.key} className="rounded-2xl border border-themed p-6 text-center">
              <p className="text-3xl font-bold text-brand-600 dark:text-brand-400">{s.value}</p>
              <p className="mt-1 text-sm text-muted">{t(`home.stats.${s.key}`)}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
