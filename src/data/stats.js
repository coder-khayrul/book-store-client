import { apiBaseUrl } from '@/data/api';

const statisticFields = ['bookCount', 'authorCount', 'categoryCount', 'customerCount'];

export async function fetchStoreStats() {
  const response = await fetch(`${apiBaseUrl}/stats`);
  const result = await response.json();

  if (!response.ok) {
    throw new Error(result.error || `Could not load store statistics (HTTP ${response.status}).`);
  }
  if (
    !result
    || statisticFields.some((field) => (
      !Number.isSafeInteger(Number(result[field])) || Number(result[field]) < 0
    ))
  ) {
    throw new Error('The statistics API returned an invalid response.');
  }

  return Object.fromEntries(statisticFields.map((field) => [field, Number(result[field])]));
}
