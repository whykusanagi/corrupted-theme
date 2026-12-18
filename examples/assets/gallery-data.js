// Synthetic June traffic. June 1, 2026 was a Monday. Counts are requests, never rates.
export const sites = ['Tokyo', 'Frankfurt', 'Seattle', 'London', 'Seoul'];
export const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const volume = [
  57, 72, 67, 81, 68, 42, 51, 72, 65, 88, 76, 94, 58, 69,
  64, 83, 72, 97, 80, 48, 61, 87, 95, null, 68, 91, 82, 99
];

function sum(values) {
  const observed = values.filter(v => v !== null);
  return observed.length ? observed.reduce((a, b) => a + b, 0) : null;
}

export function report(period) {
  if (![7, 14, 28].includes(period)) throw new RangeError('Choose a 7, 14 or 28 day period');
  const days = volume.slice(-period).map((base, i) => {
    const day = volume.length - period + i + 1;
    const counts = sites.map((_, site) => {
      if (base === null || (site === 4 && day % 7 === 3)) return null;
      if (site === 3 && day === 21) return 0;
      return Math.round(base * [10, 8, 6, 5, 3][site] * (1 + .18 * Math.sin(day * (site + 1))));
    });
    return { day, time: Date.UTC(2026, 5, day), counts, value: sum(counts) };
  });
  // Rankings, matrix, series and export use the complete time window. The log
  // has its own local region filter so its pagination never alters these totals.
  const regions = sites.map((name, i) => {
    const points = days.map(({ time, counts }) => ({ time, value: counts[i] }));
    return { name, points, total: sum(points.map(p => p.value)) };
  });
  return {
    dates: 'Jun ' + days[0].day + '–28, 2026',
    period,
    points: days.map(({ time, value }) => ({ time, value })),
    total: sum(days.map(day => day.value)),
    ranking: [...regions].sort((a,b) => b.total - a.total),
    matrix: regions.map(({ points }) => weekdays.map((_, i) =>
      sum(points.filter((_, j) => j % 7 === i).map(p => p.value)))),
    rows: days.reverse().flatMap(({ day, counts }) => sites.map((region, i) =>
      ({ date: 'Jun ' + String(day).padStart(2, '0'), region, requests: counts[i] })))
  };
}
