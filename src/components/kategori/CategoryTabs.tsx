import type { EventCategory } from '../../types'
import { CATEGORY_LABEL } from '../../types'

const categories: EventCategory[] = ['tim', 'peserta']

export default function CategoryTabs({
  active,
  onChange,
  orientation = 'horizontal',
}: {
  active: EventCategory
  onChange: (c: EventCategory) => void
  orientation?: 'horizontal' | 'vertical'
}) {
  const wrap =
    orientation === 'vertical'
      ? 'flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible'
      : 'inline-flex'
  const base =
    orientation === 'vertical'
      ? 'shrink-0 rounded-xl px-4 py-2.5 text-sm font-semibold transition lg:w-full lg:text-left'
      : 'rounded-full px-4 py-2 text-sm font-semibold transition'

  return (
    <div className={`${wrap} ${orientation === 'vertical' ? 'rounded-2xl border border-primary-100 bg-white p-1.5' : 'rounded-full border border-primary-100 bg-white p-1'}`}>
      {categories.map((c) => (
        <button
          key={c}
          onClick={() => onChange(c)}
          className={`${base} ${active === c ? 'bg-primary-700 text-white' : 'text-slate-600 hover:text-primary-700'}`}
        >
          {CATEGORY_LABEL[c]}
        </button>
      ))}
    </div>
  )
}
