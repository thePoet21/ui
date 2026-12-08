import { useState } from 'react'
import {
  Button,
  Field,
  FormActions,
  FormGrid,
  FormSection,
  Input,
  Page,
  PageHeader,
  RadioGroup,
  Section,
  Select,
  Switch,
  Tabs,
  Icon,
  cn,
  presets,
  rules,
  toast,
  useForm,
  usePoet,
  type ColorMode,
  type IconTheme,
  type Density,
  type PoetTheme,
  type PresetName,
  type RadiusScale,
  type SidebarStyle,
} from '@thepoet21/ui'
import { system, theme as baseTheme } from '../system.config'
import { useAuth } from '../lib/auth'

const FONTS = [
  { value: '"Inter", ui-sans-serif, system-ui, sans-serif', label: 'Inter' },
  { value: '"Open Sans", ui-sans-serif, system-ui, sans-serif', label: 'Open Sans' },
  { value: '"Manrope", ui-sans-serif, system-ui, sans-serif', label: 'Manrope' },
  { value: '"Poppins", ui-sans-serif, system-ui, sans-serif', label: 'Poppins' },
]

function ColorInput({ value, onChange, label }: { value: string; onChange: (v: string) => void; label: string }) {
  return (
    <div className="poet-field flex items-center gap-2 !py-0 !pl-1.5">
      <input type="color" value={value} onChange={(e) => onChange(e.target.value)} aria-label={label} className="size-7 cursor-pointer rounded border-0 bg-transparent p-0" />
      <input value={value} onChange={(e) => onChange(e.target.value)} className="h-(--poet-ctl-h) min-w-0 flex-1 bg-transparent font-mono text-sm uppercase outline-none" spellCheck={false} />
    </div>
  )
}

function ThemeEditor() {
  const { theme, setTheme } = usePoet()
  const set = (patch: Partial<PoetTheme>) => setTheme((t) => ({ ...t, ...patch }))

  const applyPreset = (name: PresetName) => setTheme({ ...(presets[name] as PoetTheme) })

  const snippet = `export const theme: PoetTheme = ${JSON.stringify(theme, null, 2)}`

  return (
    <Section
      title="Branding & theme"
      description="Changes apply instantly and are saved in this browser. Copy the config into system.config.ts to make them the default."
      icon="palette"
      action={
        <>
          <Button
            size="sm"
            variant="outline"
            icon="refresh"
            onClick={() => {
              setTheme({ ...baseTheme })
              toast.info('Theme reset to system default')
            }}
          >
            Reset
          </Button>
          <Button
            size="sm"
            icon="copy"
            onClick={() => {
              navigator.clipboard?.writeText(snippet).then(
                () => toast.success({ title: 'Theme config copied', description: 'Paste it into src/system.config.ts' }),
                () => toast.error('Clipboard unavailable'),
              )
            }}
          >
            Copy config
          </Button>
        </>
      }
    >
      <FormSection title="Preset" description="Start from a look, then fine-tune.">
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {(Object.keys(presets) as PresetName[]).map((name) => {
            const p = presets[name] as PoetTheme
            const active = theme.name === p.name
            return (
              <button
                key={name}
                type="button"
                onClick={() => applyPreset(name)}
                className={cn('poet-focus flex items-center gap-3 rounded-box border p-3 text-left transition', active ? 'border-primary ring-1 ring-primary' : 'border-line hover:bg-subtle')}
              >
                <span className="flex h-10 w-14 shrink-0 overflow-hidden rounded-md ring-1 ring-line">
                  <span className="w-4" style={{ background: p.sidebar === 'light' ? '#fff' : p.sidebarColors?.bg ?? (p.sidebar === 'brand' ? p.primary : '#0f172a') }} />
                  <span className="flex flex-1 flex-col">
                    <span className="h-3" style={{ background: p.primary }} />
                    <span className="flex-1" style={{ background: p.canvas ?? '#f5f6f8' }} />
                    <span className="h-1.5" style={{ background: p.secondary }} />
                  </span>
                </span>
                <span className="min-w-0">
                  <span className="block truncate text-sm font-semibold">{p.name}</span>
                  <span className="block text-xs capitalize text-muted">
                    {p.sidebar} sidebar · {p.radius}
                  </span>
                </span>
              </button>
            )
          })}
        </div>
      </FormSection>

      <FormSection title="Colours" description="Text colour on each is picked for contrast automatically.">
        <FormGrid>
          <Field label="Primary">
            <ColorInput label="Primary colour" value={theme.primary} onChange={(v) => set({ primary: v, header: undefined, headerGradient: undefined })} />
          </Field>
          <Field label="Accent">
            <ColorInput label="Accent colour" value={theme.secondary ?? '#f59e0b'} onChange={(v) => set({ secondary: v, secondaryFg: undefined })} />
          </Field>
        </FormGrid>
      </FormSection>

      <FormSection title="Layout" description="Sidebar style, corner rounding and density.">
        <div className="space-y-5">
          <Field label="Sidebar">
            <RadioGroup<SidebarStyle>
              variant="cards"
              direction="horizontal"
              value={theme.sidebar ?? 'light'}
              onChange={(v) => set({ sidebar: v, sidebarColors: undefined })}
              options={[
                { value: 'light', label: 'Light', description: 'White, solid active item' },
                { value: 'dark', label: 'Dark', description: 'Deep, accent active pill' },
                { value: 'brand', label: 'Brand', description: 'Tinted with primary' },
              ]}
            />
          </Field>
          <Field label="Corners">
            <Tabs<RadiusScale>
              variant="segmented"
              value={theme.radius ?? 'md'}
              onChange={(v) => set({ radius: v })}
              items={(['none', 'sm', 'md', 'lg', 'xl', 'pill'] as RadiusScale[]).map((r) => ({ value: r, label: r === 'none' ? 'Square' : r.toUpperCase() }))}
            />
          </Field>
          <FormGrid>
            <Field label="Colour mode">
              <Select value={theme.mode ?? 'light'} onChange={(e) => set({ mode: e.target.value as ColorMode })}>
                <option value="light">Light</option>
                <option value="dark">Dark</option>
                <option value="system">Follow device</option>
              </Select>
            </Field>
            <Field label="Font">
              <Select value={theme.font ?? FONTS[0].value} onChange={(e) => set({ font: e.target.value, fontDisplay: undefined })}>
                {FONTS.map((f) => (
                  <option key={f.label} value={f.value}>
                    {f.label}
                  </option>
                ))}
              </Select>
            </Field>
          </FormGrid>
          <Switch label="Compact density" description="Shorter inputs and buttons for data-heavy screens." checked={theme.density === 'compact'} onChange={(v) => set({ density: (v ? 'compact' : 'comfortable') as Density })} />
        </div>
      </FormSection>

      <FormSection title="Icons" description="One icon set for every system; pick how it is drawn.">
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-4 rounded-box border border-line bg-subtle/50 p-4 text-fg">
            {(['dashboard', 'invoice', 'payslip', 'users', 'package', 'truck', 'patient', 'room', 'church', 'chart-bar'] as const).map((n) => (
              <Icon key={n} name={n} size={26} title={n} />
            ))}
          </div>
          <Field label="Style">
            <Tabs<NonNullable<IconTheme['style']>>
              variant="segmented"
              value={theme.icons?.style ?? 'duotone'}
              onChange={(v) => set({ icons: { ...theme.icons, style: v } })}
              items={[
                { value: 'line', label: 'Line' },
                { value: 'duotone', label: 'Two-tone' },
                { value: 'bold', label: 'Bold' },
              ]}
            />
          </Field>
          <FormGrid>
            <Field label="Two-tone fill" hint="Used by the two-tone style.">
              <Select value={theme.icons?.accent ?? 'tint'} onChange={(e) => set({ icons: { ...theme.icons, accent: e.target.value as IconTheme['accent'] } })}>
                <option value="tint">Tint of the icon colour</option>
                <option value="primary">Brand (primary) colour</option>
              </Select>
            </Field>
            <Field label="Line weight" aside={<span className="tabular-nums">{(theme.icons?.stroke ?? (theme.icons?.style === 'bold' ? 2.25 : 1.75)).toFixed(2)}</span>}>
              <input
                type="range"
                min={1.25}
                max={2.75}
                step={0.25}
                value={theme.icons?.stroke ?? (theme.icons?.style === 'bold' ? 2.25 : 1.75)}
                onChange={(e) => set({ icons: { ...theme.icons, stroke: Number(e.target.value) } })}
                className="mt-2 w-full accent-[var(--poet-primary)]"
                aria-label="Icon line weight"
              />
            </Field>
          </FormGrid>
        </div>
      </FormSection>
    </Section>
  )
}

function ProfileForm() {
  const { user } = useAuth()
  const form = useForm(
    { name: user?.name ?? '', email: user?.email ?? '', phone: '', notifyEmail: true, notifySms: false },
    { name: rules.required(), email: [rules.required(), rules.email()], phone: rules.pattern(/^\+?[0-9 ]{7,15}$/, 'Use digits only, e.g. +265 999 000 000') },
  )
  return (
    <Section title="Profile" description="How you appear to colleagues.">
      <form
        onSubmit={form.handleSubmit(async () => {
          await new Promise((r) => setTimeout(r, 500))
          form.reset(form.values)
          toast.success('Profile saved')
        })}
        noValidate
        className="space-y-5"
      >
        <FormGrid>
          <Field label="Full name" required error={form.errors.name}>
            <Input {...form.bind('name')} />
          </Field>
          <Field label="Email" required error={form.errors.email}>
            <Input type="email" {...form.bind('email')} />
          </Field>
          <Field label="Phone" optional error={form.errors.phone} hint="Used for SMS alerts.">
            <Input type="tel" placeholder="+265 …" {...form.bind('phone')} />
          </Field>
        </FormGrid>
        <div className="space-y-3 rounded-box border border-line p-4">
          <Switch label="Email notifications" description="Approvals, overdue invoices and reports." checked={form.values.notifyEmail} onChange={(v) => form.setValue('notifyEmail', v)} />
          <Switch label="SMS notifications" description="Only urgent alerts." checked={form.values.notifySms} onChange={(v) => form.setValue('notifySms', v)} />
        </div>
        <FormActions>
          <Button variant="outline" onClick={() => form.reset()} disabled={!form.dirty}>
            Discard
          </Button>
          <Button type="submit" loading={form.submitting} disabled={!form.dirty}>
            Save profile
          </Button>
        </FormActions>
      </form>
    </Section>
  )
}

export function SettingsPage() {
  const [tab, setTab] = useState<'appearance' | 'profile'>('appearance')
  return (
    <Page>
      <PageHeader icon="settings" title="Settings" subtitle={`${system.name} preferences`} />
      <Tabs
        value={tab}
        onChange={setTab}
        items={[
          { value: 'appearance', label: 'Appearance' },
          { value: 'profile', label: 'Profile' },
        ]}
      />
      {tab === 'appearance' ? <ThemeEditor /> : <ProfileForm />}
    </Page>
  )
}
