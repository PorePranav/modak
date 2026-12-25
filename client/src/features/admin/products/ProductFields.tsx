import { inputClass, labelClass } from '../../../styles/classes';
import type { ProductCategory } from '../../../types/types';
import { categories, categoryLabels } from '../../products/categories';
import type { ProductValues } from './productForm';

type ProductFieldsProps = {
  values: ProductValues;
  onChange: (values: ProductValues) => void;
};

export default function ProductFields({
  values,
  onChange,
}: ProductFieldsProps) {
  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <label htmlFor="name" className={labelClass}>
          Name
        </label>
        <input
          type="text"
          id="name"
          required
          minLength={2}
          maxLength={50}
          value={values.name}
          onChange={(e) => onChange({ ...values, name: e.target.value })}
          className={inputClass}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <label htmlFor="marathiName" className={labelClass}>
            Marathi name (optional)
          </label>
          <input
            type="text"
            id="marathiName"
            lang="mr"
            maxLength={100}
            value={values.marathiName}
            onChange={(e) =>
              onChange({ ...values, marathiName: e.target.value })
            }
            className={inputClass}
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="category" className={labelClass}>
            Category
          </label>
          <select
            id="category"
            value={values.category}
            onChange={(e) =>
              onChange({
                ...values,
                category: e.target.value as ProductCategory,
              })
            }
            className={inputClass}
          >
            {categories.map((category) => (
              <option key={category} value={category}>
                {categoryLabels[category]}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="space-y-1.5">
        <label htmlFor="description" className={labelClass}>
          Description
        </label>
        <textarea
          id="description"
          required
          minLength={2}
          maxLength={250}
          rows={3}
          value={values.description}
          onChange={(e) => onChange({ ...values, description: e.target.value })}
          className={inputClass}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-1.5">
          <label htmlFor="minLeadDays" className={labelClass}>
            Days of notice
          </label>
          <input
            type="number"
            id="minLeadDays"
            required
            min={0}
            max={60}
            step={1}
            value={values.minLeadDays}
            onChange={(e) =>
              onChange({ ...values, minLeadDays: e.target.value })
            }
            className={inputClass}
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="hsnCode" className={labelClass}>
            HSN code
          </label>
          <input
            type="text"
            id="hsnCode"
            required
            inputMode="numeric"
            pattern="\d{4}|\d{6}|\d{8}"
            title="Enter 4, 6 or 8 digits"
            value={values.hsnCode}
            onChange={(e) => onChange({ ...values, hsnCode: e.target.value })}
            className={inputClass}
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="gstRate" className={labelClass}>
            GST rate (%)
          </label>
          <input
            type="number"
            id="gstRate"
            required
            min={0}
            max={40}
            step={0.01}
            value={values.gstRate}
            onChange={(e) => onChange({ ...values, gstRate: e.target.value })}
            className={inputClass}
          />
        </div>
      </div>
      <label className="flex items-center gap-3 font-semibold">
        <input
          type="checkbox"
          checked={values.isActive}
          onChange={(e) => onChange({ ...values, isActive: e.target.checked })}
          className="h-5 w-5 accent-primary"
        />
        Show on the website
      </label>
    </div>
  );
}
