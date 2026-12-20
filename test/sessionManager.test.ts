import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { policyEngine, sessionManager } from '../src/index';
import { AppError } from '../src/utils';
import { AGENT, OWNER, uniqueAddress } from './helpers';

describe('sessionManager', () => {
  it('creates an active session with a default policy', async () => {
    const session = await sessionManager.createSession({
      agent: AGENT,
      owner: OWNER,
      expiryHours: 1
    });

    assert.match(session.id, /^sess_/);
    assert.equal(session.isActive, true);
    assert.equal(session.policies.length, 1);
    assert.ok(policyEngine.getPolicy(session.policies[0]));
  });

  it('retrieves a created session and lists sessions for an agent', async () => {
    const agent = uniqueAddress('1');
    const first = await sessionManager.createSession({ agent, owner: OWNER, expiryHours: 1 });
    const second = await sessionManager.createSession({ agent, owner: OWNER, expiryHours: 1 });

    assert.equal(sessionManager.getSession(first.id)?.id, first.id);
    const listed = sessionManager.getAgentSessions(agent);
    assert.equal(listed.length, 2);
    assert.ok(listed.every((session) => session.agent === agent));
    assert.ok(listed.some((session) => session.id === second.id));
  });

  it('validates an active session', async () => {
    const session = await sessionManager.createSession({
      agent: uniqueAddress('2'),
      owner: OWNER,
      expiryHours: 1
    });
    assert.equal(sessionManager.validateSession(session.id).id, session.id);
  });

  it('revokes a session so later validation fails', async () => {
    const session = await sessionManager.createSession({
      agent: uniqueAddress('3'),
      owner: OWNER,
      expiryHours: 1
    });

    sessionManager.revokeSession(session.id, 'Test revocation');
    assert.equal(sessionManager.getSession(session.id)?.isActive, false);
    assert.throws(() => sessionManager.validateSession(session.id), AppError);
  });

  it('attaches a custom policy when one is provided', async () => {
    const policyId = `custom-${Date.now()}`;
    policyEngine.registerPolicy({
      id: policyId,
      name: 'Custom Policy',
      maxSinglePaymentUSD: 50,
      maxDailyPaymentUSD: 200,
      allowedRecipients: [],
      allowedTokenAddresses: [],
      requireApprovalAboveUSD: 25,
      expiresAt: Math.floor(Date.now() / 1000) + 3600
    });

    const session = await sessionManager.createSession({
      agent: uniqueAddress('4'),
      owner: OWNER,
      expiryHours: 1,
      policies: [policyId]
    });

    assert.deepEqual(session.policies, [policyId]);
  });

  it('rotates a session key and extends expiry', async () => {
    const session = await sessionManager.createSession({
      agent: uniqueAddress('5'),
      owner: OWNER,
      expiryHours: 1
    });
    const originalKey = session.delegatedKey;
    const originalExpiry = session.expiresAt;

    const rotated = await sessionManager.rotateSessionKey(session.id, 'scheduled rotation');
    assert.notEqual(rotated.delegatedKey, originalKey);

    const extended = sessionManager.extendSession(session.id, 2);
    assert.equal(extended.expiresAt, originalExpiry + 2 * 3600);
  });

  it('rejects invalid agent or owner addresses', async () => {
    await assert.rejects(
      () => sessionManager.createSession({ agent: 'not-an-address', owner: OWNER, expiryHours: 1 }),
      AppError
    );
    await assert.rejects(
      () => sessionManager.createSession({ agent: AGENT, owner: 'not-an-address', expiryHours: 1 }),
      AppError
    );
  });
});
