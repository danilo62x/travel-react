import { type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import IconBase from '@/components/ui/IconBase'

interface Props {
  title: string
  subtitle: string
  children: ReactNode
  footer?: ReactNode
}

export default function AuthShell({ title, subtitle, children, footer }: Props) {
  const { t } = useTranslation()
  return (
    <div className="flex min-h-screen" style={{ backgroundColor: 'var(--tx-body-bg)' }}>
      {/* Brand panel */}
      <div className="relative hidden w-1/2 overflow-hidden bg-brand-600 lg:block">
        <img
          src="https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=1000&h=1400&fit=crop&q=70&auto=format"
          alt=""
          className="absolute inset-0 h-full w-full object-cover opacity-40"
        />
        <div className="relative flex h-full flex-col justify-between p-12 text-white">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
              <IconBase name="plane" size={20} />
            </span>
            <span className="text-xl font-bold">{t('brand')}</span>
          </Link>
          <div>
            <h2 className="text-3xl font-bold leading-snug">{t('home.heroTitle')}</h2>
            <p className="mt-3 max-w-md text-white/80">{t('home.heroSubtitle')}</p>
          </div>
          <p className="text-sm text-white/60">© {new Date().getFullYear()} {t('brand')}</p>
        </div>
      </div>

      {/* Form */}
      <div className="flex w-full flex-col items-center justify-center px-4 py-10 sm:px-8 lg:w-1/2">
        <div className="w-full max-w-md">
          <Link to="/" className="mb-8 flex items-center gap-2.5 lg:hidden">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-500 text-white">
              <IconBase name="plane" size={20} />
            </span>
            <span className="text-xl font-bold text-heading">{t('brand')}</span>
          </Link>

          <h1 className="text-2xl font-bold text-heading">{title}</h1>
          <p className="mt-1 text-sm text-muted">{subtitle}</p>

          <div className="mt-8">{children}</div>

          {footer && <p className="mt-6 text-center text-sm text-muted">{footer}</p>}

          <Link to="/" className="mt-8 flex items-center justify-center gap-1.5 text-sm text-muted hover:text-brand-600">
            <IconBase name="arrow-left" size={15} /> {t('auth.backToSite')}
          </Link>
        </div>
      </div>
    </div>
  )
}
