/* Shared data for the Form 1040 practice: used by index.html (interactive) and print.html (paper).
   All people, companies, SSNs and bank numbers are fictional. */
const esc = s => String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
/* ===================================================================
   2026 TAX NUMBERS (IRS Rev. Proc. 2025-32)
   =================================================================== */
const STD = {single:16100, mfj:32200, hoh:24150};
const BR = {
  single:[[12400,.10],[50400,.12],[105700,.22],[201775,.24],[256225,.32],[640600,.35],[Infinity,.37]],
  mfj:[[24800,.10],[100800,.12],[211400,.22],[403550,.24],[512450,.32],[768700,.35],[Infinity,.37]],
  hoh:[[17700,.10],[67450,.12],[105700,.22],[201750,.24],[256200,.32],[640600,.35],[Infinity,.37]]
};
BR.mfs = BR.single; // identical below $100,000
function taxExact(x, st='single'){ // returns cents
  let t=0, lo=0;
  for(const [hi,r] of BR[st]){ if(x>lo){ t += (Math.min(x,hi)-lo)*r*100; } lo=hi; }
  return Math.round(t);
}
function tableRow(x){
  if(x<5) return [0,5];
  if(x<15) return [5,15];
  if(x<25) return [15,25];
  if(x<3000){const lo=Math.floor(x/25)*25;return [lo,lo+25];}
  const lo=Math.floor(x/50)*50; return [lo,lo+50];
}
function tableTax(x, st='single'){ // whole dollars, IRS Tax Table method (midpoint of the row)
  if(x>=100000) return Math.round(taxExact(x,st)/100);
  if(x<5) return 0;
  const [lo,hi]=tableRow(x);
  return Math.round(taxExact((lo+hi)/2,st)/100);
}

/* ===================================================================
   THE THREE PRACTICE VERSIONS (all people, companies, numbers are fictional)
   =================================================================== */
const V = {
 A:{
  label:'Version A',
  first:'Riley', mi:'J', last:'Morgan', ssn:'000-41-7286', addr:'48 Birch Hollow Rd', apt:'', city:'Pine Ridge', st:'NH', zip:'03099',
  occ:'Cashier', age:20,
  story:'You are 20 years old and work full-time as a cashier at Hilltop Grocery. You rent an apartment with a friend and pay your own bills — nobody claims you as a dependent. You also keep a savings account at Brookside Community Bank that earned a little interest.',
  w2:{ein:'00-1234567', emp:'Hilltop Grocery Co.\n200 Market St\nPine Ridge, NH 03099', ctrl:'HG-55102',
      b1:23480.00,b2:1104.00,b3:23480.00,b4:1455.76,b5:23480.00,b6:340.46,b12:'',b13:'',b15:'',b16:'',b17:''},
  int:{payer:'Brookside Community Bank\n12 Main St\nPine Ridge, NH 03099', ptin:'00-2468013', b1:46.83, b3:'', b4:0, b8:''},
  bank:{name:'Brookside Community Bank', rt:'123456780', acct:'4471029385', type:'checking', chk:'1042'}
 },
 B:{
  label:'Version B',
  first:'Jordan', mi:'T', last:'Ellis', ssn:'000-58-3014', addr:'17 Quarry Lane', apt:'3B', city:'Pine Ridge', st:'NH', zip:'03099',
  occ:'Warehouse associate', age:24,
  story:'You are 24 years old and live in New Hampshire, but you drive across the border to work in Massachusetts as a warehouse associate at Northfield Distribution. You live on your own and nobody claims you as a dependent. You moved your savings to Lakeshore Online Savings because it pays a high interest rate.',
  w2:{ein:'00-7654321', emp:'Northfield Distribution LLC\n900 Commerce Way\nHaverhill, MA 01830', ctrl:'ND-30877',
      b1:38650.00,b2:2050.00,b3:38650.00,b4:2396.30,b5:38650.00,b6:560.43,b12:'',b13:'',b15:'MA  00-7654321',b16:38650.00,b17:1932.50},
  int:{payer:'Lakeshore Online Savings\nPO Box 4410\nLakeshore, VT 05400', ptin:'00-1357924', b1:742.19, b3:'', b4:0, b8:''},
  bank:{name:'Lakeshore Online Savings', rt:'345678901', acct:'7700318842', type:'savings', chk:'—'}
 },
 C:{
  label:'Version C',
  first:'Sam', mi:'A', last:'Rivera', ssn:'000-26-9157', addr:'305 Elm Street', apt:'', city:'Pine Ridge', st:'NH', zip:'03099',
  occ:'Dental assistant', age:22,
  story:'You are 22 years old and work as a dental assistant at Bright Path Family Dental. You put part of every paycheck into your 401(k) retirement plan. You live on your own and nobody claims you as a dependent. You have a savings account at Summit Ridge Credit Union. When you opened it you forgot to give them your Social Security number, so they had to hold back some of your interest for taxes ("backup withholding").',
  w2:{ein:'00-3141592', emp:'Bright Path Family Dental, PC\n77 Orchard Ave\nPine Ridge, NH 03099', ctrl:'BP-00419',
      b1:44600.00,b2:3980.00,b3:47000.00,b4:2914.00,b5:47000.00,b6:681.50,b12:'D | 2400.00',b13:'retire',b15:'',b16:'',b17:''},
  int:{payer:'Summit Ridge Credit Union\n9 Summit Rd\nPine Ridge, NH 03099', ptin:'00-2718281', b1:1286.40, b3:'', b4:308.74, b8:''},
  bank:{name:'Summit Ridge Credit Union', rt:'210987654', acct:'0098123477', type:'savings', chk:'—'}
 }
};

/* ===================================================================
   FORM LINES
   k = graded money line · f = formula (for answer key AND follow-through)
   src = [document tab, box id] to light up · na = gray "skip" line
   =================================================================== */
const money2 = x => x.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2});
const R = x => Math.round(x);

const LINES = [
 {sec:'Income', note:'Attach Form(s) W-2 here.'},
 {l:'1a', t:'Total amount from Form(s) W-2, box 1', src:['w2','b1'], base:v=>R(v.w2.b1),
  hint:v=>`Look at your <b>W-2, box 1</b> ("Wages, tips, other compensation"). Round to whole dollars.${v.w2.b3!==v.w2.b1?' <br>⚠️ Boxes 3 and 5 are a different amount — that\'s on purpose! Only use <b>box 1</b>.':''}`,
  traps:v=>[[v.w2.b3,'That number is from box 3 (Social Security wages). Use box 1 — it\'s lower because 401(k) money isn\'t taxed yet.'],[v.w2.b2,'That\'s box 2 (tax withheld). You want box 1, your wages.']]},
 {l:'1b–1i', t:'Household employee wages, tips, Medicaid waiver payments, dependent care benefits, adoption benefits, Form 8919 wages, other earned income, nontaxable combat pay', na:true},
 {l:'1z', t:'Add lines 1a through 1h', f:g=>g('1a'), src:null,
  hint:()=>'Add up lines 1a through 1h. Since 1b–1h don\'t apply to you, line 1z is the <b>same as line 1a</b>.'},
 {l:'2a', t:'Tax-exempt interest', src:['int','b8'], base:()=>0,
  hint:()=>'Look at <b>1099-INT box 8</b> (tax-exempt interest). It\'s blank, so type <b>0</b>.'},
 {l:'2b', t:'Taxable interest', src:['int','b1'], base:v=>R(v.int.b1),
  hint:v=>`Look at your <b>1099-INT, box 1</b> ("Interest income"). Round $${money2(v.int.b1)} to whole dollars.`,
  traps:v=>[[v.int.b4,'That\'s box 4 (tax withheld). Interest income is box 1.']]},
 {l:'3a', t:'Qualified dividends', src:null, base:()=>0, hint:()=>'Dividends come on a Form 1099-DIV. You don\'t have one, so type <b>0</b>.'},
 {l:'3b', t:'Ordinary dividends', src:null, base:()=>0, hint:()=>'No Form 1099-DIV = no dividends. Type <b>0</b>.'},
 {l:'4a/4b', t:'IRA distributions — taxable amount (4b)', id:'4b', src:null, base:()=>0, hint:()=>'You didn\'t take money out of an IRA (that would come on a Form 1099-R). Type <b>0</b>.'},
 {l:'5a/5b', t:'Pensions and annuities — taxable amount (5b)', id:'5b', src:null, base:()=>0, hint:()=>'You don\'t get a pension — you\'re just starting your career! Type <b>0</b>.'},
 {l:'6a/6b', t:'Social security benefits — taxable amount (6b)', id:'6b', src:null, base:()=>0,
  hint:()=>'This line is for people who <i>receive</i> Social Security checks (usually retirees). The Social Security <i>tax</i> on your W-2 (box 4) does NOT go here. Type <b>0</b>.',
  traps:v=>[[v.w2.b4,'Careful! Box 4 is Social Security tax you PAID. Line 6 is for Social Security benefits you RECEIVE. Type 0.']]},
 {l:'7', t:'Capital gain or (loss)', src:null, base:()=>0, hint:()=>'You didn\'t sell any stocks or crypto. Type <b>0</b>.'},
 {l:'8', t:'Additional income from Schedule 1', src:null, base:()=>0, hint:()=>'Schedule 1 is for things like a side business or unemployment. You don\'t have any. Type <b>0</b>.'},
 {l:'9', t:'Add lines 1z, 2b, 3b, 4b, 5b, 6b, 7, and 8. This is your <b>total income</b>', f:g=>g('1z')+g('2b')+g('3b')+g('4b')+g('5b')+g('6b')+g('7')+g('8'),
  hint:()=>'Add <b>1z + 2b + 3b + 4b + 5b + 6b + 7 + 8</b>. Notice: line <b>2a</b> and <b>3a</b> are NOT in the list — don\'t add them.'},
 {l:'10', t:'Adjustments to income from Schedule 1', src:null, base:()=>0, hint:()=>'Adjustments are things like student loan interest you paid. You don\'t have any. Type <b>0</b>.'},
 {l:'11', t:'Subtract line 10 from line 9. This is your <b>adjusted gross income</b> (AGI)', f:g=>g('9')-g('10'),
  hint:()=>'Line 9 minus line 10. Since line 10 is 0, your AGI is the same as line 9.'},

 {sec:'Tax and Credits', std:true},
 {l:'12', t:'Standard deduction or itemized deductions', src:['std','std'], base:()=>STD.single,
  hint:()=>'Look in the <b>gray box at the left edge of this form</b> ("Standard Deduction for—"). You are filing <b>Single</b>.',
  traps:()=>[[STD.mfj,'That\'s the Married filing jointly amount. You are Single.'],[STD.hoh,'That\'s the Head of household amount. You are Single.']]},
 {l:'13', t:'Qualified business income deduction / other deductions', src:null, base:()=>0, hint:()=>'This is for business owners and a few special deductions. Not you! Type <b>0</b>.'},
 {l:'14', t:'Add lines 12 and 13', f:g=>g('12')+g('13'), hint:()=>'Line 12 + line 13.'},
 {l:'15', t:'Subtract line 14 from line 11. If zero or less, enter -0-. This is your <b>taxable income</b>', f:g=>Math.max(0,g('11')-g('14')),
  hint:()=>'Line 11 minus line 14. This is the part of your income that actually gets taxed. <b>Next step:</b> take this number to the <b>Tax Table</b> tab.'},
 {l:'16', t:'Tax (see instructions — use the Tax Table)', src:['table','table'], f:g=>tableTax(g('15')),
  hint:()=>'Open the <b>Tax Table</b> tab and type your line 15 amount. Find the row where line 15 is <b>at least</b> the first number but <b>less than</b> the second. Then read across to the <b>Single</b> column.',
  traps:(v,g)=>[[tableTax(g('15'),'mfj'),'You read the Married filing jointly column. Use the Single column.'],[tableTax(g('15'),'hoh'),'You read the Head of household column. Use the Single column.']]},
 {l:'17', t:'Amount from Schedule 2, line 3', src:null, base:()=>0, hint:()=>'You don\'t need Schedule 2. Type <b>0</b>.'},
 {l:'18', t:'Add lines 16 and 17', f:g=>g('16')+g('17'), hint:()=>'Line 16 + line 17.'},
 {l:'19', t:'Child tax credit or credit for other dependents', src:null, base:()=>0, hint:()=>'You have no children or dependents, so you get no child tax credit. Type <b>0</b>.'},
 {l:'20', t:'Amount from Schedule 3, line 8', src:null, base:()=>0, hint:()=>'No Schedule 3 credits for you. Type <b>0</b>.'},
 {l:'21', t:'Add lines 19 and 20', f:g=>g('19')+g('20'), hint:()=>'Line 19 + line 20.'},
 {l:'22', t:'Subtract line 21 from line 18. If zero or less, enter -0-', f:g=>Math.max(0,g('18')-g('21')), hint:()=>'Line 18 minus line 21.'},
 {l:'23', t:'Other taxes, including self-employment tax, from Schedule 2', src:null, base:()=>0, hint:()=>'You\'re an employee, not self-employed. Type <b>0</b>.'},
 {l:'24', t:'Add lines 22 and 23. This is your <b>total tax</b>', f:g=>g('22')+g('23'),
  hint:()=>'Line 22 + line 23. This is how much tax you <b>owe for the whole year</b>. Keep it in mind — you\'ll compare it to line 33.'},

 {sec:'Payments'},
 {l:'25a', t:'Federal income tax withheld from Form(s) W-2', src:['w2','b2'], base:v=>R(v.w2.b2),
  hint:v=>`Look at <b>W-2 box 2</b> ("Federal income tax withheld"). This is tax you already paid out of each paycheck.${v.w2.b17?' <br>⚠️ Don\'t use box 17 — that\'s <b>state</b> tax, not federal.':''}`,
  traps:v=>[[v.w2.b17||-1,'That\'s box 17 — STATE income tax (paid to Massachusetts). Form 1040 is FEDERAL, so use box 2.'],[v.w2.b4,'That\'s box 4, Social Security tax. Use box 2, federal income tax withheld.'],[v.w2.b6,'That\'s box 6, Medicare tax. Use box 2.'],[v.w2.b1,'That\'s box 1, your wages. Use box 2, the tax withheld.']]},
 {l:'25b', t:'Federal income tax withheld from Form(s) 1099', src:['int','b4'], base:v=>R(v.int.b4),
  hint:v=>v.int.b4?`Look at <b>1099-INT box 4</b> ("Federal income tax withheld"). The bank already sent this to the IRS for you. Round to whole dollars.`:'Look at <b>1099-INT box 4</b> ("Federal income tax withheld"). It\'s blank, so type <b>0</b>.',
  traps:v=>[[v.int.b1,'That\'s box 1, your interest. Line 25b is tax WITHHELD — box 4.']]},
 {l:'25c', t:'Other forms', src:null, base:()=>0, hint:()=>'No other forms withheld tax. Type <b>0</b>.'},
 {l:'25d', t:'Add lines 25a through 25c', f:g=>g('25a')+g('25b')+g('25c'), hint:()=>'Line 25a + 25b + 25c.'},
 {l:'26', t:'2026 estimated tax payments', src:null, base:()=>0, hint:()=>'Estimated payments are for self-employed people who pay the IRS during the year. You didn\'t. Type <b>0</b>.'},
 {l:'27–31', t:'Earned income credit, additional child tax credit, education credit, other refundable credits', na:true},
 {l:'32', t:'Add lines 27 through 31. These are your total other payments and refundable credits', src:null, base:()=>0,
  hint:()=>'Lines 27–31 don\'t apply to you (no children, not in college). So line 32 is <b>0</b>.'},
 {l:'33', t:'Add lines 25d, 26, and 32. These are your <b>total payments</b>', f:g=>g('25d')+g('26')+g('32'),
  hint:()=>'Line 25d + 26 + 32. This is how much tax you <b>already paid</b> during the year.'},

 {sec:'Refund', note:'Direct deposit? Fill in 35b, 35c, and 35d.'},
 {l:'34', t:'If line 33 is more than line 24, subtract line 24 from line 33. This is the amount you <b>overpaid</b>', f:g=>Math.max(0,g('33')-g('24')),
  hint:()=>'Compare <b>line 33</b> (what you paid) to <b>line 24</b> (what you owe). <br>• If 33 is <b>bigger</b>: you overpaid! Line 34 = line 33 − line 24. <br>• If 33 is <b>smaller</b>: you didn\'t overpay. Type <b>0</b>.'},
 {l:'35a', t:'Amount of line 34 you want <b>refunded to you</b>', f:g=>g('34'), hint:()=>'You want all of your overpayment back, so this is the <b>same as line 34</b>. (If line 34 is 0, this is 0 too.)'},
 {bank:true},
 {l:'36', t:'Amount of line 34 you want applied to your 2027 estimated tax', src:null, base:()=>0, hint:()=>'You want your whole refund as money in the bank, not saved for next year. Type <b>0</b>.'},

 {sec:'Amount You Owe'},
 {l:'37', t:'Subtract line 33 from line 24. This is the <b>amount you owe</b>', f:g=>Math.max(0,g('24')-g('33')),
  hint:()=>'Compare again: <br>• If line <b>24</b> (tax) is bigger than line <b>33</b> (paid): you owe! Line 37 = 24 − 33. <br>• If you got a refund on line 34, type <b>0</b> here.'},
 {l:'38', t:'Estimated tax penalty', src:null, base:()=>0, hint:()=>'No penalty for this practice. Type <b>0</b>.'},
 {sign:true}
];
const MLINES = LINES.filter(x=>x.l && !x.na).map(x=>{x.id=x.id||x.l;return x;});

/* Text / choice fields */
const norm = s => (s||'').toLowerCase().replace(/[.,#]/g,'').replace(/\s+/g,' ').trim();
const digits = s => (s||'').replace(/\D/g,'');
const ABBR = {street:'st',lane:'ln',road:'rd',avenue:'ave',drive:'dr',apartment:'apt',newhampshire:'nh'};
const normAddr = s => norm(s).split(' ').map(w=>ABBR[w]||w).join(' ');
const TFIELDS = {
 fn:{lab:'Your first name and middle initial', ok:(s,v)=>[norm(v.first),norm(v.first+' '+v.mi)].includes(norm(s)), key:v=>v.first+' '+v.mi, src:['w2','e'], hint:v=>'Your name is on your <b>W-2, box e</b>. Type your first name and middle initial (no last name here).'},
 ln:{lab:'Last name', ok:(s,v)=>norm(s)===norm(v.last), key:v=>v.last, src:['w2','e'], hint:()=>'Your last name is on <b>W-2 box e</b>.'},
 ssn:{lab:'Your social security number', ok:(s,v)=>digits(s)===digits(v.ssn), key:v=>v.ssn, src:['w2','a'], hint:()=>'Your full Social Security number is in <b>W-2 box a</b>. (The 1099-INT hides most of it with stars — that\'s normal for privacy.) These are fake numbers that start with 000.'},
 addr:{lab:'Home address (number and street)', ok:(s,v)=>normAddr(s)===normAddr(v.addr), key:v=>v.addr, src:['w2','f'], hint:()=>'Your street address is in <b>W-2 box f</b> (and on your Info card). Put the apartment number in the next box, not here.'},
 apt:{lab:'Apt. no.', ok:(s,v)=>norm(s).replace(/^apt ?/,'')===norm(v.apt), key:v=>v.apt||'(blank)', src:['w2','f'], hint:v=>v.apt?'Your address has an apartment number — look at <b>W-2 box f</b>.':'Your address has no apartment number, so <b>leave this blank</b>.'},
 city:{lab:'City, town, or post office', ok:(s,v)=>norm(s)===norm(v.city), key:v=>v.city, src:['w2','f'], hint:()=>'City is in <b>W-2 box f</b>.'},
 st:{lab:'State', ok:(s,v)=>normAddr(s).replace(/ /g,'')===norm(v.st)||norm(s)==='new hampshire', key:v=>v.st, src:['w2','f'], hint:()=>'Use the two-letter abbreviation from <b>W-2 box f</b>. Careful: this is where you LIVE, not where your employer is.'},
 zip:{lab:'ZIP code', ok:(s,v)=>digits(s)===v.zip, key:v=>v.zip, src:['w2','f'], hint:()=>'ZIP code is in <b>W-2 box f</b>.'},
 fs:{lab:'Filing Status', ok:s=>s==='single', key:()=>'Single', src:['scn',['married','kids']], hint:()=>'Read your Info card: you are <b>not married</b> and have <b>no children</b>. That makes you <b>Single</b>. (Head of household needs a qualifying child or relative living with you.)'},
 da:{lab:'Digital Assets', ok:s=>s==='no', key:()=>'No', src:['scn','crypto'], hint:()=>'Did you buy, sell, or get paid in crypto or other digital assets? Your Info card says no — check <b>No</b>.'},
 rt:{lab:'35b Routing number', bank:1, ok:(s,v,refund)=>refund?digits(s)===v.bank.rt:digits(s)==='', key:(v,refund)=>refund?v.bank.rt:'(blank)', src:['bank','rt'],
     hint:(v,refund)=>refund?'You\'re getting a refund, so fill in direct deposit! The <b>routing number</b> is the <b>first 9-digit number</b> at the bottom-left of your check (between the ⑆ symbols). It tells the IRS which bank.':'You <b>owe</b> money, so there is no refund to deposit. <b>Leave the bank boxes blank.</b>'},
 at:{lab:'35c Type', bank:1, ok:(s,v,refund)=>refund?s===v.bank.type:!s, key:(v,refund)=>refund?v.bank.type:'(blank)', src:['bank','type'],
     hint:(v,refund)=>refund?'Is the account <b>checking</b> or <b>savings</b>? It\'s printed on your bank check/info card.':'No refund = leave this blank.'},
 acct:{lab:'35d Account number', bank:1, ok:(s,v,refund)=>refund?digits(s)===v.bank.acct&&s.replace(/\D/g,'').length===v.bank.acct.length:digits(s)==='', key:(v,refund)=>refund?v.bank.acct:'(blank)', src:['bank','acct'],
     hint:(v,refund)=>refund?'Your <b>account number</b> is the <b>second number</b> at the bottom of the check (after the routing number). Type <b>every</b> digit — including zeros at the start!':'No refund = leave this blank.'},
 occ:{lab:'Your occupation', ok:(s,v)=>norm(s).includes(norm(v.occ).split(' ')[0]), key:v=>v.occ, src:['scn','job'], hint:()=>'What is your job? It\'s on your Info card.'},
 sig:{lab:'Your signature (type your pretend name)', ok:(s,v)=>norm(s).includes(norm(v.last))&&norm(s).includes(norm(v.first)), key:v=>v.first+' '+v.last, src:['scn','name'], hint:()=>'Sign as the person on the return — type the pretend taxpayer\'s first and last name. A return isn\'t valid until it\'s signed!'},
 date:{lab:'Date', ok:s=>digits(s).length>=4, key:()=>'any date', src:null, hint:()=>'Type today\'s date. You file in 2027 for the 2026 tax year (deadline: April 15, 2027).'}
};

/* answer key for a version */
function keyFor(v){
  const k={};
  const g=id=>k[id]??0;
  for(const L of MLINES){ k[L.id] = L.f ? L.f(g) : L.base(v); }
  return k;
}

/* ===================================================================
   THREE-LEVEL HINTS (text)
   =================================================================== */
const H3_CREDIT=0.8;
const TAB={
  w2:'Use your <b>W-2</b> (the <b>W-2</b> tab).',
  int:'Use your <b>1099-INT</b> (the <b>1099-INT</b> tab).',
  bank:'Use the <b>Bank Check</b> tab — but only if you are getting a refund. Compare lines 24 and 33 first!',
  table:'Use the <b>Tax Table</b> tab.',
  scn:'Use the <b>Your Info</b> tab.',
  std:'No tab needed — the answer is printed on this <b>Form 1040</b> itself.',
  form:'No tab needed — this line only uses numbers you already wrote on your <b>Form 1040</b>.',
  none:'No tab needed — this is your choice to make.',
  formsList:'Use the <b>Your Info</b> tab. Look at the list of tax forms you received.'
};
/* t = Hint 1 (key of TAB) · h2 = Hint 2 · src = what Hint 3 lights up (defaults to the line's own src) */
const NOFORM=(form,what)=>`${what} would be reported to you on a <b>${form}</b>. Is that one of the tax forms you received?`;
const HL={
 '1a':{t:'w2',h2:'Find <b>box 1</b> on your W-2.'},
 '1z':{t:'form',h2:'Line 1z adds lines 1a through 1h. Which of those lines actually have a number?'},
 '2a':{t:'int',h2:'Find <b>box 8</b> on your 1099-INT ("Tax-exempt interest").'},
 '2b':{t:'int',h2:'Find <b>box 1</b> on your 1099-INT.'},
 '3a':{t:'formsList',h2:NOFORM('Form 1099-DIV','Dividends'),src:['scn','forms']},
 '3b':{t:'formsList',h2:NOFORM('Form 1099-DIV','Dividends'),src:['scn','forms']},
 '4b':{t:'formsList',h2:NOFORM('Form 1099-R','Money taken out of an IRA'),src:['scn','forms']},
 '5b':{t:'formsList',h2:NOFORM('Form 1099-R','A pension'),src:['scn','forms']},
 '6b':{t:'formsList',h2:NOFORM('Form SSA-1099','Social Security benefits (checks you receive, usually after retiring)'),src:['scn','forms']},
 '7':{t:'formsList',h2:NOFORM('Form 1099-B','Selling stocks or crypto'),src:['scn','forms']},
 '8':{t:'formsList',h2:'Schedule 1 income includes unemployment (<b>Form 1099-G</b>) and side-business income (<b>Form 1099-NEC</b>). Did you receive either form?',src:['scn','forms']},
 '9':{t:'form',h2:'Read the words on line 9 carefully — they list exactly which lines to add. Watch out for lines that are <i>not</i> in the list.'},
 '10':{t:'formsList',h2:'The most common adjustment is student loan interest, reported on a <b>Form 1098-E</b>. Did you receive one?',src:['scn','forms']},
 '11':{t:'form',h2:'Line 11 is line 9 minus line 10.'},
 '12':{t:'std',h2:'Find the gray box in the <b>left margin of the "Tax and Credits" section</b>, labeled "Standard Deduction for—". Pick the amount for your filing status.'},
 '13':{t:'scn',h2:'This deduction is mostly for business owners. Look at the "Self-employed / own a business?" row.',src:['scn','selfemp']},
 '14':{t:'form',h2:'Line 14 is line 12 plus line 13.'},
 '15':{t:'form',h2:'Line 15 is line 11 minus line 14 (but never less than 0).'},
 '16':{t:'table',h2:'Type your <b>line 15</b> amount into the Tax Table. Find the row it falls in, then read across to the column for <b>your filing status</b>.'},
 '17':{t:'scn',h2:'Schedule 2 is for extra taxes, mostly for self-employed people. Look at the "Self-employed / own a business?" row.',src:['scn','selfemp']},
 '18':{t:'form',h2:'Line 18 is line 16 plus line 17.'},
 '19':{t:'scn',h2:'This credit is only for people with children or other dependents. Look at the "Children / dependents" row.',src:['scn','kids']},
 '20':{t:'formsList',h2:'Schedule 3 credits include college tuition credits, reported on a <b>Form 1098-T</b>. Did you receive one?',src:['scn','forms']},
 '21':{t:'form',h2:'Line 21 is line 19 plus line 20.'},
 '22':{t:'form',h2:'Line 22 is line 18 minus line 21 (but never less than 0).'},
 '23':{t:'scn',h2:'Self-employment tax is for people who work for themselves instead of an employer. Look at the "Self-employed / own a business?" row.',src:['scn','selfemp']},
 '24':{t:'form',h2:'Line 24 is line 22 plus line 23.'},
 '25a':{t:'w2',h2:'Find <b>box 2</b> on your W-2 ("Federal income tax withheld").'},
 '25b':{t:'int',h2:'Find <b>box 4</b> on your 1099-INT ("Federal income tax withheld").'},
 '25c':{t:'formsList',h2:'Other forms that can withhold tax include <b>Form 1099-R</b> and <b>Form W-2G</b> (gambling). Did you receive either one?',src:['scn','forms']},
 '25d':{t:'form',h2:'Line 25d adds lines 25a, 25b, and 25c.'},
 '26':{t:'scn',h2:'Estimated payments are made during the year by self-employed people. Look at the "Self-employed / own a business?" row.',src:['scn','selfemp']},
 '32':{t:'form',h2:'Line 32 adds lines 27 through 31 — the striped lines just above it. Do any of them apply to you?',src:['form',['27–31']]},
 '33':{t:'form',h2:'Line 33 adds lines 25d, 26, and 32.'},
 '34':{t:'form',h2:'Compare <b>line 33</b> (what you already paid) to <b>line 24</b> (your total tax). Which one is bigger?'},
 '35a':{t:'form',h2:'Line 35a is how much of line 34 you want back as a refund.'},
 '36':{t:'none',h2:'This is for keeping part of your refund with the IRS to pay next year\'s taxes. Do you want that, or do you want your money now?',src:['form',['34']]},
 '37':{t:'form',h2:'Compare <b>line 24</b> (your total tax) to <b>line 33</b> (what you already paid). Is your tax bigger than what you paid?'},
 '38':{t:'none',h2:'A penalty only happens if you paid far too little during the year. This practice has no penalties.',src:['form',['37']]},
 fn:{t:'w2',h2:'Find <b>box e</b> on your W-2.'},
 ln:{t:'w2',h2:'Find <b>box e</b> on your W-2.'},
 ssn:{t:'w2',h2:'Find <b>box a</b> on your W-2.'},
 addr:{t:'w2',h2:'Find <b>box f</b> on your W-2.'},
 apt:{t:'w2',h2:'Find <b>box f</b> on your W-2. Is there an apartment number in your address?'},
 city:{t:'w2',h2:'Find <b>box f</b> on your W-2.'},
 st:{t:'w2',h2:'Find <b>box f</b> on your W-2 — that\'s YOUR address. (Box c is your employer\'s.)'},
 zip:{t:'w2',h2:'Find <b>box f</b> on your W-2.'},
 fs:{t:'scn',h2:'Look at the "Married?" and "Children / dependents" rows.'},
 da:{t:'scn',h2:'Look at the "Crypto / digital assets" row.'},
 rt:{t:'bank',h2:'The <b>routing number</b> is printed along the <b>bottom</b> of the check.'},
 at:{t:'bank',h2:'Look just <b>below the check</b> for the account type.'},
 acct:{t:'bank',h2:'The <b>account number</b> is printed along the <b>bottom</b> of the check.'},
 occ:{t:'scn',h2:'Look at the "Job" row.'},
 sig:{t:'scn',h2:'Sign as the pretend taxpayer. Their name is at the top of the Your Info tab.'},
 date:{t:'none',h2:'Type today\'s date.',no3:true}
};
const deps = L => L&&L.f ? [...new Set([...L.f.toString().matchAll(/g\('([^']+)'\)/g)].map(m=>m[1]))] : [];

/* ===================================================================
   SOURCE DOCUMENTS (HTML)
   =================================================================== */
function box(id,label,val,cls=''){
  const show = val===''||val==null ? '' : (typeof val==='number'? money2(val) : val);
  return `<div class="box ${cls}" data-box="${id}"><div class="bl">${label}</div><div class="bv">${esc(show)}</div></div>`;
}
const DOCS={
 scn:v=>{const w=v.w2, i=v.int, b=v.bank; return `<div class="scn"><h3>${v.label}: You are ${v.first} ${v.mi}. ${v.last}</h3>
    <p>${v.story}</p>
    <dl class="card">${[
      ['name','Name',`${v.first} ${v.mi}. ${v.last}`],['age','Age',v.age],['job','Job',v.occ],['married','Married?','No'],
      ['kids','Children / dependents','None'],['claim','Can someone claim you?','No — you support yourself'],
      ['selfemp','Self-employed / own a business?','No — you work for an employer'],['crypto','Crypto / digital assets','None'],
      ['addr','Home address',`${v.addr}${v.apt?', Apt '+v.apt:''}, ${v.city}, ${v.st} ${v.zip}`],
      ['forms','Tax forms you received','1 Form W-2 and 1 Form 1099-INT. That\'s all — no other tax forms.']
    ].map(([k,a,b])=>`<dt data-box="scn:${k}">${a}</dt><dd data-box="scn:${k}">${b}</dd>`).join('')}</dl>
    <p><b>Rules for this practice:</b></p>
    <ul><li>Round every amount to <b>whole dollars</b>.</li><li>If a white box doesn't apply to you, type <b>0</b>.</li><li>Ignore any credits (like the Earned Income Credit) — you don't qualify for them in this practice.</li><li>Only give bank info if you get a <b>refund</b>.</li></ul></div>`;},
 w2:v=>{const w=v.w2, i=v.int, b=v.bank; return `<div class="doc"><div class="wm">PRACTICE ONLY<br>NOT A REAL W-2</div>
   <div class="w2">
     ${box('w2:a','<b>a</b> Employee\'s social security number',v.ssn)}
     ${box('w2:b1','<b>1</b> Wages, tips, other compensation',w.b1)}
     ${box('w2:b2','<b>2</b> Federal income tax withheld',w.b2)}
     ${box('w2:b','<b>b</b> Employer identification number (EIN)',w.ein)}
     ${box('w2:b3','<b>3</b> Social security wages',w.b3)}
     ${box('w2:b4','<b>4</b> Social security tax withheld',w.b4)}
     ${box('w2:c','<b>c</b> Employer\'s name, address, and ZIP code',w.emp,'tall')}
     ${box('w2:b5','<b>5</b> Medicare wages and tips',w.b5)}
     ${box('w2:b6','<b>6</b> Medicare tax withheld',w.b6)}
     ${box('w2:b7','<b>7</b> Social security tips','')}
     ${box('w2:b8','<b>8</b> Allocated tips','')}
     ${box('w2:d','<b>d</b> Control number',w.ctrl)}
     ${box('w2:b9','<b>9</b> ','')}
     ${box('w2:b10','<b>10</b> Dependent care benefits','')}
     ${box('w2:e','<b>e</b> Employee\'s first name and initial &nbsp;&nbsp; Last name',`${v.first} ${v.mi}     ${v.last}`)}
     ${box('w2:b11','<b>11</b> Nonqualified plans','')}
     ${box('w2:b12','<b>12a</b> See instructions for box 12 &nbsp;(Code | Amount)',w.b12)}
     ${box('w2:f','<b>f</b> Employee\'s address and ZIP code',`${v.addr}${v.apt?' Apt '+v.apt:''}\n${v.city}, ${v.st} ${v.zip}`,'tall')}
     ${box('w2:b13','<b>13</b> Statutory employee · Retirement plan · Third-party sick pay',w.b13?'☐   ☒   ☐':'☐   ☐   ☐')}
     ${box('w2:b14','<b>14</b> Other','')}
   </div>
   <div style="display:grid;grid-template-columns:.6fr 1.4fr 1fr 1fr 1fr 1fr">
     ${box('w2:b15','<b>15</b> State · Employer\'s state ID no.',w.b15)}
     ${box('w2:b16','<b>16</b> State wages, tips, etc.',w.b16)}
     ${box('w2:b17','<b>17</b> State income tax',w.b17)}
     ${box('w2:b18','<b>18</b> Local wages','')}
     ${box('w2:b19','<b>19</b> Local income tax','')}
     ${box('w2:b20','<b>20</b> Locality name','')}
   </div>
   <div class="foot"><span class="fname"><small>Form</small> <b>W-2</b> Wage and Tax Statement</span><span class="fy">2026</span><small>Copy B—To Be Filed With Employee's FEDERAL Tax Return.<br>Department of the Treasury—Internal Revenue Service</small></div>
  </div>
  <p class="small">📌 <b>Box 1</b> = wages that get income tax. <b>Box 2</b> = federal income tax already taken out of your paychecks. Boxes 3–6 are Social Security &amp; Medicare (FICA) — they do <b>not</b> go on Form 1040. Boxes 15–17 are for your <b>state</b> return.</p>`;},
 int:v=>{const w=v.w2, i=v.int, b=v.bank; return `<div class="doc"><div class="wm">PRACTICE ONLY<br>NOT A REAL 1099</div>
   <div class="i99">
     ${box('int:payer','PAYER\'S name, street address, city or town, state or province, country, ZIP',i.payer,'tall')}
     ${box('int:rtn','Payer\'s RTN (optional)','')}
     <div class="box" style="display:flex;flex-direction:column;justify-content:center;text-align:center"><b style="font:700 16px Lexend">Form 1099-INT</b><span style="font:700 18px Lexend">2026</span><span class="bl">Interest Income</span></div>
     ${box('int:b1','<b>1</b> Interest income',i.b1)}
     ${box('int:b2','<b>2</b> Early withdrawal penalty','')}
     ${box('int:ptin','PAYER\'S TIN',i.ptin)}
     ${box('int:rtin','RECIPIENT\'S TIN','***-**-'+v.ssn.slice(-4))}
     ${box('int:b3','<b>3</b> Interest on U.S. Savings Bonds and Treasury obligations','')}
     ${box('int:rname','RECIPIENT\'S name',`${v.first} ${v.mi}. ${v.last}`,'tall')}
     ${box('int:b4','<b>4</b> Federal income tax withheld',i.b4||'')}
     ${box('int:b5','<b>5</b> Investment expenses','')}
     ${box('int:b6','<b>6</b> Foreign tax paid','')}
     ${box('int:raddr','Street address (including apt. no.) · City, state, ZIP',`${v.addr}${v.apt?' Apt '+v.apt:''}\n${v.city}, ${v.st} ${v.zip}`)}
     ${box('int:b8','<b>8</b> Tax-exempt interest','')}
     ${box('int:b9','<b>9</b> Specified private activity bond interest','')}
     ${box('int:acct','Account number (see instructions)','')}
     ${box('int:b10','<b>10</b> Market discount','')}
     ${box('int:b11','<b>11</b> Bond premium','')}
   </div>
   <div class="foot"><span class="fname"><small>Form</small> <b>1099-INT</b> Copy B For Recipient</span><small>This is important tax information and is being furnished to the IRS.<br>Department of the Treasury—Internal Revenue Service</small></div>
  </div>
  <p class="small">📌 <b>Box 1</b> = interest your bank paid you (goes on line 2b). <b>Box 4</b> = federal tax the bank held back (goes on line 25b). Notice the bank hides most of your SSN for privacy.</p>`;},
 bank:v=>{const w=v.w2, i=v.int, b=v.bank; return `<p class="small" style="margin-top:0">Your bank gave you this sample check / direct-deposit info. <b>Only use it if you are getting a refund.</b></p>
   <div class="check">
     <div class="r1"><div><b>${v.first} ${v.mi}. ${v.last}</b><br>${v.addr}${v.apt?' Apt '+v.apt:''}<br>${v.city}, ${v.st} ${v.zip}</div><div style="text-align:right">No. ${b.chk}<br>Date ________</div></div>
     <div class="lineu">Pay to the order of</div>
     <div class="r1"><span class="bank">${b.name}</span><span>Memo ____________</span></div>
     <div class="micr"><span data-box="bank:rt" class="box" style="border:0;min-height:0">⑆${b.rt}⑆</span><span data-box="bank:acct" class="box" style="border:0;min-height:0">${b.acct}⑈</span><span>${b.chk==='—'?'':b.chk}</span></div>
     <div class="lab"><span>↑ Routing number (9 digits)</span><span>↑ Account number</span><span>↑ Check number</span></div>
   </div>
   <div class="box" data-box="bank:type" style="background:#fff;border-radius:8px;border:1px solid #cfd5df;margin:0"><div class="bl">Account type</div><div class="bv" style="font-family:Inter;font-weight:700;text-transform:capitalize">${b.type} account</div></div>
   <p class="small">⚠️ These are fake practice numbers. Never share your real bank numbers on a website you don't trust.</p>`;}
};
