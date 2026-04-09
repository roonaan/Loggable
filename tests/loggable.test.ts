import { describe, it, expect } from 'vitest';
import { Logger, defaultPalette, Loggable } from '../src/index';

describe('Logger', () => {
  it('requires a tag in constructor', () => {
    expect(() => new Logger('Physics')).not.toThrow();
    expect(() => new Logger('')).toThrow('Logger must have a tag');
  });

  it('should have default palette', () => {
    const logger = new Logger('Test');
    expect(logger['palette']).toEqual(defaultPalette);
  });

  it('should log mixed arguments without throwing', () => {
    const logger = new Logger('Test');

    class Particle implements Loggable {
      constructor(private id: number, private mass: number) {}
      toLogData() { return { id: this.id, mass: this.mass }; }
    }

    const p = new Particle(1, 0.5);

    expect(() =>
      logger.debug('Message', 42, true, { foo: 'bar' }, p)
    ).not.toThrow();
  });
});