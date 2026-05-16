// Generate bot appearance cases
// This script generates representative combinations of parts that result in different bot appearances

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

// Generate combinations intelligently
function generateCases() {
  const cases = [];
  const seen = new Set();
  
  // Helper to create a key for deduplication
  function getKey(parts, archetype) {
    const sorted = [...parts].sort();
    return `${archetype}:${sorted.join(',')}`;
  }
  
  // Generate base case (no parts)
  cases.push({parts: [], archetype: 'base', key: 'base:'});
  
  // Generate cases for each archetype
  const archetypes = ['base', 'ai', 'warrior', 'warbot', 'speedster', 'tank', 'scientist', 'stealth'];
  
  // For each archetype, generate representative combinations
  archetypes.forEach(arch => {
    // AI Overlord: 3+ AI parts
    if(arch === 'ai') {
      for(let i = 0; i < SHOP.AI.length; i++) {
        for(let j = i+1; j < SHOP.AI.length; j++) {
          for(let k = j+1; k < SHOP.AI.length; k++) {
            const parts = [SHOP.AI[i], SHOP.AI[j], SHOP.AI[k]];
            const type = getArchetype(parts);
            if(type === 'ai') {
              const key = getKey(parts, type);
              if(!seen.has(key)) {
                seen.add(key);
                cases.push({parts: [...parts], archetype: type});
              }
            }
          }
        }
      }
    }
    
    // Warrior: 3+ weapons
    if(arch === 'warrior') {
      for(let i = 0; i < SHOP.Weapons.length; i++) {
        for(let j = i+1; j < SHOP.Weapons.length; j++) {
          for(let k = j+1; k < SHOP.Weapons.length; k++) {
            const parts = [SHOP.Weapons[i], SHOP.Weapons[j], SHOP.Weapons[k]];
            const type = getArchetype(parts);
            if(type === 'warrior') {
              const key = getKey(parts, type);
              if(!seen.has(key)) {
                seen.add(key);
                cases.push({parts: [...parts], archetype: type});
              }
            }
          }
        }
      }
    }
    
    // Warbot: 2+ AI and 2+ weapons
    if(arch === 'warbot') {
      for(let i = 0; i < Math.min(3, SHOP.AI.length); i++) {
        for(let j = i+1; j < Math.min(4, SHOP.AI.length); j++) {
          for(let k = 0; k < Math.min(3, SHOP.Weapons.length); k++) {
            for(let l = k+1; l < Math.min(4, SHOP.Weapons.length); l++) {
              const parts = [SHOP.AI[i], SHOP.AI[j], SHOP.Weapons[k], SHOP.Weapons[l]];
              const type = getArchetype(parts);
              if(type === 'warbot') {
                const key = getKey(parts, type);
                if(!seen.has(key)) {
                  seen.add(key);
                  cases.push({parts: [...parts], archetype: type});
                }
              }
            }
          }
        }
      }
    }
    
    // Speedster: 2+ speed parts or 2+ vehicles
    if(arch === 'speedster') {
      // Speed parts combinations
      const speedParts = ['hover','wings','t_legs','booster','f1','jet','warp'];
      for(let i = 0; i < speedParts.length; i++) {
        for(let j = i+1; j < speedParts.length; j++) {
          const parts = [speedParts[i], speedParts[j]];
          const type = getArchetype(parts);
          if(type === 'speedster') {
            const key = getKey(parts, type);
            if(!seen.has(key)) {
              seen.add(key);
              cases.push({parts: [...parts], archetype: type});
            }
          }
        }
      }
    }
    
    // Tank: 2+ body parts with titan or carbon
    if(arch === 'tank') {
      for(let i = 0; i < SHOP.Body.length; i++) {
        for(let j = i+1; j < SHOP.Body.length; j++) {
          if(SHOP.Body[i] === 'titan' || SHOP.Body[i] === 'carbon' || 
             SHOP.Body[j] === 'titan' || SHOP.Body[j] === 'carbon') {
            const parts = [SHOP.Body[i], SHOP.Body[j]];
            const type = getArchetype(parts);
            if(type === 'tank') {
              const key = getKey(parts, type);
              if(!seen.has(key)) {
                seen.add(key);
                cases.push({parts: [...parts], archetype: type});
              }
            }
          }
        }
      }
    }
    
    // Scientist: 2+ science parts
    if(arch === 'scientist') {
      for(let i = 0; i < SHOP.Science.length; i++) {
        for(let j = i+1; j < SHOP.Science.length; j++) {
          const parts = [SHOP.Science[i], SHOP.Science[j]];
          const type = getArchetype(parts);
          if(type === 'scientist') {
            const key = getKey(parts, type);
            if(!seen.has(key)) {
              seen.add(key);
              cases.push({parts: [...parts], archetype: type});
            }
          }
        }
      }
    }
    
    // Stealth: 2+ sensors
    if(arch === 'stealth') {
      for(let i = 0; i < SHOP.Sensors.length; i++) {
        for(let j = i+1; j < SHOP.Sensors.length; j++) {
          const parts = [SHOP.Sensors[i], SHOP.Sensors[j]];
          const type = getArchetype(parts);
          if(type === 'stealth') {
            const key = getKey(parts, type);
            if(!seen.has(key)) {
              seen.add(key);
              cases.push({parts: [...parts], archetype: type});
            }
          }
        }
      }
    }
  });
  
  // Add some mixed combinations for variety
  // Sample different AI chips with different archetypes
  SHOP.AI.slice(0, 4).forEach(aiChip => {
    // AI chip + weapon
    SHOP.Weapons.slice(0, 2).forEach(weapon => {
      const parts = [aiChip, weapon];
      const type = getArchetype(parts);
      const key = getKey(parts, type);
      if(!seen.has(key) && cases.length < 450) {
        seen.add(key);
        cases.push({parts: [...parts], archetype: type});
      }
    });
    
    // AI chip + body
    SHOP.Body.slice(0, 2).forEach(body => {
      const parts = [aiChip, body];
      const type = getArchetype(parts);
      const key = getKey(parts, type);
      if(!seen.has(key) && cases.length < 450) {
        seen.add(key);
        cases.push({parts: [...parts], archetype: type});
      }
    });
  });
  
  return cases;
}

// Generate and output
const cases = generateCases();
console.log(`Generated ${cases.length} bot appearance cases\n`);

// Group by archetype
const byArchetype = {};
cases.forEach(c => {
  if(!byArchetype[c.archetype]) byArchetype[c.archetype] = [];
  byArchetype[c.archetype].push(c);
});

console.log('Cases by archetype:');
Object.keys(byArchetype).forEach(arch => {
  console.log(`  ${arch}: ${byArchetype[arch].length} cases`);
});

// If we have too many, sample them
let finalCases = cases;
if(cases.length > 450) {
  let interval = 1;
  while(finalCases.length > 450) {
    interval *= 2;
    finalCases = cases.filter((_, i) => i % interval === 0);
  }
  console.log(`\nSampled to ${finalCases.length} cases (every ${interval}th combination)`);
}

// Output first 20 as examples
console.log('\nFirst 20 cases:');
finalCases.slice(0, 20).forEach((c, i) => {
  console.log(`${i+1}. ${c.archetype.toUpperCase()}: [${c.parts.join(', ') || 'none'}]`);
});

console.log(`\nTotal final cases: ${finalCases.length}`);
