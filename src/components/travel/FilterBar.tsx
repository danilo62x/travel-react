import { useTranslation } from 'react-i18next'
import IconBase from '@/components/ui/IconBase'
import type { ResultFilters } from '@/data/query'
import type { BookingType } from '@/data/types'

interface Props {
  type: BookingType
  filters: ResultFilters
  onChange: (patch: Partial<ResultFilters>) => void
  onReset: () => void
}

const PRICE_STEPS = [0, 2000, 5000, 10000, 20000]

export default function FilterBar({ type, filters, onChange, onReset }: Props) {
  const { t } = useTranslation()
  const fieldCls = 'focus-ring w-full rounded-lg border border-themed bg-transparent px-3 py-2 text-sm text-body'

  return (
    <aside className="surface-card rounded-2xl border p-5">
      <div className="flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-heading">
          <IconBase name="sliders" size={16} /> {t('filters.title')}
        </h3>
        <button type="button" onClick={onReset} className="text-xs font-medium text-brand-600 hover:text-brand-700">
          {t('filters.clear')}
        </button>
      </div>

      <div className="mt-4 space-y-5">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-muted">{t('filters.maxPrice')}</label>
          <select
            value={filters.maxPrice ?? 0}
            onChange={(e) => onChange({ maxPrice: Number(e.target.value) })}
            className={fieldCls}
          >
            {PRICE_STEPS.map((p) => (
              <option key={p} value={p} className="bg-white dark:bg-gray-dark">
                {p === 0 ? t('filters.anyPrice') : `${t('filters.upTo')} ${p.toLocaleString('pt-BR')}`}
              </option>
            ))}
          </select>
        </div>

        {type === 'voo' ? (
          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted">{t('filters.stops')}</label>
            <div className="flex gap-2">
              {(['any', 'direct'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => onChange({ stops: s })}
                  className={`flex-1 rounded-lg border px-3 py-2 text-sm font-medium transition ${
                    (filters.stops ?? 'any') === s
                      ? 'border-brand-500 bg-brand-50 text-brand-600 dark:bg-brand-500/15'
                      : 'border-themed text-body hover:border-brand-300'
                  }`}
                >
                  {t(`filters.${s}`)}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted">
              {type === 'hotel' ? t('filters.minStars') : t('filters.minRating')}
            </label>
            <select
              value={filters.minStars ?? 0}
              onChange={(e) => onChange({ minStars: Number(e.target.value) })}
              className={fieldCls}
            >
              <option value={0} className="bg-white dark:bg-gray-dark">{t('filters.any')}</option>
              {[3, 4, 5].map((s) => (
                <option key={s} value={s} className="bg-white dark:bg-gray-dark">
                  {s}+ <IconBase name="star" />
                </option>
              ))}
            </select>
          </div>
        )}

        {type === 'pacote' && (
          <div>
            <label className="mb-1.5 block text-xs font-medium text-muted">{t('filters.maxDuration')}</label>
            <select
              value={filters.maxDuration ?? 0}
              onChange={(e) => onChange({ maxDuration: Number(e.target.value) })}
              className={fieldCls}
            >
              <option value={0} className="bg-white dark:bg-gray-dark">{t('filters.any')}</option>
              {[4, 6, 8, 10].map((d) => (
                <option key={d} value={d} className="bg-white dark:bg-gray-dark">
                  {t('filters.upToDays', { days: d })}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>
    </aside>
  )
}
