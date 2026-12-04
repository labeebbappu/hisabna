export type AppErrorCode =
  | 'NAME_REQUIRED'
  | 'NAME_TOO_LONG'
  | 'DUPLICATE_MEMBER'
  | 'BAD_PHONE'
  | 'DUPLICATE_PHONE'
  | 'GROUP_FULL'
  | 'MEMBER_IN_USE'
  | 'UNKNOWN_GROUP'
  | 'NO_PROFILE'
  | 'INVALID_DRAFT'
  | 'INVALID_PAYMENT'
  | 'BAD_STATE'
  | 'UNKNOWN_ENTRY'
  | 'CANT_EDIT';

/** An error whose `message` is user-facing copy, safe to show on screen. */
export class AppError extends Error {
  readonly code: AppErrorCode;
  constructor(code: AppErrorCode, message: string) {
    super(message);
    this.name = 'AppError';
    this.code = code;
  }
}
