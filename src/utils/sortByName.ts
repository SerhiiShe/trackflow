export type SortOrder = 'default' | 'asc' | 'desc'

export const sortByName = <T extends { name: string }>(items: T[], order: SortOrder): T[] => {
  if (order === 'default') return items
  const sorted = [...items].sort((a, b) =>
    a.name.localeCompare(b.name, undefined, { sensitivity: 'base', numeric: true }),
  )
  return order === 'desc' ? sorted.reverse() : sorted
}
