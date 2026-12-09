import type { PhotoCredit } from '../content/types';
import { t } from '../texts';

/** Author, licence and source of a photo. Outside links open in the system browser. */
export function Credit({ credit }: { credit: PhotoCredit | undefined }) {
  if (!credit) return null;
  return (
    <p className="credit">
      {t.species.credit}: {credit.author},{' '}
      {credit.licenseUrl ? (
        <a href={credit.licenseUrl} target="_blank" rel="noopener noreferrer">
          {credit.license}
        </a>
      ) : (
        credit.license
      )}
      ,{' '}
      <a href={credit.sourceUrl} target="_blank" rel="noopener noreferrer">
        {t.species.source}
      </a>
    </p>
  );
}
