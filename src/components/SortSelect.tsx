import type { SortOrder } from '../utils/sortByName'

interface SortSelectProps {
  value: SortOrder
  onChange: (value: SortOrder) => void
}

export const SortSelect = ({ value, onChange }: SortSelectProps) => (
  <label className="flex items-center gap-2">
    <span className="text-sm text-gray-600">Sort</span>
    <select
      value={value}
      onChange={(e) => onChange(e.target.value as SortOrder)}
      className="p-2 text-sm border rounded bg-gray-50 focus:bg-white focus:ring-blue-500 cursor-pointer"
    >
      <option value="default">Default</option>
      <option value="asc">A → Z</option>
      <option value="desc">Z → A</option>
    </select>
  </label>
)
