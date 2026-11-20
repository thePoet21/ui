// Theme & provider
export * from './theme/theme'
export { KilnProvider, KLink, useKiln, useKilnOptional, type KilnProviderProps, type LinkComponent } from './theme/KilnProvider'

// Utilities
export { cn } from './lib/cn'
export * from './lib/hooks'
export { fmt } from './lib/format'
export * from './lib/export'
// Shared with @kiln/native via @kiln/core
export { buildXlsx, XLSX_MIME, reportHtml, documentHtml, displayValue, toBase64, formatRange, rangePresets, toISODate, fromISODate, type XlsxSheet } from '@kiln/core'
export * as icons from './icons'
export { Icon, createIcon, registerIcons, listIcons, hasIcon, type IconName, type IconProps, type CustomGlyph } from './icons/Icon'
export { glyphs, type Glyph, type IconCategory, type KilnIconName } from './icons/glyphs'

// Primitives
export * from './components/Button'
export * from './components/Feedback'
export * from './components/Badge'
export * from './components/Card'
export * from './components/Tooltip'
export * from './components/Menu'
export * from './components/Navigation'

// Forms
export * from './components/form/Field'
export * from './components/form/Inputs'
export * from './components/form/Combobox'
export * from './components/form/DatePicker'
export * from './components/form/useForm'

// Overlays
export * from './components/overlay/Modal'
export { confirm, useConfirm, type ConfirmOptions } from './components/overlay/Confirm'
export { toast, useToast, type ToastTone } from './components/overlay/Toast'


// Data
export * from './components/data/DataTable'
export * from './components/data/ExportMenu'

// Charts & analytics (need the recharts peer dependency)
export * from './components/charts/Charts'
export * from './components/charts/Analytics'

// Layout
export * from './components/layout/Sidebar'
export * from './components/layout/AppShell'
export * from './components/layout/Page'
