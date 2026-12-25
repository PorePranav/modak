import {
  inputClass,
  labelClass,
  secondaryButton,
} from '../../../styles/classes';
import LiveSearch from '../../../ui/LiveSearch';
import { categories, categoryLabels } from '../../products/categories';

export type ProductFilterValues = {
  search: string;
  category: string;
  show: string;
};

type ProductFilterBarProps = {
  filters: ProductFilterValues;
  onChange: (filters: Partial<ProductFilterValues>) => void;
  onSearch: (search: string) => void;
  onClear: () => void;
};

export default function ProductFilterBar({
  filters,
  onChange,
  onSearch,
  onClear,
}: ProductFilterBarProps) {
  const { search, category, show } = filters;
  const hasFilters = Object.values(filters).some(Boolean);

  return (
    <div className="mb-6 space-y-3">
      <LiveSearch
        search={search}
        onSearch={onSearch}
        label="Search products"
        placeholder="Search by product name"
      />

      <div className="grid grid-cols-2 items-end gap-3 md:grid-cols-4">
        <div className="space-y-1.5">
          <label htmlFor="category" className={labelClass}>
            Category
          </label>
          <select
            id="category"
            value={category}
            onChange={(e) => onChange({ category: e.target.value })}
            className={inputClass}
          >
            <option value="">All categories</option>
            {categories.map((value) => (
              <option key={value} value={value}>
                {categoryLabels[value]}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1.5">
          <label htmlFor="show" className={labelClass}>
            Show
          </label>
          <select
            id="show"
            value={show}
            onChange={(e) => onChange({ show: e.target.value })}
            className={inputClass}
          >
            <option value="">All products</option>
            <option value="ON_WEBSITE">On the website</option>
            <option value="NOT_ON_WEBSITE">Not on the website</option>
          </select>
        </div>
        {hasFilters && (
          <button type="button" onClick={onClear} className={secondaryButton}>
            Clear filters
          </button>
        )}
      </div>
    </div>
  );
}
