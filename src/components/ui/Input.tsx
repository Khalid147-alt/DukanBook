import type { InputHTMLAttributes, TextareaHTMLAttributes } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  hint?: string
}

export function Input({ label, hint, className = '', ...props }: InputProps) {
  return (
    <label className="block">
      {label && (
        <span className="mb-1.5 block text-sm font-medium text-slate-300">
          {label}
        </span>
      )}
      <input
        className={`w-full rounded-xl border border-bg-tertiary bg-bg-primary px-3.5 py-2.5 text-slate-100 placeholder:text-slate-500 outline-none focus:border-telecom transition-colors ${className}`}
        {...props}
      />
      {hint && <span className="mt-1 block text-xs text-slate-500">{hint}</span>}
    </label>
  )
}

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
}

export function Textarea({ label, className = '', ...props }: TextareaProps) {
  return (
    <label className="block">
      {label && (
        <span className="mb-1.5 block text-sm font-medium text-slate-300">
          {label}
        </span>
      )}
      <textarea
        className={`w-full rounded-xl border border-bg-tertiary bg-bg-primary px-3.5 py-2.5 text-slate-100 placeholder:text-slate-500 outline-none focus:border-telecom transition-colors resize-none ${className}`}
        rows={3}
        {...props}
      />
    </label>
  )
}
