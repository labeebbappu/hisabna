import { expect } from 'vitest';
import { AppError } from '../src/index.js';
import type { AppErrorCode } from '../src/index.js';

/** Run `fn`, expect it to throw an AppError with `code`, and return that error. */
export function expectAppError(fn: () => unknown, code: AppErrorCode): AppError {
  try {
    fn();
  } catch (e) {
    expect(e).toBeInstanceOf(AppError);
    expect((e as AppError).code).toBe(code);
    return e as AppError;
  }
  throw new Error(`expected AppError ${code}, nothing was thrown`);
}
