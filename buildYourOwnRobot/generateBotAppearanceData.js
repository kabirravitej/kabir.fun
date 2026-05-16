// Generate comprehensive bot appearance data
// This creates a lookup table for all bot appearance cases

const SHOP = {
  "AI":["gpt4","claude","grok","perplexity","q_chip","n_core","gpu","ram"],
  "Weapons":["laser","missile","sword","emp","shield","napalm","railgun"],
  "Body":["t_legs","hover","titan","treads","wings","carbon","m_legs"],
  "Sensors":["cam","lidar","mic","thermal","radar"],
  "Science":["nano","c_laser","cryo","reactor","bio","plasma"],
  "Vehicles":["booster","sub","f1","jet","drill","warp"],
};

const AI_IDS = new Set(SHOP.AI);
const WPN_IDS = new Set(SHOP.Weapons);
const BODY_IDS = new Set(SHOP.Body);
const SNS_IDS = new Set(SHOP.Sensors);
const SCI_IDS = new Set(SHOP.Science);
const VEH_IDS = new Set(SHOP.Vehicles);
const SPD_IDS = new Set(['hover','wings','t_legs','booster','f1','jet','warp']);

function getArchetype(parts) {
  if(!parts.length) return 'base';
  let ai=0,wp=0,bd=0,sn=0,sc=0,vh=0;
  parts.forEach(id=>{
    if(AI_IDS.has(id))ai++;
    else if(WPN_IDS.has(id))wp++;
    else if(BODY_IDS.has(id))bd++;
    else if(SNS_IDS.has(id))sn++;
    else if(SCI_IDS.has(id))sc++;
    else if(VEH_IDS.has(id))vh++;
  });
  const spd=parts.filter(id=>SPD_IDS.has(id)).length;
  if(ai>=2&&wp>=2) return 'warbot';
  if(ai>=3) return 'ai';
  if(wp>=3) return 'warrior';
  if(spd>=2||vh>=2) return 'speedster';
  if(bd>=2&&(parts.includes('titan')||parts.includes('carbon'))) return 'tank';
  if(sc>=2) return 'scientist';
  if(sn>=2) return 'stealth';
  const top=Object.entries({ai,wp,bd,sn,sc,vh}).sort((a,b)=>b[1]-a[1]);
  const map={ai:'ai',wp:'warrior',bd:'tank',sn:'stealth',sc:'scientist',vh:'speedster'};
  return top[0][1]>0?(map[top[0][0]]||'base'):'base';
}

// Generate all unique combinations
function generateAllCases() {
  const cases = [];
  const seen = new Set();
  
  function getKey(parts) {
    return [...parts].sort().join(',');
  }
  
  // Base case
  cases.push({parts: [], archetype: 'base'});
  seen.add('');
  
  // Generate combinations systematically
  const allParts = [...SHOP.AI, ...SHOP.Weapons, ...SHOP.Body, ...SHOP.Sensors, ...SHOP.Science, ...SHOP.Vehicles];
  
  // Generate up to 4-part combinations (this covers most meaningful cases)
  for(let len = 1; len <= 4; len++) {
    function combine(arr, k, start = 0, current = []) {
      if(current.length === k) {
        const parts = [...current];
        const key = getKey(parts);
        if(!seen.has(key)) {
          seen.add(key);
          const archetype = getArchetype(parts);
          cases.push({parts, archetype});
        }
        return;
      }
      for(let i = start; i < arr.length && cases.length < 10000; i++) {
        current.push(arr[i]);
        combine(arr, k, i + 1, current);
        current.pop();
      }
    }
    combine(allParts, len);
  }
  
  return cases;
}

const cases = generateAllCases();
console.log(`Generated ${cases.length} total cases`);

// Sample if needed
let finalCases = cases;
if(cases.length > 450) {
  let interval = 1;
  while(finalCases.length > 450) {
    interval *= 2;
    finalCases = cases.filter((_, i) => i % interval === 0);
  }
  console.log(`Sampled to ${finalCases.length} cases (every ${interval}th)`);
}

// Group by archetype
const byArchetype = {};
finalCases.forEach(c => {
  if(!byArchetype[c.archetype]) byArchetype[c.archetype] = [];
  byArchetype[c.archetype].push(c);
});

console.log('\nDistribution:');
Object.keys(byArchetype).sort().forEach(arch => {
  console.log(`  ${arch}: ${byArchetype[arch].length}`);
});

// Output as JSON for use in the game
const output = {
  totalCases: finalCases.length,
  cases: finalCases.map(c => ({
    parts: c.parts,
    archetype: c.archetype,
    key: [...c.parts].sort().join(',')
  }))
};

console.log(`\nTotal cases to include: ${output.cases.length}`);
console.log('\nFirst 10 cases:');
output.cases.slice(0, 10).forEach((c, i) => {
  console.log(`${i+1}. ${c.archetype}: [${c.parts.join(', ') || 'none'}]`);
});

// Write to file
const fs = require('fs');
fs.writeFileSync('botAppearanceCases.json', JSON.stringify(output, null, 2));
console.log('\n✓ Written to botAppearanceCases.json');
