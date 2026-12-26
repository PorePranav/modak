import toast from 'react-hot-toast';

import { primaryButton, secondaryButton } from '../../../styles/classes';
import type { LocationTarget } from '../../../types/adminTypes';
import { formatDateTime } from '../../../utils/dates';
import { getLocationMessage, isLocalWebsite } from './locationUi';
import { useLocationLink } from './useLocationLink';

type AskLocationProps = {
  target: LocationTarget;
  contactName: string;
  contactPhone: string;
  savedOn: string;
};

export default function AskLocation({
  target,
  contactName,
  contactPhone,
  savedOn,
}: AskLocationProps) {
  const { link, error, isFetching, refetch } = useLocationLink(target);
  const message = link ? getLocationMessage(link.code) : '';

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(message);
      toast.success('Message copied');
    } catch {
      toast.error('Could not copy. Select the message and copy it');
    }
  }

  return (
    <div className="space-y-5">
      <div className="space-y-2 pr-10">
        <h2 className="text-2xl font-extrabold tracking-tight">
          Ask for location
        </h2>
        <p>
          Send this message to {contactName} ({contactPhone}). They mark the
          place on a map, and it is saved on {savedOn}.
        </p>
      </div>
      {link ? (
        <>
          <p className="rounded-2xl border border-border bg-background px-4 py-3 wrap-break-word select-all">
            {message}
          </p>
          <p className="text-sm text-muted">
            The link works once. It expires when the customer confirms, or on{' '}
            {formatDateTime(link.expiresAt)}.
          </p>
          {isLocalWebsite() && (
            <p className="font-bold text-danger">
              This link opens only on this computer. Open the admin site at its
              public address to send a link that customers can open.
            </p>
          )}
          <div className="flex flex-wrap gap-3">
            <a
              href={`https://wa.me/91${contactPhone}?text=${encodeURIComponent(message)}`}
              target="_blank"
              rel="noreferrer"
              className={primaryButton}
            >
              Open WhatsApp
            </a>
            <button
              type="button"
              onClick={handleCopy}
              className={secondaryButton}
            >
              Copy message
            </button>
          </div>
        </>
      ) : isFetching ? (
        <p className="text-muted">Making the link...</p>
      ) : (
        <div className="space-y-3">
          <p className="font-bold text-danger">
            {error?.message ?? 'Could not make the link'}
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className={secondaryButton}
          >
            Try again
          </button>
        </div>
      )}
    </div>
  );
}
