import { fmt } from '@thepoet21/core'
import { system } from '../system.config'

export const money = (n: number) => fmt.money(n, system.currency, system.locale)
export const compactMoney = (n: number) => `${system.currency} ${fmt.compact(n, system.locale)}`
export const date = (d: string) => fmt.date(d, undefined, system.locale)

/** Defaults every export in this system shares. */
export const exportDefaults = {
  currency: system.currency,
  locale: system.locale,
  footerText: `${system.organisation} · ${system.name}`,
}
