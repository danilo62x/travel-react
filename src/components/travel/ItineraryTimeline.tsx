import { useTranslation } from 'react-i18next'
import IconBase from '@/components/ui/IconBase'
import type { ItineraryDay } from '@/data/types'

interface Props {
  itinerary: ItineraryDay[]
}

export default function ItineraryTimeline({ itinerary }: Props) {
  const { t } = useTranslation()
  return (
    <ol className="relative space-y-6 border-l border-themed pl-6">
      {itinerary.map((d) => (
        <li key={d.day} className="relative">
          <span className="absolute -left-[31px] flex h-6 w-6 items-center justify-center rounded-full bg-brand-500 text-[11px] font-bold text-white ring-4 ring-[var(--tx-card-bg)]">
            {d.day}
          </span>
          <p className="text-xs font-semibold uppercase tracking-wide text-brand-600 dark:text-brand-400">
            {t('packages.day', { day: d.day })}
          </p>
          <h4 className="mt-0.5 text-base font-semibold text-heading">{d.title}</h4>
          <p className="mt-1 text-sm text-muted">{d.description}</p>
          {d.tags.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {d.tags.map((tag) => (
                <span key={tag} className="inline-flex items-center gap-1 rounded-full bg-gray-50 px-2 py-0.5 text-xs text-muted dark:bg-gray-800">
                  <IconBase name="compass" size={11} /> {t(`itineraryTags.${tag}`)}
                </span>
              ))}
            </div>
          )}
        </li>
      ))}
    </ol>
  )
}
