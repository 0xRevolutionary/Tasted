export const healthKeys = {
  all: ['health'] as const,
  profile: () => [...healthKeys.all, 'profile'] as const,
  dashboard: (date: string) => [...healthKeys.all, 'dashboard', date] as const,
  weights: () => [...healthKeys.all, 'weights'] as const,
  progress: (range: string) => [...healthKeys.all, 'progress', range] as const,
};
