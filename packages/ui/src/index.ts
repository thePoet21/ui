// Theme & provider
export * from './theme/theme'
export { PoetProvider, KLink, usePoet, usePoetOptional, type PoetProviderProps, type LinkComponent } from './theme/PoetProvider'

// Utilities
export { cn } from './lib/cn'
export * from './lib/hooks'
export { fmt } from './lib/format'
export * from './lib/export'
// Shared with @thepoet21/native via @thepoet21/core
export { buildXlsx, XLSX_MIME, reportHtml, documentHtml, displayValue, toBase64, formatRange, rangePresets, toISODate, fromISODate, type XlsxSheet } from '@thepoet21/core'
export * as icons from './icons'
export { Icon, createIcon, registerIcons, listIcons, hasIcon, type IconName, type IconProps, type CustomGlyph } from './icons/Icon'
export { glyphs, type Glyph, type IconCategory, type PoetIconName } from './icons/glyphs'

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

// Website building blocks
export * from './components/site/Section'
export * from './components/site/Navbar'
export * from './components/site/Hero'
export * from './components/site/Carousel'
export * from './components/site/Blocks'
export * from './components/site/Footer'
