const SHORT_MONTHS = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
];
const LONG_MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
const SHORT_DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const LONG_DAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

/**
 * Format a Date using a token string. Tokens:
 *   d / dd       day of month (no leading zero / leading zero)
 *   M / MM       month number
 *   MMM / MMMM   month name (short / long)
 *   yy / yyyy    year (2-digit / 4-digit)
 *   EEE / EEEE   weekday (short / long)
 *
 * Anything not a token passes through verbatim (use this for separators).
 *   formatDate(new Date(2026, 2, 15), 'dd/MM/yyyy')     -> '15/03/2026'
 *   formatDate(new Date(2026, 2, 15), 'EEEE, MMMM d')  -> 'Sunday, March 15'
 */
export function formatDate(date: Date, format: string): string {
  const d = date.getDate();
  const m = date.getMonth();
  const y = date.getFullYear();
  const w = date.getDay();

  return format.replace(
    /EEEE|EEE|MMMM|MMM|yyyy|yy|dd|d|MM|M/g,
    (match) => {
      switch (match) {
        case 'EEEE':
          return LONG_DAYS[w];
        case 'EEE':
          return SHORT_DAYS[w];
        case 'MMMM':
          return LONG_MONTHS[m];
        case 'MMM':
          return SHORT_MONTHS[m];
        case 'yyyy':
          return String(y);
        case 'yy':
          return String(y).slice(-2);
        case 'dd':
          return String(d).padStart(2, '0');
        case 'd':
          return String(d);
        case 'MM':
          return String(m + 1).padStart(2, '0');
        case 'M':
          return String(m + 1);
        default:
          return match;
      }
    }
  );
}
