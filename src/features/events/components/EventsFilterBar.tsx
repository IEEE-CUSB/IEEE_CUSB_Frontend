import { FilterSearchBar } from '@/shared/components/FilterSearchBar';
import type { Category } from '@/shared/types/category.types';

interface EventsFilterBarProps {
  activeFilter: string;
  onFilterChange: (filter: string) => void;
  search: string;
  onSearchChange: (search: string) => void;
  sortOrder?: 'desc' | 'asc';
  onSortChange?: (sort: 'desc' | 'asc') => void;
  darkMode?: boolean;
  categories?: Category[];
}

export const EventsFilterBar = ({
  activeFilter,
  onFilterChange,
  search,
  onSearchChange,
  sortOrder = 'desc',
  onSortChange,
  darkMode,
  categories = [],
}: EventsFilterBarProps) => {
  return (
    <FilterSearchBar
      search={search}
      onSearchChange={onSearchChange}
      searchPlaceholder="Search events..."
      sortOrder={sortOrder}
      onSortChange={onSortChange}
      darkMode={darkMode}
      filterGroups={[
        {
          key: 'category',
          label: 'Category',
          value: activeFilter,
          onChange: onFilterChange,
          options: categories.map((c) => ({ value: c.id, label: c.name })),
        },
      ]}
    />
  );
};
