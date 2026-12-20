/**
 * AgentSafePay public library boundary.
 *
 * Core policy, session, audit, and receipt engines are exported from this
 * package so later consumers (including mcp-server) can depend on a stable
 * API. The HTTP server is a separate entry: `agentsafepay/server`.
 */

export {
  PolicyEngine,
  policyEngine,
  type Policy,
  type PaymentRequest
} from './policyEngine';

export {
  SessionManager,
  sessionManager,
  type Session,
  type CreateSessionRequest
} from './sessionManager';

export {
  AuditLogger,
  auditLogger,
  type AuditEvent
} from './auditLogger';

export {
  ReceiptManager,
  receiptManager,
  type PaymentReceipt
} from './receiptManager';

export { PaymentAdapter, paymentAdapter } from './paymentAdapter';
export {
  PasskeyManager,
  passkeyManager,
  type PasskeyCredential,
  type PasskeyAuthChallenge,
  type PasskeyAuthResult
} from './passkeyManager';

export {
  AppError,
  generateTaskId,
  generateSessionId,
  getTimestamp,
  formatTimestamp,
  usdToWei,
  weiToUsd,
  isValidAddress,
  sleep
} from './utils';
