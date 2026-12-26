import { HiCheck } from 'react-icons/hi2';

import { cardClass } from '../../styles/classes';
import type { Order } from '../../types/types';
import { statusLabels, statusSteps } from './orderUi';

type StatusTrackerProps = {
  order: Pick<Order, 'status' | 'fulfilmentType'>;
};

export default function StatusTracker({ order }: StatusTrackerProps) {
  const steps = statusSteps[order.fulfilmentType];
  const currentStep = steps.indexOf(order.status);

  if (currentStep === -1) return null;

  return (
    <ol
      className={`${cardClass} mb-4 grid auto-cols-fr grid-flow-col px-2 py-6 sm:px-3`}
    >
      {steps.map((step, i) => {
        const isDone = i <= currentStep;

        return (
          <li
            key={step}
            aria-current={i === currentStep ? 'step' : undefined}
            className="relative flex flex-col items-center text-center"
          >
            {i > 0 && (
              <span
                aria-hidden="true"
                className={`absolute right-1/2 top-4 h-1 w-full -translate-y-1/2 ${
                  isDone ? 'bg-primary' : 'bg-border'
                }`}
              />
            )}
            <span
              className={`relative z-10 flex h-8 w-8 items-center justify-center rounded-full ${
                isDone ? 'bg-primary text-on-primary' : 'bg-border'
              } ${i === currentStep ? 'ring-4 ring-accent/50' : ''}`}
            >
              {isDone && <HiCheck className="h-5 w-5" aria-hidden="true" />}
            </span>
            <span
              className={`mt-2 px-1 text-sm ${
                i === currentStep
                  ? 'font-extrabold text-primary'
                  : isDone
                    ? 'font-semibold'
                    : 'text-muted'
              }`}
            >
              {statusLabels[step]}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
