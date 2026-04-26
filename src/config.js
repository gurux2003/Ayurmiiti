export const getRuntimeConfig = () => {
  if (typeof window === 'undefined') return {};
  const config = window.__APP_CONFIG__;
  return config && typeof config === 'object' ? config : {};
};

export const getPublicConfigString = (key, fallback = '') => {
  const config = getRuntimeConfig();
  const value = config?.[key];
  const asString = typeof value === 'string' ? value : '';
  const trimmed = asString.trim();
  return trimmed || fallback;
};
