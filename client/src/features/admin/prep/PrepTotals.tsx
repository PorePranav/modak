import { cardClass } from '../../../styles/classes';
import type { PrepItem } from '../../../types/adminTypes';

type PrepTotalsProps = {
  items: PrepItem[];
};

const cellClass = 'px-3 py-3 text-right tabular-nums';
const headClass = 'px-3 py-2 text-right font-semibold';

function countPieces(items: PrepItem[]) {
  const pieces = new Map<string, number>();

  for (const { productName, unit, amount, total } of items) {
    if (unit !== 'PIECE') continue;
    pieces.set(productName, (pieces.get(productName) ?? 0) + amount * total);
  }

  return [...pieces];
}

export default function PrepTotals({ items }: PrepTotalsProps) {
  return (
    <section className={`${cardClass} p-5 sm:p-6`}>
      <h2 className="text-lg font-extrabold">Packs to make</h2>
      <div className="mt-3 overflow-x-auto">
        <table className="w-full">
          <thead className="border-b border-border text-sm text-muted">
            <tr>
              <th scope="col" className="py-2 pr-3 text-left font-semibold">
                Item
              </th>
              <th scope="col" className={headClass}>
                Pickup
              </th>
              <th scope="col" className={headClass}>
                Delivery
              </th>
              <th scope="col" className={headClass}>
                Total
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {items.map((item) => (
              <tr key={item.productOptionId}>
                <th scope="row" className="py-3 pr-3 text-left font-bold">
                  {item.productName} ({item.optionLabel})
                </th>
                <td className={cellClass}>{item.pickup}</td>
                <td className={cellClass}>{item.delivery}</td>
                <td className={`${cellClass} text-xl font-extrabold`}>
                  {item.total}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {countPieces(items).map(([productName, pieces]) => (
        <p
          key={productName}
          className="mt-3 border-t border-border pt-3 font-bold"
        >
          {productName}: {pieces} pieces in all
        </p>
      ))}
    </section>
  );
}
