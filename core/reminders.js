// Small wording and fee helpers for the backup reminder, a waiting payment's expiry and a replacement payment.
import { feeFor } from './fees.js';

export const BACKUP_DAYS = 90;
const DAY = 86_400_000;

export const backupDue = (lastMs, nowMs) => lastMs == null || nowMs - lastMs > BACKUP_DAYS * DAY;

export function agoWords(ms, nowMs) {
  const days = Math.floor((nowMs - ms) / DAY);
  if (days < 1) return 'today';
  if (days < 30) return days === 1 ? '1 day ago' : `${days} days ago`;
  const months = Math.floor(days / 30);
  return months === 1 ? '1 month ago' : `${months} months ago`;
}

// Times are the reader's local time. `expires` is a block number; 0 means the payment never expires.
function expiryAt({ expires, tip, blockSeconds, now }) {
  const at = new Date(now + (expires - tip) * blockSeconds * 1000);
  const days = Math.round((new Date(at.getFullYear(), at.getMonth(), at.getDate()) - new Date(new Date(now).setHours(0, 0, 0, 0))) / DAY);
  const time = `${String(at.getHours()).padStart(2, '0')}:${String(at.getMinutes()).padStart(2, '0')}`;
  return `${time} ${days <= 0 ? 'today' : days === 1 ? 'tomorrow' : at.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })}`;
}
export const expiryWords = o => (o.expires ? `If no block takes it by block ${o.expires}, it's dropped, about ${expiryAt(o)}.` : '');
// The same, short enough for a list row.
export const expiryShort = o => (o.expires ? `drops ~${expiryAt(o)}` : '');

// A replacement must pay more than the payment it replaces: the old fee plus the lowest fee for its own size.
export const replaceFee = ({ fee, size, perKB }) => BigInt(fee) + feeFor(size, perKB);
