/**
 * @file GoalRush AI — Application Logic
 * @description Single Page Application router, canvas particle FX engine,
 * API client integrations, authentication flow, and event wiring.
 * @module app
 */

/* ---------- Utilities ---------- */
/**
 * QuerySelector shortcut helper.
 * @param {string} sel - CSS Selector.
 * @param {Element|Document} ctx - Context element.
 * @returns {Element|null} Selected element.
 */
const $ = (sel, ctx=document) => ctx.querySelector(sel);

/**
 * QuerySelectorAll shortcut helper.
 * @param {string} sel - CSS Selector.
 * @param {Element|Document} ctx - Context element.
 * @returns {Array<Element>} Array of matched elements.
 */
const $$ = (sel, ctx=document) => [...ctx.querySelectorAll(sel)];

/**
 * Escapes dynamic string values to prevent XSS injection.
 * @param {string} str - Input string.
 * @returns {string} Sanitized string.
 */
const escapeHtml = str => {
  if (typeof str !== 'string') return str;
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#039;');
};

/**
 * Renders a brief notification toast onto the toast stack.
 * @param {string} icon - FontAwesome icon class.
 * @param {string} text - Message text.
 */
function toast(icon, text){
  const el = document.createElement('div');
  el.className = 'toast';
  el.innerHTML = `<i class="fa-solid ${escapeHtml(icon)}"></i><span>${escapeHtml(text)}</span>`;
  $('#toastStack').appendChild(el);
  setTimeout(()=> el.remove(), 3200);
}

/* ---------- Client-side API Cache ---------- */
const CLIENT_CACHE_DURATION = 30000; // 30 seconds cache
let cacheMatchSummary = null;
let cacheMatchSummaryTime = 0;
let cacheDirector = null;
let cacheDirectorTime = 0;
let cacheOptimizeFixtures = null;
let cacheOptimizeFixturesTime = 0;

/* ---------- Particle celebration ---------- */
const fxCanvas = document.getElementById('fxCanvas');
const fxCtx = fxCanvas.getContext('2d');
/**
 * Resizes the particle canvas viewport to fill the browser window.
 */
function resizeFx(){ fxCanvas.width = innerWidth; fxCanvas.height = innerHeight; }
resizeFx(); addEventListener('resize', resizeFx);
let particles = [];
let isFxRunning = false;

/**
 * Triggers a particle explosion burst for celebration FX.
 * @param {number} x - X coordinate.
 * @param {number} y - Y coordinate.
 * @param {Array<string>} colors - Palette of colors to choose from.
 */
function burst(x,y,colors){
  for(let i=0;i<36;i++){
    particles.push({
      x,y,
      vx:(Math.random()-0.5)*9,
      vy:(Math.random()-1.4)*9,
      g:0.25,
      life:60+Math.random()*20,
      color:colors[i%colors.length],
      size:2+Math.random()*3
    });
  }
  if (!isFxRunning) {
    isFxRunning = true;
    requestAnimationFrame(tickFx);
  }
}

/**
 * Ticks the particle simulation frame, rendering updates via requestAnimationFrame.
 */
function tickFx(){
  if (particles.length === 0) {
    isFxRunning = false;
    fxCtx.clearRect(0,0,fxCanvas.width,fxCanvas.height);
    return;
  }
  fxCtx.clearRect(0,0,fxCanvas.width,fxCanvas.height);
  particles.forEach(p=>{
    p.vy += p.g; p.x += p.vx; p.y += p.vy; p.life--;
    fxCtx.globalAlpha = Math.max(p.life/80,0);
    fxCtx.fillStyle = p.color;
    fxCtx.fillRect(p.x,p.y,p.size,p.size);
  });
  particles = particles.filter(p=>p.life>0);
  fxCtx.globalAlpha = 1;
  requestAnimationFrame(tickFx);
}

const CELEBRATION_COLORS = ['#39FF14','#00CFFF','#FFD700','#ffffff'];

/* ---------- Count-up animation ---------- */
/**
 * Drives a smooth count-up animation for all numeric data counters.
 */
function animateCountUps(){
  $$('[data-countup]').forEach(el=>{
    const target = parseInt(el.dataset.countup,10);
    let cur = 0;
    const step = Math.max(1, Math.round(target/50));
    if (el.dataset.intervalId) {
      clearInterval(parseInt(el.dataset.intervalId, 10));
    }
    const iv = setInterval(()=>{
      cur += step;
      if(cur>=target){ cur = target; clearInterval(iv); el.removeAttribute('data-interval-id'); }
      el.textContent = Logic.fmt(cur);
    }, 16);
    el.dataset.intervalId = iv;
  });
}

/* ---------- Routing ---------- */
const routes = ['home','missions','map','match','leaderboard','store','profile','tournaments','director','analytics'];
let chartsInited = false;

/**
 * Single Page App routing navigation handler.
 * @param {string} route - Name of destination view.
 */
function goTo(route){
  if(!routes.includes(route)) return;
  $$('.view').forEach(v=>v.classList.remove('active'));
  $(`#view-${route}`).classList.add('active');
  $$('.nav-item').forEach(n=>{
    const isActive = n.dataset.route===route;
    n.classList.toggle('active', isActive);
    if(isActive) {
      n.setAttribute('aria-current', 'page');
    } else {
      n.removeAttribute('aria-current');
    }
  });
  document.getElementById('viewport').scrollTo({top:0,behavior:'smooth'});
  window.scrollTo({top:0,behavior:'smooth'});

  if(route==='home') animateCountUps();
  if(route==='map') renderMap();
  if(route==='profile') animateXpRing();
  if(route==='analytics') renderCharts();

  if(innerWidth<=960){ $('#sideNav').classList.remove('open'); }
}

$$('.nav-item').forEach(item=>{
  item.addEventListener('click', ()=> goTo(item.dataset.route));
  item.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      goTo(item.dataset.route);
    }
  });
});
$$('[data-route-link]').forEach(btn=>{
  btn.addEventListener('click', ()=> goTo(btn.dataset.routeLink));
});
$('#hamburger').addEventListener('click', ()=> $('#sideNav').classList.toggle('open'));

/* ---------- Countdown timer ---------- */
function tickCountdown(){
  const result = Logic.parseCountdown(DATA.kickoffTarget, Date.now());
  $('#countdown').textContent = result.formatted;
}
setInterval(tickCountdown,1000); tickCountdown();

/* ---------- Live minute / scoreboard drift (demo) ---------- */
let minute = 67;
setInterval(()=>{
  if(minute < 90){ minute++; $('#matchMinute').textContent = minute; }
},15000);

/* =========================================================
   MISSIONS
   ========================================================= */
function missionCard(m, compact=false){
  const timeStr = m.timeLeft>0 ? Logic.fmtTime(m.timeLeft) : '—';
  const completed = m.status==='completed';
  return `
  <div class="mission-card ${completed?'completed':''}" data-id="${escapeHtml(m.id)}" data-cat="${escapeHtml(m.cat)}">
    <div class="mission-top">
      <div class="mission-icon"><i class="fa-solid ${escapeHtml(m.icon)}"></i></div>
      <span class="mission-diff diff-${escapeHtml(m.difficulty)}">${escapeHtml(m.difficulty)}</span>
    </div>
    <div class="mission-title">${escapeHtml(m.title)}</div>
    ${compact? '' : `<div class="mission-ai"><i class="fa-solid fa-sparkles" style="color:var(--electric-blue);margin-right:5px;"></i>${escapeHtml(m.ai)}</div>`}
    <div class="mission-rewards"><span class="xp"><i class="fa-solid fa-bolt"></i> ${m.xp} XP</span><span class="gc"><i class="fa-solid fa-coins"></i> ${m.gc} GC</span></div>
    <div class="mission-progress-track"><div class="mission-progress-fill" style="width:${m.progress}%"></div></div>
    <div class="mission-foot">
      <span class="mission-status-badge status-${escapeHtml(m.status)}">${escapeHtml(m.status.toUpperCase())}</span>
      <span><i class="fa-regular fa-clock"></i> ${escapeHtml(timeStr)}</span>
    </div>
    ${compact? '' : `<button class="mission-cta" ${completed?'disabled':''} data-complete="${escapeHtml(m.id)}">${completed?'Completed':'Mark as Complete'}</button>`}
  </div>`;
}

function renderHomeMissions(){
  const featured = DATA.missions.filter(m=>m.status!=='completed').slice(0,4);
  $('#homeMissions').innerHTML = featured.map(m=>missionCard(m,true)).join('');
}

function renderMissionGrid(filter='all'){
  const list = filter==='all' ? DATA.missions : DATA.missions.filter(m=>m.cat===filter);
  $('#missionGrid').innerHTML = list.map(m=>missionCard(m)).join('');
}

$('#missionFilters')?.addEventListener('click', e=>{
  const chip = e.target.closest('.chip'); if(!chip) return;
  $$('#missionFilters .chip').forEach(c=>{
    c.classList.remove('active');
    c.setAttribute('aria-pressed', 'false');
  });
  chip.classList.add('active');
  chip.setAttribute('aria-pressed', 'true');
  renderMissionGrid(chip.dataset.filter);
});

$('#btnGenerateMission')?.addEventListener('click', async () => {
  const activeChip = $('#missionFilters .chip.active');
  const cat = activeChip ? activeChip.dataset.filter : 'all';
  const btn = $('#btnGenerateMission');
  btn.disabled = true;
  btn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Generating...`;

  try {
    const res = await fetch('/api/generate-mission', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ category: cat })
    });
    if (!res.ok) throw new Error('API failed');
    const mission = await res.json();
    if (Logic.isValidMission(mission)) {
      DATA.missions.unshift(mission);
      renderMissionGrid(cat);
      toast('fa-sparkles', `New AI Mission: "${mission.title}"`);
    } else {
      throw new Error('Invalid mission schema');
    }
  } catch (err) {
    console.error('Failed to generate AI mission, using local fallback:', err);
    const mockMissions = [
      { id: `m_local_${Date.now()}`, title: 'Share transport with a friend', cat: 'eco', icon: 'fa-bus', difficulty: 'Easy', xp: 50, gc: 20, status: 'available', timeLeft: 3600, ai: 'Local Fallback: Carpooling with a friend cuts emissions and matches local crowd patterns.' },
      { id: `m_local_${Date.now()}`, title: 'Visit Concourse B Food Stall', cat: 'crowd', icon: 'fa-door-open', difficulty: 'Easy', xp: 60, gc: 30, status: 'available', timeLeft: 1800, ai: 'Local Fallback: Foot traffic is low in Concourse B. Rerouting prevents main lane bottlenecking.' },
      { id: `m_local_${Date.now()}`, title: 'Cheer along during stadium countdown', cat: 'fan', icon: 'fa-people-group', difficulty: 'Easy', xp: 40, gc: 20, status: 'available', timeLeft: 1200, ai: 'Local Fallback: Interactive countdown coordination builds supporter atmosphere.' }
    ];
    const matched = mockMissions.find(m => cat === 'all' || m.cat === cat) || mockMissions[0];
    DATA.missions.unshift(matched);
    renderMissionGrid(cat);
    toast('fa-sparkles', `Local Fallback Mission: "${matched.title}"`);
  } finally {
    btn.disabled = false;
    btn.innerHTML = `<i class="fa-solid fa-sparkles"></i> Generate with AI`;
  }
});

document.addEventListener('click', e=>{
  const btn = e.target.closest('[data-complete]');
  if(!btn) return;
  const id = btn.dataset.complete;
  const m = DATA.missions.find(x=>x.id===id);
  if(!m || m.status==='completed') return;
  m.status='completed'; m.progress=100;
  const gcTop = $('#topGc'); const xpTop = $('#topXp');
  gcTop.textContent = Logic.fmt(parseInt(gcTop.textContent.replace(/,/g,''))+m.gc);
  xpTop.textContent = Logic.fmt(parseInt(xpTop.textContent.replace(/,/g,''))+m.xp);
  const rect = btn.getBoundingClientRect();
  burst(rect.left+rect.width/2, rect.top, CELEBRATION_COLORS);
  toast('fa-circle-check', `Mission complete! +${m.xp} XP · +${m.gc} GC`);
  renderMissionGrid($('#missionFilters .chip.active')?.dataset.filter || 'all');
  renderHomeMissions();
});

/* =========================================================
   HOME: leaderboard preview, rewards, tournaments
   ========================================================= */
function renderHomeLeaderboard(){
  const top = DATA.leaderboard.slice(0,5);
  $('#homeLeaderboard').innerHTML = top.map(p=>`
    <div class="mini-lb-row">
      <span class="rank">#${p.rank}</span>
      <img src="${p.avatar}" alt="${escapeHtml(p.name)} Avatar">
      <span class="name">${escapeHtml(p.flag)} ${escapeHtml(p.name)}</span>
      <span class="xp">${Logic.fmt(p.xp)} XP</span>
    </div>`).join('');
}
function renderHomeRewards(){
  const feat = DATA.rewards.slice(0,5);
  $('#homeRewards').innerHTML = feat.map(r=>`
    <div class="mini-reward">
      <img src="${r.img}" alt="${escapeHtml(r.title)} Preview">
      <div class="title">${escapeHtml(r.title)}</div>
      <div class="price"><i class="fa-solid fa-coins"></i> ${Logic.fmt(r.price)}</div>
    </div>`).join('');
}
function renderHomeTournaments(){
  $('#homeTournaments').innerHTML = `
    <div class="tournament-row"><span class="t-name"><i class="fa-solid fa-trophy" style="color:var(--gold);margin-right:8px;"></i>Continental Cup — Quarterfinals</span><span class="t-date">Starts in 3 days</span></div>
    <div class="tournament-row"><span class="t-name"><i class="fa-solid fa-trophy" style="color:var(--electric-blue);margin-right:8px;"></i>Derby Night Challenge</span><span class="t-date">Sat, 20:00</span></div>
    <div class="tournament-row"><span class="t-name"><i class="fa-solid fa-trophy" style="color:var(--neon-green);margin-right:8px;"></i>Youth League Finals</span><span class="t-date">Next weekend</span></div>
  `;
}

/* =========================================================
   STADIUM MAP
   ========================================================= */
function renderMap(){
  const svg = $('#stadiumMap');
  if(svg.dataset.rendered) { attachMapEvents(); return; }
  svg.dataset.rendered = '1';

  let html = '';
  // pitch
  html += `<ellipse cx="450" cy="300" rx="270" ry="190" fill="#0d2a17" stroke="#39FF14" stroke-opacity="0.4" stroke-width="2"/>`;
  html += `<ellipse cx="450" cy="300" rx="270" ry="190" fill="none" stroke="#39FF14" stroke-opacity="0.15" stroke-width="18"/>`;
  html += `<line x1="450" y1="110" x2="450" y2="490" stroke="#39FF14" stroke-opacity="0.3"/>`;
  html += `<circle cx="450" cy="300" r="55" fill="none" stroke="#39FF14" stroke-opacity="0.3"/>`;
  // heat blobs
  html += `<g class="layer-heat">
    <ellipse cx="120" cy="70" rx="70" ry="50" fill="#ff3b5c" opacity="0.35"/>
    <ellipse cx="220" cy="190" rx="80" ry="55" fill="#ff3b5c" opacity="0.28"/>
    <ellipse cx="150" cy="500" rx="90" ry="55" fill="#ffb703" opacity="0.22"/>
    <ellipse cx="780" cy="60" rx="60" ry="40" fill="#39FF14" opacity="0.18"/>
    <ellipse cx="750" cy="500" rx="90" ry="55" fill="#39FF14" opacity="0.16"/>
  </g>`;

  DATA.mapZones.forEach(z=>{
    html += `<g class="zone-marker layer-${z.type}" data-id="${z.id}" transform="translate(${z.x},${z.y})">
      <circle class="pulse" r="10" fill="none" stroke="var(--zone-color)" stroke-width="2"/>
      <circle r="9" class="zone-dot" />
      <text x="0" y="-16" text-anchor="middle" font-size="11" fill="#dfe6ee" font-family="var(--font-data)">${z.label}</text>
    </g>`;
  });

  svg.innerHTML = html;

  const colorMap = { gates:'#00CFFF', food:'#FFD700', parking:'#9b7bff', medical:'#00e08a', exits:'#ff8a3d', missions:'#39FF14' };
  $$('.zone-marker', svg).forEach(g=>{
    const type = [...g.classList].find(c=>c.startsWith('layer-')).replace('layer-','');
    const color = colorMap[type] || '#39FF14';
    g.style.setProperty('--zone-color', color);
    $('.zone-dot', g).setAttribute('fill', color);
    $('.pulse', g).setAttribute('stroke', color);
  });

  attachMapEvents();

  $$('#stadiumMap .zone-marker').forEach(g=>{
    g.addEventListener('click', ()=>{
      const z = DATA.mapZones.find(x=>x.id===g.dataset.id);
      $('#zoneInfo').innerHTML = `<strong>${z.label}</strong><br>${z.detail}`;
    });
  });
}
function attachMapEvents(){
  $$('#stadiumMap .zone-marker').forEach(g=> g.style.display='');
}
$$('.legend-toggle input').forEach(input=>{
  input.addEventListener('change', ()=>{
    const layer = input.dataset.layer;
    $$(`.layer-${layer}`).forEach(el=> el.style.display = input.checked ? '' : 'none');
  });
});

/* =========================================================
   MATCH CENTER
   ========================================================= */
function renderMatchStats(){
  $('#matchStats').innerHTML = DATA.matchStats.map(s=>{
    const res = Logic.calculateMatchStatsPercent(s.home, s.away);
    return `<div class="stat-bar-row">
      <div class="labels"><span class="l">${s.home}</span><span>${escapeHtml(s.label)}</span><span class="r">${s.away}</span></div>
      <div class="stat-bar-track"><div class="stat-bar-home" style="width:${res.home}%"></div><div class="stat-bar-away" style="width:${res.away}%"></div></div>
    </div>`;
  }).join('');
}
function renderTimeline(){
  const iconFor = t => t==='goal'?'fa-futbol' : t==='card'?'fa-square' : t==='half'?'fa-mug-saucer' : 'fa-circle-dot';
  $('#matchTimeline').innerHTML = DATA.timeline.map(t=>`
    <div class="timeline-item ${escapeHtml(t.type)}">
      <span class="timeline-min">${t.min}'</span>
      <i class="fa-solid ${iconFor(t.type)}"></i>
      <span>${escapeHtml(t.text)}</span>
    </div>`).join('');
}
async function renderAiSummary(){
  const summaryText = $('#aiSummary');
  const motmCard = $('#motmCard');

  // Check client-side cache first
  if (cacheMatchSummary && (Date.now() - cacheMatchSummaryTime < CLIENT_CACHE_DURATION)) {
    summaryText.textContent = cacheMatchSummary.summary;
    motmCard.innerHTML = `
      <img src="https://api.dicebear.com/7.x/bottts-neutral/svg?seed=${escapeHtml(cacheMatchSummary.motm.seed)}&backgroundColor=39FF14" style="width:50px;height:50px;border-radius:12px;" alt="Player Avatar">
      <div><div style="font-weight:700;font-size:14px;">Predicted Player of the Match</div><div style="font-size:12px;color:#9aa3af;">${escapeHtml(cacheMatchSummary.motm.name)} — ${escapeHtml(cacheMatchSummary.motm.stats)}</div></div>`;
    return;
  }
  
  try {
    const res = await fetch('/api/match-summary');
    if (!res.ok) throw new Error('API failed');
    const data = await res.json();
    
    // Store in cache
    cacheMatchSummary = data;
    cacheMatchSummaryTime = Date.now();
    
    summaryText.textContent = data.summary;
    motmCard.innerHTML = `
      <img src="https://api.dicebear.com/7.x/bottts-neutral/svg?seed=${escapeHtml(data.motm.seed)}&backgroundColor=39FF14" style="width:50px;height:50px;border-radius:12px;" alt="Player Avatar">
      <div><div style="font-weight:700;font-size:14px;">Predicted Player of the Match</div><div style="font-size:12px;color:#9aa3af;">${escapeHtml(data.motm.name)} — ${escapeHtml(data.motm.stats)}</div></div>`;
  } catch (err) {
    console.error('Failed to fetch match summary, using fallback:', err);
    summaryText.textContent = "Royal FC have controlled possession for most of the second half, with their high press forcing three turnovers in Atlas United's defensive third. The equalizer from Atlas United came against the run of play, but Royal FC's immediate response suggests strong mental resilience. Expect continued pressure down the left flank where Atlas United's fullback has been caught upfield twice in five minutes.";
    motmCard.innerHTML = `
      <img src="https://api.dicebear.com/7.x/bottts-neutral/svg?seed=Player9&backgroundColor=39FF14" style="width:50px;height:50px;border-radius:12px;" alt="Player Avatar">
      <div><div style="font-weight:700;font-size:14px;">Predicted Player of the Match</div><div style="font-size:12px;color:#9aa3af;">Royal FC #9 — 2 goals, 4 key passes, 87% pass accuracy</div></div>`;
  }
}

/* =========================================================
   LEADERBOARD
   ========================================================= */
function renderLeaderboard(mode='global'){
  let list = [...DATA.leaderboard];
  if(mode==='daily') list = list.map(p=>({...p,xp:Math.round(p.xp*0.06)})).sort((a,b)=>b.xp-a.xp);
  if(mode==='weekly') list = list.map(p=>({...p,xp:Math.round(p.xp*0.22)})).sort((a,b)=>b.xp-a.xp);
  if(mode==='eco') list = [...list].sort(()=>Math.random()-0.4);
  if(mode==='cheer') list = [...list].sort(()=>Math.random()-0.4);
  if(mode==='friends') list = list.slice(0,8);

  $('#leaderboardTable').innerHTML = list.slice(0,25).map((p,i)=>{
    const rank = i+1;
    const cls = rank===1?'top1':rank===2?'top2':rank===3?'top3':'';
    const trendIcon = p.trend==='up' ? '<i class="fa-solid fa-caret-up trend-up"></i>' : p.trend==='down' ? '<i class="fa-solid fa-caret-down trend-down"></i>' : '<i class="fa-solid fa-minus trend-flat"></i>';
    return `<div class="lb-row ${cls}">
      <span class="rank">${rank<=3? '<i class="fa-solid fa-trophy"></i>':'#'+rank}</span>
      <img src="${p.avatar}" alt="${escapeHtml(p.name)} Avatar">
      <span class="name">${escapeHtml(p.flag)} ${escapeHtml(p.name)}</span>
      <span class="xp">${Logic.fmt(Math.round(p.xp))} XP</span>
      <span class="trend">${trendIcon}</span>
    </div>`;
  }).join('');
}
$('#lbFilters')?.addEventListener('click', e=>{
  const chip = e.target.closest('.chip'); if(!chip) return;
  $$('#lbFilters .chip').forEach(c=>{
    c.classList.remove('active');
    c.setAttribute('aria-pressed', 'false');
  });
  chip.classList.add('active');
  chip.setAttribute('aria-pressed', 'true');
  renderLeaderboard(chip.dataset.lb);
});

/* =========================================================
   REWARDS STORE
   ========================================================= */
function storeCard(r){
  return `<div class="store-card" data-cat="${escapeHtml(r.cat)}">
    ${r.discount? `<span class="store-discount">-${escapeHtml(r.discount)}</span>`:''}
    <img src="${r.img}" alt="${escapeHtml(r.title)} Preview">
    <div class="store-title">${escapeHtml(r.title)}</div>
    <div class="store-price"><i class="fa-solid fa-coins"></i>${Logic.fmt(r.price)}</div>
    <button class="store-buy" data-redeem="${escapeHtml(r.id)}">Redeem</button>
  </div>`;
}
function renderStore(cat='all'){
  const list = cat==='all' ? DATA.rewards : DATA.rewards.filter(r=>r.cat===cat);
  $('#storeGrid').innerHTML = list.map(storeCard).join('');
}
$('#storeFilters')?.addEventListener('click', e=>{
  const chip = e.target.closest('.chip'); if(!chip) return;
  $$('#storeFilters .chip').forEach(c=>{
    c.classList.remove('active');
    c.setAttribute('aria-pressed', 'false');
  });
  chip.classList.add('active');
  chip.setAttribute('aria-pressed', 'true');
  renderStore(chip.dataset.cat);
});
document.addEventListener('click', e=>{
  const btn = e.target.closest('[data-redeem]');
  if(!btn) return;
  const r = DATA.rewards.find(x=>x.id===btn.dataset.redeem);
  const gcTop = $('#topGc');
  const bal = parseInt(gcTop.textContent.replace(/,/g,''));
  const newBal = Logic.calculateNewBalance(bal, r.price);
  if(newBal === null){ toast('fa-triangle-exclamation', `Not enough GoalCredits for ${r.title}`); return; }
  gcTop.textContent = Logic.fmt(newBal);
  const rect = btn.getBoundingClientRect();
  burst(rect.left+rect.width/2, rect.top, ['#FFD700','#ffffff','#39FF14']);
  toast('fa-gift', `Redeemed: ${r.title}`);
});

/* =========================================================
   PROFILE
   ========================================================= */
function renderBadges(){
  const tierClass = { gold:'gold', green:'green', blue:'blue' };
  $('#badgeGrid').innerHTML = DATA.badges.map(b=>`
    <div class="badge ${b.earned?'':'locked'}">
      <div class="badge-icon ${tierClass[b.tier]}"><i class="fa-solid ${escapeHtml(b.icon)}"></i></div>
      <div class="badge-name">${escapeHtml(b.name)}</div>
    </div>`).join('');
}
function renderMissionHistory(){
  $('#missionHistory').innerHTML = DATA.missionHistory.map(h=>`
    <div class="history-row">
      <div><div class="title">${escapeHtml(h.title)}</div><div class="time">${escapeHtml(h.time)}</div></div>
      <div class="history-reward"><span class="xp">+${Logic.fmt(h.xp)} XP</span><span class="gc">+${Logic.fmt(h.gc)} GC</span></div>
    </div>`).join('');
}
function animateXpRing(){
  const circumference = 2*Math.PI*52;
  const pct = Logic.calculateXpPercent(4280, 5000) / 100;
  const ring = $('#ringFill');
  ring.style.strokeDasharray = circumference;
  requestAnimationFrame(()=>{ ring.style.strokeDashoffset = circumference*(1-pct); });
}

/* =========================================================
   TOURNAMENTS
   ========================================================= */
function renderBracket(){
  const b = DATA.bracket;
  const col = (title, matches, isFinal=false) => `
    <div class="bracket-col">
      <div class="bracket-col-title">${title}</div>
      ${matches.map(m=>{
        if(isFinal) return `<div class="bracket-match"><div class="b-row">${m[0]}</div><div class="b-row">${m[1]}</div></div>`;
        const [t1,s1,t2,s2] = m;
        const w1 = parseFloat(s1) > parseFloat(s2);
        return `<div class="bracket-match">
          <div class="b-row ${w1?'winner':''}"><span>${t1}</span><span>${s1}</span></div>
          <div class="b-row ${!w1?'winner':''}"><span>${t2}</span><span>${s2}</span></div>
        </div>`;
      }).join('')}
    </div>`;
  $('#bracket').innerHTML =
    col('Round of 8', b.round1) +
    col('Semifinals', b.semis) +
    col('Final', [b.final], true);
}
function renderLeagueTable(){
  $('#leagueTable').innerHTML = `
    <table class="league-table">
      <thead><tr><th scope="col">#</th><th scope="col">Team</th><th scope="col">P</th><th scope="col">W</th><th scope="col">D</th><th scope="col">L</th><th scope="col">GD</th><th scope="col">Pts</th></tr></thead>
      <tbody>
        ${DATA.leagueTable.map(t=>`<tr><td>${t.pos}</td><td>${escapeHtml(t.team)}</td><td>${t.p}</td><td>${t.w}</td><td>${t.d}</td><td>${t.l}</td><td>${t.gd>0?'+':''}${t.gd}</td><td>${t.pts}</td></tr>`).join('')}
      </tbody>
    </table>`;
}

function renderOptimizedFixturesList(fixtures) {
  const container = $('#optimizedFixtures');
  if (!container) return;
  container.innerHTML = fixtures.map(f => `
    <div class="fixture-opt-card">
      <div class="fixture-header">
        <span class="fixture-match-name">${escapeHtml(f.match)}</span>
        <div class="fixture-times">
          <span class="fixture-time-orig">${escapeHtml(f.originalTime)}</span>
          <i class="fa-solid fa-arrow-right-long" style="color: var(--neon-green);"></i>
          <span class="fixture-time-opt">${escapeHtml(f.optimizedTime)}</span>
        </div>
      </div>
      <div class="fixture-details">
        <div class="fixture-rest">Rest: <strong>${escapeHtml(f.restDays)}</strong></div>
      </div>
      <div class="fixture-rationale">
        <i class="fa-solid fa-sparkles" style="color: var(--neon-green); margin-right: 6px;"></i>
        <span>${escapeHtml(f.rationale)}</span>
      </div>
    </div>
  `).join('');
}

async function handleOptimizeFixtures() {
  const btn = $('#btnOptimizeFixtures');
  if (!btn) return;
  btn.disabled = true;
  btn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Optimizing...`;

  if (cacheOptimizeFixtures && (Date.now() - cacheOptimizeFixturesTime < CLIENT_CACHE_DURATION)) {
    renderOptimizedFixturesList(cacheOptimizeFixtures);
    btn.disabled = false;
    btn.innerHTML = `<i class="fa-solid fa-sparkles"></i> Optimize Fixtures`;
    toast('fa-sparkles', 'Loaded optimized fixtures from cache.');
    return;
  }

  try {
    const res = await fetch('/api/optimize-fixtures');
    if (!res.ok) throw new Error('API failed');
    const fixtures = await res.json();
    cacheOptimizeFixtures = fixtures;
    cacheOptimizeFixturesTime = Date.now();
    renderOptimizedFixturesList(fixtures);
    toast('fa-sparkles', 'AI Tournament Fixtures Optimized!');
  } catch (err) {
    console.error('Failed to optimize fixtures, using local fallback:', err);
    const fallbacks = [
      { match: 'Royal FC vs Desert Hawks', originalTime: 'Sat 14:00', optimizedTime: 'Sat 19:30', restDays: '6 days / 5 days', rationale: '[Local Fallback] Rescheduled to Saturday evening to allow road closures from the morning Marathon to clear.' },
      { match: 'Atlas United vs Iron Bulls', originalTime: 'Sat 17:00', optimizedTime: 'Sun 14:00', restDays: '5 days / 5 days', rationale: '[Local Fallback] Moved to Sunday afternoon to balance public transit load and avoid back-to-back stadium crowds.' },
      { match: 'Sunrise SC vs Vega Rovers', originalTime: 'Sun 15:00', optimizedTime: 'Sun 17:30', restDays: '5 days / 6 days', rationale: '[Local Fallback] Slotted for Sunday evening to maximize broadcast viewership window without conflicting with local transit peak.' },
      { match: 'Coastal Kings vs Northgate FC', originalTime: 'Sun 18:00', optimizedTime: 'Mon 19:45', restDays: '6 days / 5 days', rationale: '[Local Fallback] Assigned to Monday Night Football to provide maximum recovery time for Northgate FC after their travel leg.' }
    ];
    renderOptimizedFixturesList(fallbacks);
    toast('fa-sparkles', 'Fixtures optimized with local rule engine.');
  } finally {
    btn.disabled = false;
    btn.innerHTML = `<i class="fa-solid fa-sparkles"></i> Optimize Fixtures`;
  }
}

/* =========================================================
   AI DIRECTOR
   ========================================================= */
async function renderDirector(){
  const kpisContainer = $('#directorKpis');
  const recsContainer = $('#directorRecs');
  
  kpisContainer.innerHTML = DATA.directorKpis.map(k=>`
    <div class="glass-panel kpi-card">
      <i class="fa-solid ${escapeHtml(k.icon)}"></i>
      <div class="kpi-value">${escapeHtml(k.value)}</div>
      <div class="kpi-label">${escapeHtml(k.label)}</div>
      <div class="kpi-trend ${escapeHtml(k.tone)}">${escapeHtml(k.trend)}</div>
    </div>`).join('');

  // Check client-side cache first
  if (cacheDirector && (Date.now() - cacheDirectorTime < CLIENT_CACHE_DURATION)) {
    recsContainer.innerHTML = cacheDirector.map(r=>`
      <div class="rec-row ${escapeHtml(r.tone)}">
        <i class="fa-solid ${escapeHtml(r.icon)}"></i>
        <div class="rec-text">${escapeHtml(r.text)}</div>
        <div class="rec-impact">${escapeHtml(r.impact)}</div>
      </div>`).join('');
    return;
  }

  try {
    const res = await fetch('/api/director-recommendations');
    if (!res.ok) throw new Error('API failed');
    const recs = await res.json();

    // Store in cache
    cacheDirector = recs;
    cacheDirectorTime = Date.now();

    recsContainer.innerHTML = recs.map(r=>`
      <div class="rec-row ${escapeHtml(r.tone)}">
        <i class="fa-solid ${escapeHtml(r.icon)}"></i>
        <div class="rec-text">${escapeHtml(r.text)}</div>
        <div class="rec-impact">${escapeHtml(r.impact)}</div>
      </div>`).join('');
  } catch (err) {
    console.error('Failed to fetch director recommendations, using fallback:', err);
    recsContainer.innerHTML = DATA.directorRecs.map(r=>`
      <div class="rec-row ${escapeHtml(r.tone)}">
        <i class="fa-solid ${escapeHtml(r.icon)}"></i>
        <div class="rec-text">${escapeHtml(r.text)}</div>
        <div class="rec-impact">${escapeHtml(r.impact)}</div>
      </div>`).join('');
  }
}

/* =========================================================
   ANALYTICS (Chart.js)
   ========================================================= */
function chartDefaults(){
  Chart.defaults.color = '#9aa3af';
  Chart.defaults.font.family = "'Inter', sans-serif";
  Chart.defaults.borderColor = 'rgba(255,255,255,0.06)';
}
function renderCharts(){
  if(chartsInited) return;
  chartsInited = true;
  chartDefaults();
  const cd = DATA.chartData;

  new Chart($('#chartGc'), {
    type:'line',
    data:{ labels:cd.gc.labels, datasets:[{ label:'GoalCredits', data:cd.gc.values, borderColor:'#FFD700', backgroundColor:'rgba(255,215,0,0.12)', fill:true, tension:.4, pointRadius:3 }]},
    options:{ plugins:{legend:{display:false}}, scales:{y:{grid:{color:'rgba(255,255,255,0.05)'}},x:{grid:{display:false}}} }
  });

  new Chart($('#chartCrowd'), {
    type:'bar',
    data:{ labels:cd.crowd.labels, datasets:[{ label:'Crowd Density %', data:cd.crowd.values, backgroundColor:'#00CFFF' }]},
    options:{ plugins:{legend:{display:false}}, scales:{y:{grid:{color:'rgba(255,255,255,0.05)'}},x:{grid:{display:false}}} }
  });

  new Chart($('#chartMissions'), {
    type:'doughnut',
    data:{ labels:cd.missions.labels, datasets:[{ data:cd.missions.values, backgroundColor:['#39FF14','#00CFFF','#FFD700','#ff3b5c'] }]},
    options:{ plugins:{legend:{position:'bottom', labels:{boxWidth:10}}} }
  });

  new Chart($('#chartEco'), {
    type:'line',
    data:{ labels:cd.eco.labels, datasets:[
      { label:'CO₂ Saved (kg)', data:cd.eco.co2, borderColor:'#39FF14', backgroundColor:'rgba(57,255,20,0.1)', fill:true, tension:.4 },
      { label:'Waste Recycled (kg)', data:cd.eco.waste, borderColor:'#00CFFF', backgroundColor:'rgba(0,207,255,0.1)', fill:true, tension:.4 },
    ]},
    options:{ plugins:{legend:{position:'bottom'}}, scales:{y:{grid:{color:'rgba(255,255,255,0.05)'}},x:{grid:{display:false}}} }
  });
}

/* =========================================================
   AI FAN ASSISTANT
   ========================================================= */
const assistantPanel = $('#assistantPanel');
const launcher = $('#assistantLauncher');
const closeBtn = $('#assistantClose');

launcher.addEventListener('click', ()=>{
  assistantPanel.classList.add('open');
  assistantPanel.removeAttribute('inert');
  assistantPanel.setAttribute('aria-hidden', 'false');
  launcher.setAttribute('aria-expanded', 'true');
  
  if(!assistantPanel.dataset.inited){
    assistantPanel.dataset.inited='1';
    addMsg('bot', "Hi! I'm your AI Fan Assistant. Ask me about seats, queues, missions, parking or the match schedule.");
    renderSuggestions();
  }
  setTimeout(()=> closeBtn.focus(), 100);
});

function closeAssistant() {
  assistantPanel.classList.remove('open');
  assistantPanel.setAttribute('inert', '');
  assistantPanel.setAttribute('aria-hidden', 'true');
  launcher.setAttribute('aria-expanded', 'false');
  launcher.focus();
}

closeBtn.addEventListener('click', closeAssistant);

document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && assistantPanel.classList.contains('open')) {
    closeAssistant();
  }
});

function renderSuggestions(){
  $('#assistantSuggestions').innerHTML = DATA.assistantSuggestions.map(s=>`<button class="sugg-chip">${escapeHtml(s)}</button>`).join('');
}
$('#assistantSuggestions').addEventListener('click', e=>{
  const chip = e.target.closest('.sugg-chip'); if(!chip) return;
  handleAssistantQuery(chip.textContent);
});

function addMsg(role, text){
  const el = document.createElement('div');
  el.className = `msg ${escapeHtml(role)}`;
  el.textContent = text;
  $('#assistantMessages').appendChild(el);
  $('#assistantMessages').scrollTop = $('#assistantMessages').scrollHeight;
}

function answerFor(q){
  const t = q.toLowerCase();
  if(t.includes('seat')) return "Your seat is Section 114, Row F, Seat 22 — accessible via Gate D, which currently has the shortest queue.";
  if(t.includes('park')) return "Parking Zone B is your best bet right now: 58% occupied with 140 spaces free, about 3 minutes from your gate.";
  if(t.includes('queue') || t.includes('food')) return "Food Court C has the shortest wait right now at under 3 minutes, versus 14 minutes at Food Court A.";
  if(t.includes('mission')) return "You have 4 active missions available now, including 'Visit Food Court C' (+60 XP) and 'Recycle one plastic bottle' (+50 XP). Check the Missions tab for the full list.";
  if(t.includes('credit') || t.includes('balance')) return `Your current GoalCredits balance is ${$('#topGc').textContent} GC, and you have ${$('#topXp').textContent} XP this season.`;
  if(t.includes('schedule') || t.includes('match')) return "Next up: Royal FC vs Atlas United (live now, 67'). The next home fixture is the Continental Cup quarterfinal in 3 days.";
  if(t.includes('emergency') || t.includes('exit')) return "Your nearest emergency exit is Exit W1, roughly 40 meters from Section 114. Both nearby exits are currently clear.";
  return "I can help with seats, parking, queues, missions, GoalCredits, and match schedule — try asking about one of those!";
}

async function handleAssistantQuery(q){
  addMsg('user', q);
  
  const loader = document.createElement('div');
  loader.className = 'msg bot loading';
  loader.innerHTML = `<i class="fa-solid fa-ellipsis fa-bounce"></i>`;
  $('#assistantMessages').appendChild(loader);
  $('#assistantMessages').scrollTop = $('#assistantMessages').scrollHeight;

  try {
    const res = await fetch('/api/fan-assistant', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: q })
    });
    loader.remove();
    if (!res.ok) throw new Error('API failed');
    const data = await res.json();
    addMsg('bot', data.response);
  } catch (err) {
    console.error('AI assistant API failed, using fallback:', err);
    loader.remove();
    addMsg('bot', answerFor(q));
  }
}

$('#assistantForm').addEventListener('submit', e=>{
  e.preventDefault();
  const input = $('#assistantInput');
  const val = input.value.trim();
  if(!val) return;
  handleAssistantQuery(val);
  input.value='';
});

/* =========================================================
   AUTHENTICATION SYSTEM
   ========================================================= */

function updateUserData(email) {
  const prefix = email.split('@')[0];
  const name = prefix.charAt(0).toUpperCase() + prefix.slice(1);
  const avatarUrl = `https://api.dicebear.com/7.x/bottts-neutral/svg?seed=${encodeURIComponent(prefix)}&backgroundColor=0a0a0a`;

  // Update navbar/top-bar elements
  const topAvatar = $('#topAvatar');
  if (topAvatar) topAvatar.src = avatarUrl;

  // Update profile tab elements
  const profileAvatar = $('#profileAvatar');
  if (profileAvatar) profileAvatar.src = avatarUrl;

  const profileName = $('#profileName');
  if (profileName) {
    profileName.innerHTML = `${escapeHtml(name)} <span class="rank-tag">Diamond III</span>`;
  }
}

function handleLogin(email) {
  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
  const errorEl = $('#loginEmailError');
  
  if (!emailRegex.test(email)) {
    errorEl.textContent = 'Please enter a valid email address.';
    return false;
  }
  
  errorEl.textContent = '';
  localStorage.setItem('userEmail', email);
  updateUserData(email);
  
  document.body.classList.remove('logged-out');
  document.body.classList.add('logged-in');
  
  toast('fa-circle-check', `Welcome back, ${email.split('@')[0]}!`);
  burst(innerWidth / 2, innerHeight * 0.3, CELEBRATION_COLORS);
  return true;
}

function handleLogout() {
  localStorage.removeItem('userEmail');
  document.body.classList.remove('logged-in');
  document.body.classList.add('logged-out');
  
  // Clear input field
  const loginEmail = $('#loginEmail');
  if (loginEmail) loginEmail.value = '';
  
  toast('fa-right-from-bracket', 'Logged out successfully.');
}

// Wire up login form
$('#loginForm').addEventListener('submit', e => {
  e.preventDefault();
  const emailVal = $('#loginEmail').value.trim();
  handleLogin(emailVal);
});

// Wire up logout button
$('#logoutBtn').addEventListener('click', () => {
  handleLogout();
});

// Wire up optimize fixtures button
$('#btnOptimizeFixtures')?.addEventListener('click', () => {
  handleOptimizeFixtures();
});

/* =========================================================
   INIT
   ========================================================= */
function init(){
  // Check auth session
  const storedEmail = localStorage.getItem('userEmail');
  if (storedEmail) {
    updateUserData(storedEmail);
    document.body.classList.remove('logged-out');
    document.body.classList.add('logged-in');
  } else {
    document.body.classList.remove('logged-in');
    document.body.classList.add('logged-out');
  }

  renderHomeMissions();
  renderHomeLeaderboard();
  renderHomeRewards();
  renderHomeTournaments();
  renderMissionGrid();
  renderMatchStats();
  renderTimeline();
  renderAiSummary();
  renderLeaderboard();
  renderStore();
  renderBadges();
  renderMissionHistory();
  renderBracket();
  renderLeagueTable();
  renderDirector();
  animateCountUps();

  // little "goal celebration" easter egg on load (only if already logged in)
  if (storedEmail) {
    setTimeout(()=>{
      toast('fa-futbol', 'GOAL! Royal FC 2 - 1 Atlas United');
      burst(innerWidth/2, innerHeight*0.3, CELEBRATION_COLORS);
    }, 1200);
  }
}
document.addEventListener('DOMContentLoaded', init);
