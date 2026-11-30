import { NaPipe } from './na.pipe';

describe('NaPipe', () => {
  const pipe = new NaPipe();

  it.each([null, undefined])('shows N/A for %s, ignoring the unit', (value) => {
    expect(pipe.transform(value, ' kt')).toBe('N/A');
  });

  it('shows zero as a value, not as missing', () => {
    expect(pipe.transform(0)).toBe('0');
  });

  it('appends the unit to a value', () => {
    expect(pipe.transform(9, ' kt')).toBe('9 kt');
  });
});
