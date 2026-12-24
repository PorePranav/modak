import type { ReactNode } from 'react';

export type DetailColumn<Row> = {
  label: string;
  render: (row: Row) => ReactNode;
};

type DetailTableProps<Row> = {
  columns: DetailColumn<Row>[];
  rows: Row[];
  getKey: (row: Row) => string;
};

const cellClass =
  'px-2 py-3 text-right tabular-nums first:pl-0 first:text-left last:pr-0 last:font-bold sm:px-3';

export default function DetailTable<Row>({
  columns,
  rows,
  getKey,
}: DetailTableProps<Row>) {
  return (
    <div className="mt-3 overflow-x-auto">
      <table className="w-full text-sm sm:text-[1rem]">
        <thead className="border-b border-border text-muted sm:text-sm">
          <tr>
            {columns.map(({ label }) => (
              <th
                key={label}
                scope="col"
                className={`${cellClass} font-semibold last:font-semibold`}
              >
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows.map((row) => (
            <tr key={getKey(row)}>
              {columns.map(({ label, render }) => (
                <td key={label} className={cellClass}>
                  {render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
