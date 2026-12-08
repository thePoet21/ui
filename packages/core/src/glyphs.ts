/**
 * Poet icon set — 24×24 grid, round joins, drawn for admin systems.
 *
 * Each glyph has:
 *   d       outline (stroked with currentColor; weight comes from the theme)
 *   accent  optional filled area shown in the "duotone" style (tinted)
 *   solid   optional always-filled details (dots, pupils)
 *
 * Role icons share one figure (head + shoulders on the left) and differ by
 * the badge at bottom-right, so a whole family reads together in a sidebar.
 */

export interface Glyph {
  d: string
  accent?: string
  solid?: string
  category: IconCategory
  /** Extra search words for the gallery. */
  tags?: string
}

export type IconCategory =
  | 'Interface'
  | 'Status'
  | 'Roles'
  | 'People & HR'
  | 'Finance'
  | 'Procurement & Stock'
  | 'Fleet & Logistics'
  | 'Projects & Tasks'
  | 'Health'
  | 'Education'
  | 'Bookings & Events'
  | 'Hospitality'
  | 'Church'
  | 'Analytics'
  | 'Communication'
  | 'System'
  | 'Website'
  | 'Social'

/* geometry helpers */
const rr = (x: number, y: number, w: number, h: number, r: number) =>
  `M${x + r} ${y}h${w - 2 * r}a${r} ${r} 0 0 1 ${r} ${r}v${h - 2 * r}a${r} ${r} 0 0 1 -${r} ${r}h-${w - 2 * r}a${r} ${r} 0 0 1 -${r} -${r}v-${h - 2 * r}a${r} ${r} 0 0 1 ${r} -${r}z`
const c = (cx: number, cy: number, r: number) => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 -${2 * r} 0z`

/* shared parts */
const DOC = 'M7 3h7l5 5v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM14 3v5h5'
const DOC_FILL = 'M7 3h7l5 5v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z'
const CIRCLE = c(12, 12, 9)
const CAL = `${rr(4, 5, 16, 15, 2)}M4 10h16M8.5 3v4M15.5 3v4`
const CAL_FILL = rr(4, 5, 16, 5, 2)
const HEAD = c(9, 7.5, 3.2)
const SHOULDERS = 'M3 20.5a6 6 0 0 1 10.2-4.3'
const BADGE = c(18, 16.5, 4)

type Badge = { d: string; accent?: string; solid?: string }
const role = (badge: Badge, tags?: string): Glyph => ({
  d: `${HEAD}${SHOULDERS}${badge.d}`,
  accent: `${HEAD}${badge.accent ?? ''}`,
  solid: badge.solid,
  category: 'Roles',
  tags,
})

export const glyphs = {
  /* ───────────── Interface ───────────── */
  close: { d: 'M6 6l12 12M18 6L6 18', category: 'Interface', tags: 'x dismiss cancel' },
  check: { d: 'M5 12.5l4.5 4.5L19 7', category: 'Interface', tags: 'tick done' },
  plus: { d: 'M12 5v14M5 12h14', category: 'Interface', tags: 'add new create' },
  minus: { d: 'M5 12h14', category: 'Interface', tags: 'remove subtract' },
  'chevron-down': { d: 'M6 9l6 6 6-6', category: 'Interface' },
  'chevron-up': { d: 'M6 15l6-6 6 6', category: 'Interface' },
  'chevron-left': { d: 'M15 6l-6 6 6 6', category: 'Interface' },
  'chevron-right': { d: 'M9 6l6 6-6 6', category: 'Interface' },
  'chevrons-up-down': { d: 'M8 9l4-4 4 4M8 15l4 4 4-4', category: 'Interface', tags: 'sort select' },
  'arrow-up': { d: 'M12 19V5M6 11l6-6 6 6', category: 'Interface' },
  'arrow-down': { d: 'M12 5v14M6 13l6 6 6-6', category: 'Interface' },
  'arrow-left': { d: 'M19 12H5M11 6l-6 6 6 6', category: 'Interface', tags: 'back' },
  'arrow-right': { d: 'M5 12h14M13 6l6 6-6 6', category: 'Interface', tags: 'next forward' },
  search: { d: `${c(10.5, 10.5, 6.5)}M15.5 15.5L20 20`, accent: c(10.5, 10.5, 6.5), category: 'Interface', tags: 'find magnifier' },
  filter: { d: 'M4 5h16l-6 7.5V19l-4 1.5v-8z', accent: 'M4 5h16l-6 7.5h-4z', category: 'Interface', tags: 'funnel' },
  menu: { d: 'M4 7h16M4 12h10M4 17h16', category: 'Interface', tags: 'hamburger' },
  more: { d: '', solid: `${c(5, 12, 1.6)}${c(12, 12, 1.6)}${c(19, 12, 1.6)}`, category: 'Interface', tags: 'ellipsis options' },
  edit: { d: 'M14.5 5.5l4 4M4 20l1-4.5L15.5 5a1.4 1.4 0 0 1 2 0l1.5 1.5a1.4 1.4 0 0 1 0 2L8.5 19z', accent: 'M5 15.5L15.5 5l3.5 3.5L8.5 19z', category: 'Interface', tags: 'pencil write' },
  trash: { d: 'M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 12.5A1.5 1.5 0 0 0 9 21h6a1.5 1.5 0 0 0 1.5-1.5L17.5 7M10 11v6M14 11v6', accent: 'M6.5 7l1 12.5A1.5 1.5 0 0 0 9 21h6a1.5 1.5 0 0 0 1.5-1.5L17.5 7z', category: 'Interface', tags: 'delete remove bin' },
  eye: { d: `M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z${c(12, 12, 3)}`, accent: c(12, 12, 3), category: 'Interface', tags: 'view show' },
  copy: { d: `${rr(8, 8, 12, 12, 2)}M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8`, accent: rr(8, 8, 12, 12, 2), category: 'Interface', tags: 'duplicate' },
  refresh: { d: 'M20 11a8 8 0 0 0-14.5-4.5L4 8M4 4v4h4M4 13a8 8 0 0 0 14.5 4.5L20 16M20 20v-4h-4', category: 'Interface', tags: 'reload sync reset' },
  upload: { d: 'M12 15V4M7.5 8.5L12 4l4.5 4.5M4 15v3.5A2.5 2.5 0 0 0 6.5 21h11a2.5 2.5 0 0 0 2.5-2.5V15', category: 'Interface', tags: 'import' },
  download: { d: 'M12 4v11M7.5 10.5L12 15l4.5-4.5M4 15v3.5A2.5 2.5 0 0 0 6.5 21h11a2.5 2.5 0 0 0 2.5-2.5V15', category: 'Interface', tags: 'export save' },
  print: { d: 'M7 9V4h10v5M7 17H5a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-2M7 14h10v6H7z', accent: 'M7 14h10v6H7z', category: 'Interface', tags: 'printer' },
  external: { d: 'M14 4h6v6M20 4l-8.5 8.5M18 14v4.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H10', category: 'Interface', tags: 'open link new tab' },
  link: { d: 'M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1', category: 'Interface', tags: 'chain url' },
  sidebar: { d: `${rr(3, 4, 18, 16, 2.5)}M9.5 4v16`, accent: 'M5.5 4h4v16h-4a2.5 2.5 0 0 1-2.5-2.5v-11A2.5 2.5 0 0 1 5.5 4z', category: 'Interface', tags: 'panel collapse' },
  columns: { d: `${rr(3, 4, 18, 16, 2.5)}M9 4v16M15 4v16`, category: 'Interface', tags: 'table layout' },
  grid: { d: `${rr(4, 4, 7, 7, 1.8)}${rr(13, 4, 7, 7, 1.8)}${rr(4, 13, 7, 7, 1.8)}${rr(13, 13, 7, 7, 1.8)}`, accent: rr(13, 4, 7, 7, 1.8), category: 'Interface', tags: 'apps tiles cards' },
  list: { d: 'M9 6.5h11M9 12h11M9 17.5h11', solid: `${c(4.8, 6.5, 1.3)}${c(4.8, 12, 1.3)}${c(4.8, 17.5, 1.3)}`, category: 'Interface', tags: 'rows' },
  table: { d: `${rr(3, 4, 18, 16, 2.5)}M3 9.5h18M3 15h18M9.5 9.5V20`, accent: 'M5.5 4h13A2.5 2.5 0 0 1 21 6.5v3H3v-3A2.5 2.5 0 0 1 5.5 4z', category: 'Interface', tags: 'data spreadsheet' },
  layers: { d: 'M12 4l8.5 4.5L12 13 3.5 8.5zM3.5 12.5L12 17l8.5-4.5M3.5 16.5L12 21l8.5-4.5', accent: 'M12 4l8.5 4.5L12 13 3.5 8.5z', category: 'Interface', tags: 'stack overlays' },
  form: { d: `M4 4.5h6${rr(4, 7, 16, 4.5, 1.5)}M4 14.5h4${rr(4, 17, 16, 4, 1.5)}`, accent: rr(4, 7, 16, 4.5, 1.5), category: 'Interface', tags: 'input fields' },
  tabs: { d: `${rr(3, 5, 18, 15, 2)}M3 10h18M9.5 5v5M16 5v5`, accent: 'M5 5h4.5v5H3V7a2 2 0 0 1 2-2z', category: 'Interface', tags: 'navigation' },
  calendar: { d: CAL, accent: CAL_FILL, solid: `${c(8.5, 14, 1.1)}${c(12, 14, 1.1)}${c(15.5, 14, 1.1)}`, category: 'Interface', tags: 'date schedule' },
  clock: { d: `${CIRCLE}M12 7.5V12l3 2`, accent: CIRCLE, category: 'Interface', tags: 'time hours' },
  pin: { d: `M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z${c(12, 10, 2.4)}`, accent: 'M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z', category: 'Interface', tags: 'location map district' },
  star: { d: 'M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z', accent: 'M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z', category: 'Interface', tags: 'favourite rating' },
  tag: { d: 'M3.5 12.5V5A1.5 1.5 0 0 1 5 3.5h7.5l8 8a1.5 1.5 0 0 1 0 2.1l-6.4 6.4a1.5 1.5 0 0 1-2.1 0z', accent: 'M3.5 12.5V5A1.5 1.5 0 0 1 5 3.5h7.5l8 8a1.5 1.5 0 0 1 0 2.1l-6.4 6.4a1.5 1.5 0 0 1-2.1 0z', solid: c(8, 8, 1.4), category: 'Interface', tags: 'price label category' },
  home: { d: 'M4 11l8-7 8 7M6 9.5V20h4.5v-5h3v5H18V9.5', accent: 'M6 9.5L12 4.3l6 5.2V20h-4.5v-5h-3v5H6z', category: 'Interface', tags: 'house start' },
  dashboard: { d: `${rr(4, 4, 7, 9, 1.8)}${rr(13, 4, 7, 5, 1.8)}${rr(13, 11, 7, 9, 1.8)}${rr(4, 15, 7, 5, 1.8)}`, accent: rr(4, 4, 7, 9, 1.8), category: 'Interface', tags: 'overview home' },
  sun: { d: `${c(12, 12, 3.5)}M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4`, accent: c(12, 12, 3.5), category: 'Interface', tags: 'light mode' },
  moon: { d: 'M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z', accent: 'M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z', category: 'Interface', tags: 'dark mode' },
  compass: { d: `${CIRCLE}M15.5 8.5l-2 5-5 2 2-5z`, accent: 'M15.5 8.5l-2 5-5 2 2-5z', category: 'Interface', tags: 'explore not found' },
  palette: { d: 'M12 3a9 9 0 1 0 0 18c1 0 1.5-.7 1.5-1.5 0-.5-.3-.9-.3-1.4 0-.8.6-1.4 1.4-1.4H17a4 4 0 0 0 4-4C21 7 17 3 12 3z', solid: `${c(7.5, 11, 1.3)}${c(10, 7.3, 1.3)}${c(14.5, 7.3, 1.3)}`, category: 'Interface', tags: 'theme colours branding' },
  file: { d: DOC, accent: DOC_FILL, category: 'Interface', tags: 'document' },
  'file-plus': { d: `${DOC}M12 11.5v6M9 14.5h6`, accent: DOC_FILL, category: 'Interface', tags: 'new document' },
  'file-sheet': { d: `${DOC}M8.5 12h7v6h-7zM8.5 15h7M12 12v6`, accent: 'M8.5 12h7v6h-7z', category: 'Interface', tags: 'excel xlsx spreadsheet' },
  'file-pdf': { d: `${DOC}M8.5 18v-5h1.8a1.5 1.5 0 0 1 0 3H8.5M13.5 13v5h.8a2 2 0 0 0 2-2v-1a2 2 0 0 0-2-2z`, accent: DOC_FILL, category: 'Interface', tags: 'pdf document export' },
  inbox: { d: 'M3.5 13h4.5l1.5 2.5h5L16 13h4.5M5.6 5.6L3.5 13v5a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-5l-2.1-7.4A1.5 1.5 0 0 0 17 4.5H7a1.5 1.5 0 0 0-1.4 1.1z', accent: 'M3.5 13h4.5l1.5 2.5h5L16 13h4.5v5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z', category: 'Interface', tags: 'empty tray' },

  /* ───────────── Status ───────────── */
  info: { d: `${CIRCLE}M12 11v5.5`, accent: CIRCLE, solid: c(12, 7.8, 1.2), category: 'Status', tags: 'help about' },
  warning: { d: 'M10.3 4.2a2 2 0 0 1 3.4 0l7.4 12.8A2 2 0 0 1 19.4 20H4.6a2 2 0 0 1-1.7-3zM12 9.5v4', accent: 'M10.3 4.2a2 2 0 0 1 3.4 0l7.4 12.8A2 2 0 0 1 19.4 20H4.6a2 2 0 0 1-1.7-3z', solid: c(12, 16.6, 1.15), category: 'Status', tags: 'alert caution overdue' },
  success: { d: `${CIRCLE}M8.5 12.2l2.3 2.3 4.7-4.8`, accent: CIRCLE, category: 'Status', tags: 'approved done check' },
  error: { d: `${CIRCLE}M9.5 9.5l5 5M14.5 9.5l-5 5`, accent: CIRCLE, category: 'Status', tags: 'failed rejected' },
  pending: { d: `${CIRCLE}M12 7.5V12l3 2`, accent: CIRCLE, category: 'Status', tags: 'waiting awaiting clock' },
  dot: { d: '', solid: c(12, 12, 4), category: 'Status', tags: 'bullet' },
  'trend-up': { d: 'M3.5 17l6-6 4 4 7-7.5M15 7.5h5.5V13', category: 'Status', tags: 'increase growth' },
  'trend-down': { d: 'M3.5 7l6 6 4-4 7 7.5M15 16.5h5.5V11', category: 'Status', tags: 'decrease drop' },
  lock: { d: `${rr(5, 10.5, 14, 10, 2)}M8 10.5V8a4 4 0 0 1 8 0v2.5M12 14.5v2`, accent: rr(5, 10.5, 14, 10, 2), category: 'Status', tags: 'locked password secure' },
  unlock: { d: `${rr(5, 10.5, 14, 10, 2)}M8 10.5V8a4 4 0 0 1 7.7-1.5M12 14.5v2`, accent: rr(5, 10.5, 14, 10, 2), category: 'Status', tags: 'open access' },

  /* ───────────── Roles ───────────── */
  user: { d: `${c(12, 8, 3.8)}M5 20.5a7 7 0 0 1 14 0`, accent: c(12, 8, 3.8), category: 'Roles', tags: 'person profile account' },
  users: { d: `${c(9, 8, 3.2)}M3 20a6 6 0 0 1 12 0M15.5 5.1a3 3 0 0 1 0 5.8M17.5 14.3A6 6 0 0 1 21 20`, accent: c(9, 8, 3.2), category: 'Roles', tags: 'team group members' },
  admin: role({ d: 'M18 12.3l3.6 1.4v2.7c0 2.1-1.5 3.7-3.6 4.6-2.1-.9-3.6-2.5-3.6-4.6v-2.7z', accent: 'M18 12.3l3.6 1.4v2.7c0 2.1-1.5 3.7-3.6 4.6-2.1-.9-3.6-2.5-3.6-4.6v-2.7z' }, 'administrator superuser'),
  manager: role({ d: 'M16.8 12.5h2.4l-.6 1.4 1.1 4.6L18 20.5l-1.7-2 1.1-4.6z', accent: 'M16.8 12.5h2.4l-.6 1.4 1.1 4.6L18 20.5l-1.7-2 1.1-4.6z' }, 'head lead director'),
  supervisor: role({ d: 'M14 16.5s1.6-2.8 4-2.8 4 2.8 4 2.8-1.6 2.8-4 2.8-4-2.8-4-2.8z', solid: c(18, 16.5, 1) }, 'foreman oversee'),
  staff: role({ d: `${rr(14.5, 12.5, 7, 8.5, 1.3)}M16.5 18.8h3`, accent: rr(14.5, 12.5, 7, 8.5, 1.3), solid: c(18, 15.7, 1) }, 'employee worker id'),
  approver: role({ d: `${BADGE}M16.2 16.6l1.3 1.3 2.4-2.5`, accent: BADGE }, 'authorise sign off'),
  auditor: role({ d: `${c(17.5, 16, 2.8)}M19.6 18.1l2.2 2.2`, accent: c(17.5, 16, 2.8) }, 'review inspect compliance'),
  customer: role({ d: 'M14.5 15h7l-.5 6h-6zM16.5 15v-1a1.5 1.5 0 0 1 3 0v1', accent: 'M14.5 15h7l-.5 6h-6z' }, 'client buyer'),
  supplier: role({ d: 'M18 12.5l3.5 2v4.2L18 20.7l-3.5-2v-4.2zM14.5 14.5l3.5 2 3.5-2M18 16.5v4.2', accent: 'M18 12.5l3.5 2-3.5 2-3.5-2z' }, 'vendor contractor'),
  technician: role({ d: 'M20.6 13a2.4 2.4 0 0 0-3 3.1l-3 3a1 1 0 0 0 1.4 1.4l3-3a2.4 2.4 0 0 0 3.1-3l-1.3 1.3-1.3-.3-.3-1.3z' }, 'mechanic engineer artisan'),
  driver: { d: `${CIRCLE}${c(12, 12, 2.2)}M3.3 10.6c2.8-.7 5.7-1.1 8.7-1.1s5.9.4 8.7 1.1M10.2 13.5l-3.4 6.2M13.8 13.5l3.4 6.2`, accent: c(12, 12, 2.2), category: 'Roles', tags: 'steering chauffeur' },
  doctor: role({ d: 'M14.5 12.5v2.3a2.3 2.3 0 0 0 4.6 0v-2.3M16.8 17.1v1.2a2.1 2.1 0 0 0 4.2 0v-.6', solid: c(21, 16.6, 1.1) }, 'clinician physician stethoscope'),
  nurse: role({ d: 'M18 20.8l-3-3a1.9 1.9 0 0 1 3-2.3 1.9 1.9 0 0 1 3 2.3z', accent: 'M18 20.8l-3-3a1.9 1.9 0 0 1 3-2.3 1.9 1.9 0 0 1 3 2.3z' }, 'carer'),
  teacher: { d: `${rr(12, 3.5, 9, 7, 1.2)}M13.5 13.5l3-3${c(7, 9, 2.8)}M2.5 20.5a4.5 4.5 0 0 1 9 0`, accent: rr(12, 3.5, 9, 7, 1.2), category: 'Roles', tags: 'lecturer instructor tutor' },
  student: { d: `M12 2.5l7 3-7 3-7-3zM17 6.7v3${c(12, 11.3, 2.8)}M6 21a6 6 0 0 1 12 0`, accent: 'M12 2.5l7 3-7 3-7-3z', category: 'Roles', tags: 'learner pupil' },
  guest: role({ d: `${rr(14.5, 14, 7, 6.5, 1.2)}M16.5 14v-1.4h3V14M18 16.2v2.2`, accent: rr(14.5, 14, 7, 6.5, 1.2) }, 'visitor traveller luggage'),
  visitor: role({ d: 'M18 13.5v6M15 16.5h6' }, 'new member add person'),
  receptionist: { d: `${c(9, 8, 3)}M4.6 9.3a4.4 4.4 0 0 1 8.8 0M13.4 9.6v1.6a2 2 0 0 1-2 2h-1M3 20.5a6 6 0 0 1 12 0M15 20.5h7M15.6 20a2.9 2.9 0 0 1 5.8 0`, accent: c(9, 8, 3), category: 'Roles', tags: 'front desk headset frontdesk' },
  chef: { d: 'M7.5 14.5V20h9v-5.5M7.5 14.5A3.5 3.5 0 0 1 6.8 7.6 4 4 0 0 1 12 4.5a4 4 0 0 1 5.2 3.1 3.5 3.5 0 0 1-.7 6.9zM7.5 17h9', accent: 'M7.5 14.5A3.5 3.5 0 0 1 6.8 7.6 4 4 0 0 1 12 4.5a4 4 0 0 1 5.2 3.1 3.5 3.5 0 0 1-.7 6.9z', category: 'Roles', tags: 'cook kitchen' },
  waiter: role({ d: 'M13.5 19.5h9M14.6 19.5a3.4 3.4 0 0 1 6.8 0M18 15.6v.5', accent: 'M14.6 19.5a3.4 3.4 0 0 1 6.8 0z' }, 'server steward cloche'),
  housekeeper: role({ d: 'M21.5 12.3l-3.2 4.2M14.5 16l4.5 2.3-1 3.2c-1.6-.2-3.3-1.2-4.3-2.6z', accent: 'M14.5 16l4.5 2.3-1 3.2c-1.6-.2-3.3-1.2-4.3-2.6z' }, 'cleaner broom'),
  pastor: { d: `${c(12, 7, 3.2)}M5 21a7 7 0 0 1 14 0M10.8 14.1h2.4v2.4h-2.4z`, accent: `${c(12, 7, 3.2)}M10.8 14.1h2.4v2.4h-2.4z`, category: 'Roles', tags: 'priest reverend minister clergy collar' },
  elder: role({ d: 'M18 14.4c-1-.7-2.2-1-3.5-1v6.5c1.3 0 2.5.3 3.5 1 1-.7 2.2-1 3.5-1v-6.5c-1.3 0-2.5.3-3.5 1zM18 14.4v6.5', accent: 'M18 14.4c-1-.7-2.2-1-3.5-1v6.5c1.3 0 2.5.3 3.5 1z' }, 'deacon leader'),
  usher: role({ d: `${BADGE}M16 16.5h4M18.4 14.8l1.7 1.7-1.7 1.7`, accent: BADGE }, 'steward guide welcome'),
  choir: { d: `M9 18V6.5l10-2V16${c(6.8, 18, 2.2)}${c(16.8, 16, 2.2)}M9 10l10-2`, accent: `${c(6.8, 18, 2.2)}${c(16.8, 16, 2.2)}`, category: 'Roles', tags: 'music worship singer' },

  /* ───────────── People & HR ───────────── */
  employee: { d: `${rr(3, 5, 18, 14, 2)}${c(8.5, 11, 2)}M5.8 16a3 3 0 0 1 5.4 0M14 10h4M14 13.5h3`, accent: c(8.5, 11, 2), category: 'People & HR', tags: 'id card staff record' },
  attendance: { d: `${rr(5, 5.5, 14, 15.5, 2)}M9 4h6v3H9zM9 13.5l2 2 4-4`, accent: 'M9 4h6v3H9z', category: 'People & HR', tags: 'clock in register present' },
  leave: { d: `${CAL}M9 15h6M13 13l2 2-2 2`, accent: CAL_FILL, category: 'People & HR', tags: 'holiday absence time off' },
  payslip: { d: `${DOC}${c(12, 14, 2.8)}M12 12.5v3`, accent: c(12, 14, 2.8), category: 'People & HR', tags: 'payroll salary wages' },
  recruitment: { d: `${rr(3, 7.5, 18, 12.5, 2)}M9 7.5V6a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 6v1.5M3 12.5h18M11 12.5v2h2v-2`, accent: 'M5 7.5h14a2 2 0 0 1 2 2v3H3v-3a2 2 0 0 1 2-2z', category: 'People & HR', tags: 'jobs hiring vacancy opportunity briefcase' },
  'org-chart': { d: `${rr(9, 3, 6, 4.5, 1.2)}${rr(3, 16.5, 6, 4.5, 1.2)}${rr(15, 16.5, 6, 4.5, 1.2)}M12 7.5v4.5M6 16.5V12h12v4.5`, accent: rr(9, 3, 6, 4.5, 1.2), category: 'People & HR', tags: 'structure hierarchy departments' },
  performance: { d: 'M4.5 17a8 8 0 1 1 15 0M12 13l3.5-4', solid: c(12, 13, 1.6), accent: 'M4.5 17a8 8 0 1 1 15 0z', category: 'People & HR', tags: 'kpi gauge appraisal score' },

  /* ───────────── Finance ───────────── */
  invoice: { d: `${DOC}M8.5 12.5h7M8.5 16h4.5M8.5 8.5h2.5`, accent: DOC_FILL, category: 'Finance', tags: 'bill' },
  receipt: { d: 'M6 3h12v18l-2-1.5-2 1.5-2-1.5-2 1.5-2-1.5L6 21zM9 8h6M9 11.5h6M9 15h3.5', accent: 'M6 3h12v18l-2-1.5-2 1.5-2-1.5-2 1.5-2-1.5L6 21z', category: 'Finance', tags: 'voucher proof of payment' },
  wallet: { d: 'M4 7.5A2.5 2.5 0 0 1 6.5 5H18v3M4 7.5V17a2 2 0 0 0 2 2h13a1 1 0 0 0 1-1v-9a1 1 0 0 0-1-1H6.5A2.5 2.5 0 0 1 4 7.5z', accent: 'M14.5 11h5.5v4h-5.5a2 2 0 0 1 0-4z', solid: c(16, 13, 1.1), category: 'Finance', tags: 'balance petty cash' },
  cash: { d: `${rr(3, 6, 18, 12, 2)}${c(12, 12, 2.5)}`, accent: c(12, 12, 2.5), solid: `${c(6.5, 9.5, 1)}${c(17.5, 14.5, 1)}`, category: 'Finance', tags: 'money banknote' },
  coins: { d: 'M12 4c3.9 0 7 1.3 7 3s-3.1 3-7 3-7-1.3-7-3 3.1-3 7-3zM5 7v5c0 1.7 3.1 3 7 3s7-1.3 7-3V7M5 12v5c0 1.7 3.1 3 7 3s7-1.3 7-3v-5', accent: 'M12 4c3.9 0 7 1.3 7 3s-3.1 3-7 3-7-1.3-7-3 3.1-3 7-3z', category: 'Finance', tags: 'revenue funds payroll' },
  payment: { d: `${rr(3, 5.5, 18, 13, 2)}M3 10h18M6.5 15h4`, accent: 'M5 5.5h14a2 2 0 0 1 2 2V10H3V7.5a2 2 0 0 1 2-2z', category: 'Finance', tags: 'card pay transaction' },
  bank: { d: 'M3.5 9.5L12 4l8.5 5.5zM5.5 9.5v8M10 9.5v8M14 9.5v8M18.5 9.5v8M3.5 20.5h17', accent: 'M3.5 9.5L12 4l8.5 5.5z', category: 'Finance', tags: 'account transfer' },
  budget: { d: 'M12 3v9h9A9 9 0 1 1 12 3zM15 3.5A9 9 0 0 1 20.5 9H15z', accent: 'M15 3.5A9 9 0 0 1 20.5 9H15z', category: 'Finance', tags: 'allocation plan pie' },

  /* ───────────── Procurement & Stock ───────────── */
  requisition: { d: `${rr(5, 5.5, 14, 15.5, 2)}M9 4h6v3H9zM9 11.5h6M9 15h6M9 18.5h3`, accent: 'M9 4h6v3H9z', category: 'Procurement & Stock', tags: 'request clipboard funds request' },
  'purchase-order': { d: `${DOC}M8.5 12h1M11.5 12h4M8.5 15.5h1M11.5 15.5h4`, accent: DOC_FILL, category: 'Procurement & Stock', tags: 'lpo order' },
  contract: { d: `${DOC}M8.5 11h7M8.5 17c1-1.5 1.8-1.5 2.3 0s1.2 1.5 2.2 0 1.6-1 2.5 0`, accent: DOC_FILL, category: 'Procurement & Stock', tags: 'agreement signature subcontract' },
  cart: { d: 'M3 4h2.5l2.2 10.5a1.5 1.5 0 0 0 1.5 1.2h8.3a1.5 1.5 0 0 0 1.5-1.2L20.5 8H6.4', accent: 'M6.4 8h14.1l-1.5 6.5a1.5 1.5 0 0 1-1.5 1.2H9.2a1.5 1.5 0 0 1-1.5-1.2z', solid: `${c(9.5, 19.5, 1.4)}${c(17, 19.5, 1.4)}`, category: 'Procurement & Stock', tags: 'basket buy orders' },
  bag: { d: 'M5 8h14l-1 12H6zM9 8V6.5a3 3 0 0 1 6 0V8', accent: 'M5 8h14l-1 12H6z', category: 'Procurement & Stock', tags: 'shopping sales' },
  package: { d: 'M12 3l8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9', accent: 'M12 3l8 4.5-8 4.5-8-4.5z', category: 'Procurement & Stock', tags: 'box item product stock' },
  warehouse: { d: 'M3 20V9l9-5 9 5v11M7 20v-7h10v7M7 16.5h10', accent: 'M7 13h10v7H7z', category: 'Procurement & Stock', tags: 'store depot' },
  barcode: { d: 'M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16M8 8v8M11 8v8M14 8v8M16.5 8v8', category: 'Procurement & Stock', tags: 'scan sku' },
  transfer: { d: 'M4 8h13M13.5 4.5L17 8l-3.5 3.5M20 16H7M10.5 12.5L7 16l3.5 3.5', category: 'Procurement & Stock', tags: 'move swap stock transfer' },

  /* ───────────── Fleet & Logistics ───────────── */
  truck: { d: `M3 6h11v10.5H3zM14 9.5h4l3 3.5v3.5h-7${c(7, 17.5, 1.8)}${c(17.5, 17.5, 1.8)}`, accent: 'M3 6h11v10.5H3z', category: 'Fleet & Logistics', tags: 'delivery lorry transport' },
  car: { d: 'M5 11l1.6-4.3A2 2 0 0 1 8.5 5.5h7a2 2 0 0 1 1.9 1.2L19 11M3.5 17v-4.5A1.5 1.5 0 0 1 5 11h14a1.5 1.5 0 0 1 1.5 1.5V17zM6 17v2M18 17v2', accent: 'M3.5 17v-4.5A1.5 1.5 0 0 1 5 11h14a1.5 1.5 0 0 1 1.5 1.5V17z', solid: `${c(7.5, 14, 1.1)}${c(16.5, 14, 1.1)}`, category: 'Fleet & Logistics', tags: 'vehicle pool' },
  fuel: { d: 'M5 20V5a1 1 0 0 1 1-1h7a1 1 0 0 1 1 1v15M3.5 20h12M5 10h9M14 8.5l3 2.5v6.5a1.5 1.5 0 0 0 3 0V8l-2.5-2.5', accent: 'M6 4h7a1 1 0 0 1 1 1v5H5V5a1 1 0 0 1 1-1z', category: 'Fleet & Logistics', tags: 'diesel petrol pump' },
  route: { d: `${c(6, 18, 2)}${c(18, 6, 2)}M8 18h7.5a2.5 2.5 0 0 0 0-5h-7a2.5 2.5 0 0 1 0-5H16`, accent: `${c(6, 18, 2)}${c(18, 6, 2)}`, category: 'Fleet & Logistics', tags: 'trip journey path' },
  maintenance: { d: 'M14.5 4.5a4 4 0 0 0-4.6 5.4L4.5 15.3a1.8 1.8 0 0 0 2.5 2.5l5.4-5.4a4 4 0 0 0 5.4-4.6l-2.4 2.4-2.3-.6-.6-2.3z', accent: 'M14.5 4.5a4 4 0 0 0-4.6 5.4l3.5 3.5a4 4 0 0 0 5.4-4.6l-2.4 2.4-2.3-.6-.6-2.3z', category: 'Fleet & Logistics', tags: 'wrench repair service workshop job card' },
  'gate-pass': { d: `${rr(4, 3.5, 16, 17, 2)}M8 8h8M8 11.5h5M15.5 15l1.5 1.5 3-3`, accent: rr(4, 3.5, 16, 4.5, 2), category: 'Fleet & Logistics', tags: 'permit exit authorisation' },

  /* ───────────── Projects & Tasks ───────────── */
  project: { d: 'M3.5 7v11A1.5 1.5 0 0 0 5 19.5h14a1.5 1.5 0 0 0 1.5-1.5V9.5A1.5 1.5 0 0 0 19 8h-7l-2-2.5H5A1.5 1.5 0 0 0 3.5 7z', accent: 'M3.5 7A1.5 1.5 0 0 1 5 5.5h5L12 8H3.5z', category: 'Projects & Tasks', tags: 'folder portfolio' },
  task: { d: `${rr(4, 4, 16, 16, 3.5)}M8.5 12.2l2.4 2.4 4.6-4.8`, accent: rr(4, 4, 16, 16, 3.5), category: 'Projects & Tasks', tags: 'todo checkbox' },
  milestone: { d: 'M5 21V4M5 4.5h11l-2 4 2 4H5', accent: 'M5 4.5h11l-2 4 2 4H5z', category: 'Projects & Tasks', tags: 'flag goal' },
  site: { d: 'M3.5 17.5h17v2.5h-17zM5.5 17.5a6.5 6.5 0 0 1 13 0M10 11.3V6.5h4v4.8', accent: 'M5.5 17.5a6.5 6.5 0 0 1 13 0z', category: 'Projects & Tasks', tags: 'construction helmet hard hat sheq safety' },
  kanban: { d: `${rr(3.5, 4, 5, 16, 1.3)}${rr(9.5, 4, 5, 10, 1.3)}${rr(15.5, 4, 5, 13, 1.3)}`, accent: rr(9.5, 4, 5, 10, 1.3), category: 'Projects & Tasks', tags: 'board columns' },
  timeline: { d: 'M4 4v16M4 7h9M4 12h13M4 17h7', solid: `${c(13, 7, 1.3)}${c(17, 12, 1.3)}${c(11, 17, 1.3)}`, category: 'Projects & Tasks', tags: 'gantt schedule progress' },
  safety: { d: 'M12 3l7 3v5.5c0 4.3-3 7.8-7 9.5-4-1.7-7-5.2-7-9.5V6zM9 12l2 2 4-4', accent: 'M12 3l7 3v5.5c0 4.3-3 7.8-7 9.5-4-1.7-7-5.2-7-9.5V6z', category: 'Projects & Tasks', tags: 'sheq compliance shield protection' },

  /* ───────────── Health ───────────── */
  hospital: { d: 'M4 21V8a1 1 0 0 1 1-1h3V4h8v3h3a1 1 0 0 1 1 1v13M2.5 21h19M12 8.5v5M9.5 11h5M10 21v-4h4v4', accent: 'M8 4h8v9.5H8z', category: 'Health', tags: 'clinic facility ward' },
  patient: { d: `M3 6v14M3 16h18v4M21 16v-3a2 2 0 0 0-2-2h-8v5${c(7, 12.5, 1.9)}M17 4v4.5M14.8 6.25h4.4`, accent: 'M11 11h8a2 2 0 0 1 2 2v3H11z', category: 'Health', tags: 'admission bed inpatient' },
  medicine: { d: 'M10.6 4.6a4.5 4.5 0 0 1 6.4 6.4l-6.4 6.4a4.5 4.5 0 0 1-6.4-6.4zM7.4 7.8l6.4 6.4', accent: 'M10.6 4.6a4.5 4.5 0 0 1 6.4 6.4L13.8 14.2 7.4 7.8z', category: 'Health', tags: 'prescription pill pharmacy drug' },
  'medical-record': { d: `${rr(5, 5.5, 14, 15.5, 2)}M9 4h6v3H9zM7.5 14h2l1.5-3 2 5 1.5-2h2`, accent: 'M9 4h6v3H9z', category: 'Health', tags: 'chart file vitals' },
  vitals: { d: 'M12 20s-8-4.6-8-10.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5C20 15.4 12 20 12 20zM3.5 12.5h4l1.5-2.5 2 4 1.5-1.5h8', accent: 'M12 20s-8-4.6-8-10.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5C20 15.4 12 20 12 20z', category: 'Health', tags: 'heart pulse rate' },
  appointment: { d: `${CAL}${c(12, 15, 3)}M12 13.6V15l1.1.8`, accent: CAL_FILL, category: 'Health', tags: 'booking visit consultation' },

  /* ───────────── Education ───────────── */
  school: { d: 'M3 21V10l9-5 9 5v11M2 21h20M9.5 21v-5h5v5M12 5V2.5h3', accent: 'M3 10l9-5 9 5z', category: 'Education', tags: 'campus institution' },
  course: { d: 'M12 6.5C10 5 7.5 4.5 3.5 4.5v14c4 0 6.5.5 8.5 2 2-1.5 4.5-2 8.5-2v-14c-4 0-6.5.5-8.5 2zM12 6.5v14', accent: 'M12 6.5C10 5 7.5 4.5 3.5 4.5v14c4 0 6.5.5 8.5 2z', category: 'Education', tags: 'book subject curriculum' },
  classroom: { d: `${rr(3, 4, 18, 11, 1.5)}M8 19.5l2-4.5M16 19.5l-2-4.5M7 8.5h6M7 11.5h4`, accent: rr(3, 4, 18, 11, 1.5), category: 'Education', tags: 'class board lesson timetable' },
  exam: { d: `${DOC}M8.5 12l1.2 1.2 2-2M8.5 16.5l1.2 1.2 2-2M13.5 12.5h2M13.5 17h2`, accent: DOC_FILL, category: 'Education', tags: 'test assessment quiz' },
  grade: { d: `${c(12, 9, 5.5)}M8.5 13.5L7 21l5-2.5 5 2.5-1.5-7.5`, accent: c(12, 9, 5.5), category: 'Education', tags: 'award result certificate rank' },

  /* ───────────── Bookings & Events ───────────── */
  booking: { d: `${CAL}M9 15l2 2 4-4`, accent: CAL_FILL, category: 'Bookings & Events', tags: 'reservation reserve' },
  event: { d: `${CAL}M12 12.5l1 2.1 2.3.3-1.7 1.6.4 2.3-2-1.1-2 1.1.4-2.3-1.7-1.6 2.3-.3z`, accent: CAL_FILL, category: 'Bookings & Events', tags: 'programme function conference' },
  ticket: { d: 'M4 7.5A1.5 1.5 0 0 1 5.5 6h13A1.5 1.5 0 0 1 20 7.5V10a2 2 0 0 0 0 4v2.5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 16.5V14a2 2 0 0 0 0-4zM14.5 6v2M14.5 11v2M14.5 16v2', accent: 'M14.5 6h4A1.5 1.5 0 0 1 20 7.5V10a2 2 0 0 0 0 4v2.5a1.5 1.5 0 0 1-1.5 1.5h-4z', category: 'Bookings & Events', tags: 'pass entry support issue' },
  venue: { d: 'M3 20h18M5 20V10M19 20V10M3 10l9-6 9 6M9 20v-6h6v6', accent: 'M9 14h6v6H9z', category: 'Bookings & Events', tags: 'hall location' },

  /* ───────────── Hospitality ───────────── */
  room: { d: 'M3 19V7M21 19v-5M3 15h18M3 11.5h6.5a2 2 0 0 1 2 2V15M11.5 11.5H19a2 2 0 0 1 2 2', accent: 'M3 11.5h6.5a2 2 0 0 1 2 2V15H3zM11.5 11.5H19a2 2 0 0 1 2 2V15h-9.5z', category: 'Hospitality', tags: 'bed hotel accommodation lodge' },
  'room-key': { d: `${c(15.5, 8.5, 4.5)}M12.3 11.7L4 20v1.5h3v-2h2v-2h2l1.3-1.3`, accent: c(15.5, 8.5, 4.5), solid: c(16.3, 7.7, 1.3), category: 'Hospitality', tags: 'key access check in' },
  reception: { d: 'M3 18h18M4.5 18a7.5 7.5 0 0 1 15 0M12 10.5V8.5M10 8.5h4', accent: 'M4.5 18a7.5 7.5 0 0 1 15 0z', category: 'Hospitality', tags: 'front desk bell concierge' },
  restaurant: { d: 'M7 3v6a2 2 0 0 0 4 0V3M9 3v18M16.5 21V3c-1.9 1.2-3 3.4-3 6v4h3', accent: 'M16.5 3c-1.9 1.2-3 3.4-3 6v4h3z', category: 'Hospitality', tags: 'dining food cutlery kitchen menu' },
  bar: { d: 'M5 4h14l-7 8zM12 12v8M8 20h8', accent: 'M5 4h14l-7 8z', category: 'Hospitality', tags: 'drinks beverage lounge' },
  luggage: { d: `M8.5 7V4.5h7V7${rr(5, 7, 14, 12, 2)}M9 7v12M15 7v12M8 21v-2M16 21v-2`, accent: rr(5, 7, 14, 12, 2), category: 'Hospitality', tags: 'baggage guest suitcase' },
  housekeeping: { d: 'M8 10.5h6l1.5 2.5v6.5a1.5 1.5 0 0 1-1.5 1.5H9.5A1.5 1.5 0 0 1 8 19.5zM9.5 10.5V7.5h3.5l3 1.5M13 7.5V5.5H7.5', accent: 'M8 10.5h6l1.5 2.5v6.5a1.5 1.5 0 0 1-1.5 1.5H9.5A1.5 1.5 0 0 1 8 19.5z', solid: `${c(19, 6.5, 0.9)}${c(20.5, 9, 0.9)}${c(19, 11.5, 0.9)}`, category: 'Hospitality', tags: 'cleaning spray laundry' },
  'check-in': { d: 'M13 4h5a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-5M4 12h10M10.5 8.5L14 12l-3.5 3.5', category: 'Hospitality', tags: 'arrival door enter' },
  'check-out': { d: 'M11 4H6a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h5M10 12h10M16.5 8.5L20 12l-3.5 3.5', category: 'Hospitality', tags: 'departure leave exit logout' },

  /* ───────────── Church ───────────── */
  church: { d: 'M12 2.5v4M10.3 4.2h3.4M12 6.5l5 4.5v10H7V11zM4 21h16M4 21v-6l3-2M20 21v-6l-3-2M10.5 21v-3.5a1.5 1.5 0 0 1 3 0V21', accent: 'M12 6.5l5 4.5v10H7V11z', category: 'Church', tags: 'chapel parish congregation branch' },
  scripture: { d: 'M6 4.5A1.5 1.5 0 0 1 7.5 3H19v15H7.5A1.5 1.5 0 0 0 6 19.5zM6 19.5A1.5 1.5 0 0 0 7.5 21H19M12.5 6.5v7M10 9h5', accent: 'M6 4.5A1.5 1.5 0 0 1 7.5 3H19v15H7.5A1.5 1.5 0 0 0 6 19.5z', category: 'Church', tags: 'bible book word' },
  offering: { d: `M5 10.5h14V20H5zM3.5 10.5h17L19 7.5H5zM10 14h4${c(12, 4.2, 1.8)}`, accent: 'M5 10.5h14V20H5z', category: 'Church', tags: 'tithe collection box contribution' },
  giving: { d: 'M12 20.5l-7-7A4.3 4.3 0 0 1 12 7.8a4.3 4.3 0 0 1 7 5.7zM10 12.5h4M12 10.5v4', accent: 'M12 20.5l-7-7A4.3 4.3 0 0 1 12 7.8a4.3 4.3 0 0 1 7 5.7z', category: 'Church', tags: 'donation pledge heart' },
  prayer: { d: 'M10 10.5h4V20h-4zM7.5 20h9M12 10.5V9M12 3.5c1.3 1.5 1.8 2.6 1.8 3.4a1.8 1.8 0 0 1-3.6 0c0-.8.5-1.9 1.8-3.4z', accent: 'M12 3.5c1.3 1.5 1.8 2.6 1.8 3.4a1.8 1.8 0 0 1-3.6 0c0-.8.5-1.9 1.8-3.4z', category: 'Church', tags: 'candle request intercession' },
  sermon: { d: 'M6.5 9h11l-1.5 4.5H8zM12 13.5V20M8.5 20.5h7M10 6.5h4', accent: 'M6.5 9h11l-1.5 4.5H8z', category: 'Church', tags: 'preaching lectern pulpit message' },
  baptism: { d: 'M12 3.5s6 6.3 6 10.5a6 6 0 0 1-12 0c0-4.2 6-10.5 6-10.5zM9.5 14.5a2.5 2.5 0 0 0 2.5 2.5', accent: 'M12 3.5s6 6.3 6 10.5a6 6 0 0 1-12 0c0-4.2 6-10.5 6-10.5z', category: 'Church', tags: 'water drop sacrament' },
  ministry: { d: `${c(12, 6.5, 2.5)}${c(5.5, 11.5, 2.2)}${c(18.5, 11.5, 2.2)}M8 20a4 4 0 0 1 8 0M2 20a3.5 3.5 0 0 1 5-3.2M22 20a3.5 3.5 0 0 0-5-3.2`, accent: c(12, 6.5, 2.5), category: 'Church', tags: 'cell group fellowship department' },
  service: { d: `${CAL}M12 11.5v6.5M9.8 13.7h4.4`, accent: CAL_FILL, category: 'Church', tags: 'worship sunday programme mass' },

  /* ───────────── Analytics ───────────── */
  'chart-bar': { d: `M4 20h16${rr(5.5, 12, 3, 5, 0.8)}${rr(10.5, 6, 3, 11, 0.8)}${rr(15.5, 9, 3, 8, 0.8)}`, accent: `${rr(5.5, 12, 3, 5, 0.8)}${rr(10.5, 6, 3, 11, 0.8)}${rr(15.5, 9, 3, 8, 0.8)}`, category: 'Analytics', tags: 'bars statistics' },
  'chart-line': { d: 'M4 4v16h16M7.5 14.5l3.5-4 3 2.5L19 7', category: 'Analytics', tags: 'trend graph' },
  'chart-pie': { d: 'M12 3v9h9A9 9 0 1 1 12 3zM15 3.5A9 9 0 0 1 20.5 9H15z', accent: 'M15 3.5A9 9 0 0 1 20.5 9H15z', category: 'Analytics', tags: 'share breakdown' },
  report: { d: `${DOC}M9 18v-3M12 18v-6M15 18v-4`, accent: DOC_FILL, category: 'Analytics', tags: 'summary document statistics' },
  gauge: { d: 'M4.5 17a8 8 0 1 1 15 0M12 13l3.5-4M6.5 12.5h1M16.5 12.5h1M12 7.5v1', solid: c(12, 13, 1.6), category: 'Analytics', tags: 'kpi meter target' },

  /* ───────────── Communication ───────────── */
  chat: { d: 'M5 5h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-8l-4.5 3.5V16H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z', accent: 'M5 5h14a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-8l-4.5 3.5V16H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z', solid: `${c(8.5, 10.5, 1.1)}${c(12, 10.5, 1.1)}${c(15.5, 10.5, 1.1)}`, category: 'Communication', tags: 'messages conversation enquiry' },
  announcement: { d: 'M4 10v4a1 1 0 0 0 1 1h2l8 4V5L7 9H5a1 1 0 0 0-1 1zM18 9.5a3 3 0 0 1 0 5M7.5 15l1 4.5', accent: 'M15 5v14l-8-4V9z', category: 'Communication', tags: 'megaphone broadcast notice' },
  bell: { d: 'M6.5 16v-5a5.5 5.5 0 0 1 11 0v5l1.5 2H5zM10 20.5h4', accent: 'M6.5 16v-5a5.5 5.5 0 0 1 11 0v5l1.5 2H5z', category: 'Communication', tags: 'notifications alerts' },
  mail: { d: `${rr(3, 5, 18, 14, 2)}M3.5 6.5l8.5 6.5 8.5-6.5`, accent: 'M3.5 6.5L12 13l8.5-6.5V7a2 2 0 0 0-2-2h-13a2 2 0 0 0-2 2z', category: 'Communication', tags: 'email envelope' },
  phone: { d: 'M5 4h3.5l1.5 4.5-2 1.5a11 11 0 0 0 6 6l1.5-2 4.5 1.5V19a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z', accent: 'M5 4h3.5l1.5 4.5-2 1.5a11 11 0 0 0 6 6l1.5-2 4.5 1.5V19a1 1 0 0 1-1 1A16 16 0 0 1 4 5a1 1 0 0 1 1-1z', category: 'Communication', tags: 'call contact sms' },

  /* ───────────── System ───────────── */
  settings: { d: `M4 7h9M17 7h3M4 17h3M11 17h9${c(15, 7, 2)}${c(9, 17, 2)}`, accent: `${c(15, 7, 2)}${c(9, 17, 2)}`, category: 'System', tags: 'preferences sliders configuration' },
  permissions: { d: 'M12 3l7 3v5.5c0 4.3-3 7.8-7 9.5-4-1.7-7-5.2-7-9.5V6zM12 10.5v3', accent: 'M12 3l7 3v5.5c0 4.3-3 7.8-7 9.5-4-1.7-7-5.2-7-9.5V6z', solid: c(12, 9, 1.2), category: 'System', tags: 'roles access security shield' },
  history: { d: 'M4 12a8 8 0 1 0 2.4-5.7L4 8.5M4 4v4.5h4.5M12 8v4l2.5 2.5', category: 'System', tags: 'audit log activity' },
  building: { d: 'M4 21V5a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v16M15 9h4a1 1 0 0 1 1 1v11M2.5 21h19M8 8h3M8 12h3M8 16h3', accent: 'M15 9h4a1 1 0 0 1 1 1v11h-5z', category: 'System', tags: 'company branch organisation office' },
  logout: { d: 'M10 4H6a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h4M14 8l4 4-4 4M18 12H9', category: 'System', tags: 'sign out exit' },
  login: { d: 'M14 4h4a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-4M4 12h10M10.5 8.5L14 12l-3.5 3.5', category: 'System', tags: 'sign in enter' },
  database: { d: 'M12 4c4.1 0 7.5 1.1 7.5 2.5S16.1 9 12 9 4.5 7.9 4.5 6.5 7.9 4 12 4zM4.5 6.5v11C4.5 18.9 7.9 20 12 20s7.5-1.1 7.5-2.5v-11M4.5 12c0 1.4 3.4 2.5 7.5 2.5s7.5-1.1 7.5-2.5', accent: 'M12 4c4.1 0 7.5 1.1 7.5 2.5S16.1 9 12 9 4.5 7.9 4.5 6.5 7.9 4 12 4z', category: 'System', tags: 'data storage backup' },
  integration: { d: `${rr(3, 3, 7, 7, 1.8)}${rr(14, 14, 7, 7, 1.8)}M10 6.5h4.5a3 3 0 0 1 3 3V14M14 17.5H9.5a3 3 0 0 1-3-3V10`, accent: rr(3, 3, 7, 7, 1.8), category: 'System', tags: 'api connect webhook' },

  /* ───────────── Website ───────────── */
  globe: { d: `${CIRCLE}M3 12h18M12 3c2.5 2.5 3.8 5.5 3.8 9s-1.3 6.5-3.8 9c-2.5-2.5-3.8-5.5-3.8-9S9.5 5.5 12 3z`, accent: CIRCLE, category: 'Website', tags: 'web language international world' },
  play: { d: `${CIRCLE}M10 8.5v7l5.5-3.5z`, accent: 'M10 8.5v7l5.5-3.5z', category: 'Website', tags: 'video watch demo' },
  quote: { d: 'M5 7.5h5v5c0 2.8-1.4 4.5-4 5M14 7.5h5v5c0 2.8-1.4 4.5-4 5', accent: 'M5 7.5h5v5H5zM14 7.5h5v5h-5z', category: 'Website', tags: 'testimonial review' },
  bolt: { d: 'M13 3 5 13.5h6L10 21l8-10.5h-6z', accent: 'M13 3 5 13.5h6L10 21l8-10.5h-6z', category: 'Website', tags: 'fast speed power' },
  heart: { d: 'M12 20.5l-7-7A4.3 4.3 0 0 1 12 7.8a4.3 4.3 0 0 1 7 5.7z', accent: 'M12 20.5l-7-7A4.3 4.3 0 0 1 12 7.8a4.3 4.3 0 0 1 7 5.7z', category: 'Website', tags: 'like love favourite care' },
  'arrow-up-right': { d: 'M7 17 17 7M8 7h9v9', category: 'Website', tags: 'external learn more link' },
  image: { d: `${rr(3, 4, 18, 16, 2.5)}${c(8.5, 9.5, 1.8)}M21 15.5l-5-5-9 9.5`, accent: 'M21 15.5l-5-5-9 9.5h11.5a2.5 2.5 0 0 0 2.5-2.5z', category: 'Website', tags: 'photo picture gallery media' },
  cookie: { d: 'M20.5 12A8.5 8.5 0 1 1 12 3.5a3 3 0 0 0 3.5 3.5 3 3 0 0 0 5 5z', accent: 'M20.5 12A8.5 8.5 0 1 1 12 3.5a3 3 0 0 0 3.5 3.5 3 3 0 0 0 5 5z', solid: `${c(9, 10, 1.1)}${c(13.5, 14.5, 1.1)}${c(8.5, 15, 1)}`, category: 'Website', tags: 'consent privacy' },

  /* ───────────── Social ───────────── */
  facebook: { d: 'M14.5 8H17V4.5h-2.5A4 4 0 0 0 10.5 8.5V11H8v3.5h2.5V21H14v-6.5h2.6l.4-3.5h-3V8.8a.8.8 0 0 1 .5-.8z', accent: 'M14.5 8H17V4.5h-2.5A4 4 0 0 0 10.5 8.5V11H8v3.5h2.5V21H14v-6.5h2.6l.4-3.5h-3V8.8a.8.8 0 0 1 .5-.8z', category: 'Social', tags: 'social' },
  instagram: { d: `${rr(3.5, 3.5, 17, 17, 5)}${c(12, 12, 3.8)}`, accent: rr(3.5, 3.5, 17, 17, 5), solid: c(17.2, 6.8, 1.1), category: 'Social', tags: 'social photo' },
  linkedin: { d: `${rr(3.5, 3.5, 17, 17, 3)}M8 10.5v6M12 16.5V13a2 2 0 0 1 4 0v3.5M12 13v-2.5`, accent: rr(3.5, 3.5, 17, 17, 3), solid: c(8, 7.6, 1.1), category: 'Social', tags: 'social jobs professional' },
  x: { d: 'M4 4h4.5L20 20h-4.5zM19.5 4l-6.2 7M10.7 13 4.5 20', category: 'Social', tags: 'twitter social' },
  youtube: { d: `${rr(2.5, 6, 19, 12, 4)}M10.2 9.5v5l4.3-2.5z`, accent: rr(2.5, 6, 19, 12, 4), solid: 'M10.2 9.5v5l4.3-2.5z', category: 'Social', tags: 'video social' },
  whatsapp: { d: 'M3.5 20.5l1.3-4.2A8.5 8.5 0 1 1 8 19.4zM9 8.6c0 3.6 2.9 6.4 6.4 6.4l1-1.7-2-1-1 1a4 4 0 0 1-2.1-2.1l1-1-1-2z', accent: 'M3.5 20.5l1.3-4.2A8.5 8.5 0 1 1 8 19.4z', category: 'Social', tags: 'chat message social' },
  github: { d: `${CIRCLE}M9.5 20v-2.5c-2.5.5-3-1-3.5-2M14.5 20v-3a2 2 0 0 0-.6-1.5c2-.2 3.6-1 3.6-3.8a3 3 0 0 0-.8-2.1 2.8 2.8 0 0 0-.1-2.1s-.7-.2-2.2.8a7.5 7.5 0 0 0-4 0C8.9 6.8 8.2 7 8.2 7a2.8 2.8 0 0 0-.1 2.1 3 3 0 0 0-.8 2.1c0 2.8 1.6 3.6 3.6 3.8a2 2 0 0 0-.6 1.5`, category: 'Social', tags: 'code social' },
  tiktok: { d: 'M14 3.5v11.5a3.5 3.5 0 1 1-3.5-3.5M14 3.5a4.5 4.5 0 0 0 4.5 4.5', category: 'Social', tags: 'video social' },
} satisfies Record<string, Glyph>

export type PoetIconName = keyof typeof glyphs
