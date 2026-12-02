/*DATA-START*/
/* ===================== CONFIG: edit this block ===================== */
const CONFIG={
 studioName:"BeautyStudioNails",
 whatsappNumber:"62895630272922",          // digits with country code, e.g. "6281234567890". Leave empty to run the booking flow as a preview.
 instagram:"",email:"",      // optional footer links
 supabaseUrl:"https://vnqrmmycklpptzqcqjas.supabase.co",             // e.g. "https://xxxx.supabase.co"   (public project URL)
 supabaseAnonKey:"sb_publishable_BiUKn9GaGgoEcfOruYSgeQ_zTnkcC7I",         // the PUBLIC anon key only. NEVER put the service_role key in this file.
 currency:"IDR",
 pricesAreVerified:false,    // set to true once the prices below are the studio's real prices (removes the placeholder notices)
 maxAdvanceDays:120,         // how far ahead a request can be made
 closedWeekdays:[],          // 0 = Sunday ... 6 = Saturday
 slots:["10:00","11:30","13:00","14:30","16:00","17:30"]  // placeholder preferred times; not live availability
};
/* SERVICE MENU: placeholder services, durations (minutes) and prices. Replace freely; ids must be unique. */
const MENU={
 categories:[
  {id:"manicure",name:"Signature Manicure",note:"Quiet, precise care for natural nails.",items:[
   {id:"classic",name:"Classic Manicure",desc:"Shaping, cuticle care and a polished finish.",duration:45,price:150000},
   {id:"gel",name:"Gel Manicure",desc:"Long-wear colour with a glass-like shine.",duration:60,price:220000},
   {id:"ritual",name:"The Signature Ritual",desc:"Full preparation, gel colour and a slow hand massage.",duration:90,price:320000}]},
  {id:"art",name:"Nail Art & Design",note:"Drawn by hand, one nail at a time.",items:[
   {id:"minimal",name:"Minimal Art",desc:"One or two considered accents on a soft base.",duration:90,price:280000},
   {id:"french",name:"French & Chrome",desc:"Reimagined tips in sheer, burgundy or mirror finishes.",duration:90,price:340000},
   {id:"sculpted3d",name:"Sculptural 3D Set",desc:"Hand-built blooms, bows and fine metallic detail.",duration:120,price:480000},
   {id:"bespoke",name:"Bespoke Design",desc:"A full custom set, drawn from your reference.",duration:150,price:600000}]},
  {id:"ext",name:"Nail Extensions",note:"Length and shape, built to suit your hand.",items:[
   {id:"softgel",name:"Soft Gel Extensions",desc:"Lightweight, flexible extensions in your chosen shape.",duration:120,price:420000},
   {id:"sculpt",name:"Sculpted Extensions",desc:"Custom-sculpted length with a refined structure.",duration:150,price:520000},
   {id:"refill",name:"Refill",desc:"Maintenance for an existing set.",duration:90,price:300000}]},
  {id:"extra",name:"Additional Treatments",note:"The small things that complete a set.",items:[
   {id:"removal",name:"Gel Removal",desc:"Careful removal that protects the natural nail.",duration:30,price:60000},
   {id:"repair",name:"Nail Repair",desc:"Per nail. Restores a chip or break.",duration:15,price:30000},
   {id:"spa",name:"Hand Spa Treatment",desc:"Exfoliation, mask and massage for the hands.",duration:30,price:120000}]}],
 addons:[
  {id:"a-chrome",name:"Chrome Finish",desc:"A mirror or pearl overlay.",duration:10,price:45000},
  {id:"a-charms",name:"Charms & Crystals",desc:"Per nail, placed by hand.",duration:10,price:15000},
  {id:"a-massage",name:"Hand Massage",desc:"Added to any manicure.",duration:15,price:50000}]
};
/*DATA-END*/
/*CORE-START*/
const fmtMoney=(n,c)=>c+" "+Math.round(n).toLocaleString("en-US");
const fmtDur=m=>{const h=Math.floor(m/60),r=m%60;return h&&r?h+" h "+r+" min":h?h+" h":r+" min"};
const ymd=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const parseYmd=s=>{const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s||"");if(!m)return null;const d=new Date(+m[1],+m[2]-1,+m[3]);return d.getFullYear()===+m[1]&&d.getMonth()===+m[2]-1&&d.getDate()===+m[3]?d:null};
const fmtDate=d=>d.toLocaleDateString("en-GB",{weekday:"long",day:"numeric",month:"long",year:"numeric"});
const dateProblem=(s,now,cfg)=>{const d=parseYmd(s);if(!d)return "Choose a date.";const t=new Date(now.getFullYear(),now.getMonth(),now.getDate());
 if(d<t)return "That date has passed. Choose today or a later date.";const mx=new Date(t);mx.setDate(mx.getDate()+cfg.maxAdvanceDays);
 if(d>mx)return "Requests can be made up to "+cfg.maxAdvanceDays+" days ahead.";if(cfg.closedWeekdays.includes(d.getDay()))return "The studio is not taking requests on that day. Choose another date.";return ""};
const slotPast=(s,slot,now)=>{if(s!==ymd(now))return false;const[h,m]=slot.split(":").map(Number);return h*60+m<=now.getHours()*60+now.getMinutes()};
const lookup=menu=>{const L={};menu.categories.forEach(c=>c.items.forEach(i=>{L[i.id]=Object.assign({cat:c.name},i)}));menu.addons.forEach(a=>{L[a.id]=Object.assign({addon:true},a)});return L};
const totals=(ids,menu)=>{const L=lookup(menu);let price=0,mins=0;const items=[];ids.forEach(id=>{const i=L[id];if(i){price+=i.price;mins+=i.duration;items.push(i)}});return{price,mins,items}};
const waDigits=v=>String(v||"").replace(/\D/g,"");
const phoneProblem=v=>{const n=waDigits(v).length;return n>=8&&n<=15?"":"Enter a valid WhatsApp number including the country code."};
const emailProblem=v=>!v||/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim())?"":"Check the email address.";
const buildMessage=(st,menu,cfg)=>{const t=totals(st.sel,menu),svc=t.items.filter(i=>!i.addon),add=t.items.filter(i=>i.addon),d=parseYmd(st.date);
 const line=i=>"- "+i.name+" ("+fmtDur(i.duration)+") - "+fmtMoney(i.price,cfg.currency);
 const L=["Hello "+cfg.studioName+", I would like to request an appointment.","","*Services*"].concat(svc.map(line));
 if(add.length)L.push("","*Add-ons*",...add.map(line));
 L.push("","*Estimated duration:* "+fmtDur(t.mins),"*Estimated total:* "+fmtMoney(t.price,cfg.currency)+(cfg.pricesAreVerified?"":" (indicative)"),"",
  "*Date:* "+(d?fmtDate(d):st.date),"*Preferred time:* "+st.time,"","*Name:* "+st.name.trim(),"*WhatsApp:* "+st.wa.trim());
 if(st.email.trim())L.push("*Email:* "+st.email.trim());if(st.notes.trim())L.push("*Notes:* "+st.notes.trim());
 L.push("","Please let me know if this time is available. Thank you!");return L.join("\n")};
/*CORE-END*/
(function(){
const $=s=>document.querySelector(s),$$=s=>Array.from(document.querySelectorAll(s));
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const calm=matchMedia("(prefers-reduced-motion: reduce)").matches;
const cur=CONFIG.currency,S={step:1,max:1,sel:new Set(),date:"",time:"",name:"",wa:"",email:"",notes:""};
const DB={on:false,client:null,user:null,profile:null,sub:null};
/* ---- footer links ---- */
const foot=$('#footLinks');[["Instagram",CONFIG.instagram],["Email",CONFIG.email&&"mailto:"+CONFIG.email]].forEach(([n,u])=>{if(!u)return;const li=document.createElement('li'),a=document.createElement('a');a.className='link';a.href=u;a.textContent=n;li.appendChild(a);foot.appendChild(li)});
/* ---- service menu ---- */
const priceHTML=n=>'<i class="cu">'+cur+'</i>'+Math.round(n).toLocaleString("en-US");
const row=(i,add)=>'<button type="button" class="svc" data-id="'+i.id+'" aria-label="Reserve '+esc(i.name)+'"><span class="svn">'+esc(i.name)+'</span><span class="svd">'+esc(i.desc)+'</span><span class="svp">'+(add?"+ ":"")+priceHTML(i.price)+'<small>'+(add?"+ ":"")+fmtDur(i.duration)+'</small></span></button>';
const menuHTML=()=>MENU.categories.map(c=>'<div class="sv-cat"><h3 class="serif">'+esc(c.name)+'</h3><p class="cn">'+esc(c.note)+'</p>'+c.items.map(i=>row(i)).join('')+'</div>').join('')+
 '<div class="sv-cat"><h3 class="serif">Add-ons</h3><p class="cn">Optional finishing touches, added to any service.</p>'+MENU.addons.map(a=>row(a,true)).join('')+'</div>';
if(!CONFIG.pricesAreVerified)$('#priceNote').textContent="Prices and durations shown are placeholders, not the studio’s confirmed rates. The studio confirms the final price when it replies.";
const syncMenu=()=>$$('.svc').forEach(b=>b.toggleAttribute('data-added',S.sel.has(b.dataset.id)));
function renderMenuUI(late){$('#svList').innerHTML=menuHTML();if(late)$$('.svc').forEach(x=>x.style.setProperty('--ln','1'));syncMenu()}renderMenuUI();
$('#svList').addEventListener('click',e=>{const b=e.target.closest('.svc');if(!b)return;S.sel.add(b.dataset.id);syncMenu();go(1);$('#book').scrollIntoView({behavior:"auto"})});
/* ---- booking ---- */
const STEPS=["Service","Date","Time","Details","Review"],sumEl=$('#bkSum'),panel=$('#bkPanel'),stepsEl=$('#bkSteps');
const hasService=()=>totals(S.sel,MENU).items.some(i=>!i.addon);
function problem(n){
 if(n===1)return hasService()?"":"Choose at least one service to continue.";
 if(n===2)return dateProblem(S.date,new Date(),CONFIG);
 if(n===3)return !S.time?"Choose a preferred time.":(slotPast(S.date,S.time,new Date())?"That time has already passed. Choose another.":"");
 if(n===4){if(S.name.trim().length<2)return "Please enter your full name.";return phoneProblem(S.wa)||emailProblem(S.email)}
 return ""}
const showErr=m=>{const e=$('#bkErr');if(e)e.textContent=m||""};
function tryGo(n){for(let i=1;i<n;i++){const p=problem(i);if(p){go(i);showErr(p);return false}}go(n);return true}
function go(n){S.step=n;S.max=Math.max(S.max,n);render();requestAnimationFrame(()=>window.ScrollTrigger&&ScrollTrigger.refresh())}
const opt=i=>'<button type="button" class="opt" data-act="tog" data-id="'+i.id+'" aria-pressed="'+S.sel.has(i.id)+'"><span class="mk" aria-hidden="true"></span><span class="on serif">'+esc(i.name)+'</span><span class="om">'+fmtDur(i.duration)+'<b>'+fmtMoney(i.price,cur)+'</b></span></button>';
function body(){
 if(S.step===1)return '<h3 class="pt serif" tabindex="-1">Choose your services</h3><p class="hint">Select one or more. Add-ons are optional.</p>'+MENU.categories.map(c=>'<p class="label oc">'+esc(c.name)+'</p>'+c.items.map(opt).join('')).join('')+'<p class="label oc">Optional add-ons</p>'+MENU.addons.map(opt).join('');
 if(S.step===2){const t=new Date(),mx=new Date(t);mx.setDate(mx.getDate()+CONFIG.maxAdvanceDays);const d=parseYmd(S.date);
  return '<h3 class="pt serif" tabindex="-1">Choose a date</h3><p class="hint">Pick the day you would like to visit.</p><div class="fld"><label for="f-date">Appointment date</label><input id="f-date" type="date" data-k="date" value="'+esc(S.date)+'" min="'+ymd(t)+'" max="'+ymd(mx)+'"></div><p class="serif dout" id="dateOut">'+(d?fmtDate(d):"")+'</p>'}
 if(S.step===3){const now=new Date();return '<h3 class="pt serif" tabindex="-1">Choose a time</h3><p class="hint">These are preferred times, not live availability. The studio confirms by WhatsApp.</p><div class="slots" role="group" aria-label="Preferred time">'+CONFIG.slots.map(s=>'<button type="button" class="slot" data-act="slot" data-t="'+s+'" aria-pressed="'+(S.time===s)+'"'+(slotPast(S.date,s,now)?' disabled':'')+'>'+s+'</button>').join('')+'</div>'}
 if(S.step===4)return '<h3 class="pt serif" tabindex="-1">Your details</h3><p class="hint">So the studio can reply to you.</p><div class="fld"><label for="f-name">Full name</label><input id="f-name" data-k="name" autocomplete="name" value="'+esc(S.name)+'"></div><div class="fld"><label for="f-wa">WhatsApp number (with country code)</label><input id="f-wa" data-k="wa" type="tel" inputmode="tel" autocomplete="tel" placeholder="+62 ..." value="'+esc(S.wa)+'"></div><div class="fld"><label for="f-em">Email (optional)</label><input id="f-em" data-k="email" type="email" autocomplete="email" value="'+esc(S.email)+'"></div><div class="fld"><label for="f-no">Notes or design references (optional)</label><textarea id="f-no" data-k="notes" rows="3">'+esc(S.notes)+'</textarea></div>';
 const msg=buildMessage(S,MENU,CONFIG),num=waDigits(CONFIG.whatsappNumber);
 return '<h3 class="pt serif" tabindex="-1">Review and send</h3><p class="hint">This message will open in WhatsApp for you to send. Nothing is booked until the studio replies.</p><pre class="rv-msg" id="msg">'+esc(msg)+'</pre><div class="send">'+dbBtn()+
  (num?'<a class="btn" id="bkSend" href="https://wa.me/'+num+'?text='+encodeURIComponent(msg)+'" target="_blank" rel="noopener"><span>Send request on WhatsApp</span><span aria-hidden="true">→</span></a>':'<button type="button" class="btn" id="bkSend" aria-disabled="true"><span>WhatsApp not connected</span></button>')+
  '<button type="button" class="back link" data-act="copy">Copy message</button></div><p class="cfg" id="bkNote">'+(num?"":"Preview mode: add the studio’s WhatsApp number to CONFIG.whatsappNumber in this page to enable sending. Nothing has been sent.")+'</p>'}
function render(){
 stepsEl.innerHTML=STEPS.map((n,i)=>'<li><button type="button" class="st" data-step="'+(i+1)+'" aria-current="'+(S.step===i+1?"step":"false")+'"'+(i+1>S.max?' disabled':'')+'><span>0'+(i+1)+'</span> '+n+'</button></li>').join('');
 panel.innerHTML=body()+'<p class="err" id="bkErr" role="alert"></p><div class="bk-nav">'+(S.step>1?'<button type="button" class="back link" data-act="back">Back</button>':'<span></span>')+(S.step<5?'<button type="button" class="btn" data-act="next"><span>'+(S.step===4?"Review request":"Continue")+'</span><span aria-hidden="true">→</span></button>':'')+'</div>';
 renderSum();syncMenu();
 if(!calm&&window.gsap)gsap.fromTo(panel.children,{opacity:0,y:14},{opacity:1,y:0,duration:.7,stagger:.04,ease:"power3.out",clearProps:"opacity,transform"})}
function renderSum(){const t=totals(S.sel,MENU),r=(a,b)=>'<div class="sum-row"><span>'+a+'</span><span>'+esc(b)+'</span></div>';let h='<h3 class="serif sm-t">Your reservation</h3>';
 if(!t.items.length)h+='<p class="hint">Nothing selected yet.</p>';
 else h+=t.items.map(i=>r(i.name,fmtMoney(i.price,cur))).join('')+r("Estimated duration",fmtDur(t.mins))+'<div class="sum-row tot"><span>Estimated total</span><span>'+esc(fmtMoney(t.price,cur))+'</span></div>';
 const d=parseYmd(S.date);if(d)h+=r("Date",fmtDate(d));if(S.time)h+=r("Time",S.time);if(S.name.trim())h+=r("Name",S.name.trim());if(S.wa.trim())h+=r("WhatsApp",S.wa.trim());
 sumEl.innerHTML=h+'<p class="cfg">'+(CONFIG.pricesAreVerified?"":"Estimates use placeholder prices. ")+'This is a request, not a confirmed booking.</p>'}
panel.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b)return;const a=b.dataset.act;
 if(a==="tog"){const id=b.dataset.id;S.sel.has(id)?S.sel.delete(id):S.sel.add(id);b.setAttribute('aria-pressed',S.sel.has(id));renderSum();syncMenu();showErr("")}
 else if(a==="slot"){S.time=b.dataset.t;$$('.slot').forEach(x=>x.setAttribute('aria-pressed',x===b));renderSum();showErr("")}
 else if(a==="back")go(S.step-1);
 else if(a==="next"){const p=problem(S.step);if(p)showErr(p);else tryGo(S.step+1)}
 else if(a==="signin")openAcct();else if(a==="submit")submitBooking();else if(a==="copy"){const m=$('#msg').textContent,ok=()=>{$('#bkNote').textContent="Message copied."};navigator.clipboard?navigator.clipboard.writeText(m).then(ok,()=>{}):0}});
panel.addEventListener('input',e=>{const k=e.target.dataset.k;if(!k)return;S[k]=e.target.value;if(k==="date"){const d=parseYmd(S.date);$('#dateOut').textContent=d?fmtDate(d):"";if(S.time&&slotPast(S.date,S.time,new Date()))S.time=""}renderSum();showErr("")});
panel.addEventListener('keydown',e=>{if(e.key==="Enter"&&e.target.tagName==="INPUT"){e.preventDefault();const p=problem(S.step);p?showErr(p):tryGo(S.step+1)}});
panel.addEventListener('click',e=>{if(e.target.closest('#bkSend')){const b=e.target.closest('#bkSend');if(b.getAttribute('aria-disabled')==="true"){e.preventDefault();$('#bkNote').textContent="WhatsApp is not connected yet. Add the studio’s number to CONFIG.whatsappNumber to send requests. Nothing has been sent."}else $('#bkNote').textContent="WhatsApp opened with your request. It is not confirmed until the studio replies."}});
stepsEl.addEventListener('click',e=>{const b=e.target.closest('[data-step]');if(b)tryGo(+b.dataset.step)});
render();
/* ---- Accounts. The interface is complete. Real sign-in works only once Supabase is configured in CONFIG; until then nothing can be signed in and any dashboard shown is a labelled PREVIEW with demo data.
   Authorization is never decided here: it is enforced by Row Level Security in the database. ---- */
const acct=$('#acct'),acBody=$('#acBody'),navA=$('#navAcct');let lastFocus=null,tab="overview",ctab="appts",PV=null,pvKind="customer";
const NOAUTH="Sign-in isn’t available yet. The studio’s authentication service isn’t connected, so nothing was submitted.";
const ls={get:k=>{try{return localStorage.getItem(k)}catch(e){return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}}};
const mk=rem=>supabase.createClient(CONFIG.supabaseUrl,CONFIG.supabaseAnonKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,storage:rem?window.localStorage:window.sessionStorage}});
const cap=s=>s.charAt(0).toUpperCase()+s.slice(1),validEm=v=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const friendly=e=>{const m=(e&&e.message)||"Something went wrong. Please try again.";
 if(/invalid login/i.test(m))return "Email or password is incorrect.";if(/not confirmed/i.test(m))return "Please confirm your email first. Check your inbox.";
 if(/already (been )?registered/i.test(m))return "An account with this email already exists. Try signing in.";if(/password/i.test(m)&&/short|weak|characters/i.test(m))return "Choose a stronger password (at least 8 characters).";
 if(/rate limit|too many/i.test(m))return "Too many attempts. Please wait a moment and try again.";if(/jwt|expired/i.test(m))return "Your session has expired. Please sign in again.";
 const map={too_many_pending:"You already have several pending requests. Please wait for the studio to respond.",invalid_date:"Choose a valid future date.",no_main_service:"Choose at least one main service.",invalid_service:"One of the services is no longer available. Please refresh.",cannot_cancel:"This booking can no longer be cancelled here."};
 for(const k in map)if(m.includes(k))return map[k];return m};
const expired=r=>{if(!PV&&r&&r.error&&/jwt|expired/i.test(r.error.message||"")){DB.client.auth.signOut().finally(()=>{DB.user=null;DB.profile=null;nav();view("login","customer","Your session has expired. Please sign in again.")});return true}return false};
function nav(){navA.textContent=DB.user?"Account":"Sign in"}
function dbBtn(){if(!DB.on)return "";if(S.submitted)return '<p class="cfg">Request received and saved as Pending. It is not confirmed until the studio confirms it.</p>';
 return DB.user?'<button type="button" class="btn" data-act="submit"><span>Submit request to the studio</span><span aria-hidden="true">→</span></button>':'<button type="button" class="btn" data-act="signin"><span>Sign in to submit</span><span aria-hidden="true">→</span></button>'}
async function submitBooking(){const n=$('#bkNote');for(let i=1;i<5;i++){const p=problem(i);if(p){go(i);showErr(p);return}}
 if(S.busy)return;S.busy=true;n.textContent="Sending your request...";
 const r=await DB.client.rpc("create_booking",{p_service_ids:[...S.sel],p_date:S.date,p_time:S.time,p_notes:S.notes.trim()||null});S.busy=false;
 if(expired(r))return;if(r.error){n.textContent=friendly(r.error);return}
 S.submitted=r.data;render();$('#bkNote').textContent="Request received and saved as Pending. It is not confirmed until the studio confirms it. You can follow its status in your account."}
/* ---- overlay open / close / routing (#signin) ---- */
const setHash=on=>{try{history.replaceState(null,"",on?"#signin":location.pathname+location.search)}catch(e){}};
function openAcct(){lastFocus=document.activeElement;acct.hidden=false;document.documentElement.style.overflow="hidden";setHash(true);PV=null;
 if(!calm&&window.gsap)gsap.fromTo(acct,{clipPath:"inset(100% 0% 0% 0%)"},{clipPath:"inset(0% 0% 0% 0%)",duration:.9,ease:"power3.inOut",clearProps:"clipPath"});
 if(!DB.on||!DB.user)view("login","customer");else DB.profile&&DB.profile.role==="admin"?view("admin"):view("customer")}
function closeAcct(){acct.hidden=true;PV=null;document.documentElement.style.overflow="";setHash(false);lastFocus&&lastFocus.focus&&lastFocus.focus()}
addEventListener("hashchange",()=>{if(location.hash==="#signin"&&acct.hidden)openAcct()});if(location.hash==="#signin")setTimeout(openAcct,0);
function shell(inner,cls){acct.className="acct "+(cls||"");acBody.innerHTML=inner;acct.scrollTop=0;
 if(!calm&&window.gsap)gsap.fromTo(acBody.querySelectorAll(".ac-form>*,.dash>*"),{opacity:0,y:14},{opacity:1,y:0,stagger:.05,duration:.7,ease:"power3.out",clearProps:"opacity,transform"});
 const f=acBody.querySelector("input:not([type=checkbox]),button[data-act]");f&&f.focus({preventScroll:true})}
const field=(id,label,type,ac,extra)=>`<div class="fld"><label for="${id}">${label}</label><input id="${id}" type="${type}" autocomplete="${ac}" ${extra||""}></div>`;
const err=m=>`<p class="err" role="alert" id="aErr">${esc(m||"")}</p>`;
const pwField=(id,label,ac)=>`<div class="fld pw"><label for="${id}">${label}</label><input id="${id}" type="password" autocomplete="${ac}"><button type="button" class="link" data-act="showpw" data-for="${id}" aria-label="Show or hide password">Show</button></div>`;
const art=(t,p)=>`<div class="ac-art"><img alt="" src="${($('.l1 img')||{}).src||""}"><div class="ac-art-in"><p class="serif ac-mark">BeautyStudioNails</p><h2 class="serif">${t}</h2><p class="body">${p}</p></div></div>`;
const pvNote=()=>DB.on?"":'<p class="pvnote"><b>Preview.</b> Sign-in is not connected yet, so no one can sign in. This shows the interface only.</p>';
function view(v,mode,msg){
 if((v==="admin"&&!PV&&(!DB.profile||DB.profile.role!=="admin"))||(v==="customer"&&!PV&&!DB.user))return view("login",v==="admin"?"admin":"customer");
 if(v==="login"){const adm=mode==="admin";return shell(`<div class="ac-grid">${art(adm?"Studio access.":"Welcome back.",adm?"For the studio team. Access is verified by the database, not by this page.":"Sign in to follow your appointments.")}<div class="ac-form" data-mode="${mode}">
  <div class="seg" role="group" aria-label="Account type"><button type="button" data-act="mode" data-m="customer" aria-pressed="${!adm}">Customer</button><button type="button" data-act="mode" data-m="admin" aria-pressed="${adm}">Admin</button></div>
  ${pvNote()}<h3 class="serif">${adm?"Admin sign in":"Sign in"}</h3>${field("a-em","Email","email","username")}${pwField("a-pw","Password","current-password")}
  <label class="chk"><input type="checkbox" id="a-rem" ${ls.get("bsn-remember")!=="0"?"checked":""}> Remember me on this device</label>${err(msg)}
  <button class="btn" data-act="login"><span>${adm?"Enter studio dashboard":"Sign in"}</span><span aria-hidden="true">→</span></button>
  <p class="alt"><button type="button" class="link" data-act="resetview">Forgot password?</button>${adm?"":'<button type="button" class="link" data-act="regview">Create an account</button>'}</p>
  ${DB.on?"":`<p class="alt pvl"><button type="button" class="link" data-act="pv" data-k="${adm?"admin":"customer"}">Preview the ${adm?"admin":"customer"} dashboard layout (demo data)</button></p>`}
  <p class="alt"><button type="button" class="link" data-close>← Back to website</button></p></div></div>`,adm?"dark admin":"split");}
 if(v==="register")return shell(`<div class="ac-grid">${art("Create your account.","Keep your requests and appointments in one place.")}<div class="ac-form">${pvNote()}<h3 class="serif">Create account</h3>${field("r-nm","Full name","text","name")}${field("r-ph","WhatsApp number (optional)","tel","tel")}${field("r-em","Email","email","email")}${pwField("r-pw","Password (8+ characters)","new-password")}${err(msg)}<button class="btn" data-act="register"><span>Create account</span><span aria-hidden="true">→</span></button><p class="alt"><button type="button" class="link" data-act="loginview">Back to sign in</button></p></div></div>`,"split");
 if(v==="reset")return shell(`<div class="ac-grid">${art("Reset your password.","We will email you a secure link.")}<div class="ac-form">${pvNote()}<h3 class="serif">Forgot password</h3>${field("p-em","Email","email","email")}${err(msg)}<button class="btn" data-act="sendreset"><span>Send reset link</span></button><p class="alt"><button type="button" class="link" data-act="loginview">Back to sign in</button></p></div></div>`,"split");
 if(v==="recovery")return shell(`<div class="ac-grid">${art("Choose a new password.","Use at least 8 characters.")}<div class="ac-form"><h3 class="serif">New password</h3>${pwField("n-pw","New password","new-password")}${err(msg)}<button class="btn" data-act="setpw"><span>Save password</span></button></div></div>`,"split");
 if(v==="customer")return custView();if(v==="admin")return admView();}
/* ---- preview data (clearly labelled demo, only reachable while Supabase is NOT configured) ---- */
const addD=n=>{const d=new Date();d.setDate(d.getDate()+n);return ymd(d)};
const mkB=(id,dd,t,st,items,notes,who)=>({id,customer_id:who,appointment_date:addD(dd),appointment_time:t+":00",status:st,total_price:items.reduce((a,i)=>a+i[1],0),total_duration:items.reduce((a,i)=>a+i[2],0),notes,booking_items:items.map(i=>({name:i[0],price:i[1],duration:i[2]})),profiles:{full_name:who==="d1"?"Sample Customer A":"Sample Customer B",email:who==="d1"?"customer.a@example.com":"customer.b@example.com",phone:""}});
const demoBK=()=>[mkB("p1",9,"14:30","pending",[["Gel Manicure",220000,60],["Chrome Finish",45000,10]],"Sample note: burgundy French","d1"),mkB("p2",16,"11:30","confirmed",[["Sculptural 3D Set",480000,120]],"","d2"),mkB("p3",-20,"13:00","completed",[["The Signature Ritual",320000,90]],"","d1"),mkB("p4",-45,"16:00","cancelled",[["Classic Manicure",150000,45]],"","d2")];
const demoSvc=()=>MENU.categories.flatMap(c=>c.items.map(i=>({id:i.id,name:i.name,category:c.name,price:i.price,duration:i.duration,is_active:true}))).concat(MENU.addons.map(a=>({id:a.id,name:a.name,category:"Add-ons",price:a.price,duration:a.duration,is_active:true})));
const pvBar=w=>PV?`<div class="pvbar" role="status"><span><b>Preview</b> Demo data, not a signed-in session. Nothing here is saved.</span><span class="pvb">${w==="customer"?'<button type="button" class="link" data-act="pvdata">Sample data</button><button type="button" class="link" data-act="pvempty">Empty state</button>':""}<button type="button" class="link" data-act="pvexit">Exit preview</button></span></div>`:"";
const dt=()=>PV?'<em class="pvt">demo</em>':"";
const chip=s=>`<span class="chip ${s}">${cap(s)}</span>`,dFmt=s=>{const d=parseYmd(s);return d?fmtDate(d):s},money=n=>fmtMoney(Number(n),cur);
const tabs=(list,cur,act)=>`<nav class="tabs" aria-label="Sections">${list.map(t=>`<button type="button" class="st" data-act="${act}" data-t="${t[0]}" aria-current="${cur===t[0]?"step":"false"}">${t[1]}</button>`).join("")}</nav>`;
/* ---- customer dashboard ---- */
async function custView(){const p=PV?{full_name:"Sample Customer A",email:"customer.a@example.com",phone:""}:(DB.profile||{});
 const head=`${pvBar("customer")}<header class="dh"><div><p class="label">Your account</p><h2 class="serif">${esc(p.full_name||"Welcome")}</h2></div><div class="dh-r"><button type="button" class="link" data-act="logout">${PV?"Exit preview":"Sign out"}</button></div></header>${tabs([["appts","Appointments"],["settings","Account settings"]],ctab,"ctab")}`;
 if(ctab==="settings")return shell(`<div class="dash">${head}<section class="set"><h3 class="serif">Profile</h3>${field("pf-nm","Full name","text","name",`value="${esc(p.full_name||"")}"`)}${field("pf-ph","Phone / WhatsApp","tel","tel",`value="${esc(p.phone||"")}"`)}<p class="cfg">Email: ${esc(p.email||"")}. To change it, contact the studio.</p>${err("")}<div class="send"><button type="button" class="btn" data-act="saveprofile"><span>Save profile</span></button><button type="button" class="link" data-act="resetpw">Email me a password reset link</button></div></section></div>`,"light");
 shell(`<div class="dash">${head}<p class="body">Loading your appointments...</p></div>`,"light");
 const r=await custData();if(expired(r))return;if(r.error)return shell(`<div class="dash">${head}<p class="err">${esc(friendly(r.error))}</p></div>`,"light");
 const today=ymd(new Date()),up=r.data.filter(b=>b.appointment_date>=today&&["pending","confirmed"].includes(b.status)).sort((a,b)=>a.appointment_date.localeCompare(b.appointment_date)),past=r.data.filter(b=>!up.includes(b));
 const card=b=>`<details class="bkc"><summary><span class="serif">${esc(dFmt(b.appointment_date))}, ${esc(b.appointment_time.slice(0,5))}${dt()}</span>${chip(b.status)}<span>${money(b.total_price)}</span></summary><div class="bkd">${b.booking_items.map(i=>`<div class="sum-row"><span>${esc(i.name)}</span><span>${money(i.price)}</span></div>`).join("")}<div class="sum-row"><span>Estimated duration</span><span>${fmtDur(b.total_duration)}</span></div>${b.notes?`<p class="cfg">Notes: ${esc(b.notes)}</p>`:""}<p class="cfg">${{pending:"Awaiting confirmation from the studio.",confirmed:"Confirmed by the studio.",completed:"Completed.",cancelled:"Cancelled."}[b.status]||""}</p>${b.status==="pending"?`<button type="button" class="link" data-act="cancel" data-id="${b.id}">Cancel this request</button>`:""}</div></details>`;
 const empty='<div class="empty-lux"><i class="orn" aria-hidden="true"></i><p class="serif">No appointments yet.</p><p class="body">When you request a session, it will appear here with its status, from pending to confirmed.</p><a class="btn" href="#book" data-close><span>Reserve your session</span><span aria-hidden="true">→</span></a></div>';
 shell(`<div class="dash">${head}${err("")}${r.data.length?`<section><h3 class="serif">Upcoming</h3>${up.length?up.map(card).join(""):'<p class="body">Nothing upcoming.</p>'}<h3 class="serif">History</h3>${past.length?past.map(card).join(""):'<p class="body">No past appointments.</p>'}</section>`:empty}</div>`,"light")}
async function custData(){if(PV)return{data:PV==="empty"?[]:demoBK().filter(b=>b.customer_id==="d1")};return DB.client.from("bookings").select("*,booking_items(*)").order("appointment_date",{ascending:false})}
/* ---- admin dashboard (dark espresso) ---- */
async function admData(){if(PV)return{b:{data:demoBK()},pr:{data:[{id:"d1",full_name:"Sample Customer A",email:"customer.a@example.com",phone:""},{id:"d2",full_name:"Sample Customer B",email:"customer.b@example.com",phone:""}]},sv:{data:demoSvc()}};
 const[b,pr,sv]=await Promise.all([DB.client.from("bookings").select("*,profiles(full_name,email,phone),booking_items(*)").order("appointment_date",{ascending:true}),DB.client.from("profiles").select("*").eq("role","customer").order("created_at",{ascending:false}),DB.client.from("services").select("*").order("sort_order")]);return{b,pr,sv}}
async function admView(){shell(`<div class="dash">${pvBar("admin")}<p class="body">Loading...</p></div>`,"dark admin");
 const{b,pr,sv}=await admData();if(expired(b))return;const bad=b.error||pr.error||sv.error;if(bad)return shell(`<div class="dash">${pvBar("admin")}<p class="err">${esc(friendly(bad))}</p><button type="button" class="link" data-act="logout">Sign out</button></div>`,"dark admin");
 const bk=b.data,cnt=s=>bk.filter(x=>x.status===s).length,today=ymd(new Date());
 const head=`${pvBar("admin")}<header class="dh"><div><p class="label">Studio admin</p><h2 class="serif">Dashboard</h2></div><div class="dh-r"><button type="button" class="link" data-act="logout">${PV?"Exit preview":"Sign out"}</button></div></header>${tabs([["overview","Overview"],["bookings","Bookings"],["customers","Customers"],["services","Services"],["prices","Prices"]],tab,"tab")}`;
 const sel=x=>`<select data-act="status" data-id="${x.id}" aria-label="Booking status">${["pending","confirmed","completed","cancelled"].map(s=>`<option value="${s}" ${x.status===s?"selected":""}>${cap(s)}</option>`).join("")}</select>`;
 const bcard=x=>`<details class="bkc"><summary><span class="serif">${esc(dFmt(x.appointment_date))}, ${esc(x.appointment_time.slice(0,5))}${dt()}</span><span>${esc(x.profiles?x.profiles.full_name||x.profiles.email:"")}</span>${chip(x.status)}<span>${money(x.total_price)}</span></summary><div class="bkd">${x.booking_items.map(i=>`<div class="sum-row"><span>${esc(i.name)}</span><span>${money(i.price)}</span></div>`).join("")}<div class="sum-row"><span>Duration</span><span>${fmtDur(x.total_duration)}</span></div><div class="sum-row"><span>Contact</span><span>${esc(x.profiles?[x.profiles.phone,x.profiles.email].filter(Boolean).join(" / "):"")}</span></div>${x.notes?`<p class="cfg">Notes: ${esc(x.notes)}</p>`:""}<label class="label">Booking status ${sel(x)}</label></div></details>`;
 const none=t=>`<div class="empty-lux"><i class="orn" aria-hidden="true"></i><p class="serif">${t}</p></div>`;let main="";
 if(tab==="overview"){const nx=bk.filter(x=>x.appointment_date>=today&&["pending","confirmed"].includes(x.status)).slice(0,5);main=`<div class="stats">${[["Total bookings",bk.length],["Pending",cnt("pending")],["Confirmed",cnt("confirmed")],["Completed",cnt("completed")]].map(x=>`<div><b class="serif">${x[1]}</b><span>${x[0]}</span></div>`).join("")}</div><h3 class="serif">Upcoming appointments</h3>${nx.length?nx.map(bcard).join(""):none("Nothing upcoming.")}`}
 if(tab==="bookings")main=bk.length?bk.map(bcard).join(""):none("No bookings yet.");
 if(tab==="customers")main=pr.data.length?pr.data.map(c=>`<div class="sum-row"><span>${esc(c.full_name||"(no name)")}${dt()}<br><small>${esc(c.email)}${c.phone?" / "+esc(c.phone):""}</small></span><span>${bk.filter(x=>x.customer_id===c.id).length} bookings</span></div>`).join(""):none("No customers yet.");
 if(tab==="services")main=`<p class="cfg">Names, categories, durations and availability. Changes apply to the public menu.</p>${sv.data.map(s=>`<div class="svrow" data-id="${s.id}"><input aria-label="Name" data-f="name" value="${esc(s.name)}"><input aria-label="Category" data-f="category" value="${esc(s.category)}"><input aria-label="Minutes" data-f="duration" type="number" min="5" step="5" value="${s.duration}"><label class="chk"><input type="checkbox" data-f="is_active" ${s.is_active?"checked":""}> Active</label><button type="button" class="link" data-act="savesvc">Save</button></div>`).join("")}<h3 class="serif">Add a service</h3><div class="svrow" id="newsvc"><input aria-label="Name" data-f="name" placeholder="Name"><input aria-label="Category" data-f="category" placeholder="Category"><input aria-label="Minutes" data-f="duration" type="number" min="5" placeholder="Minutes"><input aria-label="Price" data-f="price" type="number" min="0" placeholder="Price"><label class="chk"><input type="checkbox" data-f="is_addon"> Add-on</label><button type="button" class="link" data-act="addsvc">Add</button></div>`;
 if(tab==="prices")main=`<p class="cfg">Past bookings keep the price they were made at.</p>${sv.data.map(s=>`<div class="prow" data-id="${s.id}"><span class="serif">${esc(s.name)}<br><small>${esc(s.category)}</small></span><input aria-label="Price for ${esc(s.name)}" data-f="price" type="number" min="0" step="1000" value="${s.price}"><button type="button" class="link" data-act="saveprice">Save</button></div>`).join("")}`;
 shell(`<div class="dash">${head}${err("")}<section>${main}</section></div>`,"dark admin")}
const showA=m=>{const e=$('#aErr');if(e)e.textContent=m||""};
const wait=(b,t)=>{b.disabled=true;b.dataset.l=b.innerHTML;b.firstElementChild.textContent=t};const unwait=b=>{b.disabled=false;b.innerHTML=b.dataset.l};
async function afterAuth(admin){await loadProfile();nav();if(admin&&(!DB.profile||DB.profile.role!=="admin")){await DB.client.auth.signOut();DB.user=null;DB.profile=null;nav();return view("login","admin","This account does not have admin access.")}
 DB.profile&&DB.profile.role==="admin"?view("admin"):view("customer")}
async function loadProfile(){if(!DB.user){DB.profile=null;return}const r=await DB.client.from("profiles").select("full_name,email,phone,role").eq("id",DB.user.id).single();DB.profile=r.error?null:r.data}
const WRITES=["saveprofile","cancel","savesvc","addsvc","saveprice","resetpw"];
acct.addEventListener("click",async e=>{if(e.target.closest("[data-close]")){closeAcct();return}const b=e.target.closest("[data-act]");if(!b)return;const a=b.dataset.act,v=id=>$("#"+id)&&$("#"+id).value;
 const mode=()=>acBody.querySelector(".ac-form")?.dataset.mode||"customer";
 if(a==="mode")return view("login",b.dataset.m);if(a==="loginview")return view("login","customer");if(a==="regview")return view("register");if(a==="resetview")return view("reset");
 if(a==="showpw"){const i=$("#"+b.dataset.for);i.type=i.type==="password"?"text":"password";b.textContent=i.type==="password"?"Show":"Hide";return}
 if(a==="pv"&&!DB.on){pvKind=b.dataset.k;PV="data";tab="overview";ctab="appts";return view(pvKind)}
 if(a==="pvdata"){PV="data";return view("customer")}if(a==="pvempty"){PV="empty";return view("customer")}if(a==="pvexit"||(a==="logout"&&PV)){PV=null;return view("login",pvKind,"Preview closed. No one was signed in.")}
 if(a==="tab"){tab=b.dataset.t;return admView()}if(a==="ctab"){ctab=b.dataset.t;return custView()}
 if(PV&&WRITES.includes(a))return showA("Preview only: nothing is saved.");
 if(!DB.on&&["login","register","sendreset","setpw"].includes(a)){
  if(a==="login"){if(!validEm(v("a-em").trim()))return showA("Enter a valid email address.");if(!v("a-pw"))return showA("Enter your password.")}
  if(a==="register"){if(v("r-nm").trim().length<2)return showA("Please enter your full name.");if(!validEm(v("r-em").trim()))return showA("Enter a valid email address.");if(v("r-pw").length<8)return showA("Password must be at least 8 characters.")}
  if(a==="sendreset"&&!validEm(v("p-em").trim()))return showA("Enter a valid email address.");
  return showA(NOAUTH)}
 if(a==="logout"){await DB.client.auth.signOut();DB.user=null;DB.profile=null;nav();view("login","customer","You have been signed out.");return}
 if(a==="login"){const em=v("a-em").trim(),pw=v("a-pw");if(!validEm(em))return showA("Enter a valid email address.");if(!pw)return showA("Enter your password.");
  const rem=$("#a-rem").checked;if((ls.get("bsn-remember")!=="0")!==rem){ls.set("bsn-remember",rem?"1":"0");attach(mk(rem))}
  wait(b,"Signing in...");const r=await DB.client.auth.signInWithPassword({email:em,password:pw});if(r.error){unwait(b);return showA(friendly(r.error))}DB.user=r.data.user;return afterAuth(mode()==="admin")}
 if(a==="register"){const nm=v("r-nm").trim(),em=v("r-em").trim(),pw=v("r-pw");if(nm.length<2)return showA("Please enter your full name.");if(!validEm(em))return showA("Enter a valid email address.");if(pw.length<8)return showA("Password must be at least 8 characters.");
  wait(b,"Creating...");const r=await DB.client.auth.signUp({email:em,password:pw,options:{data:{full_name:nm,phone:v("r-ph").trim()},emailRedirectTo:location.origin+location.pathname}});if(r.error){unwait(b);return showA(friendly(r.error))}
  if(r.data.session){DB.user=r.data.user;return afterAuth(false)}return view("login","customer","Account created. Check your email to confirm it, then sign in.")}
 if(a==="sendreset"){const em=v("p-em").trim();if(!validEm(em))return showA("Enter a valid email address.");wait(b,"Sending...");const r=await DB.client.auth.resetPasswordForEmail(em,{redirectTo:location.origin+location.pathname});unwait(b);return showA(r.error?friendly(r.error):"If an account exists for that email, a reset link is on its way.")}
 if(a==="resetpw"){const r=await DB.client.auth.resetPasswordForEmail(DB.profile.email,{redirectTo:location.origin+location.pathname});return showA(r.error?friendly(r.error):"A reset link is on its way to your email.")}
 if(a==="setpw"){const pw=v("n-pw");if(pw.length<8)return showA("Password must be at least 8 characters.");const r=await DB.client.auth.updateUser({password:pw});return r.error?showA(friendly(r.error)):afterAuth(false)}
 if(a==="saveprofile"){const r=await DB.client.from("profiles").update({full_name:v("pf-nm").trim(),phone:v("pf-ph").trim()||null}).eq("id",DB.user.id);if(expired(r))return;if(r.error)return showA(friendly(r.error));await loadProfile();return custView()}
 if(a==="cancel"){const r=await DB.client.rpc("cancel_my_booking",{p_id:b.dataset.id});if(expired(r))return;await custView();return showA(r.error?friendly(r.error):"Request cancelled.")}
 if(a==="saveprice"){const row=b.closest(".prow"),p=Number(row.querySelector("[data-f=price]").value);if(!(p>=0))return showA("Enter a valid price.");const r=await DB.client.from("services").update({price:p}).eq("id",row.dataset.id);if(expired(r))return;if(r.error)return showA(friendly(r.error));await loadServices();return showA("Price saved.")}
 if(a==="savesvc"||a==="addsvc"){const row=b.closest(".svrow"),f=k=>row.querySelector(`[data-f=${k}]`),o={name:f("name").value.trim(),category:f("category").value.trim(),duration:parseInt(f("duration").value,10)};
  if(!o.name||!o.category||!(o.duration>0))return showA("Name, category and minutes are required.");
  let r;if(a==="savesvc"){o.is_active=f("is_active").checked;r=await DB.client.from("services").update(o).eq("id",row.dataset.id)}else{o.price=Number(f("price").value);if(!(o.price>=0))return showA("Enter a valid price.");o.is_addon=f("is_addon").checked;o.slug=o.name.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")+"-"+Math.random().toString(36).slice(2,6);r=await DB.client.from("services").insert(o)}
  if(expired(r))return;if(r.error)return showA(friendly(r.error));await loadServices();return admView()}});
acct.addEventListener("change",async e=>{const s=e.target.closest('[data-act="status"]');if(!s)return;if(PV){showA("Preview only: nothing is saved.");return admView()}const r=await DB.client.from("bookings").update({status:s.value}).eq("id",s.dataset.id);if(expired(r))return;if(r.error){showA(friendly(r.error));return admView()}admView()});
acct.addEventListener("keydown",e=>{if(e.key==="Escape")return closeAcct();
 if(e.key==="Enter"&&e.target.tagName==="INPUT"&&e.target.type!=="checkbox"&&!e.target.closest(".svrow,.prow")){const f=e.target.closest(".ac-form,.set");const bt=f&&f.querySelector(".btn[data-act]");if(bt){e.preventDefault();bt.click()}}
 if(e.key==="Tab"){const f=[...acct.querySelectorAll("button:not([disabled]),input,select,a[href]")].filter(x=>x.offsetParent!==null);if(!f.length)return;const i=f.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();f[f.length-1].focus()}else if(!e.shiftKey&&i===f.length-1){e.preventDefault();f[0].focus()}}});
navA.addEventListener("click",()=>openAcct());
async function loadServices(){const r=await DB.client.from("services").select("*").eq("is_active",true).order("sort_order");if(r.error||!r.data.length)return;
 const cats=[],m={};MENU.addons=[];r.data.forEach(s=>{const it={id:s.id,name:s.name,desc:s.description,duration:s.duration,price:Number(s.price)};if(s.is_addon)MENU.addons.push(it);else{if(!m[s.category]){m[s.category]={id:s.category,name:s.category,note:"",items:[]};cats.push(m[s.category])}m[s.category].items.push(it)}});
 MENU.categories=cats;CONFIG.pricesAreVerified=true;S.sel=new Set([...S.sel].filter(id=>r.data.some(x=>x.id===id)));$('#priceNote').textContent="";renderMenuUI(true);render();window.ScrollTrigger&&ScrollTrigger.refresh()}
function attach(c){if(DB.sub)DB.sub.unsubscribe();DB.client=c;const x=c.auth.onAuthStateChange((ev,s)=>{DB.user=s?s.user:null;setTimeout(async()=>{if(ev==="PASSWORD_RECOVERY"){acct.hidden=false;document.documentElement.style.overflow="hidden";view("recovery");return}await loadProfile();nav();if(ev==="SIGNED_OUT"&&!acct.hidden)view("login","customer");render()},0)});DB.sub=x.data.subscription}
if(CONFIG.supabaseUrl&&CONFIG.supabaseAnonKey&&window.supabase){DB.on=true;attach(mk(ls.get("bsn-remember")!=="0"));DB.client.auth.getSession().then(async r=>{DB.user=r.data.session?r.data.session.user:null;await loadProfile();nav();render()});loadServices()}
/* the closing frame deliberately mirrors the opening image (reuses it at runtime, no duplicate file) */
{const s=$('.l1 img'),d=$('.cl-bg img');if(s&&d)d.src=s.src}
if(!window.gsap||!window.ScrollTrigger){document.documentElement.classList.remove('js');return}
gsap.registerPlugin(ScrollTrigger);ScrollTrigger.config({ignoreMobileResize:true});
history.scrollRestoration="manual";scrollTo(0,0);
const imgs=$$("img");imgs.forEach(i=>i.decoding="async");
/* decode every image and wait for fonts BEFORE the opening and before measuring pins: no first-scroll decode hitches, no late layout shift */
const ready=Promise.race([Promise.all([document.fonts?document.fonts.ready:0,...imgs.map(i=>i.decode?i.decode().catch(()=>{}):0)]),new Promise(r=>setTimeout(r,3000))]);
const mm=gsap.matchMedia();
mm.add({d:"(min-width: 900px)",ok:"(prefers-reduced-motion: no-preference)"},ctx=>{
 const {d,ok}=ctx.conditions;
 if(!ok){document.documentElement.classList.add('rm');document.documentElement.classList.remove('js');return}
 const DK="#211A17",IV="#E9E1D6",IO="power2.inOut",IO3="power3.inOut",OUT="expo.out",SOFT="sine.inOut";
 /* 1 — OPENING: one continuous gesture. The image starts easing in the moment the slit appears and keeps settling while the headline arrives. */
 gsap.set(".hero-ln>span,.sty .ln>span",{yPercent:115});gsap.set([".hi","nav",".sty .lead"],{opacity:0});gsap.set(".l1 img",{scale:1.5});
 const intro=gsap.timeline({paused:true,defaults:{ease:"power3.out"}})
  .fromTo(".im",{opacity:0,letterSpacing:"0.7em"},{opacity:1,letterSpacing:"0.2em",duration:1.8},.1)
  .to(".l1 img",{scale:1.04,duration:3.8,ease:"power2.out"},1.1)
  .to(".l1",{clipPath:"inset(0% 49.6% 0% 49.6%)",duration:1,ease:IO},1.1)
  .to(".im",{opacity:0,duration:.6,ease:"power2.in"},1.5)
  .to(".l1",{clipPath:"inset(0% 0% 0% 0%)",duration:1.7,ease:IO3},1.9)
  .to(".hero-ln>span",{yPercent:0,duration:1.5,stagger:.12,ease:OUT},2.8)
  .to([".hi","nav"],{opacity:1,duration:1.2,stagger:.2,ease:"power2.out"},3.5);
 ready.then(()=>{ScrollTrigger.refresh();intro.play()});
 const drift=gsap.to(".l1 img",{yPercent:-3,duration:14,ease:"sine.inOut",yoyo:true,repeat:-1});
 ScrollTrigger.create({trigger:".stage",start:"top top",end:"+=450%",onToggle:s=>s.isActive?drift.resume():drift.pause()});
 /* 2 — STAGE: every segment overlaps the one before it, and properties that change together share one ease so they stay in sync */
 const win=d?"inset(14% 7% 14% 54%)":"inset(36% 8% 6% 8%)";
 gsap.timeline({defaults:{ease:IO},scrollTrigger:{trigger:".stage",start:"top top",end:"+=450%",pin:true,scrub:1.2,anticipatePin:1}})
  .to(".hero-ln:nth-child(1)",{x:"-16vw",duration:3.2,ease:"power2.in"},0).to(".hero-ln:nth-child(3)",{x:"16vw",duration:3.2,ease:"power2.in"},0)
  .to(".l1w",{scale:1.35,duration:5.5,ease:"power1.inOut"},0).to([".hd",".vlabel"],{opacity:0,duration:1.6,ease:"power1.in"},1.4).set(".hd",{pointerEvents:"none"},3)
  .to(".l2",{clipPath:"inset(0% 0% 0% 0%)",duration:2.8,ease:IO3},2.2)
  .fromTo(".l2 img",{scale:1.45},{scale:1.04,duration:5.3,ease:"power2.out"},2.2)
  .fromTo(".s2",{opacity:0},{opacity:1,duration:1.4,ease:"power1.out"},3.6)
  .to(".sty .ln>span",{yPercent:0,duration:1.3,stagger:.3,ease:"power3.out"},4.8)
  .fromTo(".s2",{opacity:1},{opacity:0,duration:1.8,immediateRender:false},7.5)
  .fromTo(".stage",{backgroundColor:DK},{backgroundColor:IV,duration:2.8,immediateRender:false},7.5)
  .fromTo(".l2",{clipPath:"inset(0% 0% 0% 0%)"},{clipPath:win,duration:2.8,immediateRender:false},7.5)
  .fromTo(".l2 img",{scale:1.04},{scale:1,duration:2.8,immediateRender:false},7.5).to(".l1w",{opacity:0,duration:.4,ease:"none"},7.5)
  .to(".sty",{color:DK,duration:2.4},7.5).to(".sty .lead",{opacity:1,duration:1.2,ease:"power2.out"},8.8)
  .to({},{duration:1.2});
 /* panels: a new world grows from the previous one, starting exactly as the last pin releases */
 const panel=s=>gsap.fromTo(s.querySelector(".bg"),{clipPath:"inset(10% 5% 0% 5%)"},{clipPath:"inset(0% 0% 0% 0%)",ease:"power2.out",scrollTrigger:{trigger:s,start:"top bottom",end:"top 5%",scrub:.6}});
 /* 3 — COLLECTION */
 const hs=$('#hs'),track=$('#track');
 panel($('.coll'));
 if(d){
  const dist=()=>Math.max(0,track.scrollWidth-innerWidth),bar=gsap.quickSetter("#bar","scaleX"),hud=gsap.quickSetter(".hud","opacity"),cnt=$('#cnt');let last=0;
  const tw=gsap.to(track,{x:()=>-dist(),ease:"none" /* required for containerAnimation */,scrollTrigger:{trigger:hs,start:"top top",end:()=>"+="+dist(),pin:true,scrub:1,invalidateOnRefresh:true,anticipatePin:1,onUpdate:s=>{const p=s.progress;bar(p);hud(Math.min(1,p*14,(1-p)*14));const n=Math.min(7,1+Math.floor(p*7.99));if(n!==last){last=n;cnt.textContent="0"+n}}}});
  $$(".piece").forEach(p=>{
   gsap.fromTo(p.querySelector(".rv"),{clipPath:"inset(0% 100% 0% 0%)"},{clipPath:"inset(0% 0% 0% 0%)",ease:"power2.inOut",scrollTrigger:{trigger:p,containerAnimation:tw,start:"left 96%",end:"left 46%",scrub:true}});
   gsap.fromTo(p.querySelector("img"),{xPercent:-3},{xPercent:3,ease:"none" /* parallax stays linear on purpose */,scrollTrigger:{trigger:p,containerAnimation:tw,start:"left right",end:"right left",scrub:true}});
   gsap.fromTo(p.querySelector("figcaption"),{x:70},{x:-20,ease:"power1.out",scrollTrigger:{trigger:p,containerAnimation:tw,start:"left 85%",end:"right 40%",scrub:true}});
  });
  gsap.to(".gt",{x:()=>innerWidth*.3,ease:"none",scrollTrigger:{trigger:".gt",containerAnimation:tw,start:"left 60%",end:"right left",scrub:true}});
 }
 /* BRIDGE (Collection to Process): one scrubbed timeline over the exact range where the collection leaves and the process scene rises.
    Captions go first, the frames recede from the last one backwards, and the process window opens and its headline rises as the collection fades. */
 gsap.timeline({defaults:{ease:IO},scrollTrigger:{trigger:".art",start:"top bottom",end:"top top",scrub:1.2}})
  .to(".piece figcaption,.hud",{opacity:0,duration:.35,ease:"power1.in"},0)
  .to(".piece",{opacity:.22,scale:.95,duration:1,ease:"power2.inOut",stagger:{each:.02,from:"end"}},0)
  .to([".gt",".inter"],{opacity:.15,duration:1},0)
  .fromTo(".art-seam",{scaleX:0},{scaleX:1,duration:1,ease:"power3.inOut"},0)
  .fromTo(".art-img",{clipPath:"inset(47% 41% 47% 41%)"},{clipPath:"inset(32% 34% 32% 34%)",duration:1,ease:IO3},.15)
  .fromTo(".art-img img",{scale:1.85},{scale:1.5,duration:1,ease:"power2.out"},.15)
  .fromTo(".art-h .ln>span",{yPercent:115},{yPercent:0,duration:.8,stagger:.12,ease:"power3.out"},.3);
 /* 4 — ARTISTRY: continuous push-in; the zoom never reverses or stalls between steps */
 const stp=$$(".stp"),at=gsap.timeline({defaults:{ease:IO},scrollTrigger:{trigger:".art",start:"top top",end:"+=320%",pin:true,scrub:1.2,anticipatePin:1}});
 gsap.set(".stp .ln>span",{yPercent:115});gsap.set(".stp p",{opacity:0});
 at.fromTo(".art-img",{clipPath:"inset(32% 34% 32% 34%)"},{clipPath:"inset(0% 0% 0% 0%)",duration:2.6,ease:IO3,immediateRender:false},0)
  .fromTo(".art-img img",{scale:1.5},{scale:1.12,duration:2.6,ease:"power2.out",immediateRender:false},0)
  .to(".art-h .ln:nth-child(1)",{x:"-18vw",duration:2.6,ease:"power2.in"},0).to(".art-h .ln:nth-child(2)",{x:"18vw",duration:2.6,ease:"power2.in"},0).to(".art-h",{opacity:0,duration:1.2,ease:"power1.in"},1.2)
  .fromTo(".art-shade",{opacity:0},{opacity:1,duration:1.4,ease:"power1.out"},1.6)
  .fromTo(".art-img img",{scale:1.12},{scale:1.7,duration:6.4,ease:SOFT,immediateRender:false},2.6)
  /* client POV wipes up as the last step begins, then keeps drifting to the end */
  .to(".art-img2",{clipPath:"inset(0% 0% 0% 0%)",duration:1.7,ease:IO3},5.9)
  .fromTo(".art-img2 img",{scale:1.3},{scale:1.02,duration:3.7,ease:"power2.out"},5.9);
 stp.forEach((s,i)=>{const t=2.6+i*2,l=s.querySelectorAll(".ln>span"),p=s.querySelector("p");
  at.to(l,{yPercent:0,duration:.8,ease:"power3.out"},t).to(p,{opacity:.85,duration:.6,ease:"power1.out"},t+.3);
  if(i<2)at.to(l,{yPercent:-115,duration:.6,ease:"power2.in"},t+1.35).to(p,{opacity:0,duration:.4,ease:"power1.in"},t+1.3)});
 at.to({},{duration:1});
 /* 5 — STUDIO / SIGNATURE / BOOKING / CLOSE: smoothed parallax (scrub lag gives inertia) */
 ["#studio","#services","#signature","#book","#closing"].forEach(s=>panel($(s)));
 const par=(el,a,b,trig,sel)=>gsap.fromTo(el,a,{...b,ease:"none",scrollTrigger:{trigger:trig,start:"top bottom",end:"bottom top",scrub:.9}});
 par(".studio .p1",{yPercent:6},{yPercent:-8},".studio");par(".studio .p2",{yPercent:14},{yPercent:-10},".studio");par(".studio h2 .ln:nth-child(2)",{x:"6vw"},{x:"-4vw"},".studio");
 par(".sig h2 .ln:nth-child(1)",{x:"14vw"},{x:"-10vw"},".sig");par(".sig h2 .ln:nth-child(2)",{x:"-22vw"},{x:"8vw"},".sig");par(".sig .pic",{yPercent:20},{yPercent:-20},".sig");
 /* service rows: each hairline draws in as its row arrives */
 ScrollTrigger.batch(".svc",{start:"top 92%",once:true,onEnter:r=>gsap.to(r,{"--ln":1,duration:1.4,ease:OUT,stagger:.07,overwrite:true})});
 /* studio and signature photographs settle into their frames as they arrive, matching the collection wipes */
 [".studio .p1",".studio .p2",".sig .pic"].forEach(s=>gsap.fromTo(s+" img",{scale:1.3},{scale:1,ease:"power2.out",scrollTrigger:{trigger:s,start:"top 105%",end:"top 35%",scrub:.8}}));
 gsap.fromTo(".cl-bg",{clipPath:"inset(16% 10% 0% 10%)"},{clipPath:"inset(0% 0% 0% 0%)",ease:"power2.out",scrollTrigger:{trigger:".end",start:"top 85%",end:"top 5%",scrub:.8}});
 gsap.fromTo(".cl-bg img",{scale:1.3},{scale:1.04,ease:"power2.out",scrollTrigger:{trigger:".end",start:"top 85%",end:"bottom bottom",scrub:.8}});
 [".services h2",".reserve h2",".end h2"].forEach(h=>gsap.from(h+" .ln>span",{yPercent:115,duration:1.5,stagger:.12,ease:OUT,scrollTrigger:{trigger:h,start:"top 82%"}}));
});
})();
