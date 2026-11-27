import IconBase from '@/components/ui/IconBase'

interface Props {
  /** rating 0-5 (fractional allowed; rounded for star fill) */
  value: number
  /** show the numeric value alongside */
  showValue?: boolean
  reviews?: number
  size?: number
}

export default function RatingStars({ value, showValue = true, reviews, size = 14 }: Props) {
  const full = Math.round(value)
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="inline-flex">
        {Array.from({ length: 5 }, (_, i) => (
          <IconBase
            key={i}
            name="star"
            size={size}
            className={i < full ? 'text-warning-400' : 'text-gray-300 dark:text-gray-600'}
          />
        ))}
      </span>
      {showValue && <span className="text-sm font-medium text-heading">{value.toFixed(1)}</span>}
      {reviews != null && <span className="text-xs text-muted">({reviews})</span>}
    </span>
  )
}
