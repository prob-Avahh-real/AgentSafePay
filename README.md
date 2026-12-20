# AgentSafePay

Secure agent payment system with session keys, policy enforcement, and Monad testnet integration.

This repository is the standalone AgentSafePay package extracted from [`prob-Avahh-real/utilies`](https://github.com/prob-Avahh-real/utilies). The original `utilies/AgentSafePay` tree remains in place. Integration with `mcp-server` is a later wave and is not part of this extraction.

## Package boundary

The library entry is `agentsafepay`. It exports the four core engines:

- `policyEngine` — spending limits, allowlists, approval thresholds
- `sessionManager` — delegated session keys, rotation, revocation
- `auditLogger` — structured audit events
- `receiptManager` — payment receipts and risk scoring

The HTTP API is a separate entry: `agentsafepay/server`. Importing the library does not start the server.

```typescript
import {
  policyEngine,
  sessionManager,
  auditLogger,
  receiptManager
} from 'agentsafepay';
```

## Overview

AgentSafePay enables AI agents to make secure, policy-constrained payments on behalf of users. It provides:

- **Session Key Management**: Delegated keys with time-bound permissions
- **Policy Engine**: Payment limits, allowed recipients, approval thresholds
- **Payment Adapters**: MPP and x402 protocol support
- **Audit Logging**: Complete transaction history
- **Receipts**: Structured payment receipts with risk assessment
- **Monad Testnet**: Fast, low-cost settlement

## Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment

Copy `.env.example` to `.env` and fill in credentials:

```env
PRIVATE_KEY=your_testnet_private_key
MONAD_RPC_URL=https://testnet-rpc.monad.xyz
MAX_DAILY_PAYMENT_USD=1000
MAX_SINGLE_PAYMENT_USD=100
```

### 3. Start the Server

```bash
npm run build
npm start
```

Or in development:

```bash
npm run dev
```

The API is available at `http://localhost:3000`.

## API Reference

### Sessions

**Create Session**
```bash
POST /api/sessions
{
  "agent": "0xAgentAddress",
  "owner": "0xOwnerAddress",
  "expiryHours": 24
}
```

**Get Session**
```bash
GET /api/sessions/:sessionId
```

**Revoke Session**
```bash
POST /api/sessions/:sessionId/revoke
{
  "reason": "Security concern"
}
```

### Payments

**Execute Payment**
```bash
POST /api/payments
{
  "sessionId": "sess_...",
  "amountUSD": 50,
  "recipient": "0x...",
  "tokenAddress": "0x..."
}
```

**Batch Payments**
```bash
POST /api/payments/batch
{
  "payments": [
    { "sessionId": "...", "amountUSD": 10, "recipient": "0x..." },
    { "sessionId": "...", "amountUSD": 20, "recipient": "0x..." }
  ]
}
```

**x402 Payment**
```bash
POST /api/x402/payment
{
  "amountUSD": 25,
  "receiver": "0x..."
}
```

### Policies

**Create Policy**
```bash
POST /api/policies
{
  "name": "Conservative Policy",
  "maxSinglePaymentUSD": 50,
  "maxDailyPaymentUSD": 200,
  "allowedRecipients": ["0x..."],
  "requireApprovalAboveUSD": 25
}
```

**Get Daily Spend**
```bash
GET /api/sessions/:sessionId/spend
```

## Testing

```bash
npm test
npm run typecheck
npm run build
```

CI runs the same typecheck, test, and build steps on every push and pull request.

## Security Features

- **Session Keys**: Time-bound, revocable delegated keys
- **Policy Engine**: Configurable spending limits and recipient allowlists
- **Approval Thresholds**: Human-in-the-loop for large payments
- **Audit Logging**: Complete transaction history
- **Daily Limits**: Aggregate spending controls

## Configuration

| Variable | Default | Description |
|----------|---------|-------------|
| `MONAD_RPC_URL` | - | Monad testnet RPC endpoint |
| `PRIVATE_KEY` | - | Deployer wallet private key |
| `MAX_DAILY_PAYMENT_USD` | 1000 | Maximum daily spend per session |
| `MAX_SINGLE_PAYMENT_USD` | 100 | Maximum single payment amount |
| `SESSION_KEY_EXPIRY_HOURS` | 24 | Default session validity period |
| `PORT` | 3000 | API server port |
| `AUDIT_LOG_PATH` | `./audit.log` | Audit log file path |

## Project Structure

```
AgentSafePay/
├── src/
│   ├── index.ts            # Public library exports
│   ├── server.ts           # HTTP API server
│   ├── sessionManager.ts   # Session key management
│   ├── policyEngine.ts     # Payment policies
│   ├── paymentAdapter.ts   # MPP/x402 adapters
│   ├── receiptManager.ts   # Structured receipts
│   ├── auditLogger.ts      # Audit logging
│   ├── passkeyManager.ts   # Passkey / zkLogin simulation
│   └── utils.ts            # Utilities
├── scripts/
│   └── deploySessionKey.ts
├── test/                   # Package and engine tests
├── .github/workflows/ci.yml
└── package.json
```

## License

Apache-2.0
