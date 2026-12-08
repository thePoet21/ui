import { useState } from 'react'
import { Button, Drawer, Field, RadioGroup, SelectMenu, presets, type PresetName } from '@thepoet21/ui'
import type { SiteDesign } from './Site'

/** Floating panel that re-styles the whole site — shows how far the blocks bend. */
export function Customizer({ preset, onPreset, design, onDesign }: { preset: PresetName; onPreset: (p: PresetName) => void; design: SiteDesign; onDesign: (d: SiteDesign) => void }) {
  const [open, setOpen] = useState(false)
  const set = <K extends keyof SiteDesign>(k: K, v: SiteDesign[K]) => onDesign({ ...design, [k]: v })
  return (
    <>
      <div className="fixed bottom-6 left-6 z-[60]">
        <Button icon="palette" onClick={() => setOpen(true)} className="shadow-xl">
          Customize
        </Button>
      </div>
      <Drawer open={open} onClose={() => setOpen(false)} side="left" title="Customize this site" description="Same components, different design.">
        <div className="space-y-6">
          <Field label="Theme preset">
            <SelectMenu value={preset} onChange={(v) => v && onPreset(v as PresetName)} options={(Object.keys(presets) as PresetName[]).map((p) => ({ value: p, label: presets[p].name ?? p }))} />
          </Field>
          <Field label="Headings">
            <RadioGroup value={design.font} onChange={(v) => set('font', v)} direction="horizontal" options={[{ value: 'modern', label: 'Modern sans' }, { value: 'editorial', label: 'Editorial serif' }]} />
          </Field>
          <Field label="Navbar">
            <SelectMenu value={design.navbar} onChange={(v) => v && set('navbar', v)} options={[{ value: 'transparent', label: 'Transparent over hero' }, { value: 'solid', label: 'Solid' }, { value: 'blur', label: 'Blurred glass' }, { value: 'floating', label: 'Floating island' }, { value: 'brand', label: 'Brand colour' }]} />
          </Field>
          <Field label="Hero">
            <SelectMenu value={design.hero} onChange={(v) => v && set('hero', v)} options={[{ value: 'background', label: 'Full background' }, { value: 'split', label: 'Split with image' }, { value: 'centered', label: 'Centered with mockup' }, { value: 'minimal', label: 'Minimal headline' }]} />
          </Field>
          <Field label="Section style">
            <SelectMenu value={design.sections} onChange={(v) => v && set('sections', v)} options={[{ value: 'mixed', label: 'Mixed tones' }, { value: 'light', label: 'All light' }, { value: 'dark', label: 'Dark site' }]} />
          </Field>
          <Field label="Footer">
            <SelectMenu value={design.footer} onChange={(v) => v && set('footer', v)} options={[{ value: 'columns', label: 'Columns' }, { value: 'simple', label: 'Simple row' }, { value: 'centered', label: 'Centered' }]} />
          </Field>
          <Field label="Footer tone">
            <SelectMenu value={design.footerTone} onChange={(v) => v && set('footerTone', v)} options={[{ value: 'dark', label: 'Dark' }, { value: 'brand', label: 'Brand' }, { value: 'muted', label: 'Muted' }, { value: 'default', label: 'Light' }]} />
          </Field>
        </div>
      </Drawer>
    </>
  )
}
