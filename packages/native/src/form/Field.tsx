import { createContext, forwardRef, useContext, useState, type ComponentRef, type ReactNode } from 'react'
import { Pressable, Switch as RNSwitch, TextInput, View, type StyleProp, type TextInputProps, type ViewStyle } from 'react-native'
import { alpha } from '@thepoet21/core'
import { Icon, renderIcon, type IconLike } from '../Icon'
import { Text } from '../Text'
import { controlHeight, font, usePoet } from '../theme'

export { useForm, rules, type Rules, type Validator } from '@thepoet21/core'

interface FieldCtx {
  invalid: boolean
  label?: string
}
const FieldContext = createContext<FieldCtx | null>(null)
export const useField = () => useContext(FieldContext)

export interface FieldProps {
  label?: string
  hint?: ReactNode
  error?: ReactNode
  required?: boolean
  optional?: boolean
  /** Right side of the label row (e.g. "Forgot password?"). */
  aside?: ReactNode
  children: ReactNode
  style?: StyleProp<ViewStyle>
}

/** Label, hint and error around any control; controls pick up the invalid state. */
export function Field({ label, hint, error, required, optional, aside, children, style }: FieldProps) {
  return (
    <FieldContext.Provider value={{ invalid: !!error, label }}>
      <View style={[{ gap: 6 }, style]}>
        {(label || aside) && (
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            {label ? (
              <Text variant="label">
                {label}
                {required ? <Text variant="label" tone="danger"> *</Text> : null}
                {optional ? <Text variant="caption" tone="muted"> (optional)</Text> : null}
              </Text>
            ) : <View />}
            {aside}
          </View>
        )}
        {children}
        {error ? <Text variant="caption" tone="danger" weight="medium" accessibilityLiveRegion="polite">{error}</Text> : hint ? <Text variant="caption" tone="muted">{hint}</Text> : null}
      </View>
    </FieldContext.Provider>
  )
}

/** Stacks fields with consistent spacing; `columns={2}` pairs them on tablets. */
export function FormGrid({ children, gap = 16 }: { children: ReactNode; gap?: number }) {
  return <View style={{ gap }}>{children}</View>
}

/** Shared look for text-like controls (inputs, select triggers, date triggers). */
export function useFieldBox(focused: boolean, disabled?: boolean, multiline?: boolean) {
  const { tokens: t } = usePoet()
  const f = useField()
  const c = t.color
  return {
    minHeight: controlHeight(t),
    borderWidth: 1,
    borderRadius: multiline ? t.radius.box : t.radius.ctl,
    borderColor: f?.invalid ? c.danger : focused ? c.primary : c.line,
    backgroundColor: disabled ? c.subtle : c.surface,
    paddingHorizontal: 12,
    flexDirection: 'row' as const,
    alignItems: multiline ? ('flex-start' as const) : ('center' as const),
    gap: 8,
    opacity: disabled ? 0.65 : 1,
    boxShadow: focused ? `0 0 0 3px ${alpha(f?.invalid ? c.danger : c.primary, 0.2)}` : undefined,
  }
}

export interface InputProps extends Omit<TextInputProps, 'style'> {
  icon?: IconLike
  prefix?: string
  suffix?: string
  /** Shows a clear (×) button when there is a value. */
  onClear?: () => void
  disabled?: boolean
  style?: StyleProp<ViewStyle>
}

export const Input = forwardRef<ComponentRef<typeof TextInput>, InputProps>(function Input({ icon, prefix, suffix, onClear, disabled, style, multiline, onFocus, onBlur, value, ...rest }, ref) {
  const { tokens: t } = usePoet()
  const f = useField()
  const [focused, setFocused] = useState(false)
  const box = useFieldBox(focused, disabled, multiline)
  return (
    <View style={[box, multiline && { paddingVertical: 10 }, style]}>
      {renderIcon(icon, t.color.muted)}
      {prefix ? <Text tone="muted" style={{ paddingRight: 8, borderRightWidth: 1, borderRightColor: t.color.line }}>{prefix}</Text> : null}
      <TextInput
        ref={ref}
        value={value}
        editable={!disabled}
        multiline={multiline}
        accessibilityLabel={rest.accessibilityLabel ?? f?.label}
        placeholderTextColor={alpha(t.color.muted, 0.8)}
        onFocus={(e) => (setFocused(true), onFocus?.(e))}
        onBlur={(e) => (setFocused(false), onBlur?.(e))}
        style={[{ flex: 1, color: t.color.fg, fontSize: 15, paddingVertical: multiline ? 0 : 8, minHeight: multiline ? 88 : undefined, textAlignVertical: multiline ? 'top' : 'center' }, font(t, 'regular'), { outlineStyle: 'none' } as object]}
        {...rest}
      />
      {onClear && value ? (
        <Pressable onPress={onClear} accessibilityLabel="Clear" hitSlop={8}>
          <Icon name="close" size={16} color={t.color.muted} />
        </Pressable>
      ) : null}
      {suffix ? <Text tone="muted">{suffix}</Text> : null}
    </View>
  )
})

export const Textarea = forwardRef<ComponentRef<typeof TextInput>, InputProps>(function Textarea(props, ref) {
  return <Input ref={ref} multiline {...props} />
})

export function Checkbox({ checked, onChange, label, description, disabled }: { checked: boolean; onChange: (v: boolean) => void; label?: ReactNode; description?: ReactNode; disabled?: boolean }) {
  const { tokens: t } = usePoet()
  const c = t.color
  return (
    <Pressable onPress={() => onChange(!checked)} disabled={disabled} accessibilityRole="checkbox" accessibilityState={{ checked, disabled }} hitSlop={6} style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start', opacity: disabled ? 0.5 : 1 }}>
      <View style={{ width: 22, height: 22, borderRadius: 6, borderWidth: 1.5, borderColor: checked ? c.primary : c.line, backgroundColor: checked ? c.primary : c.surface, alignItems: 'center', justifyContent: 'center', marginTop: 1 }}>
        {checked && <Icon name="check" size={15} color={c.primaryFg} strokeWidth={2.6} />}
      </View>
      {label ? (
        <View style={{ flex: 1 }}>
          {typeof label === 'string' ? <Text variant="label">{label}</Text> : label}
          {description ? <Text variant="caption" tone="muted">{description}</Text> : null}
        </View>
      ) : null}
    </Pressable>
  )
}

export interface RadioOption<V extends string> {
  value: V
  label: ReactNode
  description?: ReactNode
  disabled?: boolean
}

export function RadioGroup<V extends string>({ value, onChange, options, variant = 'list' }: { value: V | undefined; onChange: (v: V) => void; options: RadioOption<V>[]; variant?: 'list' | 'cards' }) {
  const { tokens: t } = usePoet()
  const c = t.color
  return (
    <View accessibilityRole="radiogroup" style={{ gap: variant === 'cards' ? 8 : 12 }}>
      {options.map((o) => {
        const on = o.value === value
        return (
          <Pressable
            key={o.value}
            disabled={o.disabled}
            onPress={() => onChange(o.value)}
            accessibilityRole="radio"
            accessibilityState={{ checked: on, disabled: o.disabled }}
            style={({ pressed }) => [
              { flexDirection: 'row', gap: 10, alignItems: 'flex-start', opacity: o.disabled ? 0.5 : 1 },
              variant === 'cards' && { padding: 14, borderRadius: t.radius.box, borderWidth: on ? 1.5 : 1, borderColor: on ? c.primary : c.line, backgroundColor: on ? alpha(c.primary, 0.06) : pressed ? c.subtle : c.surface },
            ]}
          >
            <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 1.5, borderColor: on ? c.primary : c.line, alignItems: 'center', justifyContent: 'center', marginTop: 1 }}>
              {on && <View style={{ width: 11, height: 11, borderRadius: 6, backgroundColor: c.primary }} />}
            </View>
            <View style={{ flex: 1 }}>
              {typeof o.label === 'string' ? <Text variant="label">{o.label}</Text> : o.label}
              {o.description ? <Text variant="caption" tone="muted">{o.description}</Text> : null}
            </View>
          </Pressable>
        )
      })}
    </View>
  )
}

export function Switch({ checked, onChange, label, description, disabled }: { checked: boolean; onChange: (v: boolean) => void; label?: ReactNode; description?: ReactNode; disabled?: boolean }) {
  const { tokens: t } = usePoet()
  const sw = (
    <RNSwitch
      value={checked}
      onValueChange={onChange}
      disabled={disabled}
      trackColor={{ false: t.color.line, true: t.color.primary }}
      thumbColor="#ffffff"
      ios_backgroundColor={t.color.line}
      accessibilityLabel={typeof label === 'string' ? label : undefined}
    />
  )
  if (!label) return sw
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, opacity: disabled ? 0.5 : 1 }}>
      <View style={{ flex: 1 }}>
        {typeof label === 'string' ? <Text variant="label">{label}</Text> : label}
        {description ? <Text variant="caption" tone="muted">{description}</Text> : null}
      </View>
      {sw}
    </View>
  )
}
