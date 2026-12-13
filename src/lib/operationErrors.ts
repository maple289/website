export type OperationState = 'queued' | 'running' | 'paused' | 'interrupted' | 'recovering' | 'completed' | 'partial' | 'failed' | 'cancelling' | 'cancelled' | 'review';

const messages = {
  pending: ['Operation interrupted', 'Check Operations for progress and recovery options.', false],
  interrupted: ['Upload interrupted', 'Check your connection and retry unfinished files.', true],
  session: ['Sign-in required', 'Sign in again to continue.', false],
  access: ['Access denied', 'Check your account and folder permissions.', false],
  space: ['Not enough storage', 'Free up space or contact your administrator.', false],
  busy: ['Item currently in use', 'Wait for the other operation to finish, then retry.', true],
  unavailable: ['Service temporarily unavailable', 'Please try again shortly.', true],
  checking: ['Connection interrupted', 'Check Operations for the saved request before trying again.', false],
  review: ['Review required', 'Check the affected items in Operations before continuing.', false],
  conflict: ['Existing item', 'Choose another name or check the destination.', false],
  timeout: ['Request timed out', 'Check the result before trying again.', true],
  unknown: ['Something went wrong', 'Please try again or contact the administrator.', true],
} as const;

export function operationError(cause: unknown, fallback: keyof typeof messages = 'unknown', reference?: string) {
  const value = cause && typeof cause === 'object' ? cause as { code?: unknown; status?: unknown; message?: unknown } : {};
  const code = String(value.code ?? '');
  const status = Number(value.status);
  const message = String(value.message ?? cause ?? '');
  const kind = Object.prototype.hasOwnProperty.call(messages, code) ? code as keyof typeof messages
    : status === 401 || ['PGRST301','PGRST303','session_not_found'].includes(code) ? 'session'
    : status === 403 || code === '42501' ? 'access'
    : status === 507 || code === '53100' || /quota exceeded|no space left|ENOSPC/i.test(message) ? 'space'
    : code === '57014' || status === 504 || status === 408 ? 'timeout'
    : code === '23505' || status === 409 ? 'conflict'
    : ['40001','55P03','40P01'].includes(code) ? 'busy'
    : status >= 500 || status === 429 || code === '55000' ? 'unavailable' : fallback;
  const [title, explanation, retry] = messages[kind];
  const ref = reference && /^[a-z0-9-]{6,32}$/i.test(reference) ? reference : undefined;
  return { code: kind, title, explanation, retry, reference: ref,
    message: title + '. ' + explanation + (ref ? ' Reference ' + ref : '') };
}

// Safe at presentation boundaries. Preserve short, known application messages.
// Unknown server objects are classified by code, never serialized to the UI.
export function friendlyError(cause: unknown, fallback = 'Something went wrong. Please try again.') {
  const raw = typeof cause === 'string' ? cause : cause instanceof Error ? cause.message : '';
  if (raw === 'Deletion permission denied') return raw;
  const info = operationError(cause);
  if (info.code !== 'unknown') return info.message;
  if (!raw || raw.length > 600 || /[\r\n]|https?:|wss?:|[a-z]:\\|\/(?:home|var|srv|etc|tmp|storage|rest|auth)\/|tus:|\[object |ProgressEvent|PostgreSQL|SQLSTATE|constraint|violat|PGRST|syntax error|permission denied for|relation .*does not exist|statement timeout|Bearer|(?:token|secret|password|credential|signature|authorization)\s*[=:]|api.?key|password[=:]|secret[=:]|eyJ[\w-]+\.|[a-f0-9]{8}-[a-f0-9]{4}-|[a-f0-9]{32}|at \w+\s*\(|(?:^|\s)\/[^\s/]+\/|(?:^|\s)(?:SELECT .+ FROM|INSERT INTO|UPDATE .+ SET|DELETE FROM|SQL error|ERROR:|DETAIL:|HINT:|CONTEXT:|FATAL:)\s|TypeError|NetworkError|failed to fetch|stack trace|duplicate key|invalid input syntax|\.tsx?:\d|\.js:\d/i.test(raw)) return fallback;
  return raw;
}
