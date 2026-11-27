import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { usePageTitle } from '@/hooks/usePageTitle'
import { useAuthStore } from '@/stores/auth'
import { useUiStore } from '@/stores/ui'
import PageHeader from '@/components/app/PageHeader'
import Tabs from '@/components/ui/Tabs'
import SwitchToggle from '@/components/ui/SwitchToggle'
import IconBase from '@/components/ui/IconBase'

export default function SettingsPage() {
  const { t } = useTranslation()
  usePageTitle(t('settings.title'))
  const user = useAuthStore((s) => s.user)
  const updateProfile = useAuthStore((s) => s.updateProfile)
  const notify = useUiStore((s) => s.notifySuccess)

  const [tab, setTab] = useState(0)
  const [name, setName] = useState(user?.name ?? '')
  const [email, setEmail] = useState(user?.email ?? '')
  const [phone, setPhone] = useState(user?.phone ?? '')
  const [role, setRole] = useState(user?.role ?? '')

  const [agencyName, setAgencyName] = useState('Viagens Travel Co.')
  const [cnpj, setCnpj] = useState('12.345.678/0001-90')
  const [address, setAddress] = useState('Av. Paulista, 1000 — São Paulo, SP')
  const [currency, setCurrency] = useState('BRL')

  const [notifEmail, setNotifEmail] = useState(true)
  const [notifPush, setNotifPush] = useState(false)
  const [notifMarketing, setNotifMarketing] = useState(true)

  const inputCls = 'focus-ring h-11 w-full rounded-lg border border-themed bg-transparent px-3.5 text-sm text-body'

  const Field = ({ label, value, onChange, type = 'text' }: { label: string; value: string; onChange: (v: string) => void; type?: string }) => (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-heading">{label}</span>
      <input type={type} value={value} onChange={(e) => onChange(e.target.value)} className={inputCls} />
    </label>
  )

  const saveProfile = () => {
    updateProfile({ name, email, phone, role })
    notify(t('settings.saved'))
  }

  const profileTab = (
    <div className="surface-card max-w-2xl space-y-4 rounded-2xl border p-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t('settings.name')} value={name} onChange={setName} />
        <Field label={t('settings.email')} value={email} onChange={setEmail} type="email" />
        <Field label={t('settings.phone')} value={phone} onChange={setPhone} />
        <Field label={t('settings.role')} value={role} onChange={setRole} />
      </div>
      <div className="flex justify-end border-t border-themed pt-4">
        <button type="button" onClick={saveProfile} className="h-10 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600">
          {t('common.save')}
        </button>
      </div>
    </div>
  )

  const agencyTab = (
    <div className="surface-card max-w-2xl space-y-4 rounded-2xl border p-6">
      <Field label={t('settings.agencyName')} value={agencyName} onChange={setAgencyName} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label={t('settings.agencyCnpj')} value={cnpj} onChange={setCnpj} />
        <label className="block">
          <span className="mb-1.5 block text-sm font-medium text-heading">{t('settings.currency')}</span>
          <select value={currency} onChange={(e) => setCurrency(e.target.value)} className={inputCls}>
            <option value="BRL" className="bg-white dark:bg-gray-dark">BRL (R$)</option>
            <option value="USD" className="bg-white dark:bg-gray-dark">USD ($)</option>
            <option value="EUR" className="bg-white dark:bg-gray-dark">EUR (€)</option>
          </select>
        </label>
      </div>
      <Field label={t('settings.agencyAddress')} value={address} onChange={setAddress} />
      <div className="flex justify-end border-t border-themed pt-4">
        <button type="button" onClick={() => notify(t('settings.saved'))} className="h-10 rounded-lg bg-brand-500 px-5 text-sm font-medium text-white transition hover:bg-brand-600">
          {t('common.save')}
        </button>
      </div>
    </div>
  )

  const NotifRow = ({ icon, title, desc, checked, onChange }: { icon: string; title: string; desc: string; checked: boolean; onChange: (v: boolean) => void }) => (
    <div className="flex items-center justify-between gap-4 border-b border-themed py-4 last:border-0">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-50 text-brand-500 dark:bg-brand-500/15">
          <IconBase name={icon} size={18} />
        </span>
        <div>
          <p className="text-sm font-medium text-heading">{title}</p>
          <p className="text-xs text-muted">{desc}</p>
        </div>
      </div>
      <SwitchToggle checked={checked} onChange={onChange} />
    </div>
  )

  const notifTab = (
    <div className="surface-card max-w-2xl rounded-2xl border p-6">
      <NotifRow icon="mail" title={t('settings.notifEmail')} desc={t('settings.notifEmailDesc')} checked={notifEmail} onChange={setNotifEmail} />
      <NotifRow icon="bell" title={t('settings.notifPush')} desc={t('settings.notifPushDesc')} checked={notifPush} onChange={setNotifPush} />
      <NotifRow icon="tag" title={t('settings.notifMarketing')} desc={t('settings.notifMarketingDesc')} checked={notifMarketing} onChange={setNotifMarketing} />
    </div>
  )

  return (
    <>
      <PageHeader title={t('settings.title')} subtitle={t('settings.subtitle')} />
      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          { label: t('settings.tabs.profile'), icon: 'user', content: profileTab },
          { label: t('settings.tabs.agency'), icon: 'building', content: agencyTab },
          { label: t('settings.tabs.notifications'), icon: 'bell', content: notifTab },
        ]}
      />
    </>
  )
}
