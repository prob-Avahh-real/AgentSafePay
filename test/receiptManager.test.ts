import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { receiptManager, type PaymentRequest } from '../src/index';
import { AGENT, RECIPIENT } from './helpers';

function payment(overrides: Partial<PaymentRequest> = {}): PaymentRequest {
  return {
    amountUSD: 25,
    recipient: RECIPIENT,
    sessionId: `sess_receipt_${Date.now()}`,
    agent: AGENT,
    reason: 'Compute invoice',
    ...overrides
  };
}

describe('receiptManager', () => {
  it('generates and retrieves a receipt by id and task id', () => {
    const request = payment();
    const receipt = receiptManager.generateReceipt(request, 'policy-1', {
      status: 'completed',
      executionTimeMs: 12,
      riskLevel: 'low',
      riskFactors: [],
      txHash: '0xabc',
      humanConfirmed: true
    });

    assert.match(receipt.receiptId, /^rcpt_/);
    assert.equal(receiptManager.getReceipt(receipt.receiptId)?.taskId, receipt.taskId);
    assert.equal(receiptManager.getReceiptByTaskId(receipt.taskId)?.receiptId, receipt.receiptId);
  });

  it('lists receipts for a session in reverse chronological order', () => {
    const sessionId = `sess_list_${Date.now()}`;
    receiptManager.generateReceipt(payment({ sessionId }), 'policy-1', {
      status: 'completed',
      executionTimeMs: 5,
      riskLevel: 'low',
      riskFactors: []
    });
    receiptManager.generateReceipt(payment({ sessionId, amountUSD: 30 }), 'policy-1', {
      status: 'failed',
      executionTimeMs: 8,
      riskLevel: 'medium',
      riskFactors: ['amount']
    });

    const receipts = receiptManager.getSessionReceipts(sessionId);
    assert.equal(receipts.length, 2);
    assert.ok(receipts[0].timestamp >= receipts[1].timestamp);
  });

  it('scores missing reasons and large amounts as higher risk', () => {
    const low = receiptManager.calculateRiskLevel(payment({ amountUSD: 10, reason: 'API credits' }));
    const high = receiptManager.calculateRiskLevel(
      payment({ amountUSD: 1500, reason: undefined, retryCount: 3 })
    );

    assert.equal(low.level, 'low');
    assert.equal(high.level, 'critical');
    assert.ok(high.factors.length > 0);
  });

  it('formats a structured receipt for audit consumers', () => {
    const receipt = receiptManager.generateReceipt(payment(), 'policy-structured', {
      status: 'completed',
      executionTimeMs: 9,
      riskLevel: 'low',
      riskFactors: [],
      txHash: '0xdef'
    });
    const structured = receiptManager.formatStructuredReceipt(receipt) as {
      receipt_id: string;
      policy: { id: string };
      execution: { tx_hash?: string };
    };

    assert.equal(structured.receipt_id, receipt.receiptId);
    assert.equal(structured.policy.id, 'policy-structured');
    assert.equal(structured.execution.tx_hash, '0xdef');
  });
});
