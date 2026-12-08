// Money as shown on screen: ฿1,250 / −฿300 / +฿500 (withSign adds + to gains)
export function formatBaht(amount: number, withSign = false): string {
  const sign = amount < 0 ? '−' : withSign && amount > 0 ? '+' : '';
  return `${sign}฿${Math.round(Math.abs(amount)).toLocaleString('en-US')}`;
}

// Short form for tight spaces such as calendar cells: +1.2k, −850
export function formatCompact(amount: number): string {
  const sign = amount < 0 ? '−' : amount > 0 ? '+' : '';
  const abs = Math.abs(amount);
  return `${sign}${abs >= 1000 ? `${(abs / 1000).toFixed(1)}k` : Math.round(abs)}`;
}

// Text color for a gain or a loss
export function pnlColor(amount: number): string {
  return amount < 0 ? 'text-down' : 'text-up';
}
