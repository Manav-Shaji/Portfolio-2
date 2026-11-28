export function getMetadataBase(value: string | undefined, nodeEnv: string): URL | undefined {
  if (!value) return undefined;

  try {
    const url = new URL(value);
    if (!['http:', 'https:'].includes(url.protocol)) return undefined;
    const isLocalHost = ['localhost', '127.0.0.1', '::1'].includes(url.hostname);
    if (nodeEnv === 'production' && isLocalHost) return undefined;
    return url;
  } catch {
    return undefined;
  }
}
