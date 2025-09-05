/* Cook Smart — Vanilla JS App
   - Search & discovery
   - Ingredient substitutions + diet adaptations
   - Unit conversions (metric/US/UK/AU)
   - Pantry + expiry notifications + Cook Now
   - Recommender (quiz + ratings learning)
   - Meal planner + grocery list + macro tracking
   - Tutorials, challenges, achievements
   - Social sharing recipe cards
   - A11y, lazy loading, localStorage persistence
*/

/* ----------------------- Utils & Storage ----------------------- */
const $ = (q, root=document) => root.querySelector(q);
const $$ = (q, root=document) => [...root.querySelectorAll(q)];
const uid = () => Math.random().toString(36).slice(2,9);
const todayISO = () => new Date().toISOString().slice(0,10);

const store = {
  get(key, fallback){ try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } },
  set(key, val){ localStorage.setItem(key, JSON.stringify(val)); },
  del(key){ localStorage.removeItem(key); }
};

const Toast = (msg, ms=2200) => {
  const el = $('#toast'); el.textContent = msg; el.hidden = false;
  setTimeout(()=> el.hidden = true, ms);
};

/* ----------------------- Sample Data --------------------------- */
const RECIPES = [
  {
    id:'r1',
    name:'Spicy Chickpea Curry',
    cuisine:'Indian',
    time:30,
    difficulty:'easy',
    dietTags:['vegan','glutenfree','dairyfree'],
    techniques:['sauté','simmer'],
    seasons:['spring','summer','autumn','winter'],
    macros:{cal:420, carb:52, protein:16, fat:16},
    image:'https://images.unsplash.com/photo-1604908554049-20e5a895b4e8?q=80&w=1200&auto=format&fit=crop',
    ingredients:[
      {item:'chickpeas', qty:400, unit:'g', note:'canned, drained'},
      {item:'onion', qty:1, unit:'pc'},
      {item:'garlic', qty:3, unit:'clove'},
      {item:'tomato', qty:300, unit:'g', note:'crushed'},
      {item:'coconut milk', qty:200, unit:'ml'},
      {item:'curry powder', qty:2, unit:'tbsp'},
      {item:'chili', qty:1, unit:'pc'},
      {item:'oil', qty:1, unit:'tbsp'},
      {item:'salt', qty:1, unit:'tsp'}
    ],
    steps:[
      {text:'Sauté onion in oil until translucent (5 min).', technique:'sauté'},
      {text:'Add garlic, chili, curry powder; cook 1 min.', technique:'sauté'},
      {text:'Stir in tomato and chickpeas; simmer 10 min.', technique:'simmer'},
      {text:'Add coconut milk; simmer 5 min. Season and serve.', technique:'simmer'}
    ],
    tips:[
      'Use aquafaba (can liquid) to adjust thickness.',
      'Freeze leftovers flat to reduce waste.'
    ]
  },
  {
    id:'r2',
    name:'Creamy Mushroom Pasta',
    cuisine:'Italian',
    time:25,
    difficulty:'easy',
    dietTags:['vegetarian'],
    techniques:['boil','sauté'],
    seasons:['autumn','winter'],
    macros:{cal:560, carb:68, protein:20, fat:22},
    image:'https://images.unsplash.com/photo-1523986371872-9d3ba2e2cb0f?q=80&w=1200&auto=format&fit=crop',
    ingredients:[
      {item:'pasta', qty:300, unit:'g'},
      {item:'mushroom', qty:250, unit:'g', note:'sliced'},
      {item:'garlic', qty:2, unit:'clove'},
      {item:'cream', qty:200, unit:'ml'},
      {item:'parmesan', qty:40, unit:'g'},
      {item:'butter', qty:1, unit:'tbsp'},
      {item:'salt', qty:1, unit:'tsp'},
      {item:'pepper', qty:.5, unit:'tsp'}
    ],
    steps:[
      {text:'Boil pasta until al dente; reserve 1/2 cup water.', technique:'boil'},
      {text:'Sauté mushrooms in butter; add garlic.', technique:'sauté'},
      {text:'Add cream and cheese; loosen with pasta water.'},
      {text:'Combine with pasta; season and serve.'}
    ],
    tips:[
      'Use leftover stems to make mushroom stock.',
      'Swap half the cream with Greek yogurt for lighter sauce.'
    ]
  },
  {
    id:'r3',
    name:'Grilled Lemon Herb Chicken',
    cuisine:'American',
    time:35,
    difficulty:'medium',
    dietTags:['glutenfree','dairyfree'],
    techniques:['marinate','grill'],
    seasons:['spring','summer'],
    macros:{cal:480, carb:6, protein:45, fat:28},
    image:'https://images.unsplash.com/photo-1558036117-15d82a90b9b1?q=80&w=1200&auto=format&fit=crop',
    ingredients:[
      {item:'chicken breast', qty:600, unit:'g'},
      {item:'lemon', qty:1, unit:'pc'},
      {item:'olive oil', qty:2, unit:'tbsp'},
      {item:'garlic', qty:3, unit:'clove'},
      {item:'herbs', qty:2, unit:'tbsp', note:'parsley + thyme'},
      {item:'salt', qty:1, unit:'tsp'}
    ],
    steps:[
      {text:'Marinate chicken with lemon, herbs, oil, garlic 20 min.', technique:'marinate'},
      {text:'Grill 6–7 min/side to 74°C (165°F).', technique:'grill'}
    ],
    tips:[
      'Use leftover bones for stock; reduces waste.',
      'Grill extra veggies using residual heat.'
    ]
  },
  {
    id:'r4',
    name:'Tofu Stir-Fry with Veggies',
    cuisine:'Chinese',
    time:20,
    difficulty:'easy',
    dietTags:['vegan','glutenfree','dairyfree'],
    techniques:['stir-fry'],
    seasons:['spring','summer','autumn'],
    macros:{cal:390, carb:30, protein:25, fat:18},
    image:'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?q=80&w=1200&auto=format&fit=crop',
    ingredients:[
      {item:'tofu', qty:400, unit:'g', note:'firm, cubed'},
      {item:'broccoli', qty:200, unit:'g'},
      {item:'bell pepper', qty:1, unit:'pc'},
      {item:'soy sauce', qty:3, unit:'tbsp'},
      {item:'garlic', qty:2, unit:'clove'},
      {item:'ginger', qty:1, unit:'tbsp'},
      {item:'oil', qty:1, unit:'tbsp'}
    ],
    steps:[
      {text:'Stir-fry tofu until golden; set aside.', technique:'stir-fry'},
      {text:'Stir-fry veggies; add aromatics.', technique:'stir-fry'},
      {text:'Return tofu; add soy sauce; toss to coat.'}
    ],
    tips:[
      'Press tofu using a towel instead of paper to reduce waste.',
      'Use broccoli stems sliced thinly—zero waste!'
    ]
  },
  {
    id:'r5',
    name:'Gluten-Free Banana Pancakes',
    cuisine:'American',
    time:15,
    difficulty:'easy',
    dietTags:['glutenfree','vegetarian'],
    techniques:['mix','pan-fry'],
    seasons:['spring','summer','autumn','winter'],
    macros:{cal:350, carb:52, protein:10, fat:10},
    image:'https://images.unsplash.com/photo-1587731541204-8e435909b7bb?q=80&w=1200&auto=format&fit=crop',
    ingredients:[
      {item:'banana', qty:2, unit:'pc'},
      {item:'egg', qty:2, unit:'pc'},
      {item:'gluten-free flour', qty:100, unit:'g'},
      {item:'milk', qty:120, unit:'ml'},
      {item:'baking powder', qty:1, unit:'tsp'},
      {item:'butter', qty:1, unit:'tbsp'}
    ],
    steps:[
      {text:'Mash bananas; mix with eggs, milk, flour, baking powder.', technique:'mix'},
      {text:'Pan-fry small rounds in butter until golden.', technique:'pan-fry'}
    ],
    tips:[
      'Overripe bananas cut waste and add sweetness.',
      'Batch-cook & freeze with parchment between pancakes.'
    ]
  }
];

// cuisines list for quiz
const CUISINES = [...new Set(RECIPES.map(r=>r.cuisine))].sort();

/* Ingredient substitution knowledge base */
const SUBS = {
  'chickpeas':['cannellini beans','lentils'],
  'onion':['shallot','leek'],
  'garlic':['garlic powder','shallot'],
  'tomato':['passata','tomato paste + water'],
  'coconut milk':['evaporated milk + coconut extract','cream (non-vegan)'],
  'curry powder':['garam masala + turmeric'],
  'chili':['red pepper flakes','jalapeño'],
  'oil':['olive oil','avocado oil','ghee'],
  'parmesan':['nutritional yeast (vegan)','pecorino'],
  'cream':['evaporated milk','coconut cream'],
  'butter':['olive oil','vegan butter'],
  'soy sauce':['tamari (gluten-free)'],
  'pasta':['gluten-free pasta','zoodles'],
  'chicken breast':['turkey breast','tofu (vegan)'],
  'milk':['oat milk','almond milk','soy milk'],
  'egg':['flax egg (1 tbsp flax + 3 tbsp water)'],
  'gluten-free flour':['oat flour (gluten-free certified)'],
  'tofu':['tempeh','seitan (not GF)'],
};

/* Diet adaptation rules (simplified) */
const DIET_RULES = {
  vegan: {
    replace: {
      'chicken breast':'tofu',
      'cream':'coconut cream',
      'butter':'vegan butter',
      'milk':'oat milk',
      'parmesan':'nutritional yeast',
      'egg':'flax egg (1 tbsp flax + 3 tbsp water)'
    },
    exclude:['meat','fish','chicken','beef','pork','egg','cheese','parmesan','butter','cream','milk','yogurt','honey']
  },
  glutenfree: {
    replace: {
      'pasta':'gluten-free pasta',
      'soy sauce':'tamari',
      'flour':'gluten-free flour'
    },
    exclude:['wheat','barley','rye','seitan','soy sauce (non-tamari)']
  },
  dairyfree: {
    replace: {
      'milk':'oat milk',
      'butter':'olive oil',
      'cream':'coconut cream',
      'parmesan':'nutritional yeast'
    },
    exclude:['milk','cream','butter','cheese','yogurt']
  },
  vegetarian: {
    replace: {'chicken breast':'halloumi'},
    exclude:['meat','fish','chicken','beef','pork']
  }
};

/* Unit conversions with regional variations (approx) */
const UNITS = {
  metric: { g:1, ml:1, tsp:5, tbsp:15, cup:250, pc:1 },
  us:     { g:1, ml:1, tsp:4.9289, tbsp:14.7868, cup:236.588, pc:1 },
  uk:     { g:1, ml:1, tsp:5.919,  tbsp:17.758,  cup:284, pc:1 },
  au:     { g:1, ml:1, tsp:5,      tbsp:20,      cup:250, pc:1 },
};
function convertUnit(qty, unitFrom, region){
  // Convert volumetric tsp/tbsp/cup to ml according to region; g and ml pass-through; "pc" unchanged.
  const from = unitFrom;
  const map = UNITS[region] ?? UNITS.metric;
  if (from === 'ml') return qty;
  if (from === 'g') return qty; // not converting weight <-> volume here (requires densities)
  if (from === 'pc') return qty;
  if (from === 'tsp' || from === 'tbsp' || from === 'cup'){
    return qty * map[from];
  }
  return qty;
}

/* ----------------------- State ----------------------- */
const state = {
  units: store.get('units','metric'),
  pantry: store.get('pantry',[]), // [{id,name,qty,expiry}]
  prefs: store.get('prefs',{spice:'medium', cuisines:[], diet:'none'}),
  ratings: store.get('ratings',{}), // {recipeId: 1..5}
  planner: store.get('planner', initPlanner()),
  achievements: store.get('achievements',[]),
};

function initPlanner(){
  const days = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  return days.map(d => ({day:d, items:[]})); // items: [{id, name}]
}

/* ----------------------- DOM Init -------------------- */
$('#year').textContent = new Date().getFullYear();

// Tabs
$$('.tab').forEach(btn=>{
  btn.addEventListener('click', ()=>{
    $$('.tab').forEach(b=>{b.classList.remove('active'); b.setAttribute('aria-selected','false');});
    btn.classList.add('active'); btn.setAttribute('aria-selected','true');
    $$('.panel').forEach(p=>p.classList.remove('active'));
    $('#panel-' + btn.dataset.panel).classList.add('active');
  });
});

// Build quiz cuisine tags
const quizCuisines = $('#quizCuisines');
CUISINES.forEach(c=>{
  const id='cui-'+c.replace(/\s+/g,'-');
  const tag=document.createElement('label');
  tag.className='badge';
  tag.innerHTML = `<input type="checkbox" value="${c}" aria-label="${c}" /> ${c}`;
  quizCuisines.appendChild(tag);
});

// Load prefs into quiz
(function loadPrefs(){
  $(`#quizForm input[name="spice"][value="${state.prefs.spice}"]`)?.setAttribute('checked','');
  $('#quizDiet').value = state.prefs.diet ?? 'none';
  state.prefs.cuisines.forEach(c=>{
    const chk = [...quizCuisines.querySelectorAll('input')].find(i=>i.value===c);
    if (chk) chk.checked = true;
  });
  $('#unitsSelect').value = state.units;
  $('#settingsUnits').value = state.units;
})();

// Quiz submit
$('#quizForm').addEventListener('submit', e=>{
  e.preventDefault();
  const spice = ($('#quizForm input[name="spice"]:checked')||{}).value || 'medium';
  const cuisines = [...quizCuisines.querySelectorAll('input:checked')].slice(0,3).map(i=>i.value);
  const diet = $('#quizDiet').value;
  state.prefs = { spice, cuisines, diet };
  store.set('prefs', state.prefs);
  Toast('Preferences saved. Recommendations updated ✔️');
  renderRecommendations();
  renderSearch(); // reflect diet filter
});

// Surprise me
$('#surpriseBtn').addEventListener('click', ()=>{
  const pool = personalize(RECIPES, state).sort(()=>Math.random()-0.5);
  openRecipe(pool[0] ?? RECIPES[Math.floor(Math.random()*RECIPES.length)]);
});

// Search
$('#searchForm').addEventListener('submit', e=>{
  e.preventDefault();
  const q = $('#searchInput').value.trim();
  renderSearch(q);
  // switch tab to Search
  document.querySelector('.tab[data-panel="search"]').click();
});
$('#unitsSelect').addEventListener('change', e=>{
  state.units = e.target.value; store.set('units', state.units); renderSearch($('#searchInput').value);
});
$('#filterDiet').addEventListener('change', ()=>renderSearch($('#searchInput').value));
$('#filterDifficulty').addEventListener('change', ()=>renderSearch($('#searchInput').value));
$('#filterTime').addEventListener('input', ()=>renderSearch($('#searchInput').value));

/* ----------------------- Rendering -------------------- */
function recipeCard(r){
  const card = document.createElement('button');
  card.className='recipe-card';
  card.setAttribute('aria-label', r.name);
  card.innerHTML = `
    <img class="recipe-thumb" loading="lazy" src="${r.image}" alt="${r.name}" />
    <div class="recipe-body">
      <h3>${r.name}</h3>
      <div class="badges">
        <span class="badge">${r.cuisine}</span>
        <span class="badge diff-${r.difficulty}">${r.difficulty}</span>
        <span class="badge">${r.time} min</span>
        ${r.dietTags.slice(0,2).map(t=>`<span class="badge ok">${t}</span>`).join('')}
      </div>
      <div class="row">
        <span class="muted">⭐ ${avgRating(r.id).toFixed(1)} / 5</span>
        <span class="muted">• ${r.techniques.join(', ')}</span>
      </div>
    </div>`;
  card.addEventListener('click', ()=> openRecipe(r));
  card.draggable = true;
  card.classList.add('draggable');
  card.addEventListener('dragstart', ev=>{
    ev.dataTransfer.setData('text/plain', r.id);
    card.classList.add('ghost');
  });
  card.addEventListener('dragend', ()=> card.classList.remove('ghost'));
  return card;
}

function renderRecommendations(){
  const el = $('#recommendations'); el.innerHTML='';
  const list = personalize(RECIPES, state).slice(0,8);
  list.forEach(r=> el.appendChild(recipeCard(r)));
}

function renderSeasonal(){
  const season = ['winter','spring','summer','autumn'][(new Date().getMonth()+1)/3|0];
  const el = $('#seasonal'); el.innerHTML='';
  RECIPES.filter(r=>r.seasons.includes(season)).forEach(r=> el.appendChild(recipeCard(r)));
}

function renderTutorials(){
  const tutorials = [
    {title:'Knife Skills 101', skill:'basic', content:'Claw grip, rocking motion, and safe handling.'},
    {title:'Perfect Sear', skill:'intermediate', content:'Dry your protein, preheat pan, don’t overcrowd.'},
    {title:'Emulsions & Sauces', skill:'advanced', content:'Balance fat, acid, and temperature for stability.'},
  ];
  const ul = $('#tutorials'); ul.innerHTML='';
  tutorials.forEach(t=>{
    const li = document.createElement('li');
    li.className='tutorial';
    li.innerHTML = `
      <details>
        <summary>${t.title} — <span class="badge">${t.skill}</span></summary>
        <p>${t.content}</p>
      </details>`;
    ul.appendChild(li);
  });
}

function renderSearch(query=''){
  const diet = $('#filterDiet').value;
  const diff = $('#filterDifficulty').value;
  const maxTime = Number($('#filterTime').value) || Infinity;
  const results = $('#results'); results.innerHTML='';

  let list = RECIPES.filter(r=>{
    const q = query.toLowerCase();
    const match = !q || r.name.toLowerCase().includes(q) || r.cuisine.toLowerCase().includes(q) ||
      r.ingredients.some(i=>i.item.toLowerCase().includes(q));
    const dietOk = !diet || r.dietTags.includes(diet);
    const diffOk = !diff || r.difficulty === diff;
    const timeOk = r.time <= maxTime;
    return match && dietOk && diffOk && timeOk;
  });

  $('#searchEmpty').hidden = list.length>0;
  list.forEach(r=> results.appendChild(recipeCard(r)));
  $('#shareSelect').innerHTML = list.concat(RECIPES).reduce((acc,r)=>{
    if(!acc.includes(r)) return acc + `<option value="${r.id}">${r.name}</option>`;
    return acc;
  }, '');
}

/* ----------------------- Recipe Modal ----------------- */
function openRecipe(r){
  const dlg = $('#recipeDialog');
  const wrap = $('#recipeDetail'); wrap.innerHTML='';

  // Diet adaptation preview
  const diet = state.prefs.diet;
  const adapted = diet && diet !== 'none' ? adaptRecipe(r, diet) : r;

  const missing = diffIngredients(adapted.ingredients, state.pantry);
  const subs = suggestSubstitutions(missing.map(m=>m.item));

  const html = `
    <div class="recipe-detail">
      <div>
        <img src="${r.image}" alt="" />
        <div class="badges">
          ${r.dietTags.map(t=>`<span class="badge ok">${t}</span>`).join('')}
          ${isSeasonal(r)?'<span class="badge warn">Seasonal</span>':''}
        </div>
        <div class="controls">
          <button class="btn" data-action="convert">Convert Units</button>
          <button class="btn" data-action="addPlanner" data-id="${r.id}">Add to planner</button>
          <button class="btn" data-action="cookNow" data-id="${r.id}">Cook Now</button>
        </div>
      </div>
      <div class="ing">
        <h2 id="recipeTitle">${adapted.name ?? r.name}</h2>
        <p class="muted">${r.cuisine} • ${r.time} min • ${r.techniques.join(', ')}</p>
        <h3>Ingredients ${adapted!==r ? '(adapted)' : ''}</h3>
        <ul>
          ${adapted.ingredients.map(i=>`<li>${fmtQty(i)} ${i.item}${i.note?` — <small class="muted">${i.note}</small>`:''}</li>`).join('')}
        </ul>

        ${missing.length ? `<div class="notice"><strong>Missing:</strong> ${missing.map(m=>m.item).join(', ')}.<br/>${subs.length? 'Try: ' + subs.map(s=>`<span class="badge">${s.from} → ${s.to}</span>`).join(' ') : ''}</div>` : `<div class="notice">You have everything! ✔️</div>`}

        <h3>Steps</h3>
        <ol class="steps">
          ${r.steps.map((s,i)=>`<li>${s.text} ${s.technique?`<span class="badge">${s.technique}</span>`:''}</li>`).join('')}
        </ol>

        <div class="badges">
          <span class="badge">Calories ${r.macros.cal}</span>
          <span class="badge">Carb ${r.macros.carb}g</span>
          <span class="badge">Protein ${r.macros.protein}g</span>
          <span class="badge">Fat ${r.macros.fat}g</span>
        </div>

        <div class="row" style="margin-top:.6rem">
          <label for="rating">Rate:</label>
          <select id="rating" data-id="${r.id}">
            <option value="">—</option>
            <option>1</option><option>2</option><option>3</option><option>4</option><option>5</option>
          </select>
          <span class="muted">Avg: ${avgRating(r.id).toFixed(1)}</span>
        </div>

        <h3>Sustainability Tips</h3>
        <ul>${r.tips.map(t=>`<li>${t}</li>`).join('')}</ul>
      </div>
    </div>
  `;
  wrap.innerHTML = html;

  wrap.querySelector('[data-action="convert"]').addEventListener('click', ()=>{
    cycleUnits();
    openRecipe(r); // re-render with new units
  });
  wrap.querySelector('[data-action="addPlanner"]').addEventListener('click', ()=>{
    addToPlanner(r.id); Toast('Added to planner ✔️'); renderPlanner(); dlg.close();
  });
  wrap.querySelector('[data-action="cookNow"]').addEventListener('click', ()=>{
    document.querySelector('.tab[data-panel="pantry"]').click();
    dlg.close();
  });
  wrap.querySelector('#rating').addEventListener('change', e=>{
    const val = Number(e.target.value);
    if(val){ state.ratings[r.id] = val; store.set('ratings', state.ratings); renderRecommendations(); unlockAchievements(); Toast('Thanks for rating!'); }
  });

  dlg.showModal();
}
$('#recipeDialog .close').addEventListener('click', ()=> $('#recipeDialog').close());
$('#recipeDialog').addEventListener('click', (e)=>{
  if(e.target.tagName==='DIALOG') e.target.close();
});

/* --------------------- Pantry & Cook Now ----------------------- */
$('#pantryForm').addEventListener('submit', e=>{
  e.preventDefault();
  const name = $('#pantryName').value.trim().toLowerCase();
  const qty = $('#pantryQty').value.trim();
  const expiry = $('#pantryExpiry').value || null;
  if(!name) return;
  state.pantry.push({id:uid(), name, qty, expiry});
  store.set('pantry', state.pantry);
  e.target.reset();
  renderPantry();
  renderCookNow();
});

function renderPantry(){
  const ul = $('#pantryList'); ul.innerHTML='';
  state.pantry.sort((a,b)=>(a.expiry||'9999') < (b.expiry||'9999') ? -1 : 1);
  if(!state.pantry.length){ ul.innerHTML='<li class="muted">No ingredients yet. Add some above.</li>'; }
  state.pantry.forEach(p=>{
    const li = document.createElement('li');
    const days = p.expiry ? Math.ceil((new Date(p.expiry)-new Date())/86400000) : null;
    const tag = days!=null ? (days<0?'expired':days<=3?'soon':'ok') : '';
    li.className='pantry-item';
    li.innerHTML = `
      <div>
        <strong>${p.name}</strong>
        <div class="meta">${p.qty||''} ${p.expiry?` • expiry ${p.expiry} <span class="${tag}">(${days}d)</span>`:''}</div>
      </div>
      <div class="row">
        <button class="btn" aria-label="Edit" data-edit="${p.id}">✎</button>
        <button class="btn danger" aria-label="Remove" data-del="${p.id}">🗑</button>
      </div>`;
    ul.appendChild(li);
  });

  // expiry notice
  const soon = state.pantry.filter(p=>p.expiry && (new Date(p.expiry)-new Date())/86400000 <= 2);
  $('#expiryNotice').innerHTML = soon.length ? `<span class="soon">Reminder:</span> ${soon.map(p=>p.name).join(', ')} expiring soon!` : '';
  ul.addEventListener('click', e=>{
    const id = e.target.dataset.del || e.target.closest('button')?.dataset?.del;
    const ed = e.target.dataset.edit || e.target.closest('button')?.dataset?.edit;
    if(id){ state.pantry = state.pantry.filter(p=>p.id!==id); store.set('pantry', state.pantry); renderPantry(); renderCookNow(); }
    if(ed){
      const p = state.pantry.find(x=>x.id===ed);
      const name = prompt('Ingredient name', p.name) || p.name;
      const qty = prompt('Quantity', p.qty||'') || p.qty;
      const expiry = prompt('Expiry (YYYY-MM-DD)', p.expiry||'') || p.expiry;
      Object.assign(p,{name,qty,expiry});
      store.set('pantry', state.pantry); renderPantry(); renderCookNow();
    }
  }, {once:true});
}

function diffIngredients(ings, pantry){
  const have = new Set(pantry.map(p=>p.name.toLowerCase()));
  return ings.filter(i=>!have.has(i.item.toLowerCase()));
}

function suggestSubstitutions(missingItems){
  const out = [];
  missingItems.forEach(m=>{
    const base = SUBS[m.toLowerCase()];
    if(base) out.push({from:m, to: pick(base)});
  });
  return out;
}

function renderCookNow(){
  const parent = $('#cookNow'); parent.innerHTML='';
  const list = RECIPES.map(r=>{
    const adapted = state.prefs.diet && state.prefs.diet!=='none' ? adaptRecipe(r,state.prefs.diet) : r;
    const missing = diffIngredients(adapted.ingredients, state.pantry);
    const score = adapted.ingredients.length - missing.length;
    return {r:adapted, missing, score, orig:r};
  }).sort((a,b)=>b.score-a.score);
  list.slice(0,6).forEach(x=>{
    const card = recipeCard(x.orig);
    if(x.missing.length){
      const note = document.createElement('div');
      note.className='recipe-body';
      note.innerHTML = `<div class="badges"><span class="badge warn">${x.missing.length} missing</span>${suggestSubstitutions(x.missing.map(m=>m.item)).map(s=>`<span class="badge">${s.from}→${s.to}</span>`).join('')}</div>`;
      card.appendChild(note);
    } else {
      const note = document.createElement('div');
      note.className='recipe-body';
      note.innerHTML = `<div class="badges"><span class="badge ok">Ready to cook ✔️</span></div>`;
      card.appendChild(note);
    }
    parent.appendChild(card);
  });
}

/* --------------------- Recommender ---------------------------- */
function avgRating(id){
  const r = state.ratings[id]; return r ? (3.0 + (r-3)*0.7) : 3.8 + Math.random()*0.5; // lightweight fake avg
}
function personalize(list, state){
  // score by: cuisine prefs, diet compatibility, spice preference proxy, user ratings memory
  return list.slice().map(r=>{
    let score = 0;
    if(state.prefs.cuisines.includes(r.cuisine)) score += 2;
    if(state.prefs.diet !== 'none' && !r.dietTags.includes(state.prefs.diet)) score -= 2;
    if(state.prefs.spice==='hot' && /chili|curry|spicy/i.test(JSON.stringify(r))) score += 1;
    if(state.prefs.spice==='mild' && /chili|spicy/i.test(JSON.stringify(r))) score -= .5;
    if(state.ratings[r.id]) score += (state.ratings[r.id]-3)*0.8;
    score += (5-['easy','medium','hard'].indexOf(r.difficulty)); // favor easier recipes slightly
    return {r, score};
  }).sort((a,b)=>b.score-a.score).map(x=>x.r);
}

/* --------------------- Diet Adaptation ------------------------ */
function adaptRecipe(recipe, diet){
  if(!DIET_RULES[diet]) return recipe;
  const rules = DIET_RULES[diet];
  const clone = JSON.parse(JSON.stringify(recipe));
  clone.name = `${recipe.name} (${diet})`;
  clone.ingredients = clone.ingredients.map(i=>{
    const repl = rules.replace[i.item];
    if(repl) return {...i, item: repl};
    if(rules.exclude.some(x=> i.item.includes(x))) return {...i, item: (SUBS[i.item]?.[0] || i.item)};
    return i;
  });
  if(!clone.dietTags.includes(diet)) clone.dietTags = [...clone.dietTags, diet];
  return clone;
}

/* --------------------- Unit Cycling --------------------------- */
function cycleUnits(){
  const order=['metric','us','uk','au'];
  const next = order[(order.indexOf(state.units)+1)%order.length];
  state.units = next; store.set('units', next);
  $('#unitsSelect').value = next; $('#settingsUnits').value = next;
  Toast(`Units: ${next.toUpperCase()}`);
}
function fmtQty(i){
  // display conversions for tsp/tbsp/cup -> region; g/ml/pc unchanged
  const u = i.unit;
  let qty = i.qty;
  if(['tsp','tbsp','cup','ml'].includes(u)){
    const ml = convertUnit(qty, u, state.units);
    // Convert back to a nice unit for display based on region
    const region = state.units;
    const map = UNITS[region];
    const toUnit = ml >= map.cup ? 'cup' : ml >= map.tbsp ? 'tbsp' : ml >= map.tsp ? 'tsp' : 'ml';
    let val = ml;
    if(toUnit!=='ml') val = ml / map[toUnit];
    return `${round(val)} ${toUnit}`;
  }
  return `${round(qty)} ${u}`;
}
const round = n => (Math.round(n*100)/100).toString().replace(/\.0+$/,'');

/* --------------------- Planner + Grocery + Macros ------------- */
function renderPlanner(){
  const grid = $('#planner'); grid.innerHTML='';
  state.planner.forEach((col, idx)=>{
    const sec = document.createElement('section');
    sec.className='day';
    sec.innerHTML = `<h3>${col.day} <button class="btn" data-day="${idx}">＋</button></h3>
      <div class="drop" role="gridcell" tabindex="0" aria-label="${col.day} drop zone"></div>`;
    const drop = $('.drop', sec);

    // Drag & Drop
    drop.addEventListener('dragover', e=> e.preventDefault());
    drop.addEventListener('drop', e=>{
      e.preventDefault();
      const id = e.dataTransfer.getData('text/plain');
      addToPlanner(id, idx);
      renderPlanner(); buildGrocery(); calcNutrition();
    });

    // Keyboard add
    $('button[data-day]', sec).addEventListener('click', ()=>{
      const name = prompt('Search recipe name to add:');
      const r = RECIPES.find(x=> x.name.toLowerCase().includes((name||'').toLowerCase()));
      if(r){ addToPlanner(r.id, idx); renderPlanner(); buildGrocery(); calcNutrition(); }
    });

    // existing items
    col.items.forEach((it,i)=>{
      const r = RECIPES.find(x=>x.id===it.id);
      const chip = document.createElement('div');
      chip.className='recipe-card';
      chip.innerHTML = `<div class="recipe-body"><strong>${r.name}</strong><div class="badges">
        <span class="badge">${r.time} min</span><button class="btn danger" data-rem="${idx}:${i}">Remove</button></div></div>`;
      drop.appendChild(chip);
    });

    grid.appendChild(sec);
  });

  // remove handler
  grid.addEventListener('click', e=>{
    const rem = e.target.dataset.rem;
    if(rem){
      const [d,i] = rem.split(':').map(Number);
      state.planner[d].items.splice(i,1);
      store.set('planner', state.planner); renderPlanner(); buildGrocery(); calcNutrition();
    }
  }, {once:true});

  buildGrocery(); calcNutrition();
}
function addToPlanner(id, dayIdx=0){
  const r = RECIPES.find(x=>x.id===id); if(!r) return;
  state.planner[dayIdx].items.push({id:r.id, name:r.name});
  store.set('planner', state.planner);
  unlockAchievements();
}

function buildGrocery(){
  const list = {};
  state.planner.forEach(col=>{
    col.items.forEach(it=>{
      const r = RECIPES.find(x=>x.id===it.id);
      r.ingredients.forEach(i=>{
        list[i.item] = list[i.item] || {qty:0, unit:i.unit};
        // naive sum only when same unit
        if(list[i.item].unit===i.unit) list[i.item].qty += i.qty;
      });
    });
  });
  // subtract pantry
  state.pantry.forEach(p=>{
    const key = Object.keys(list).find(k=>k.toLowerCase()===p.name.toLowerCase());
    if(key) list[key].pantry = true; // mark available (we don't attempt quantity math on text qty)
  });

  const ul = $('#groceryList'); ul.innerHTML='';
  Object.entries(list).forEach(([k,v])=>{
    const li = document.createElement('li');
    li.innerHTML = `${k} — ${round(v.qty)} ${v.unit} ${v.pantry?'<span class="badge ok">in pantry</span>':''}`;
    ul.appendChild(li);
  });
}
function calcNutrition(){
  const sum = {cal:0, carb:0, protein:0, fat:0};
  state.planner.forEach(col=>{
    col.items.forEach(it=>{
      const r = RECIPES.find(x=>x.id===it.id);
      ['cal','carb','protein','fat'].forEach(k=> sum[k]+=r.macros[k]);
    });
  });
  $('#nutritionTotals').innerHTML = `
    <div class="badges">
      <span class="badge">Calories ${sum.cal}</span>
      <span class="badge">Carb ${sum.carb}g</span>
      <span class="badge">Protein ${sum.protein}g</span>
      <span class="badge">Fat ${sum.fat}g</span>
    </div>`;
}

/* --------------------- Challenges, Achievements --------------- */
function renderChallenges(){
  const list = [
    {title:'Meatless Monday', date:nextDate(1), desc:'Cook any vegan recipe.'},
    {title:'Pasta Party', date:nextDate(5), desc:'Make a pasta dish from scratch.'},
    {title:'Spice Explorer', date:nextDate(3), desc:'Try a new spice blend.'},
  ];
  const ul = $('#challenges'); ul.innerHTML='';
  list.forEach(c=>{
    const li = document.createElement('li');
    li.innerHTML = `<div class="recipe-card"><div class="recipe-body"><h3>${c.title}</h3><div class="badges"><span class="badge">${c.date}</span></div><p>${c.desc}</p></div></div>`;
    ul.appendChild(li);
  });
}
function nextDate(weekday){ // 0..6 Sun..Sat
  const now = new Date(); const d = new Date(now);
  const diff = (weekday + 7 - now.getDay()) % 7 || 7;
  d.setDate(now.getDate()+diff);
  return d.toISOString().slice(0,10);
}
function unlockAchievements(){
  const all = new Set(state.achievements);
  const rated = Object.keys(state.ratings).length;
  if(rated>=1) all.add('First Taste');
  if(rated>=5) all.add('Palate Pro');
  if(state.planner.some(d=>d.items.length>=1)) all.add('Plan It Out');
  state.achievements = [...all]; store.set('achievements', state.achievements);
  renderProfile();
}
function renderProfile(){
  $('#profileStats').innerHTML = `
    <div class="card"><h3>Rated Recipes</h3><p>${Object.keys(state.ratings).length}</p></div>
    <div class="card"><h3>Pantry Items</h3><p>${state.pantry.length}</p></div>
    <div class="card"><h3>Planned Meals</h3><p>${state.planner.reduce((a,d)=>a+d.items.length,0)}</p></div>
  `;
  const ul = $('#achievements'); ul.innerHTML='';
  state.achievements.forEach(a=>{
    const li = document.createElement('li');
    li.textContent = a; ul.appendChild(li);
  });
}

/* --------------------- Social Share Card ---------------------- */
const canvas = $('#shareCanvas');
const ctx = canvas.getContext('2d');
function drawShareCard(recipeId = RECIPES[0].id){
  const r = RECIPES.find(x=>x.id===recipeId);
  // background
  ctx.fillStyle = '#fff'; ctx.fillRect(0,0,canvas.width,canvas.height);
  // banner
  ctx.fillStyle = '#ff7a59'; ctx.fillRect(0,0,canvas.width,140);
  ctx.fillStyle = '#fff'; ctx.font = 'bold 40px system-ui'; ctx.fillText('Cook Smart', 24, 88);
  // title
  ctx.fillStyle = '#111'; ctx.font = '700 36px system-ui'; wrapText(r.name, 24, 190, 672, 40);
  // stats
  ctx.fillStyle = '#555'; ctx.font = '16px system-ui';
  ctx.fillText(`${r.cuisine} • ${r.time} min • ${r.difficulty}`, 24, 230);
  // ingredients
  ctx.fillStyle = '#111'; ctx.font = 'bold 22px system-ui'; ctx.fillText('Ingredients', 24, 270);
  ctx.font = '16px system-ui'; ctx.fillStyle = '#222';
  const list = r.ingredients.map(i=>`• ${i.qty}${i.unit!=='pc'?' '+i.unit:''} ${i.item}`);
  wrapText(list.join('\n'), 24, 300, 672, 24);
  // footer
  ctx.fillStyle = '#999'; ctx.font = '14px system-ui';
  ctx.fillText('Made with ❤️  — cook-smart.local', 24, 870);
}
function wrapText(text, x, y, maxWidth, lineHeight){
  const lines = text.split('\n'); let yy = y;
  for(const l of lines){
    const words = l.split(' '); let line='';
    for(const w of words){
      const test = line + w + ' ';
      if(ctx.measureText(test).width > maxWidth){
        ctx.fillText(line, x, yy); line = w + ' '; yy += lineHeight;
      } else line = test;
    }
    ctx.fillText(line, x, yy); yy += lineHeight;
  }
}
$('#shareSelect').addEventListener('change', e=> drawShareCard(e.target.value));
$('#downloadCard').addEventListener('click', ()=>{
  const a = document.createElement('a');
  a.download = 'recipe-card.png'; a.href = canvas.toDataURL('image/png'); a.click();
});
$('#nativeShare').addEventListener('click', async ()=>{
  const blob = await new Promise(res=> canvas.toBlob(res));
  const file = new File([blob], 'recipe-card.png', {type:'image/png'});
  if(navigator.share && navigator.canShare?.({files:[file]})){
    await navigator.share({files:[file], title:'My Recipe Card', text:'Cook Smart'});
  } else Toast('Web Share not supported. Use Download instead.');
});

/* --------------------- Settings + Data I/O -------------------- */
$('#settingsUnits').addEventListener('change', e=>{
  state.units = e.target.value; store.set('units', state.units);
  $('#unitsSelect').value = state.units;
  Toast(`Units set to ${state.units.toUpperCase()}`);
  renderSearch($('#searchInput').value);
});
$('#exportAll').addEventListener('click', ()=>{
  const data = {state};
  const a = document.createElement('a');
  a.download = 'cook-smart-data.json';
  a.href = URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
  a.click();
});
$('#importAll').addEventListener('change', async (e)=>{
  const file = e.target.files[0]; if(!file) return;
  const txt = await file.text();
  try{
    const data = JSON.parse(txt);
    Object.assign(state, data.state || {});
    // persist
    store.set('units', state.units);
    store.set('pantry', state.pantry);
    store.set('prefs', state.prefs);
    store.set('ratings', state.ratings);
    store.set('planner', state.planner);
    store.set('achievements', state.achievements);
    Toast('Data imported ✔️'); initAll();
  }catch{ Toast('Invalid file'); }
});
$('#resetAll').addEventListener('click', ()=>{
  if(confirm('Reset all data?')){ localStorage.clear(); location.reload(); }
});
$('#cloudSync').addEventListener('change', (e)=>{
  if(e.target.checked){ Toast('Cloud sync is a stub in this demo. Export JSON to sync manually.'); }
});

$('#locateProduce').addEventListener('click', ()=>{
  if(!navigator.geolocation){ window.open('https://www.google.com/search?q=local+farmers+market','_blank'); return; }
  navigator.geolocation.getCurrentPosition(pos=>{
    const {latitude, longitude} = pos.coords;
    const q = `https://www.google.com/maps/search/farmers+market/@${latitude},${longitude},12z`;
    window.open(q, '_blank');
  }, ()=> window.open('https://www.google.com/search?q=local+farmers+market','_blank'));
});

/* --------------------- Planner I/O ----------------------------- */
$('#clearPlanner').addEventListener('click', ()=>{
  if(confirm('Clear the weekly planner?')){ state.planner = initPlanner(); store.set('planner', state.planner); renderPlanner(); buildGrocery(); calcNutrition(); }
});
$('#exportPlanner').addEventListener('click', ()=>{
  const a = document.createElement('a');
  a.download = 'planner.json';
  a.href = URL.createObjectURL(new Blob([JSON.stringify(state.planner,null,2)],{type:'application/json'}));
  a.click();
});
$('#importPlanner').addEventListener('change', async (e)=>{
  const file = e.target.files[0]; if(!file) return;
  const txt = await file.text();
  try{ state.planner = JSON.parse(txt); store.set('planner',state.planner); renderPlanner(); buildGrocery(); calcNutrition(); }
  catch{ Toast('Invalid planner file'); }
});

/* --------------------- Expiry notifier (in-app) --------------- */
setInterval(()=>{
  const soon = state.pantry.filter(p=>p.expiry && (new Date(p.expiry)-new Date())/86400000 <= 0);
  if(soon.length){ Toast(`Expiring: ${soon.map(x=>x.name).slice(0,3).join(', ')}`); }
}, 60000); // check every minute

/* --------------------- Init ----------------------------------- */
function initAll(){
  renderRecommendations();
  renderSeasonal();
  renderTutorials();
  renderSearch('');
  renderPantry();
  renderCookNow();
  renderPlanner();
  renderChallenges();
  renderProfile();
  drawShareCard($('#shareSelect').value || RECIPES[0].id);
}
initAll();

/* --------------------- Helpers -------------------------------- */
function pick(arr){ return arr[Math.floor(Math.random()*arr.length)]; }
function isSeasonal(r){
  const m = new Date().getMonth(); const s = ['winter','spring','summer','autumn'][(m+1)/3|0];
  return r.seasons.includes(s);
}
