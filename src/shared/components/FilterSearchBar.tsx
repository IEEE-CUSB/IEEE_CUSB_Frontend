import { motion } from 'framer-motion';

export interface FilterOption {
  value: string;
  label: string;
}

export interface FilterGroup {
  key: string;
  label?: string;
  value: string;
  onChange: (value: string) => void;
  options: FilterOption[];
  includeAll?: boolean;
  allValue?: string;
  allLabel?: string;
}

export interface FilterSearchBarProps {
  search: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder?: string;
  filterGroups?: FilterGroup[];
  sortOrder?: 'desc' | 'asc';
  onSortChange?: (sort: 'desc' | 'asc') => void;
  darkMode?: boolean;
  className?: string;
}

export const FilterSearchBar = ({
  search,
  onSearchChange,
  searchPlaceholder = 'Search...',
  filterGroups = [],
  sortOrder = 'desc',
  onSortChange,
  darkMode,
  className = '',
}: FilterSearchBarProps) => {
  const visibleGroups = filterGroups.filter(
    (g) => g.includeAll !== false || g.options.length > 0
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.1 }}
      className={`mb-8 p-4 rounded-2xl shadow-sm border transition-all duration-300 space-y-3.5 ${
        darkMode
          ? 'bg-gray-800/90 border-gray-700/70 shadow-blue-900/5'
          : 'bg-white border-gray-100 shadow-gray-100'
      } ${className}`}
    >
      {/* Top Row: Search Input + Optional Sort Toggle */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1 min-w-0">
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            className={`w-full px-4 py-2.5 pl-10 pr-9 border rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary transition-all duration-200 ${
              darkMode
                ? 'bg-gray-900/60 border-gray-700 text-white placeholder-gray-400'
                : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400'
            }`}
          />
          <svg
            className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          {search && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className={`absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md transition-colors ${
                darkMode
                  ? 'text-gray-400 hover:text-white hover:bg-gray-700'
                  : 'text-gray-400 hover:text-gray-700 hover:bg-gray-200'
              }`}
            >
              <svg
                className="w-3.5 h-3.5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          )}
        </div>

        {onSortChange && (
          <motion.button
            type="button"
            onClick={() => onSortChange(sortOrder === 'desc' ? 'asc' : 'desc')}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={`flex-shrink-0 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border text-sm font-medium transition-all duration-200 ${
              darkMode
                ? 'bg-gray-900/60 border-gray-700 text-gray-200 hover:bg-gray-700'
                : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100'
            }`}
            title="Toggle sort order"
          >
            <svg
              className={`w-4 h-4 transition-transform duration-200 ${
                sortOrder === 'asc' ? 'rotate-180' : ''
              } ${darkMode ? 'text-blue-400' : 'text-primary'}`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12"
              />
            </svg>
            <span>{sortOrder === 'desc' ? 'Newest First' : 'Oldest First'}</span>
          </motion.button>
        )}
      </div>

      {/* Filter Rows */}
      {visibleGroups.map((group) => {
        const includeAll = group.includeAll !== false;
        const allValue = group.allValue ?? 'All';
        const allLabel = group.allLabel ?? 'All';
        const items: FilterOption[] = includeAll
          ? [{ value: allValue, label: allLabel }, ...group.options]
          : group.options;

        return (
          <div
            key={group.key}
            className={`pt-3 border-t flex flex-col sm:flex-row sm:items-center gap-2.5 ${
              darkMode ? 'border-gray-700/60' : 'border-gray-100'
            }`}
          >
            {group.label && (
              <span
                className={`text-xs font-semibold uppercase tracking-wider sm:w-20 shrink-0 ${
                  darkMode ? 'text-gray-400' : 'text-gray-500'
                }`}
              >
                {group.label}:
              </span>
            )}
            <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0 sm:flex-wrap sm:overflow-visible scrollbar-hide">
              {items.map((opt) => {
                const isActive = group.value === opt.value;
                return (
                  <motion.button
                    type="button"
                    key={opt.value}
                    onClick={() => group.onChange(opt.value)}
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    className={`flex-shrink-0 inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                      isActive
                        ? 'bg-primary text-white shadow-sm shadow-primary/25'
                        : darkMode
                          ? 'bg-gray-700/80 text-gray-300 hover:bg-gray-600'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {isActive && opt.value === allValue && includeAll && (
                      <svg
                        className="w-3.5 h-3.5"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                          clipRule="evenodd"
                        />
                      </svg>
                    )}
                    {opt.label}
                  </motion.button>
                );
              })}
            </div>
          </div>
        );
      })}
    </motion.div>
  );
};
