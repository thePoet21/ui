import { useMemo, useState } from 'react'
import { Card, EmptyState, Icon, Input, Tabs, listIcons, toast, usePoet, type IconTheme } from '@thepoet21/ui'

/** Browse the Poet icon set; click an icon to copy its name. */
export function IconGallery() {
  const { theme, setTheme } = usePoet()
  const [q, setQ] = useState('')
  const all = useMemo(() => listIcons(), [])
  const groups = useMemo(() => {
    const s = q.trim().toLowerCase()
    const hits = all.filter((i) => !s || i.name.includes(s) || i.tags.includes(s) || i.category.toLowerCase().includes(s))
    const by = new Map<string, typeof hits>()
    hits.forEach((i) => by.set(i.category, [...(by.get(i.category) ?? []), i]))
    return [...by.entries()]
  }, [all, q])

  const style = theme.icons?.style ?? 'duotone'

  return (
    <Card className="space-y-5 p-5">
      <div className="flex flex-wrap items-center gap-3">
        <Input icon="search" value={q} onChange={(e) => setQ(e.target.value)} onClear={() => setQ('')} placeholder={`Search ${all.length} icons — try “payroll”, “hotel”, “church”`} className="w-full sm:w-96" aria-label="Search icons" />
        <Tabs<NonNullable<IconTheme['style']>>
          variant="segmented"
          value={style}
          onChange={(v) => setTheme((t) => ({ ...t, icons: { ...t.icons, style: v } }))}
          items={[
            { value: 'line', label: 'Line' },
            { value: 'duotone', label: 'Two-tone' },
            { value: 'bold', label: 'Bold' },
          ]}
        />
        <span className="text-sm text-muted">Click an icon to copy its name.</span>
      </div>
      {groups.map(([cat, items]) => (
        <div key={cat}>
          <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted">
            {cat} <span className="font-normal">· {items.length}</span>
          </h3>
          <div className="grid grid-cols-[repeat(auto-fill,minmax(92px,1fr))] gap-2">
            {items.map((i) => (
              <button
                key={i.name}
                type="button"
                title={i.tags || i.name}
                onClick={() =>
                  navigator.clipboard?.writeText(i.name).then(
                    () => toast.success({ title: `Copied “${i.name}”`, description: `<Icon name="${i.name}" /> or icon: '${i.name}'` }),
                    () => toast.info(i.name),
                  )
                }
                className="poet-focus flex flex-col items-center gap-2 rounded-box border border-line px-2 py-3 text-fg transition hover:border-primary/40 hover:bg-primary/5 hover:text-primary-ink"
              >
                <Icon name={i.name} size={26} />
                <span className="w-full truncate text-center text-[11px] text-muted">{i.name}</span>
              </button>
            ))}
          </div>
        </div>
      ))}
      {!groups.length && <EmptyState compact icon="search" title="No icons match" description="Systems can add their own with registerIcons()." />}
    </Card>
  )
}
