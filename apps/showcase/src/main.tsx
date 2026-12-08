import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { AppShell, PoetProvider, Select, presets, type PresetName, Icon } from '@thepoet21/ui'
import './index.css'
import { Gallery } from './Gallery'

const nav = [
  {
    title: 'Components',
    items: [
      { label: 'Icons', href: '#icons', icon: 'star' },
      { label: 'Buttons & badges', href: '#buttons', icon: 'package' },
      { label: 'Feedback', href: '#feedback', icon: 'bell' },
      { label: 'Forms', href: '#forms', icon: 'form' },
      { label: 'Dropdowns', href: '#dropdowns', icon: 'chevron-down' },
      { label: 'Overlays', href: '#overlays', icon: 'layers' },
      { label: 'Navigation', href: '#navigation', icon: 'tabs' },
    ],
  },
  {
    title: 'Data',
    items: [
      { label: 'Data table', href: '#table', icon: 'table' },
      { label: 'Analytics', href: '#analytics', icon: 'chart-bar' },
      { label: 'Layout', href: '#layout', icon: 'grid' },
    ],
  },
]

function Root() {
  const [preset, setPreset] = useState<PresetName>('default')
  return (
    <PoetProvider theme={presets[preset]}>
      <AppShell
        brand={{ name: 'thePoet21 UI', subtitle: 'Component pack' }}
        nav={nav}
        sidebarSearch
        user={{ name: 'Demo User', role: 'Designer', email: 'demo@example.com' }}
        notifications={[{ id: 1, title: 'Welcome to thePoet21 UI', body: 'Switch presets in the top bar.', unread: true, time: 'now' }]}
        actions={
          <label className="flex items-center gap-2 text-sm text-muted">
            <Icon name="palette" className="hidden size-4 sm:block" aria-hidden />
            <span className="sr-only">Theme preset</span>
            <Select value={preset} onChange={(e) => setPreset(e.target.value as PresetName)} className="w-40">
              {(Object.keys(presets) as PresetName[]).map((p) => (
                <option key={p} value={p}>
                  {presets[p].name}
                </option>
              ))}
            </Select>
          </label>
        }
      >
        <Gallery />
      </AppShell>
    </PoetProvider>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Root />
  </StrictMode>,
)
