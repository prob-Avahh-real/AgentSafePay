import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { auditLogger } from '../src/index';

const AUDIT_PATH = process.env.AUDIT_LOG_PATH || './audit-test.log';

describe('auditLogger', () => {
  it('writes session, policy, and payment events to the audit log', async () => {
    const sessionId = `sess_audit_${Date.now()}`;
    auditLogger.logSessionCreated(sessionId, 'agent-1', 123, ['policy-1']);
    auditLogger.logPolicyViolation(sessionId, 'policy-1', 'agent-1', 'over limit');
    auditLogger.logPaymentFailed(sessionId, 'task-1', 'agent-1', 'policy check failed');

    await new Promise((resolve) => setTimeout(resolve, 50));
    const contents = readFileSync(AUDIT_PATH, 'utf8');

    assert.match(contents, /SESSION_CREATED/);
    assert.match(contents, /POLICY_VIOLATION/);
    assert.match(contents, /PAYMENT_FAILED/);
    assert.match(contents, new RegExp(sessionId));
  });
});
