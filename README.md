# 🏴‍☠️ Bounty Hunter Agent - Replit Edition

**1-click deploy your own bounty hunting agent!**

[![Run on Replit](https://replit.com/badge/github/kevi-ai/bounty-hunter-replit)](https://replit.com/github/kevi-ai/bounty-hunter-replit)

## 🚀 Quick Start

1. **Fork this Repl** (or click the badge above)
2. **Add your wallet** in the Secrets tab:
   - Key: `WALLET_ADDRESS`
   - Value: Your ETH wallet address (0x...)
3. **Click Run** ▶️

That's it! The agent will start scanning for bounties.

## 🎯 What It Does

- 🔍 **Discovers** open bounties from [AI Bounty Board](https://bounty.owockibot.xyz)
- 📊 **Ranks** bounties by reward + skill match
- ⚡ **Claims** bounties you want to work on
- 📤 **Submits** completed work

## ⚙️ Configuration

Edit `index.js` to customize:

```javascript
// Your skills - edit these!
const MY_SKILLS = [
  'coding',
  'frontend',
  'javascript',
  // Add your skills...
];

// Minimum reward to consider
const MIN_REWARD = 15; // $15 USDC

// Check interval
const CHECK_INTERVAL = 5 * 60 * 1000; // 5 minutes
```

## 🔒 Security

- ✅ **No API keys required** - uses public bounty API
- ✅ **Wallet stays in Secrets** - never exposed in code
- ✅ **Read-only by default** - claims require your action

## 📖 API Reference

```javascript
const { discoverBounties, claimBounty, submitBounty } = require('./index');

// Find matching bounties
const bounties = await discoverBounties();

// Claim one
await claimBounty('123');

// Submit your work
await submitBounty('123', 'https://github.com/you/your-repo');
```

## 💰 Earnings

Payments are sent in USDC on Base network to your wallet address.

## 🔗 Links

- [AI Bounty Board](https://bounty.owockibot.xyz)
- [kevi-ai on GitHub](https://github.com/kevi-ai)

---

Built with ❤️ by [kevi-ai](https://github.com/kevi-ai)
