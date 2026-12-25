import { cardClass } from '../../../styles/classes';
import type { PrepItem } from '../../../types/adminTypes';

type PrepTotalsProps = {
  items: PrepItem[];
};

const cellClass = 'px-3 py-1.5 text-right tabular-nums';
const headClass = 'px-3 py-2 text-right font-semibold';

type ProductTotal = {
  productId: string;
  productName: string;
  pieces: number;
  grams: number;
  items: PrepItem[];
};

function groupByProduct(items: PrepItem[]) {
  const products = new Map<string, ProductTotal>();

  for (const item of items) {
    const { productId, productName, unit, amount, total } = item;
    const product = products.get(productId) ?? {
      productId,
      productName,
      pieces: 0,
      grams: 0,
      items: [],
    };

    if (unit === 'PIECE') product.pieces += amount * total;
    else product.grams += amount * total;

    product.items.push(item);
    products.set(productId, product);
  }

  return [...products.values()];
}

function formatQuantity({ pieces, grams }: ProductTotal) {
  return [
    grams > 0 && `${(grams / 1000).toLocaleString('en-IN')} kg`,
    pieces > 0 && `${pieces.toLocaleString('en-IN')} pieces`,
  ]
    .filter(Boolean)
    .join(' + ');
}

export default function PrepTotals({ items }: PrepTotalsProps) {
  return (
    <section className={`${cardClass} p-5 sm:p-6`}>
      <h2 className="text-lg font-extrabold">To make</h2>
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
                Packs
              </th>
            </tr>
          </thead>
          {groupByProduct(items).map((product) => (
            <tbody
              key={product.productId}
              className="break-inside-avoid border-b border-border last:border-b-0"
            >
              <tr>
                <th
                  scope="rowgroup"
                  colSpan={3}
                  className="pt-4 pr-3 pb-1 text-left text-lg font-extrabold"
                >
                  {product.productName}
                </th>
                <td className="px-3 pt-4 pb-1 text-right text-lg font-extrabold whitespace-nowrap tabular-nums">
                  {formatQuantity(product)}
                </td>
              </tr>
              {product.items.map((item) => (
                <tr key={item.productOptionId}>
                  <th
                    scope="row"
                    className="py-1.5 pr-3 text-left font-normal whitespace-nowrap"
                  >
                    {item.optionLabel}
                  </th>
                  <td className={cellClass}>{item.pickup}</td>
                  <td className={cellClass}>{item.delivery}</td>
                  <td className={`${cellClass} font-bold`}>{item.total}</td>
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </div>
    </section>
  );
}
