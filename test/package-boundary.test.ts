import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  auditLogger,
  policyEngine,
  receiptManager,
  sessionManager
} from '../src/index';

describe('package boundary', () => {
  it('exports the four core engines from the public package entry', () => {
    assert.equal(typeof policyEngine.validatePayment, 'function');
    assert.equal(typeof sessionManager.createSession, 'function');
    assert.equal(typeof auditLogger.log, 'function');
    assert.equal(typeof receiptManager.generateReceipt, 'function');
  });
});
