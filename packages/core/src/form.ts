import { useCallback, useRef, useState, type FormEvent } from 'react'

export type Validator<T> = (value: T[keyof T], values: T) => string | null | undefined | false
export type Rules<T> = Partial<{ [K in keyof T]: Validator<T> | Validator<T>[] }>

/** Common validators. Each returns an error message or nothing. */
export const rules = {
  required:
    (msg = 'This field is required') =>
    (v: unknown) =>
      v == null || v === '' || (Array.isArray(v) && v.length === 0) ? msg : null,
  email:
    (msg = 'Enter a valid email address') =>
    (v: unknown) =>
      v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v)) ? msg : null,
  min:
    (n: number, msg?: string) =>
    (v: unknown) =>
      v !== '' && v != null && Number(v) < n ? (msg ?? `Must be at least ${n}`) : null,
  max:
    (n: number, msg?: string) =>
    (v: unknown) =>
      v !== '' && v != null && Number(v) > n ? (msg ?? `Must be at most ${n}`) : null,
  minLength:
    (n: number, msg?: string) =>
    (v: unknown) =>
      v && String(v).length < n ? (msg ?? `Use at least ${n} characters`) : null,
  pattern:
    (re: RegExp, msg = 'Invalid format') =>
    (v: unknown) =>
      v && !re.test(String(v)) ? msg : null,
}

/**
 * Minimal form state: values, per-field errors, touched, submit handling.
 * Server errors (e.g. Laravel 422 `errors`) can be pushed in with setErrors.
 *
 *   const form = useForm({ name: '', email: '' }, { name: rules.required(), email: [rules.required(), rules.email()] })
 *   <Field label="Name" error={form.errors.name}><Input {...form.bind('name')} /></Field>
 *   <form onSubmit={form.handleSubmit(async (v) => api.save(v))}>
 */
export function useForm<T extends Record<string, unknown>>(initial: T, validation: Rules<T> = {}) {
  const [values, setValues] = useState<T>(initial)
  const [errors, setErrorsState] = useState<Partial<Record<keyof T, string>>>({})
  const [touched, setTouched] = useState<Partial<Record<keyof T, boolean>>>({})
  const [submitting, setSubmitting] = useState(false)
  const initialRef = useRef(initial)
  const rulesRef = useRef(validation)
  rulesRef.current = validation

  const validateField = useCallback((key: keyof T, all: T) => {
    const r = rulesRef.current[key]
    if (!r) return undefined
    for (const fn of Array.isArray(r) ? r : [r]) {
      const msg = fn(all[key], all)
      if (msg) return msg
    }
    return undefined
  }, [])

  const validate = useCallback(
    (all: T = values) => {
      const next: Partial<Record<keyof T, string>> = {}
      for (const k of Object.keys(rulesRef.current) as (keyof T)[]) {
        const m = validateField(k, all)
        if (m) next[k] = m
      }
      setErrorsState(next)
      return next
    },
    [values, validateField],
  )

  const setValue = useCallback(
    <K extends keyof T>(key: K, value: T[K]) => {
      setValues((prev) => {
        const next = { ...prev, [key]: value }
        setErrorsState((e) => (e[key] ? { ...e, [key]: validateField(key, next) } : e))
        return next
      })
    },
    [validateField],
  )

  /** Spread onto Input/Textarea/Select: value + onChange + onBlur. */
  const bind = <K extends keyof T>(key: K) => ({
    name: String(key),
    value: (values[key] ?? '') as string,
    onChange: (e: { target: { value: string; type?: string; checked?: boolean } }) =>
      setValue(key, (e.target.type === 'checkbox' ? e.target.checked : e.target.type === 'number' ? (e.target.value === '' ? '' : Number(e.target.value)) : e.target.value) as T[K]),
    onBlur: () => {
      setTouched((t) => ({ ...t, [key]: true }))
      const m = validateField(key, values)
      setErrorsState((e) => ({ ...e, [key]: m }))
    },
  })

  const handleSubmit = (fn: (values: T) => Promise<unknown> | unknown) => async (e?: FormEvent) => {
    e?.preventDefault()
    const errs = validate()
    if (Object.values(errs).some(Boolean)) {
      setTouched(Object.fromEntries(Object.keys(values).map((k) => [k, true])) as Partial<Record<keyof T, boolean>>)
      return
    }
    setSubmitting(true)
    try {
      await fn(values)
    } finally {
      setSubmitting(false)
    }
  }

  const reset = (next: T = initialRef.current) => {
    initialRef.current = next
    setValues(next)
    setErrorsState({})
    setTouched({})
  }

  const setErrors = (errs: Partial<Record<keyof T, string | string[]>>) =>
    setErrorsState(Object.fromEntries(Object.entries(errs).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v])) as Partial<Record<keyof T, string>>)

  const dirty = JSON.stringify(values) !== JSON.stringify(initialRef.current)

  return { values, setValues, setValue, errors, setErrors, touched, bind, validate, handleSubmit, submitting, reset, dirty }
}
