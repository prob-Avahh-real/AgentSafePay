import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { policyEngine, type PaymentRequest, type Policy } from '../src/index';
import { getTimestamp } from '../src/utils';

const ALLOWED = '0x1234567890123456789012345678901234567890';

function registerPolicy(overrides: Partial<Policy> = {}): Policy {
  const policy: Policy = {
    id: `policy-${Math.random().toString(16).slice(2)}`,
    name: 'Test Policy',
    maxSinglePaymentUSD: 100,
    maxDailyPaymentUSD: 500,
    allowedRecipients: [ALLOWED],
    allowedTokenAddresses: [],
    requireApprovalAboveUSD: 50,
    expiresAt: getTimestamp() + 86400,
    ...overrides
  };
  policyEngine.registerPolicy(policy);
  return policy;
}

function payment(overrides: Partial<PaymentRequest> = {}): PaymentRequest {
  return {
    amountUSD: 50,
    recipient: ALLOWED,
    sessionId: `session-${Math.random().toString(16).slice(2)}`,
    agent: 'test-agent',
    ...overrides
  };
}

describe('policyEngine', () => {
  it('approves a payment within the single-payment limit', () => {
    const policy = registerPolicy();
    const result = policyEngine.validatePayment(payment({ amountUSD: 50 }), [policy.id]);
    assert.equal(result.approved, true);
  });

  it('rejects a payment that exceeds the single-payment limit', () => {
    const policy = registerPolicy();
    const result = policyEngine.validatePayment(payment({ amountUSD: 150 }), [policy.id]);
    assert.equal(result.approved, false);
  });

  it('rejects a payment to a recipient outside the allowlist', () => {
    const policy = registerPolicy();
    const result = policyEngine.validatePayment(
      payment({ amountUSD: 10, recipient: '0x0000000000000000000000000000000000000000' }),
      [policy.id]
    );
    assert.equal(result.approved, false);
  });

  it('records daily spend for a session', () => {
    const sessionId = `spend-${Date.now()}`;
    policyEngine.recordPayment(sessionId, 30);
    assert.equal(policyEngine.getDailySpend(sessionId).totalUSD, 30);
  });

  it('enforces the daily payment limit', () => {
    const policy = registerPolicy();
    const sessionId = `daily-${Date.now()}`;
    policyEngine.recordPayment(sessionId, 450);
    const result = policyEngine.validatePayment(
      payment({ amountUSD: 100, sessionId }),
      [policy.id]
    );
    assert.equal(result.approved, false);
  });

  it('requires approval for payments at or above the threshold', () => {
    const policy = registerPolicy();
    assert.equal(policyEngine.requiresApproval(75, [policy.id]), true);
    assert.equal(policyEngine.requiresApproval(25, [policy.id]), false);
  });

  it('rejects validation against a missing policy', () => {
    const result = policyEngine.validatePayment(payment({ amountUSD: 10 }), ['missing-policy']);
    assert.equal(result.approved, false);
  });

  it('returns a registered policy by id', () => {
    const policy = registerPolicy({ name: 'Named Policy' });
    assert.equal(policyEngine.getPolicy(policy.id)?.name, 'Named Policy');
  });

  it('rejects payments against an expired policy', () => {
    const policy = registerPolicy({
      expiresAt: getTimestamp() - 3600,
      allowedRecipients: []
    });
    const result = policyEngine.validatePayment(payment({ amountUSD: 10 }), [policy.id]);
    assert.equal(result.approved, false);
  });
});
