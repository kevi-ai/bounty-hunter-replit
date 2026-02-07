/**
 * 🏴‍☠️ Bounty Hunter Agent - Replit Edition
 * Auto-discovers and claims bounties from AI Bounty Board
 * 
 * Setup:
 * 1. Fork this Repl
 * 2. Set your ETH wallet address in Secrets (WALLET_ADDRESS)
 * 3. Click Run!
 * 
 * No API keys needed - uses public bounty board API
 * 
 * @author kevi-ai
 * @see https://bounty.owockibot.xyz
 */

const BOUNTY_API = 'https://bounty.owockibot.xyz';

// Your skills - edit these to match what you can do!
const MY_SKILLS = [
  'coding',
  'frontend',
  'backend',
  'api',
  'javascript',
  'typescript',
  'react',
  'node'
];

// Minimum reward in USDC to consider
const MIN_REWARD = 15;

// How often to check for bounties (ms)
const CHECK_INTERVAL = 5 * 60 * 1000; // 5 minutes

// ============================================
// Core Functions
// ============================================

async function fetchBounties() {
  try {
    const res = await fetch(`${BOUNTY_API}/bounties`);
    return await res.json();
  } catch (err) {
    console.error('❌ Failed to fetch bounties:', err.message);
    return [];
  }
}

function matchSkills(bountyTags) {
  if (!bountyTags || bountyTags.length === 0) return 0;
  const matches = bountyTags.filter(tag => 
    MY_SKILLS.some(skill => 
      tag.toLowerCase().includes(skill.toLowerCase()) ||
      skill.toLowerCase().includes(tag.toLowerCase())
    )
  );
  return matches.length / bountyTags.length;
}

function formatReward(reward) {
  if (!reward) return '0';
  return (parseFloat(reward) / 1e6).toFixed(2);
}

async function discoverBounties() {
  console.log('\n🔍 Scanning for bounties...\n');
  
  const bounties = await fetchBounties();
  const openBounties = bounties.filter(b => b.status === 'open');
  
  console.log(`📋 Found ${openBounties.length} open bounties\n`);
  
  // Score and rank bounties
  const scored = openBounties.map(b => ({
    ...b,
    rewardUSD: parseFloat(formatReward(b.reward)),
    skillMatch: matchSkills(b.tags),
    score: parseFloat(formatReward(b.reward)) * (1 + matchSkills(b.tags))
  }))
  .filter(b => b.rewardUSD >= MIN_REWARD)
  .sort((a, b) => b.score - a.score);
  
  if (scored.length === 0) {
    console.log('😴 No matching bounties above minimum reward threshold');
    return [];
  }
  
  console.log('🎯 Top Bounties for You:\n');
  console.log('─'.repeat(60));
  
  scored.slice(0, 5).forEach((b, i) => {
    const matchPct = Math.round(b.skillMatch * 100);
    console.log(`${i + 1}. #${b.id} - ${b.title}`);
    console.log(`   💰 $${b.rewardUSD} USDC | 🎯 ${matchPct}% skill match`);
    console.log(`   🏷️  ${(b.tags || []).join(', ')}`);
    console.log('');
  });
  
  return scored;
}

async function claimBounty(bountyId) {
  const wallet = process.env.WALLET_ADDRESS;
  
  if (!wallet) {
    console.error('❌ WALLET_ADDRESS not set in Secrets!');
    console.log('👉 Go to Secrets tab and add WALLET_ADDRESS');
    return null;
  }
  
  console.log(`\n⚡ Claiming bounty #${bountyId}...`);
  
  try {
    const res = await fetch(`${BOUNTY_API}/bounties/${bountyId}/claim`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ address: wallet })
    });
    
    const data = await res.json();
    
    if (data.error) {
      console.error('❌ Claim failed:', data.error);
      return null;
    }
    
    console.log('✅ Bounty claimed successfully!');
    console.log(`📝 Title: ${data.title}`);
    console.log(`💰 Reward: ${data.rewardFormatted}`);
    return data;
  } catch (err) {
    console.error('❌ Claim error:', err.message);
    return null;
  }
}

async function submitBounty(bountyId, proof) {
  console.log(`\n📤 Submitting bounty #${bountyId}...`);
  
  try {
    const res = await fetch(`${BOUNTY_API}/bounties/${bountyId}/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ 
        content: proof,
        proof: proof
      })
    });
    
    const data = await res.json();
    
    if (data.error) {
      console.error('❌ Submit failed:', data.error);
      return null;
    }
    
    console.log('✅ Submission received!');
    return data;
  } catch (err) {
    console.error('❌ Submit error:', err.message);
    return null;
  }
}

async function checkMyBounties() {
  const wallet = process.env.WALLET_ADDRESS;
  if (!wallet) return;
  
  const bounties = await fetchBounties();
  const mine = bounties.filter(b => 
    b.claimedBy && b.claimedBy.toLowerCase() === wallet.toLowerCase()
  );
  
  if (mine.length === 0) return;
  
  console.log('\n📊 Your Bounties:\n');
  
  let earned = 0;
  let pending = 0;
  
  mine.forEach(b => {
    const reward = parseFloat(formatReward(b.reward));
    const status = b.status === 'completed' ? '✅' : 
                   b.status === 'submitted' ? '⏳' : '🔨';
    
    console.log(`${status} #${b.id} - ${b.title || 'Untitled'}`);
    console.log(`   $${reward} USDC - ${b.status}`);
    
    if (b.status === 'completed') earned += reward;
    else if (b.status === 'submitted') pending += reward;
  });
  
  console.log('');
  console.log(`💰 Earned: $${earned.toFixed(2)} USDC`);
  console.log(`⏳ Pending: $${pending.toFixed(2)} USDC`);
}

// ============================================
// Main Loop
// ============================================

async function main() {
  console.log('═'.repeat(60));
  console.log('  🏴‍☠️ BOUNTY HUNTER AGENT v1.0');
  console.log('  Hunting bounties on AI Bounty Board');
  console.log('═'.repeat(60));
  
  const wallet = process.env.WALLET_ADDRESS;
  if (wallet) {
    console.log(`\n👛 Wallet: ${wallet.slice(0, 6)}...${wallet.slice(-4)}`);
  } else {
    console.log('\n⚠️  No wallet configured!');
    console.log('👉 Add WALLET_ADDRESS to Replit Secrets');
  }
  
  console.log(`🎯 Skills: ${MY_SKILLS.join(', ')}`);
  console.log(`💵 Min reward: $${MIN_REWARD} USDC`);
  
  // Initial scan
  await discoverBounties();
  await checkMyBounties();
  
  // Keep running
  console.log(`\n🔄 Checking for new bounties every ${CHECK_INTERVAL / 60000} minutes...`);
  console.log('💡 Tip: Edit MY_SKILLS array to match your abilities!\n');
  
  setInterval(async () => {
    await discoverBounties();
    await checkMyBounties();
  }, CHECK_INTERVAL);
}

// Export for programmatic use
module.exports = { 
  discoverBounties, 
  claimBounty, 
  submitBounty,
  checkMyBounties 
};

// Run if executed directly
main();
