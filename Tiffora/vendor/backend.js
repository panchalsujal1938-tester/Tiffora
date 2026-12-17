
const TIFFORA_URL="https://kasrxspqwwosoykkdbes.supabase.co";
const TIFFORA_KEY="sb_publishable_D9NeIr3K69cnuexpMj9LkQ_YXZN2hIz";
function tifforaClient(sessionKey){
 let session=null;
 try{session=JSON.parse(localStorage.getItem(sessionKey)||"null")}catch(e){}
 const save=s=>{session=s||null;try{session?localStorage.setItem(sessionKey,JSON.stringify(session)):localStorage.removeItem(sessionKey)}catch(e){}};
 async function parse(r){const t=await r.text();let d=null;if(t){try{d=JSON.parse(t)}catch(e){d=t}}if(!r.ok)return{data:null,error:{message:String(d?.message||d?.msg||d?.error_description||d?.error||`HTTP ${r.status}`),status:r.status}};return{data:d,error:null}}
 const h=()=>({apikey:TIFFORA_KEY,Authorization:`Bearer ${session?.access_token||TIFFORA_KEY}`,"Content-Type":"application/json"});
 async function refresh(){if(!session?.refresh_token)return false;try{const x=await parse(await fetch(`${TIFFORA_URL}/auth/v1/token?grant_type=refresh_token`,{method:"POST",headers:{apikey:TIFFORA_KEY,"Content-Type":"application/json"},body:JSON.stringify({refresh_token:session.refresh_token})}));if(!x.error&&x.data?.access_token){save(x.data);return true}}catch(e){}save(null);return false}
 async function req(url,opt={},retry=true){try{let r=await fetch(url,opt);if(r.status===401&&retry&&session?.refresh_token&&await refresh()){opt.headers={...(opt.headers||{}),...h()};r=await fetch(url,opt)}return parse(r)}catch(e){return{data:null,error:{message:e?.message||"Network error"}}}}
 const auth={
  async getSession(){return{data:{session},error:null}},
  async signInWithOtp({email,options={}}){return req(`${TIFFORA_URL}/auth/v1/otp`,{method:"POST",headers:{apikey:TIFFORA_KEY,"Content-Type":"application/json"},body:JSON.stringify({email,create_user:options.shouldCreateUser!==false})})},
  async verifyOtp({email,token,type="email"}){const x=await req(`${TIFFORA_URL}/auth/v1/verify`,{method:"POST",headers:{apikey:TIFFORA_KEY,"Content-Type":"application/json"},body:JSON.stringify({email,token,type})});if(!x.error&&x.data?.access_token)save(x.data);return{data:{...x.data,session:x.data?.access_token?x.data:null,user:x.data?.user||null},error:x.error}},
  async signInWithPassword({email,password}){const x=await req(`${TIFFORA_URL}/auth/v1/token?grant_type=password`,{method:"POST",headers:{apikey:TIFFORA_KEY,"Content-Type":"application/json"},body:JSON.stringify({email,password})});if(!x.error&&x.data?.access_token)save(x.data);return{data:{...x.data,session:x.data?.access_token?x.data:null,user:x.data?.user||null},error:x.error}},
  async signOut(){if(session?.access_token){try{await fetch(`${TIFFORA_URL}/auth/v1/logout`,{method:"POST",headers:h()})}catch(e){}}save(null);return{error:null}}
 };
 class Q{
  constructor(t){this.t=t;this.m="GET";this.cols="*";this.fs=[];this.b=null;this.singleFlag=0;this.orderBy=null;this.ret=false}
  select(c="*"){this.cols=c;if(this.m!=="GET")this.ret=true;return this}
  insert(b){this.m="POST";this.b=b;return this}
  update(b){this.m="PATCH";this.b=b;return this}
  delete(){this.m="DELETE";return this}
  eq(k,v){this.fs.push([k,`eq.${v}`]);return this}
  order(k,{ascending=true}={}){this.orderBy=`${k}.${ascending?"asc":"desc"}`;return this}
  single(){this.singleFlag=1;return this}
  maybeSingle(){this.singleFlag=2;return this}
  then(a,b){return this.exec().then(a,b)}
  async exec(){const q=new URLSearchParams();q.set("select",this.cols);for(const [k,v] of this.fs)q.append(k,v);if(this.orderBy)q.set("order",this.orderBy);const headers=h();if(this.ret||this.singleFlag)headers.Prefer="return=representation";const opt={method:this.m,headers};if(this.b!==null)opt.body=JSON.stringify(this.b);const x=await req(`${TIFFORA_URL}/rest/v1/${this.t}?${q}`,opt);if(x.error)return x;let d=x.data;if(this.singleFlag&&Array.isArray(d)){if(this.singleFlag===1&&d.length!==1)return{data:null,error:{message:d.length?"Multiple rows returned":"No rows returned"}};if(this.singleFlag===2&&d.length>1)return{data:null,error:{message:"Multiple rows returned"}};d=d[0]||null}return{data:d,error:null}}
 }
 async function rpc(fn,args={}){return req(`${TIFFORA_URL}/rest/v1/rpc/${fn}`,{method:"POST",headers:h(),body:JSON.stringify(args)})}
 return{auth,from:t=>new Q(t),rpc}
}

const tifforaVendorDB=tifforaClient("tiffora_vendor_session");

function vendorMessage(m,e=false){return `<div style="margin:12px 0;padding:11px 13px;border-radius:12px;background:${e?"#fff0e9":"#edf7f1"};color:${e?"#9a4934":"#26734e"};font-size:13px">${m}</div>`}

renderAuth=function(message="",err=false){
 state.screen="auth";closeAll();
 app.innerHTML=`
 <section class="auth-page">
  <div class="auth-word">tiffora</div>
  <div class="auth-brand">${brandLockup()}</div>
  <div class="auth-food af1"><img src="${I.salad}"></div>
  <div class="auth-food af2"><img src="${I.paneer}"></div>
  <div class="auth-food af3"><img src="${I.thali}"></div>
  <div class="auth-food af4"><img src="${I.rice}"></div>
  <main class="auth-shell">
   <div class="auth-card">
    <div class="switch-black">
      <button class="${state.authMode==="signin"?"active":""}" onclick="setAuthMode('signin')">Sign In</button>
      <button class="${state.authMode==="signup"?"active":""}" onclick="setAuthMode('signup')">Sign Up</button>
    </div>
    <div class="eyebrow" style="margin-bottom:12px">VENDOR ACCESS</div>
    <h2 class="auth-title">${state.otpSent?"Verify Email OTP":state.authMode==="signup"?"Create Account":"Welcome Back"}</h2>
    <div class="auth-sub">Vendor access</div>
    ${message?vendorMessage(message,err):""}
    ${state.otpSent?`
      <div class="field"><label>6-digit OTP</label><input id="vendorOtp" maxlength="6" inputmode="numeric" placeholder="123456"></div>
      <button class="auth-submit" onclick="verifyVendorOtp()">Verify OTP →</button>
      <button class="btn btn-light" style="width:100%;margin-top:9px" onclick="state.otpSent=false;renderAuth()">Change email</button>
    `:`
      ${state.authMode==="signup"?`<div class="field"><label>Full name</label><input id="name" placeholder="Your name"></div>`:""}
      ${state.authMode==="signup"?`<div class="field"><label>Business name</label><input id="business" placeholder="Your tiffin service"></div>`:""}
      ${state.authMode==="signup"?`<div class="field"><label>Phone number</label><input id="phone" placeholder="+91 98765 43210"></div>`:""}
      ${state.authMode==="signup"?`<div class="field"><label>City</label><input id="city" value="Vadodara"></div>`:""}
      <div class="field"><label>Email address</label><input id="email" type="email" placeholder="you@example.com"></div>
      ${state.authMode==="signup"?`<div class="vendor-policy"><b>Important Vendor Condition</b><p>TIFFORA may introduce a platform commission / service fee in the future. Advance notice will be provided before it starts.</p><label class="vendor-policy-check"><input id="vendorPolicy" type="checkbox"> <span>I understand and accept this condition. My account cannot be created without accepting it.</span></label></div>`:""}
      <button class="auth-submit" onclick="submitAuth()">${state.authMode==="signup"?"Send OTP →":"Send Login OTP →"}</button>
    `}
   </div>
   <div class="auth-info">
    <div class="eyebrow">TIFFORA PARTNER PORTAL</div>
    <h1>Manage, Grow,<br>Serve with <em>tiffora</em></h1>
    <p>A dedicated vendor portal for menu management, orders, analytics and payouts.</p>
    <div class="benefits">
      <div class="benefit"><div class="num">01</div><div><b>Order familiar meals</b><span>Real dishes, clear pricing and matching photos.</span></div></div>
      <div class="benefit"><div class="num">02</div><div><b>Run your food business</b><span>Manage menu availability and customer orders.</span></div></div>
      <div class="benefit"><div class="num">03</div><div><b>Clear order flow</b><span>Confirmed, preparing, ready and delivered.</span></div></div>
    </div>
   </div>
  </main>
 </section>`;
};

setAuthMode=function(x){state.authMode=x;state.otpSent=false;state.pending=null;renderAuth()};

submitAuth=async function(){
 const email=document.getElementById("email")?.value.trim().toLowerCase();
 if(!email)return renderAuth("Enter a valid email.",true);
 const p={email,mode:state.authMode};
 if(state.authMode==="signup"){
   p.name=document.getElementById("name")?.value.trim();
   p.business=document.getElementById("business")?.value.trim();
   p.phone=document.getElementById("phone")?.value.trim();
   p.city=document.getElementById("city")?.value.trim();
   if(!p.name||!p.business||!p.phone||!p.city)return renderAuth("Name, business, phone and city are required.",true);
   if(!document.getElementById("vendorPolicy")?.checked)return renderAuth("Please accept the TIFFORA vendor condition.",true);
 }
 const {error}=await tifforaVendorDB.auth.signInWithOtp({email,options:{shouldCreateUser:state.authMode==="signup"}});
 if(error)return renderAuth(error.message,true);
 state.pending=p;state.otpSent=true;renderAuth("OTP sent. Check your email.");
};

async function verifyVendorOtp(){
 const token=document.getElementById("vendorOtp")?.value.trim();
 if(!/^\d{6}$/.test(token||""))return renderAuth("Enter the 6-digit OTP.",true);
 const {data,error}=await tifforaVendorDB.auth.verifyOtp({email:state.pending.email,token,type:"email"});
 if(error)return renderAuth(error.message,true);
 const user=data.user||data.session?.user;
 if(!user)return renderAuth("OTP verified but session was not created.",true);

 if(state.pending.mode==="signup"){
   const {data:existing}=await tifforaVendorDB.from("profiles").select("id,role").eq("id",user.id).maybeSingle();
   if(existing&&existing.role!=="vendor"){await tifforaVendorDB.auth.signOut();return renderAuth("This email belongs to another TIFFORA role.",true)}
   if(!existing){
     const r=await tifforaVendorDB.from("profiles").insert({id:user.id,role:"vendor",full_name:state.pending.name,email:state.pending.email,phone:state.pending.phone});
     if(r.error){await tifforaVendorDB.auth.signOut();return renderAuth(r.error.message,true)}
   }
   const {data:v}=await tifforaVendorDB.from("vendors").select("user_id").eq("user_id",user.id).maybeSingle();
   if(!v){const r=await tifforaVendorDB.from("vendors").insert({user_id:user.id,business_name:state.pending.business,city:state.pending.city,approval_status:"pending",is_open:true});if(r.error)return renderAuth(r.error.message,true)}
   const {data:pv}=await tifforaVendorDB.from("vendor_private").select("user_id").eq("user_id",user.id).maybeSingle();
   if(!pv){const r=await tifforaVendorDB.from("vendor_private").insert({user_id:user.id,phone:state.pending.phone,policy_accepted:true,policy_version:"v1",policy_accepted_at:new Date().toISOString()});if(r.error)return renderAuth(r.error.message,true)}
   await tifforaVendorDB.from("policy_acceptances").insert({user_id:user.id,policy_key:"future_commission_policy",policy_version:"v1"});
 }
 await enterRealVendor(user);
}


let vendorSyncTimer=null;
let vendorSyncBusy=false;
function vendorDataSignature(){
 return JSON.stringify({
   approval:state.vendor?.approval_status||null,
   open:!!state.vendor?.is_open,
   menu:(state.menu||[]).map(x=>[x.id,x.name,x.price,x.active]),
   orders:(state.orders||[]).map(x=>[x.id,x.status,x.amount,x.customerId])
 });
}
function stopVendorAutoSync(){if(vendorSyncTimer){clearInterval(vendorSyncTimer);vendorSyncTimer=null}}
function startVendorAutoSync(){
 stopVendorAutoSync();
 if(!state.backendUserId)return;
 let last=vendorDataSignature();
 vendorSyncTimer=setInterval(async()=>{
   if(vendorSyncBusy||!state.backendUserId||document.hidden)return;
   vendorSyncBusy=true;
   try{
     const {data:freshVendor,error}=await tifforaVendorDB.from("vendors").select("*").eq("user_id",state.backendUserId).maybeSingle();
     if(error||!freshVendor)return;
     const wasApproved=state.vendor?.approval_status==="approved";
     state.vendor=freshVendor;ui.vendorOpen=!!freshVendor.is_open;
     const nowApproved=freshVendor.approval_status==="approved";
     if(!nowApproved){
       const next=vendorDataSignature();
       if(next!==last||wasApproved){last=next;state.vendorApproved=false;renderRealPending()}
       return;
     }
     await loadRealVendorData();
     state.vendorApproved=true;
     const next=vendorDataSignature();
     if(next!==last){
       last=next;
       if(state.screen==="pending"){state.vendorPage="dashboard";renderVendor()}
       else if(!document.getElementById("dishModal") && !["settings"].includes(state.vendorPage))renderVendor();
     }
   }catch(e){console.error("Vendor auto-sync",e)}
   finally{vendorSyncBusy=false}
 },3000);
}

async function enterRealVendor(user){
 const [{data:p},{data:v},{data:pv}]=await Promise.all([
   tifforaVendorDB.from("profiles").select("*").eq("id",user.id).maybeSingle(),
   tifforaVendorDB.from("vendors").select("*").eq("user_id",user.id).maybeSingle(),
   tifforaVendorDB.from("vendor_private").select("*").eq("user_id",user.id).maybeSingle()
 ]);
 if(!p||p.role!=="vendor"||!v){await tifforaVendorDB.auth.signOut();return renderAuth("Vendor account not found.",true)}
 state.backendUserId=user.id;state.profile=p;state.vendor=v;state.privateVendor=pv;
 state.user={name:p.full_name,email:p.email,business:v.business_name,role:"vendor"};ui.vendorOpen=!!v.is_open;
 startVendorAutoSync();
 if(v.approval_status!=="approved")return renderRealPending();
 await loadRealVendorData();state.vendorApproved=true;state.vendorPage="dashboard";renderVendor();
}

async function loadRealVendorData(){
 const [m,o]=await Promise.all([
   tifforaVendorDB.from("menu_items").select("*").eq("vendor_id",state.backendUserId).order("created_at",{ascending:false}),
   tifforaVendorDB.from("orders").select("*").eq("vendor_id",state.backendUserId).order("created_at",{ascending:false})
 ]);
 if(!m.error)state.menu=(m.data||[]).map(x=>({id:x.id,name:x.name,desc:x.description||"",price:Number(x.price),cat:x.category||"Veg",img:x.image_url||"",active:x.is_available}));
 if(!o.error){
   const rows=o.data||[];const names={};
   await Promise.all([...new Set(rows.map(x=>x.customer_id).filter(Boolean))].map(async id=>{const {data}=await tifforaVendorDB.from("profiles").select("id,full_name").eq("id",id).maybeSingle();if(data)names[id]=data.full_name||"Customer"}));
   state.orders=rows.map(x=>({id:x.id,customerId:x.customer_id,customer:names[x.customer_id]||"Customer",meal:x.order_number,amount:Number(x.total||0),status:x.status,date:new Date(x.created_at).toLocaleDateString()}));
 }
}

function renderRealPending(){
 state.screen="pending";
 const st=state.vendor?.approval_status||"pending";
 app.innerHTML=`<main class="pending-wrap"><div class="pending-card">${brandLockup()}<div class="pending-icon">${st==="rejected"?"!":"✓"}</div><h1>${st==="pending"?"Pending Admin Approval":st==="rejected"?"Registration Rejected":"Account "+st}</h1><p>${st==="pending"?"Your email is verified. TIFFORA Admin will verify your business/phone and approve the account.":"Your vendor dashboard is not active."}</p><p class="small">Registered phone: ${state.privateVendor?.phone||state.profile?.phone||""}</p><div class="pending-actions"><button class="btn btn-primary" onclick="refreshRealVendor()">Refresh Status</button><button class="btn btn-light" onclick="signOut()">Log out</button></div></div></main>`;
}
async function refreshRealVendor(){
 const {data,error}=await tifforaVendorDB.from("vendors").select("*").eq("user_id",state.backendUserId).maybeSingle();
 if(error)return alert(error.message);state.vendor=data;ui.vendorOpen=!!data.is_open;
 if(data.approval_status==="approved"){await loadRealVendorData();state.vendorApproved=true;renderVendor()}else renderRealPending();
}

toggleVendorStatus=async function(){
 if(!state.backendUserId){ui.vendorOpen=!ui.vendorOpen;return renderVendor()}
 const next=!ui.vendorOpen;const {error}=await tifforaVendorDB.from("vendors").update({is_open:next}).eq("user_id",state.backendUserId);
 if(error)return alert(error.message);ui.vendorOpen=next;renderVendor();
};

advanceOrder=async function(id){
 const o=state.orders.find(x=>x.id===id);if(!o)return;
 if(!state.backendUserId){if(o.status==="New")o.status="Preparing";else if(o.status==="Preparing")o.status="Ready";else if(o.status==="Ready")o.status="Delivered";return renderVendor()}
 const map={new:"accepted",accepted:"preparing",preparing:"ready",ready:"out_for_delivery",out_for_delivery:"delivered"};
 const next=map[o.status]||o.status;const {error}=await tifforaVendorDB.from("orders").update({status:next}).eq("id",id);
 if(error)return alert(error.message);await loadRealVendorData();renderVendor();
};

toggleDish=async function(id){
 const x=state.menu.find(m=>m.id===id);if(!x)return;
 if(!state.backendUserId){x.active=!x.active;return renderVendor()}
 const {error}=await tifforaVendorDB.from("menu_items").update({is_available:!x.active}).eq("id",id);
 if(error)return alert(error.message);await loadRealVendorData();renderVendor();
};

editDish=async function(id){
 const x=state.menu.find(m=>m.id===id);if(!x)return;
 const n=prompt("Dish name",x.name);if(n===null||!n.trim())return;const p=Number(prompt("Price",x.price));if(!p)return;
 if(!state.backendUserId){x.name=n.trim();x.price=p;return renderVendor()}
 const {error}=await tifforaVendorDB.from("menu_items").update({name:n.trim(),price:p}).eq("id",id);
 if(error)return alert(error.message);await loadRealVendorData();renderVendor();
};

saveDish=async function(){
 const n=dn.value.trim();if(!n)return alert("Enter dish name");
 if(!state.backendUserId){state.menu.unshift({id:Date.now(),name:n,price:+dp.value||99,cat:dc.value,desc:dd.value||"Freshly prepared meal.",img:I.thali,active:true});dishModal.remove();return renderVendor()}
 const {error}=await tifforaVendorDB.from("menu_items").insert({vendor_id:state.backendUserId,name:n,price:+dp.value||99,category:dc.value,description:dd.value||"Freshly prepared meal.",is_available:true});
 if(error)return alert(error.message);dishModal.remove();await loadRealVendorData();renderVendor();
};


vendorSettings=function(){
 const business=state.vendor?.business_name||state.user?.business||"";
 const owner=state.profile?.full_name||state.user?.name||"";
 const phone=state.privateVendor?.phone||state.profile?.phone||"";
 const city=state.vendor?.city||"";
 const address=state.privateVendor?.address||"";
 return `<div class="form-card" style="max-width:720px"><h2 style="font-family:'Playfair Display',serif;color:var(--navy)">Vendor Settings</h2><div class="field"><label>Owner name</label><input id="vsOwner" value="${owner}"></div><div class="field"><label>Business name</label><input id="vsBusiness" value="${business}"></div><div class="field"><label>Phone</label><input id="vsPhone" value="${phone}"></div><div class="field"><label>Service area / City</label><input id="vsCity" value="${city}"></div><div class="field"><label>Business address</label><textarea id="vsAddress" rows="3">${address}</textarea></div><button class="btn btn-primary" onclick="saveVendorSettings()">Save Settings</button></div>`;
};
saveVendorSettings=async function(){
 if(!state.backendUserId)return alert("Vendor account is not connected.");
 const full_name=document.getElementById("vsOwner")?.value.trim();
 const business_name=document.getElementById("vsBusiness")?.value.trim();
 const phone=document.getElementById("vsPhone")?.value.trim();
 const city=document.getElementById("vsCity")?.value.trim();
 const address=document.getElementById("vsAddress")?.value.trim();
 if(!full_name||!business_name||!phone||!city)return alert("Owner name, business name, phone and city are required.");
 const [a,b,c]=await Promise.all([
   tifforaVendorDB.from("profiles").update({full_name,phone}).eq("id",state.backendUserId),
   tifforaVendorDB.from("vendors").update({business_name,city}).eq("user_id",state.backendUserId),
   tifforaVendorDB.from("vendor_private").update({phone,address}).eq("user_id",state.backendUserId)
 ]);
 const e=a.error||b.error||c.error;if(e)return alert(e.message);
 state.profile={...state.profile,full_name,phone};
 state.vendor={...state.vendor,business_name,city};
 state.privateVendor={...state.privateVendor,phone,address};
 state.user={...state.user,name:full_name,business:business_name};
 alert("Vendor settings saved.");
 renderVendor();
};

signOut=async function(){
 stopVendorAutoSync();
 await tifforaVendorDB.auth.signOut();
 state.user=null;state.backendUserId=null;state.profile=null;state.vendor=null;state.privateVendor=null;state.otpSent=false;state.pending=null;state.vendorApproved=false;
 ui.vendorOverlay=null;ui.vendorOpen=true;state.authMode="signin";state.authRole="vendor";closeAll();renderAuth();
};

/* frontend is already visible from original app.js; now attach backend + restore session */
state.otpSent=false;state.pending=null;state.backendUserId=null;state.profile=null;state.vendor=null;state.privateVendor=null;
renderAuth();
(async()=>{try{const {data:{session}}=await tifforaVendorDB.auth.getSession();if(session?.user)await enterRealVendor(session.user)}catch(e){console.error(e)}})();
