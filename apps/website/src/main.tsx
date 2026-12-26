import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { PoetProvider, presets, type PoetTheme, type PresetName } from '@thepoet21/ui'
import './index.css'
import { Site, type SiteDesign } from './Site'
import { EldridgeSite } from './EldridgeSite'
import { Customizer } from './Customizer'

/** Demo website: the same blocks, re-styled live from the Customize panel. */
function Root() {
  const [preset, setPreset] = useState<PresetName>('default')
  const [design, setDesign] = useState<SiteDesign>({ navbar: 'transparent', hero: 'split', sections: 'mixed', footer: 'columns', footerTone: 'dark', font: 'modern' })
  const [siteType, setSiteType] = useState<'lakeview' | 'eldridge'>('eldridge')
  const theme: PoetTheme = {
    ...presets[preset],
    ...(design.font === 'editorial' ? { fontDisplay: '"Fraunces", Georgia, serif' } : {}),
  }
  return (
    <PoetProvider theme={theme}>
      {siteType === 'eldridge' ? <EldridgeSite design={design} /> : <Site design={design} />}
      <Customizer preset={preset} onPreset={setPreset} design={design} onDesign={setDesign} />
      {/* Site switcher */}
      <div className="fixed bottom-4 right-4 z-50 flex gap-2">
        <button
          onClick={() => setSiteType('eldridge')}
          className={`px-4 py-2 rounded-lg font-semibold transition ${siteType === 'eldridge' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-800 hover:bg-gray-300'}`}
        >
          Eldridge
        </button>
        <button
          onClick={() => setSiteType('lakeview')}
          className={`px-4 py-2 rounded-lg font-semibold transition ${siteType === 'lakeview' ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-800 hover:bg-gray-300'}`}
        >
          Lakeview
        </button>
      </div>
    </PoetProvider>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Root />
  </StrictMode>,
)
