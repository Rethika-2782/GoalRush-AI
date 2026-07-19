/* eslint-disable no-unused-vars */
/* =========================================================
   GoalRush AI — Mock Data Layer
   In production this data is served by the FastAPI/Node
   backend and generated live by the AI Mission Engine
   (see README → Architecture). Here it is stubbed so the
   full interface can be explored offline.
   ========================================================= */

const DATA = {

  kickoffTarget: Date.now() + 1000 * 60 * 42, // demo countdown

  missions: [
    { id:'m1', title:'Use Gate D instead of Gate A', cat:'crowd', icon:'fa-door-open', difficulty:'Easy', xp:80, gc:40, progress:100, status:'completed', timeLeft:0, ai:'Gate A queue is 82% over capacity. Rerouting 200 fans to Gate D cuts wait time by ~9 minutes.' },
    { id:'m2', title:'Recycle one plastic bottle', cat:'eco', icon:'fa-recycle', difficulty:'Easy', xp:50, gc:25, progress:60, status:'active', timeLeft:1800, ai:'Waste bins in Section 114 are 71% full. Every recycled bottle reduces overflow risk before half-time.' },
    { id:'m3', title:'Predict the next goal scorer', cat:'fan', icon:'fa-crystal-ball', difficulty:'Medium', xp:120, gc:60, progress:0, status:'available', timeLeft:900, ai:'Live win-probability model favors Royal FC #9 based on current xG and positioning.' },
    { id:'m4', title:'Find hidden AR collectible in Concourse B', cat:'fan', icon:'fa-gem', difficulty:'Medium', xp:100, gc:75, progress:30, status:'active', timeLeft:2400, ai:'Concourse B foot traffic is low — this mission balances crowd distribution while rewarding exploration.' },
    { id:'m5', title:'Visit Nike Sponsor Zone', cat:'sponsor', icon:'fa-tag', difficulty:'Easy', xp:60, gc:90, progress:0, status:'available', timeLeft:5400, ai:'Sponsor zone engagement is 12% below target for this fixture.' },
    { id:'m6', title:'Report a maintenance issue', cat:'crowd', icon:'fa-triangle-exclamation', difficulty:'Easy', xp:70, gc:35, progress:0, status:'available', timeLeft:7200, ai:'Crowdsourced reports resolve facility issues 4x faster than manual inspection rounds.' },
    { id:'m7', title:'Complete the cheering challenge', cat:'fan', icon:'fa-people-group', difficulty:'Hard', xp:150, gc:80, progress:0, status:'available', timeLeft:600, ai:'Crowd noise analytics show Section 114 is quieter than average — a coordinated cheer boosts atmosphere score.' },
    { id:'m8', title:'Walk to Parking Zone B', cat:'crowd', icon:'fa-square-parking', difficulty:'Easy', xp:40, gc:20, progress:0, status:'available', timeLeft:3600, ai:'Zone A parking is at 96% occupancy. Zone B has 140 free spaces within 3 minutes walk.' },
    { id:'m9', title:'Take eco-friendly transport home', cat:'eco', icon:'fa-bus', difficulty:'Medium', xp:90, gc:70, progress:0, status:'available', timeLeft:10800, ai:'Post-match transport modeling predicts a 22% emissions reduction if 500 fans opt for shuttle over private car.' },
    { id:'m10', title:'Scan QR at Coca-Cola Zone', cat:'sponsor', icon:'fa-qrcode', difficulty:'Easy', xp:50, gc:65, progress:0, status:'available', timeLeft:5400, ai:'Sponsor activation mission — unlocks a mini-game with bonus GoalCredits.' },
    { id:'m11', title:'Visit Food Court C', cat:'crowd', icon:'fa-burger', difficulty:'Easy', xp:60, gc:30, progress:0, status:'available', timeLeft:1200, ai:'Food Court A queue time is 14 minutes; Food Court C is under 3 minutes right now.' },
    { id:'m12', title:'Rate your matchday experience', cat:'fan', icon:'fa-star', difficulty:'Easy', xp:30, gc:15, progress:0, status:'available', timeLeft:14400, ai:'Feedback trains the AI Stadium Director model for the next fixture.' },
  ],

  rewards: [
    { id:'r1', cat:'food', title:'20% Off Food Court C', price:150, discount:'20%', icon:'fa-burger', img:'https://api.dicebear.com/7.x/icons/svg?icon=fastFood&backgroundColor=39FF14' },
    { id:'r2', cat:'merch', title:'Royal FC Home Jersey', price:4200, discount:'15%', icon:'fa-shirt', img:'https://api.dicebear.com/7.x/icons/svg?icon=shirt&backgroundColor=00CFFF' },
    { id:'r3', cat:'seat', title:'Premium Seat Upgrade', price:6800, discount:null, icon:'fa-chair', img:'https://api.dicebear.com/7.x/icons/svg?icon=chair&backgroundColor=FFD700' },
    { id:'r4', cat:'vip', title:'VIP Lounge Access (1 Match)', price:9500, discount:null, icon:'fa-champagne-glasses', img:'https://api.dicebear.com/7.x/icons/svg?icon=vip&backgroundColor=39FF14' },
    { id:'r5', cat:'digital', title:'Exclusive Match Wallpaper Pack', price:300, discount:null, icon:'fa-image', img:'https://api.dicebear.com/7.x/icons/svg?icon=image&backgroundColor=00CFFF' },
    { id:'r6', cat:'food', title:'Free Drink Voucher', price:220, discount:null, icon:'fa-mug-hot', img:'https://api.dicebear.com/7.x/icons/svg?icon=drink&backgroundColor=FFD700' },
    { id:'r7', cat:'merch', title:'Signed Memorabilia (Demo)', price:15000, discount:null, icon:'fa-pen-nib', img:'https://api.dicebear.com/7.x/icons/svg?icon=pen&backgroundColor=39FF14' },
    { id:'r8', cat:'seat', title:'Fast-Track Entry Pass', price:900, discount:'10%', icon:'fa-bolt', img:'https://api.dicebear.com/7.x/icons/svg?icon=bolt&backgroundColor=00CFFF' },
    { id:'r9', cat:'vip', title:'Parking Zone A Upgrade', price:1200, discount:null, icon:'fa-square-parking', img:'https://api.dicebear.com/7.x/icons/svg?icon=parking&backgroundColor=FFD700' },
    { id:'r10', cat:'digital', title:'Animated Team Badge Frame', price:450, discount:null, icon:'fa-crown', img:'https://api.dicebear.com/7.x/icons/svg?icon=crown&backgroundColor=39FF14' },
    { id:'r11', cat:'merch', title:'Exclusive Sponsor Coupon Bundle', price:600, discount:'30%', icon:'fa-ticket', img:'https://api.dicebear.com/7.x/icons/svg?icon=ticket&backgroundColor=00CFFF' },
    { id:'r12', cat:'seat', title:'Future Match Ticket Discount', price:2500, discount:'25%', icon:'fa-ticket-simple', img:'https://api.dicebear.com/7.x/icons/svg?icon=ticket2&backgroundColor=FFD700' },
  ],

  leaderboard: (() => {
    const names = ['RushFan_27','GoalGhost','TifoQueen','NorthStandNine','EcoStriker','KopKid_88','AtlasArmy','PenaltyProwl','CrowdCommander','VIPViper','WingWizard','BackPostBella','TerraceTitan','SubZeroSaint','FlareFox','GateKeeperG','MatchdayMia','OffsideOscar','CornerKingC','RedCardRex','GoldenBootGia','StadiumSage','FanZoneFinn','PitchsidePia','TicketTornado'];
    const flags = ['🇮🇳','🇬🇧','🇧🇷','🇩🇪','🇪🇸','🇫🇷','🇦🇷','🇳🇬','🇯🇵','🇺🇸','🇮🇹','🇵🇹'];
    return names.map((n,i)=>({
      rank:i+1, name:n, flag:flags[i%flags.length],
      xp: 18450 - i*612 + (Math.random()*80|0),
      avatar:`https://api.dicebear.com/7.x/bottts-neutral/svg?seed=${n}`,
      trend: i%3===0?'up':(i%5===0?'down':'flat')
    }));
  })(),

  badges: [
    { name:'Stadium Legend', icon:'fa-landmark', tier:'gold', earned:true },
    { name:'Eco Hero', icon:'fa-leaf', tier:'green', earned:true },
    { name:'Crowd Master', icon:'fa-people-group', tier:'blue', earned:true },
    { name:'Mission Hunter', icon:'fa-bullseye', tier:'gold', earned:true },
    { name:'Queue Buster', icon:'fa-person-walking-arrow-right', tier:'blue', earned:true },
    { name:'Parking Pro', icon:'fa-square-parking', tier:'green', earned:false },
    { name:'Fair Play Hero', icon:'fa-handshake', tier:'blue', earned:true },
    { name:'Ultimate Fan', icon:'fa-fire', tier:'gold', earned:false },
    { name:'Gold Supporter', icon:'fa-medal', tier:'gold', earned:true },
    { name:'Champion', icon:'fa-trophy', tier:'gold', earned:false },
  ],

  missionHistory: [
    { title:'Used Gate D instead of Gate A', xp:80, gc:40, time:'12 min ago' },
    { title:'Visited Sponsor Zone', xp:60, gc:90, time:'28 min ago' },
    { title:'Recycled a bottle in Section 114', xp:50, gc:25, time:'41 min ago' },
    { title:'Rated pre-match experience', xp:30, gc:15, time:'1 hr ago' },
    { title:'Predicted correct goal scorer', xp:120, gc:60, time:'Last match' },
  ],

  matchStats: [
    { label:'Possession', home:58, away:42 },
    { label:'Shots', home:14, away:9 },
    { label:'Shots on Target', home:7, away:3 },
    { label:'Corners', home:6, away:4 },
    { label:'Fouls', home:8, away:11 },
  ],

  timeline: [
    { min:12, type:'goal', text:'Royal FC #9 scores from a rebound.' },
    { min:34, type:'card', text:'Yellow card — Atlas United #6.' },
    { min:45, type:'half', text:'Half-time. 1-0 Royal FC.' },
    { min:58, type:'goal', text:'Atlas United #11 equalizes with a header.' },
    { min:63, type:'goal', text:'Royal FC #9 restores the lead. Brace!' },
    { min:67, type:'live', text:'Match in progress — 67th minute.' },
  ],

  bracket: {
    round1: [
      ['Royal FC','2','Desert Hawks','1'],
      ['Atlas United','3','Iron Bulls','2'],
      ['Coastal Kings','0','Northgate FC','0 (4p)'],
      ['Sunrise SC','1','Vega Rovers','2'],
    ],
    semis: [
      ['Royal FC','TBD'],
      ['Vega Rovers','TBD'],
    ],
    final: ['Winner SF1','Winner SF2']
  },

  leagueTable: [
    { pos:1, team:'Royal FC', p:18, w:13, d:3, l:2, gd:24, pts:42 },
    { pos:2, team:'Atlas United', p:18, w:12, d:4, l:2, gd:19, pts:40 },
    { pos:3, team:'Vega Rovers', p:18, w:11, d:3, l:4, gd:14, pts:36 },
    { pos:4, team:'Northgate FC', p:18, w:9, d:6, l:3, gd:10, pts:33 },
    { pos:5, team:'Iron Bulls', p:18, w:8, d:5, l:5, gd:3, pts:29 },
    { pos:6, team:'Coastal Kings', p:18, w:6, d:6, l:6, gd:-2, pts:24 },
  ],

  directorKpis: [
    { label:'Overall Crowd Flow', value:'82%', trend:'+4%', icon:'fa-people-group', tone:'good' },
    { label:'Avg. Queue Wait', value:'6.2 min', trend:'-2.1 min', icon:'fa-stopwatch', tone:'good' },
    { label:'Parking Occupancy', value:'94%', trend:'+9%', icon:'fa-square-parking', tone:'warn' },
    { label:'Security Alerts', value:'2 active', trend:'stable', icon:'fa-shield-halved', tone:'warn' },
  ],

  directorRecs: [
    { icon:'fa-door-open', text:'Open Gate C — projected to reduce Gate A congestion by 31%.', impact:'+31% flow', tone:'good' },
    { icon:'fa-user-shield', text:'Deploy 4 additional security staff to Concourse B before half-time rush.', impact:'Risk ↓ 18%', tone:'warn' },
    { icon:'fa-broom', text:'Increase cleaning staff at Food Court A — waste bins at 88% capacity.', impact:'Overflow ↓ 40%', tone:'warn' },
    { icon:'fa-utensils', text:'Open reserve food counter #7 to absorb half-time demand spike.', impact:'Wait ↓ 5 min', tone:'good' },
    { icon:'fa-car', text:'Redirect incoming traffic from Zone A to Zone B parking.', impact:'Occupancy balanced', tone:'good' },
    { icon:'fa-bolt', text:'Reduce non-essential lighting in East Wing — low occupancy detected.', impact:'Energy ↓ 12%', tone:'good' },
  ],

  mapZones: [
    { id:'gateA', type:'gates', x:120, y:60, label:'Gate A', detail:'Queue: 82% congested · Wait ~11 min' },
    { id:'gateB', type:'gates', x:780, y:60, label:'Gate B', detail:'Queue: 34% congested · Wait ~4 min' },
    { id:'gateC', type:'gates', x:450, y:30, label:'Gate C', detail:'Closed · AI recommends opening' },
    { id:'gateD', type:'gates', x:450, y:560, label:'Gate D', detail:'Queue: 22% congested · Wait ~2 min' },
    { id:'foodA', type:'food', x:220, y:180, label:'Food Court A', detail:'Rush hour · Wait ~14 min' },
    { id:'foodC', type:'food', x:680, y:180, label:'Food Court C', detail:'Low traffic · Wait ~3 min' },
    { id:'parkA', type:'parking', x:150, y:500, label:'Parking Zone A', detail:'96% occupied · 12 spaces left' },
    { id:'parkB', type:'parking', x:750, y:500, label:'Parking Zone B', detail:'58% occupied · 140 spaces free' },
    { id:'med1', type:'medical', x:320, y:420, label:'Medical Center', detail:'Fully staffed · No incidents' },
    { id:'exit1', type:'exits', x:80, y:300, label:'Emergency Exit W1', detail:'Clear' },
    { id:'exit2', type:'exits', x:820, y:300, label:'Emergency Exit E1', detail:'Clear' },
    { id:'mis1', type:'missions', x:520, y:250, label:'AR Collectible', detail:'Mission: Find hidden AR collectible' },
    { id:'mis2', type:'missions', x:380, y:340, label:'Sponsor Zone', detail:'Mission: Visit Nike Sponsor Zone' },
  ],

  chartData: {
    gc: { labels:['Gate','Kickoff','15\'','30\'','HT','60\'','75\'','FT'], values:[500,1200,2600,4100,5800,7900,10200,12540] },
    crowd: { labels:['16:00','17:00','18:00','19:00','20:00','21:00','22:00'], values:[12,28,61,88,74,52,30] },
    missions: { labels:['Eco','Crowd','Fan','Sponsor'], values:[420,610,780,340] },
    eco: { labels:['Match 1','Match 2','Match 3','Match 4','Match 5'], co2:[120,180,210,260,310], waste:[80,110,140,150,190] },
  },

  assistantSuggestions: [
    "Where is my seat?",
    "Best parking near me?",
    "Shortest food queue?",
    "What missions can I do now?",
    "What's my GoalCredits balance?",
    "Match schedule?",
  ],
};
