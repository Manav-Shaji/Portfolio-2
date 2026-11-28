import { getMetadataBase } from './metadata';

describe('metadata origin', () => {
  it('accepts HTTPS production origins', () => {
    expect(getMetadataBase('https://example.com', 'production')?.href).toBe(
      'https://example.com/',
    );
  });

  it('rejects localhost in production and invalid values', () => {
    expect(getMetadataBase('http://localhost:3000', 'production')).toBeUndefined();
    expect(getMetadataBase('not-a-url', 'production')).toBeUndefined();
  });

  it('allows a localhost origin outside production', () => {
    expect(getMetadataBase('http://localhost:3000', 'development')?.href).toBe(
      'http://localhost:3000/',
    );
  });
});
