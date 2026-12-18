// Synthetic observations. Zero means a reading was taken. Null means no reading.
export const days = ['Jan 1', 'Jan 2', 'Jan 5', 'Jan 9'];
const stamps = [1, 2, 5, 9].map(day => Date.UTC(2026, 0, day));
export const columns = [
  { key: 'date', label: 'Date (UTC)', type: 'text' },
  { key: 'region', label: 'Region', type: 'text' },
  { key: 'count', label: 'Requests', type: 'number' }
];
export const rows = days.flatMap((date, i) => [
  { date, region: 'East', count: [12, 0, null, 7][i] },
  { date, region: 'West', count: [2, 6, null, 3][i] }
]);

// Start in date order, regardless of the table's current sort and page.
export function series(matches) {
  return days.flatMap((date, i) => {
    const group = matches.filter(row => row.date === date);
    if (!group.length) return [];
    const readings = group.filter(row => row.count !== null);
    const value = readings.length ? readings.reduce((sum, row) => sum + row.count, 0) : null;
    return [{ time: stamps[i], value }];
  });
}
