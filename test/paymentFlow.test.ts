import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { paymentAdapter, policyEngine, sessionManager } from '../src/index';
import { generateTaskId, getTimestamp, isValidAddress } from '../src/utils';
import { AGENT, OWNER, RECIPIENT, uniqueAddress } from './helpers';

describe('payment flow', () => {
  it('validates Ethereum addresses and generates unique task ids', () => {
    assert.equal(isValidAddress('0x1234567890123456789012345678901234567890'), true);
    assert.equal(isValidAddress('invalid-address'), false);

    const first = generateTaskId();
    const second = generateTaskId();
    assert.match(first, /^task_/);
    assert.notEqual(first, second);
  });

  it('approves an in-policy payment and rejects an over-limit payment', async () => {
    const session = await sessionManager.createSession({
      agent: uniqueAddress('6'),
      owner: OWNER,
      expiryHours: 1
    });

    const approved = policyEngine.validatePayment(
      {
        sessionId: session.id,
        amountUSD: 10,
        recipient: RECIPIENT,
        agent: AGENT
      },
      session.policies
    );
    const rejected = policyEngine.validatePayment(
      {
        sessionId: session.id,
        amountUSD: 10000,
        recipient: RECIPIENT,
        agent: AGENT
      },
      session.policies
    );

    assert.equal(approved.approved, true);
    assert.equal(rejected.approved, false);
  });

  it('creates an x402 payment payload for a recipient', async () => {
    const x402 = await paymentAdapter.createX402Payment(25, RECIPIENT);
    assert.equal(x402.receiver, RECIPIENT);
    assert.ok(x402.amount);
    assert.ok(x402.deadline > getTimestamp());
  });

  it('records daily spend after a payment', async () => {
    const session = await sessionManager.createSession({
      agent: uniqueAddress('7'),
      owner: OWNER,
      expiryHours: 1
    });

    policyEngine.recordPayment(session.id, 15);
    assert.equal(policyEngine.getDailySpend(session.id).totalUSD, 15);
  });

  it('returns a current unix timestamp', () => {
    const ts = getTimestamp();
    assert.ok(ts > 1_700_000_000);
    assert.ok(ts < 2_000_000_000);
  });
});
