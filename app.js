"use strict";
/* NeedSeek MVP — multi-page, all state in localStorage (demo, no server) */
var LS={needs:"needseek_needs_v1",offers:"needseek_offers_v1",user:"needseek_user_v1",accounts:"needseek_accounts_v1",settings:"needseek_settings_v1",activity:"needseek_activity_v1"};
var CATEGORIES=["Electronics","Home & Living","Vehicles","Services","Fashion","Jobs & Freelance","Education","Health","Other"];
function $(id){return document.getElementById(id);}
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,8);}
function inr(n){return "₹"+Number(n||0).toLocaleString("en-IN");}
function esc(s){return String(s==null?"":s).replace(/[&<>\"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function load(k,f){try{var r=localStorage.getItem(k);return r?JSON.parse(r):f;}catch(e){return f;}}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true;}catch(e){return false;}}
function toast(msg,type){var t=$("toast");if(!t)return;t.textContent=msg;t.className="show"+(type==="err"?" err":"");clearTimeout(t._h);t._h=setTimeout(function(){t.className="";},3400);}
function hashPass(pass,email){var s=email.toLowerCase()+"::"+pass,h=5381;for(var i=0;i<s.length;i++){h=((h<<5)+h+s.charCodeAt(i))>>>0;}return "h"+h.toString(36);}
function currentUser(){return load(LS.user,null);}
function setSession(u){save(LS.user,u);}
function logout(){localStorage.removeItem(LS.user);window.location.href="index.html";}
function logActivity(icon,text){var a=load(LS.activity,[]);a.unshift({id:uid(),icon:icon,text:text,ts:Date.now()});save(LS.activity,a.slice(0,60));}
function validEmail(e){return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);}
function setInvalid(id,bad){var el=$(id);if(el)el.classList.toggle("invalid",!!bad);return !bad;}

/* ---------- demo seed (clearly labelled DEMO) ---------- */
function demoSeed(){
  var now=Date.now(),day=864e5;
  var needs=[
    {id:"demo1",title:"Used iPhone 13, 128GB, battery health 85%+",cat:"Electronics",budget:32000,deadline:new Date(now+3*day).toISOString().slice(0,10),location:"Guwahati, Assam",desc:"Demo listing. Any colour, bill preferred, no screen damage.",owner:"Demo Buyer",demo:true,created:now-2*36e5,dealOfferId:null,stage:null,closed:false},
    {id:"demo2",title:"Plumber for bathroom leakage — urgent",cat:"Services",budget:1500,deadline:new Date(now+1*day).toISOString().slice(0,10),location:"Bongaigaon, Assam",desc:"Demo listing. Leakage under washbasin, visit today if possible.",owner:"Demo Buyer",demo:true,created:now-5*36e5,dealOfferId:null,stage:null,closed:false},
    {id:"demo3",title:"Logo + brand kit for a cloud kitchen",cat:"Jobs & Freelance",budget:5000,deadline:new Date(now+5*day).toISOString().slice(0,10),location:"Remote",desc:"Demo listing. Logo, menu template and Instagram kit.",owner:"Demo Buyer",demo:true,created:now-26*36e5,dealOfferId:null,stage:null,closed:false}
  ];
  var offers=[
    {id:"do1",needId:"demo1",seller:"Demo Seller A",price:29500,days:1,note:"Demo offer. Battery 88%, bill included.",demo:true,created:now-36e5},
    {id:"do2",needId:"demo1",seller:"Demo Seller B",price:30800,days:2,note:"Demo offer. 3-month shop warranty.",demo:true,created:now-18e5},
    {id:"do3",needId:"demo1",seller:"Demo Seller C",price:31200,days:0,note:"Demo offer. Same-day pickup.",demo:true,created:now-9e5},
    {id:"do4",needId:"demo2",seller:"Demo Plumber",price:1200,days:0,note:"Demo offer. Visit + basic repair included.",demo:true,created:now-3*36e5},
    {id:"do5",needId:"demo3",seller:"Demo Designer",price:4500,days:4,note:"Demo offer. 2 concepts + revisions.",demo:true,created:now-20*36e5}
  ];
  return {needs:needs,offers:offers};
}
function ensureData(){
  if(!localStorage.getItem(LS.needs)){var s=demoSeed();save(LS.needs,s.needs);save(LS.offers,s.offers);}
}
var needs=[],offers=[];
function loadData(){ensureData();needs=load(LS.needs,[]);offers=load(LS.offers,[]);}
function persist(){save(LS.needs,needs);save(LS.offers,offers);}
function offersFor(id){return offers.filter(function(o){return o.needId===id;});}
function needById(id){return needs.find(function(n){return n.id===id;});}
function needStatus(n){if(n.dealOfferId)return "deal";if(n.closed)return "closed";return offersFor(n.id).length?"offers":"open";}
function statusLabel(s){return {open:"Open",offers:"Has offers",deal:"Deal accepted",closed:"Closed"}[s]||s;}
function daysLeft(d){var diff=Math.ceil((new Date(d+"T23:59:59")-Date.now())/864e5);if(diff<0)return "deadline passed";if(diff===0)return "needed today";if(diff===1)return "needed tomorrow";return "needed in "+diff+" days";}
function timeAgo(ts){var s=Math.floor((Date.now()-ts)/1000);if(s<60)return "just now";if(s<3600)return Math.floor(s/60)+"m ago";if(s<86400)return Math.floor(s/3600)+"h ago";return Math.floor(s/86400)+"d ago";}

/* ---------- landing / shared nav ---------- */
function initNav(){
  var u=currentUser(),r=$("navAuth");
  if(r&&u){r.innerHTML='<a class="btn btn-ghost btn-sm" href="dashboard.html">Dashboard</a><a class="btn btn-primary btn-sm" href="dashboard.html">'+esc(u.name.split(" ")[0])+' →</a><button class="burger" onclick="document.getElementById(\'mainNav\').classList.toggle(\'open\')" aria-label="Menu">☰</button>';}
  document.querySelectorAll(".faq-q").forEach(function(b){b.addEventListener("click",function(){b.parentElement.classList.toggle("open");});});
}

/* ---------- auth pages ---------- */
function initSignup(){
  if(currentUser()){/* stay, allow switching account */}
  $("signupForm").addEventListener("submit",function(e){
    e.preventDefault();
    var name=$("suName").value.trim(),email=$("suEmail").value.trim().toLowerCase(),pass=$("suPass").value;
    var ok=setInvalid("f-suName",name.length<2)&setInvalid("f-suEmail",!validEmail(email))&setInvalid("f-suPass",pass.length<6);
    if(!ok)return;
    var accounts=load(LS.accounts,{});
    if(accounts[email]){toast("Account already exists for this email — log in instead.","err");return;}
    accounts[email]={name:name,email:email,passHash:hashPass(pass,email),created:Date.now()};
    save(LS.accounts,accounts);
    setSession({name:name,email:email,guest:false});
    logActivity("👋","Account created (demo, this browser only)");
    window.location.href="dashboard.html";
  });
}
function initLogin(){
  $("loginForm").addEventListener("submit",function(e){
    e.preventDefault();
    var email=$("liEmail").value.trim().toLowerCase(),pass=$("liPass").value;
    var ok=setInvalid("f-liEmail",!validEmail(email))&setInvalid("f-liPass",pass.length<6);
    if(!ok)return;
    var acc=load(LS.accounts,{})[email];
    if(!acc){toast("No demo account for this email in this browser — sign up first, or use Demo guest.","err");return;}
    if(acc.passHash!==hashPass(pass,email)){toast("Wrong password for this demo account.","err");return;}
    setSession({name:acc.name,email:email,guest:false});
    logActivity("🔐","Logged in");
    window.location.href="dashboard.html";
  });
  $("guestBtn").addEventListener("click",function(){
    setSession({name:"Demo Guest",email:"guest@demo.local",guest:true});
    logActivity("👀","Entered as demo guest");
    window.location.href="dashboard.html";
  });
}

/* ---------- dashboard ---------- */
var offerTargetId=null;
function switchTab(name){
  document.querySelectorAll(".view").forEach(function(v){v.classList.toggle("active",v.id==="view-"+name);});
  document.querySelectorAll("[data-tab]").forEach(function(b){b.classList.toggle("active",b.getAttribute("data-tab")===name);});
  if(name==="board")renderBoard();
  if(name==="offers"){renderOfferSelect();renderOffers();}
  if(name==="deals")renderDeals();
  if(name==="activity")renderActivity();
  renderStats();
}
function fillCategories(){
  var opts=CATEGORIES.map(function(c){return '<option value="'+esc(c)+'">'+esc(c)+"</option>";}).join("");
  if($("filterCat"))$("filterCat").innerHTML='<option value="">All categories</option>'+opts;
  if($("needCat"))$("needCat").innerHTML='<option value="">Choose a category…</option>'+opts;
}
function renderStats(){
  if(!$("stNeeds"))return;
  var deals=needs.filter(function(n){return n.dealOfferId;});
  var saved=deals.reduce(function(sum,n){var o=offers.find(function(x){return x.id===n.dealOfferId;});return sum+(o?Math.max(0,n.budget-o.price):0);},0);
  $("stNeeds").textContent=needs.length;
  $("stOffers").textContent=offers.length;
  $("stDeals").textContent=deals.length;
  $("stSaved").textContent=inr(saved);
  if($("countBoard"))$("countBoard").textContent=needs.length;
  if($("countOffers"))$("countOffers").textContent=offers.length;
}
function renderBoard(){
  var q=($("searchInput").value||"").toLowerCase(),cat=$("filterCat").value,st=$("filterStatus").value,sort=$("sortBy").value;
  var list=needs.filter(function(n){
    return (!q||(n.title+" "+n.desc+" "+n.location).toLowerCase().indexOf(q)>-1)&&(!cat||n.cat===cat)&&(!st||needStatus(n)===st);
  });
  list.sort(function(a,b){
    if(sort==="budgetHigh")return b.budget-a.budget;
    if(sort==="budgetLow")return a.budget-b.budget;
    if(sort==="deadline")return new Date(a.deadline)-new Date(b.deadline);
    if(sort==="offers")return offersFor(b.id).length-offersFor(a.id).length;
    return b.created-a.created;
  });
  $("boardEmpty").style.display=list.length?"none":"block";
  $("boardList").innerHTML=list.map(function(n){
    var s=needStatus(n),cnt=offersFor(n.id).length;
    return '<article class="need"><div class="need-meta"><span class="tag tag-'+(s==="deal"?"deal":s==="closed"?"closed":"open")+'">'+statusLabel(s)+'</span><span class="tag tag-demo" style="'+(n.demo?"":"display:none")+'">Demo</span><span class="hint">'+esc(n.cat)+' · '+daysLeft(n.deadline)+' · '+timeAgo(n.created)+'</span></div>'
      +"<h4>"+esc(n.title)+"</h4><p>"+esc(n.desc||"No extra details.")+"</p>"
      +'<p class="hint" style="margin-top:8px">📍 '+esc(n.location||"Location not set")+" · by "+esc(n.owner||"Buyer")+" · "+cnt+" offer"+(cnt===1?"":"s")+"</p>"
      +'<div class="need-foot"><span class="budget">'+inr(n.budget)+'</span><span class="hint">budget</span>'
      +'<button class="btn btn-sm" onclick="viewOffers(\''+n.id+'\')">Compare offers</button>'
      +(s==="deal"||s==="closed"?"":'<button class="btn btn-primary btn-sm" onclick="openOfferModal(\''+n.id+'\')">Send offer</button>')
      +"</div></article>";
  }).join("");
  renderStats();
}
function viewOffers(id){switchTab("offers");$("offerNeedSelect").value=id;renderOffers();}
function fillExample(){
  $("needTitle").value="Study table + chair, good condition";
  $("needCat").value="Home & Living";$("needBudget").value="4500";
  var d=new Date(Date.now()+4*864e5);$("needDeadline").value=d.toISOString().slice(0,10);
  $("needLocation").value="Guwahati, Assam";$("needDesc").value="Wooden preferred, delivery to home if possible.";
  updateDescCount();
}
function updateDescCount(){if($("descCount"))$("descCount").textContent=$("needDesc").value.length;}
function submitNeed(e){
  e.preventDefault();
  var title=$("needTitle").value.trim(),cat=$("needCat").value,budget=Number($("needBudget").value),deadline=$("needDeadline").value;
  var today=new Date();today.setHours(0,0,0,0);
  var ok=setInvalid("f-title",title.length<8)&setInvalid("f-cat",!cat)&setInvalid("f-budget",!(budget>0))&setInvalid("f-deadline",!deadline||new Date(deadline)<today);
  if(!ok)return;
  var u=currentUser();
  needs.unshift({id:uid(),title:title,cat:cat,budget:budget,deadline:deadline,location:$("needLocation").value.trim(),desc:$("needDesc").value.trim(),owner:u?u.name:"Buyer",demo:false,created:Date.now(),dealOfferId:null,stage:null,closed:false});
  persist();logActivity("📝","Posted need: "+title);
  e.target.reset();updateDescCount();
  toast("Need published on the board ✓");
  switchTab("board");
}
function renderOfferSelect(keepId){
  var sel=$("offerNeedSelect"),prev=keepId||sel.value;
  sel.innerHTML=needs.map(function(n){return '<option value="'+n.id+'">'+esc(n.title)+" — "+inr(n.budget)+(n.demo?" (DEMO)":"")+"</option>";}).join("")||'<option value="">No needs yet</option>';
  if(prev&&needById(prev))sel.value=prev;
}
function renderOffers(){
  var id=$("offerNeedSelect").value,n=needById(id),area=$("offersArea"),sum=$("offerSummary");
  if(!n){sum.innerHTML="";area.innerHTML='<div class="empty"><div class="big">🗂️</div><h4>No need selected</h4><p>Post a need first, then seller offers appear here.</p></div>';return;}
  var list=offersFor(id).slice().sort(function(a,b){return a.price-b.price;});
  var best=list[0];
  sum.innerHTML='<div class="need" style="margin-bottom:18px"><div class="need-meta"><span class="tag tag-open">'+statusLabel(needStatus(n))+'</span>'+(n.demo?'<span class="tag tag-demo">Demo</span>':"")+'<span class="hint">'+esc(n.cat)+" · "+daysLeft(n.deadline)+"</span></div><h4>"+esc(n.title)+'</h4><p>Budget <b style="color:var(--orange)">'+inr(n.budget)+"</b> · "+list.length+" offer"+(list.length===1?"":"s")+(best?" · lowest "+inr(best.price)+" ("+(best.price<=n.budget?inr(n.budget-best.price)+" under budget":inr(best.price-n.budget)+" over budget")+")":"")+"</p></div>";
  $("addOfferBtn").disabled=!!n.dealOfferId||n.closed;
  if(!list.length){area.innerHTML='<div class="empty"><div class="big">⚖️</div><h4>No offers yet</h4><p>Sellers have not offered on this need yet. Add a seller offer to see comparison work.</p></div>';return;}
  area.innerHTML='<div class="table-wrap"><table><thead><tr><th>Seller</th><th>Price</th><th>Vs budget</th><th>Delivery</th><th>Note</th><th></th></tr></thead><tbody>'
    +list.map(function(o,i){
      var diff=n.budget-o.price,accepted=n.dealOfferId===o.id;
      return '<tr class="'+(i===0?"best-row":"")+'"><td><b>'+esc(o.seller)+"</b>"+(o.demo?' <span class="tag tag-demo">Demo</span>':"")+(i===0?' <span class="tag tag-best">Lowest</span>':"")+(accepted?' <span class="tag tag-deal">Accepted</span>':"")+'<br><span class="hint">'+timeAgo(o.created)+"</span></td>"
      +"<td><b>"+inr(o.price)+"</b></td><td>"+(diff>=0?'<span style="color:var(--green);font-weight:800">'+inr(diff)+" under</span>":'<span style="color:var(--red);font-weight:800">'+inr(-diff)+" over</span>")+"</td>"
      +"<td>"+(o.days===0?"Same day":o.days+" day"+(o.days===1?"":"s"))+"</td><td>"+esc(o.note||"—")+"</td>"
      +"<td>"+(accepted?'<span class="tag tag-deal">Deal</span>':n.dealOfferId?"":'<button class="btn btn-primary btn-sm" onclick="acceptOffer(\''+o.id+'\')">Accept deal</button>')+"</td></tr>";
    }).join("")+"</tbody></table></div>";
  renderStats();
}
function openOfferModal(needId){
  offerTargetId=needId||$("offerNeedSelect").value;
  var n=needById(offerTargetId);
  if(!n){toast("Post or pick a need first.","err");return;}
  if(n.dealOfferId||n.closed){toast("This need already has an accepted deal.","err");return;}
  $("offerForText").textContent="For: "+n.title+" · budget "+inr(n.budget);
  $("offerOverlay").classList.add("show");
}
function closeOfferModal(){$("offerOverlay").classList.remove("show");}
function submitOffer(e){
  e.preventDefault();
  var seller=$("offerSeller").value.trim(),price=Number($("offerPrice").value),days=Number($("offerDays").value);
  var ok=setInvalid("f-seller",seller.length<2)&setInvalid("f-price",!(price>0))&setInvalid("f-days",!(days>=0&&days<=90));
  if(!ok)return;
  offers.unshift({id:uid(),needId:offerTargetId,seller:seller,price:price,days:days,note:$("offerNote").value.trim(),demo:false,created:Date.now()});
  persist();var n=needById(offerTargetId);
  logActivity("💬","Seller offer "+inr(price)+" from "+seller+(n?" on “"+n.title+"”":""));
  e.target.reset();closeOfferModal();toast("Offer sent ✓");
  switchTab("offers");$("offerNeedSelect").value=offerTargetId;renderOffers();
}
function acceptOffer(offerId){
  var o=offers.find(function(x){return x.id===offerId;});if(!o)return;
  var n=needById(o.needId);if(!n||n.dealOfferId)return;
  if(!confirm("Accept "+o.seller+"'s offer of "+inr(o.price)+" for “"+n.title+"”? This closes the need to new offers (demo — no payment happens)."))return;
  n.dealOfferId=o.id;n.stage="confirmed";persist();
  logActivity("🤝","Accepted deal: "+o.seller+" · "+inr(o.price)+" for “"+n.title+"”");
  toast("Deal accepted ✓ Track it in Deals.");
  renderOffers();renderDeals();renderStats();
}
function renderDeals(){
  var deals=needs.filter(function(n){return n.dealOfferId;});
  $("dealEmpty").style.display=deals.length?"none":"block";
  $("dealList").innerHTML=deals.map(function(n){
    var o=offers.find(function(x){return x.id===n.dealOfferId;})||{};
    var next={confirmed:["in-progress","Mark in progress"], "in-progress":["completed","Mark completed"]}[n.stage];
    return '<div class="need" style="margin-bottom:14px"><div class="need-meta"><span class="tag tag-deal">'+esc((n.stage||"confirmed").replace("-"," "))+'</span>'+(n.demo?'<span class="tag tag-demo">Demo</span>':"")+"</div>"
      +"<h4>"+esc(n.title)+"</h4><p>Seller <b>"+esc(o.seller||"—")+"</b> · agreed <b>"+inr(o.price)+"</b> · budget "+inr(n.budget)+" · saved "+inr(Math.max(0,n.budget-(o.price||0)))+"</p>"
      +'<div class="need-foot"><span class="hint">Delivery: '+(o.days===0?"same day":(o.days||"—")+" days")+"</span>"
      +(next?'<button class="btn btn-primary btn-sm" onclick="advanceDeal(\''+n.id+"','"+next[0]+"')\">"+next[1]+" →</button>":'<span class="tag tag-deal" style="margin-left:auto">Completed ✓</span>')
      +"</div></div>";
  }).join("");
  renderStats();
}
function advanceDeal(needId,stage){
  var n=needById(needId);if(!n)return;
  n.stage=stage;persist();logActivity("📦","Deal “"+n.title+"” moved to "+stage.replace("-"," "));
  renderDeals();toast("Deal updated: "+stage.replace("-"," "));
}
function renderActivity(){
  var a=load(LS.activity,[]);
  $("activityList").innerHTML=a.length?a.map(function(x){
    return '<div class="act"><span class="dot">'+esc(x.icon)+"</span><div><div>"+esc(x.text)+"</div><small>"+timeAgo(x.ts)+" · "+new Date(x.ts).toLocaleString("en-IN")+"</small></div></div>";
  }).join(""):'<div class="empty"><div class="big">🕘</div><h4>No activity yet</h4><p>Post a need or accept a deal and it will show up here.</p></div>';
}
function initDashboard(){
  var u=currentUser();
  if(!u){window.location.replace("login.html");return;}
  loadData();fillCategories();
  $("sideName").textContent=u.name;$("sideEmail").textContent=u.email+(u.guest?" · demo guest":"");
  $("sideAvatar").textContent=(u.name||"N").charAt(0).toUpperCase();
  $("dashHello").textContent="Namaste, "+u.name.split(" ")[0]+" 👋";
  $("needForm").addEventListener("submit",submitNeed);
  $("offerForm").addEventListener("submit",submitOffer);
  $("needDesc").addEventListener("input",updateDescCount);
  var tab=(location.hash||"").replace("#","").replace(/^view-/,"");
  switchTab(["board","post","offers","deals","activity"].indexOf(tab)>-1?tab:"board");
}

/* ---------- settings ---------- */
function initSettings(){
  var u=currentUser();
  if(!u){window.location.replace("login.html");return;}
  var s=load(LS.settings,{});
  $("setName").value=s.name||u.name;$("setRole").value=s.role||"buyer";$("setCity").value=s.city||"";$("setEmail").value=u.email+(u.guest?" (demo guest)":"");
  $("saveSettingsBtn").addEventListener("click",function(){
    var name=$("setName").value.trim()||u.name;
    save(LS.settings,{name:name,role:$("setRole").value,city:$("setCity").value.trim()});
    u.name=name;setSession(u);logActivity("⚙️","Settings saved");
    toast("Settings saved ✓");
  });
  $("exportBtn").addEventListener("click",function(){
    var data={exportedAt:new Date().toISOString(),user:u,settings:load(LS.settings,{}),needs:load(LS.needs,[]),offers:load(LS.offers,[]),activity:load(LS.activity,[])};
    var blob=new Blob([JSON.stringify(data,null,2)],{type:"application/json"});
    var a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="needseek-my-data.json";a.click();URL.revokeObjectURL(a.href);
    toast("Data exported (JSON) ✓");
  });
  $("reseedBtn").addEventListener("click",function(){
    if(!confirm("Restore demo needs/offers? Your own posted needs and offers in this browser will be replaced."))return;
    var s=demoSeed();save(LS.needs,s.needs);save(LS.offers,s.offers);logActivity("♻️","Demo data restored");
    toast("Demo data restored ✓");
  });
  $("resetBtn").addEventListener("click",function(){
    if(!confirm("Delete ALL NeedSeek local data in this browser (account, needs, offers, settings)? This cannot be undone."))return;
    Object.keys(LS).forEach(function(k){localStorage.removeItem(LS[k]);});
    window.location.href="index.html";
  });
}


/* ---------- contact (demo form, nothing sent) ---------- */
function initContact(){
  var f=$("contactForm"); if(!f)return;
  f.addEventListener("submit",function(e){
    e.preventDefault();
    var name=$("cName").value.trim(),email=$("cEmail").value.trim(),msg=$("cMsg").value.trim();
    var ok=setInvalid("f-cName",name.length<2)&setInvalid("f-cEmail",!validEmail(email))&setInvalid("f-cMsg",msg.length<10);
    if(!ok)return;
    var msgs=load("needseek_contact_v1",[]);
    msgs.unshift({name:name,email:email,topic:$("cTopic").value,message:msg,ts:Date.now()});
    save("needseek_contact_v1",msgs.slice(0,20));
    f.reset();
    toast("Saved in this browser ✓ Demo form — nothing was sent yet.");
  });
}

/* ---------- boot ---------- */
document.addEventListener("DOMContentLoaded",function(){
  var page=document.body.getAttribute("data-page");
  initNav();
  if(page==="signup")initSignup();
  if(page==="login")initLogin();
  if(page==="dashboard")initDashboard();
  if(page==="settings")initSettings();
  if(page==="contact")initContact();
});
