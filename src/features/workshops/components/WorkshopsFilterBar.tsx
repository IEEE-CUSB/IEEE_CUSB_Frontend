import { FilterSearchBar } from '@/shared/components/FilterSearchBar';
import type { Category } from '@/shared/types/category.types';

interface WorkshopsFilterBarProps {
  activeFilter: string;
  onFilterChange: (filter: string) => void;
  search: string;
  onSearchChange: (search: string) => void;
  darkMode?: boolean;
  categories?: Category[];
}

export const WorkshopsFilterBar = ({
  activeFilter,
  onFilterChange,
  search,
  onSearchChange,
  darkMode,
  categories = [],
}: WorkshopsFilterBarProps) => {
  return (
    <FilterSearchBar
      search={search}
      onSearchChange={onSearchChange}
      searchPlaceholder="Search workshops..."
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
