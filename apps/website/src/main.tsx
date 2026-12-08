import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { PoetProvider, presets, type PoetTheme, type PresetName } from '@thepoet21/ui'
import './index.css'
import { Site, type SiteDesign } from './Site'
import { Customizer } from './Customizer'

/** Demo website: the same blocks, re-styled live from the Customize panel. */
function Root() {
  const [preset, setPreset] = useState<PresetName>('default')
  const [design, setDesign] = useState<SiteDesign>({ navbar: 'transparent', hero: 'background', sections: 'mixed', footer: 'columns', footerTone: 'dark', font: 'modern' })
  const theme: PoetTheme = {
    ...presets[preset],
    ...(design.font === 'editorial' ? { fontDisplay: '"Fraunces", Georgia, serif' } : {}),
  }
  return (
    <PoetProvider theme={theme}>
      <Site design={design} />
      <Customizer preset={preset} onPreset={setPreset} design={design} onDesign={setDesign} />
    </PoetProvider>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Root />
  </StrictMode>,
)
