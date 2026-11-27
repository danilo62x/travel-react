import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useTravelStore } from '@/stores/travel'
import PackageCard from '@/components/travel/PackageCard'

export default function PackagesPage() {
  const { t } = useTranslation()
  usePageTitle(t('packages.title'))
  const packages = useTravelStore((s) => s.packages)

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-bold text-heading sm:text-3xl">{t('packages.title')}</h1>
      <p className="mt-1 text-sm text-muted">{t('packages.subtitle')}</p>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {packages.map((p) => (
          <PackageCard key={p.slug} pkg={p} />
        ))}
      </div>
    </div>
  )
}
