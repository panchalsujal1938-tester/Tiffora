/* TIFFORA bundled runtime: Supabase client + config + app */
(function(){
  function createClient(baseUrl, apiKey){
    const sessionKey='tiffora_customer_session';
    let session=null;
    try{ session=JSON.parse(localStorage.getItem(sessionKey)||'null'); }catch(e){}
    const saveSession=s=>{session=s||null; try{ if(session)localStorage.setItem(sessionKey,JSON.stringify(session)); else localStorage.removeItem(sessionKey);}catch(e){}};
    const authHeaders=()=>({apikey:apiKey,Authorization:`Bearer ${session?.access_token||apiKey}`,'Content-Type':'application/json'});
    const parse=async r=>{let data=null; const txt=await r.text(); if(txt){try{data=JSON.parse(txt)}catch{data=txt}}; if(!r.ok){const msg=(data&&((data.message)||(data.msg)||(data.error_description)||(data.error)))||`HTTP ${r.status}`; return {data:null,error:{message:String(msg),status:r.status}};} return {data,error:null};};
    async function refreshSession(){
      if(!session?.refresh_token)return false;
      try{
        const r=await fetch(`${baseUrl}/auth/v1/token?grant_type=refresh_token`,{method:'POST',headers:{apikey:apiKey,'Content-Type':'application/json'},body:JSON.stringify({refresh_token:session.refresh_token})});
        const x=await parse(r);
        if(!x.error&&x.data?.access_token){saveSession(x.data);return true;}
      }catch(e){}
      saveSession(null);return false;
    }
    async function request(url,opt={},retry=true){
      try{
        let r=await fetch(url,opt);
        if(r.status===401&&retry&&session?.refresh_token&&await refreshSession()){
          opt.headers={...(opt.headers||{}),...authHeaders()};
          r=await fetch(url,opt);
        }
        return parse(r);
      }catch(e){return {data:null,error:{message:e?.message||'Network error'}};}
    }
    const auth={
      async getSession(){ return {data:{session},error:null}; },
      async signInWithOtp({email,options={}}){
        const r=await fetch(`${baseUrl}/auth/v1/otp`,{method:'POST',headers:{apikey:apiKey,'Content-Type':'application/json'},body:JSON.stringify({email,create_user:options.shouldCreateUser!==false})});
        const x=await parse(r); return {data:x.data||{},error:x.error};
      },
      async verifyOtp({email,token,type='email'}){
        const r=await fetch(`${baseUrl}/auth/v1/verify`,{method:'POST',headers:{apikey:apiKey,'Content-Type':'application/json'},body:JSON.stringify({email,token,type})});
        const x=await parse(r); if(!x.error&&x.data?.access_token){saveSession(x.data);}
        return {data:{...x.data,session:x.data?.access_token?x.data:null,user:x.data?.user||null},error:x.error};
      },
      async signInWithPassword({email,password}){
        const r=await fetch(`${baseUrl}/auth/v1/token?grant_type=password`,{method:'POST',headers:{apikey:apiKey,'Content-Type':'application/json'},body:JSON.stringify({email,password})});
        const x=await parse(r); if(!x.error&&x.data?.access_token)saveSession(x.data);
        return {data:{...x.data,session:x.data?.access_token?x.data:null,user:x.data?.user||null},error:x.error};
      },
      async updateUser(values){
        const x=await request(`${baseUrl}/auth/v1/user`,{method:'PUT',headers:authHeaders(),body:JSON.stringify(values)});
        return {data:x.data,error:x.error};
      },
      async signOut(){
        if(session?.access_token){try{await fetch(`${baseUrl}/auth/v1/logout`,{method:'POST',headers:authHeaders()});}catch(e){}}
        saveSession(null); return {error:null};
      }
    };
    class Query{
      constructor(table){this.table=table;this.method='GET';this.columns='*';this.filters=[];this.orderBy=null;this.body=null;this.wantSingle=false;this.wantMaybeSingle=false;this.returnRows=false;}
      select(cols='*'){this.columns=cols; if(this.method!=='GET')this.returnRows=true; return this;}
      insert(body){this.method='POST';this.body=body;return this;}
      update(body){this.method='PATCH';this.body=body;return this;}
      delete(){this.method='DELETE';return this;}
      eq(col,val){this.filters.push([col,`eq.${encodeURIComponent(val)}`]);return this;}
      neq(col,val){this.filters.push([col,`neq.${encodeURIComponent(val)}`]);return this;}
      order(col,{ascending=true}={}){this.orderBy=`${col}.${ascending?'asc':'desc'}`;return this;}
      limit(n){this.limitN=n;return this;}
      single(){this.wantSingle=true;return this;}
      maybeSingle(){this.wantMaybeSingle=true;return this;}
      then(resolve,reject){return this.exec().then(resolve,reject);}
      async exec(){
        const qs=new URLSearchParams();
        if(this.columns)qs.set('select',this.columns);
        for(const [k,v] of this.filters)qs.append(k,v);
        if(this.orderBy)qs.set('order',this.orderBy);
        if(this.limitN)qs.set('limit',String(this.limitN));
        const headers=authHeaders();
        if(this.returnRows||this.wantSingle||this.wantMaybeSingle)headers['Prefer']='return=representation';
        let url=`${baseUrl}/rest/v1/${this.table}?${qs.toString()}`;
        const opt={method:this.method,headers};
        if(this.body!==null)opt.body=JSON.stringify(this.body);
        const x=await request(url,opt); if(x.error)return x;
        let data=x.data;
        if(this.wantSingle){if(Array.isArray(data)){if(data.length!==1)return {data:null,error:{message:data.length?'Multiple rows returned':'No rows returned'}};data=data[0];}}
        if(this.wantMaybeSingle){if(Array.isArray(data)){if(data.length>1)return {data:null,error:{message:'Multiple rows returned'}};data=data[0]||null;}}
        return {data,error:null};
      }
    }
    async function rpc(fn,args={}){
      return request(`${baseUrl}/rest/v1/rpc/${fn}`,{method:'POST',headers:authHeaders(),body:JSON.stringify(args)});
    }
    return {auth,from:t=>new Query(t),rpc};
  }
  window.supabase={createClient};
})();

window.TIFFORA_CONFIG = {
  SUPABASE_URL: "https://kasrxspqwwosoykkdbes.supabase.co",
  SUPABASE_PUBLISHABLE_KEY: "sb_publishable_D9NeIr3K69cnuexpMj9LkQ_YXZN2hIz"
};


const I={paneer:'assets/paneer.png',dal:'assets/dal.png',rice:'assets/rice.png',salad:'assets/salad.png',roti:'assets/roti.png',thali:'assets/thali.png'};
const cfg=window.TIFFORA_CONFIG||{};
const configured=cfg.SUPABASE_URL && !cfg.SUPABASE_URL.startsWith('PASTE_') && cfg.SUPABASE_PUBLISHABLE_KEY && !cfg.SUPABASE_PUBLISHABLE_KEY.startsWith('PASTE_');
const sb=configured?supabase.createClient(cfg.SUPABASE_URL,cfg.SUPABASE_PUBLISHABLE_KEY):null;
const app=document.getElementById('app');
const state={screen:'auth',authMode:'signup',otpSent:false,pending:null,user:null,profile:null,addresses:[],menu:[],orders:[],cart:[],favorites:[],search:'',overlay:null,location:'Vadodara, GJ',language:'EN'};

let customerSyncTimer=null;
let customerSyncBusy=false;
function customerDataSignature(){
  return JSON.stringify({
    orders:(state.orders||[]).map(o=>[o.id,o.status,o.payment_status,o.total,o.updated_at||o.created_at]),
    menu:(state.menu||[]).map(m=>[m.id,m.name,m.price,m.active,m.is_available,m.updated_at])
  });
}
function stopCustomerAutoSync(){if(customerSyncTimer){clearInterval(customerSyncTimer);customerSyncTimer=null}}
function startCustomerAutoSync(){
  stopCustomerAutoSync();
  if(!state.user)return;
  let last=customerDataSignature();
  customerSyncTimer=setInterval(async()=>{
    if(customerSyncBusy||!state.user||document.hidden)return;
    customerSyncBusy=true;
    try{
      await Promise.all([loadMenu(),loadOrders()]);
      const next=customerDataSignature();
      if(next!==last){
        last=next;
        if(['home','menu','orders','favorites'].includes(state.screen)&&!state.overlay)rerender();
      }
    }catch(e){console.error('Customer auto-sync',e)}
    finally{customerSyncBusy=false}
  },3000);
}

function esc(s=''){return String(s).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]))}
function initials(n='TIFFORA User'){return n.trim().split(/\s+/).slice(0,2).map(x=>x[0]).join('').toUpperCase()||'TU'}
function chefIcon(){return `<svg viewBox="0 0 32 32" fill="none"><path d="M10 24V15.8C7.5 15.4 6 13.7 6 11.4C6 8.8 8.1 6.8 10.7 6.8C11.4 4.5 13.5 3 16 3C18.5 3 20.6 4.5 21.3 6.8C23.9 6.8 26 8.8 26 11.4C26 13.7 24.5 15.4 22 15.8V24M10 24H22M12 28H20" stroke="#F05D12" stroke-width="2.3" stroke-linecap="round"/></svg>`}
function brand(){return `<div class="brand-lockup"><div class="chef-logo">${chefIcon()}</div><div class="brand-copy"><b>TIFFORA</b><span>Tiffin & Home Food</span></div></div>`}
function avatar(){return `<div class="initial-avatar">${initials(state.profile?.full_name)}</div>`}
function statusMsg(msg,type=''){return `<div style="margin:12px 0;padding:11px 13px;border-radius:12px;background:${type==='error'?'#fff0e9':'#edf7f1'};color:${type==='error'?'#9a4934':'#26734e'};font-size:13px">${esc(msg)}</div>`}
function configError(){app.innerHTML=`<main class="auth-page"><div class="auth-brand">${brand()}</div><main class="auth-shell"><div class="auth-card"><h2 class="auth-title">Backend configuration required</h2><p class="auth-sub">Open <b>config.js</b> and paste the TIFFORA Supabase URL and publishable key.</p>${statusMsg('The frontend is ready. No secret/service-role key should be placed here.','error')}</div></main></main>`}
async function boot(){setTimeout(()=>document.getElementById('loader')?.remove(),500);if(!configured)return configError();const {data:{session}}=await sb.auth.getSession();if(!session)return renderAuth();await enterCustomer(session.user)}
function renderAuth(message='',err=false){state.screen='auth';state.overlay=null;app.innerHTML=`<section class="auth-page"><div class="auth-word">tiffora</div><div class="auth-brand">${brand()}</div><div class="auth-food af1"><img src="${I.salad}"></div><div class="auth-food af2"><img src="${I.paneer}"></div><div class="auth-food af3"><img src="${I.thali}"></div><div class="auth-food af4"><img src="${I.rice}"></div><main class="auth-shell"><div class="auth-card"><div class="switch-black"><button class="${state.authMode==='signin'?'active':''}" onclick="setAuthMode('signin')">Sign In</button><button class="${state.authMode==='signup'?'active':''}" onclick="setAuthMode('signup')">Sign Up</button></div><div class="eyebrow" style="margin-bottom:12px">CUSTOMER ACCESS</div><h2 class="auth-title">${state.otpSent?'Verify Email OTP':state.authMode==='signup'?'Create Account':'Welcome Back'}</h2><div class="auth-sub">${state.otpSent?`OTP sent to ${esc(state.pending?.email||'your email')}`:'Customer access'}</div>${message?statusMsg(message,err?'error':''):''}${state.otpSent?`<div class="field"><label>6-digit OTP</label><input id="otp" inputmode="numeric" maxlength="6" placeholder="123456"></div><button class="auth-submit" onclick="verifyOtp()">Verify OTP →</button><button class="btn btn-light" style="width:100%;margin-top:9px" onclick="state.otpSent=false;renderAuth()">Change email</button>`:`${state.authMode==='signup'?`<div class="field"><label>Full name</label><input id="name" placeholder="Your name"></div><div class="field"><label>Phone number</label><input id="phone" placeholder="+91 98765 43210"></div>`:''}<div class="field"><label>Email address</label><input id="email" type="email" placeholder="you@example.com"></div><button class="auth-submit" onclick="sendOtp()">Send Email OTP →</button>`}</div><div class="auth-info"><div class="eyebrow">TIFFORA PLATFORM</div><h1>Order, Cook,<br>Deliver with <em>tiffora</em></h1><p>Fresh home-style meals from trusted local food vendors.</p></div></main></section>`}
function setAuthMode(x){state.authMode=x;state.otpSent=false;state.pending=null;renderAuth()}
async function sendOtp(){const email=document.getElementById('email')?.value.trim().toLowerCase();if(!email)return renderAuth('Enter a valid email address.',true);const pending={email,mode:state.authMode};if(state.authMode==='signup'){pending.name=document.getElementById('name')?.value.trim();pending.phone=document.getElementById('phone')?.value.trim();if(!pending.name||!pending.phone)return renderAuth('Name and phone number are required.',true)}const {error}=await sb.auth.signInWithOtp({email,options:{shouldCreateUser:state.authMode==='signup'}});if(error)return renderAuth(error.message,true);state.pending=pending;state.otpSent=true;renderAuth('OTP sent. Check your email.')}
async function verifyOtp(){const token=document.getElementById('otp')?.value.trim();if(!/^\d{6}$/.test(token||''))return renderAuth('Enter the 6-digit OTP.',true);const {data,error}=await sb.auth.verifyOtp({email:state.pending.email,token,type:'email'});if(error)return renderAuth(error.message,true);const user=data.user||data.session?.user;if(!user)return renderAuth('OTP verified but no user session was created.',true);if(state.pending.mode==='signup'){const {data:existing}=await sb.from('profiles').select('id,role').eq('id',user.id).maybeSingle();if(existing&&existing.role!=='customer'){await sb.auth.signOut();state.otpSent=false;return renderAuth('This email belongs to a different TIFFORA role.',true)}if(!existing){const {error:pe}=await sb.from('profiles').insert({id:user.id,role:'customer',full_name:state.pending.name,email:state.pending.email,phone:state.pending.phone});if(pe){await sb.auth.signOut();return renderAuth(pe.message,true)}}}await enterCustomer(user)}
async function enterCustomer(user){const {data:p,error}=await sb.from('profiles').select('*').eq('id',user.id).maybeSingle();if(error||!p||p.role!=='customer'){await sb.auth.signOut();state.otpSent=false;return renderAuth('Customer account not found for this email.',true)}state.user=user;state.profile=p;await Promise.all([loadMenu(),loadOrders(),loadAddresses()]);renderHome();startCustomerAutoSync()}
function localImage(name='',cat=''){const n=name.toLowerCase();if(n.includes('paneer'))return I.paneer;if(n.includes('dal'))return I.dal;if(n.includes('rice'))return I.rice;if(n.includes('salad'))return I.salad;if(n.includes('roti')||n.includes('chapati'))return I.roti;return I.thali}
async function loadMenu(){const {data,error}=await sb.from('menu_items').select('id,vendor_id,name,description,price,category,image_url,is_available').eq('is_available',true).order('created_at',{ascending:false});state.menu=(data||[]).map(x=>({...x,desc:x.description||'',cat:x.category,img:x.image_url||localImage(x.name,x.category),active:x.is_available}));if(error)console.error(error)}
async function loadOrders(){if(!state.user)return;const {data,error}=await sb.from('orders').select('id,order_number,status,payment_status,total,created_at,vendor_id,order_items(quantity,unit_price,line_total,menu_items(name,image_url))').eq('customer_id',state.user.id).order('created_at',{ascending:false});state.orders=data||[];if(error)console.error(error)}
async function loadAddresses(){if(!state.user)return;const {data,error}=await sb.from('customer_addresses').select('*').eq('customer_id',state.user.id).order('created_at',{ascending:false});state.addresses=data||[];if(error)console.error(error)}
function defaultAddress(){return state.addresses.find(a=>a.is_default)||state.addresses[0]||null}
function toggleOverlay(x,e){e?.stopPropagation();state.overlay=state.overlay===x?null:x;rerender()}
function closeOverlay(){state.overlay=null;rerender()}
function nav(active){const items=[['home','Home'],['menu','Menu'],['orders','Orders'],['favorites','Favorites'],['how','How it works']];return `${state.overlay?'<div class="ui-backdrop" onclick="closeOverlay()"></div>':''}<header class="customer-nav">${brand()}<nav class="customer-nav-center">${items.map(([k,n])=>`<button class="nav-tab ${active===k?'active':''}" onclick="go('${k}')">${n}</button>`).join('')}</nav><div class="customer-actions"><div class="location-wrap"><button class="control-pill" onclick="toggleOverlay('location',event)"><span class="loc-symbol"><span class="circle"></span><span class="tail"></span><span class="dot"></span></span>${esc(state.location)}⌄</button>${state.overlay==='location'?locationDrop():''}</div><div style="position:relative"><button class="round-control" onclick="toggleOverlay('search',event)">⌕</button>${state.overlay==='search'?searchDrop():''}</div><button class="round-control" onclick="toggleOverlay('cart',event)">🛒${state.cart.length?`<span class="cart-badge">${state.cart.length}</span>`:''}</button><div class="language-wrap"><button class="control-pill" onclick="toggleOverlay('language',event)">◎ ${state.language}⌄</button>${state.overlay==='language'?languageDrop():''}</div><div class="profile-wrap"><button class="avatar-btn" onclick="toggleOverlay('profile',event)">${avatar()}</button>${state.overlay==='profile'?profileDrop():''}</div></div></header>${state.overlay==='cart'?cartDrawer():''}`}
function locationDrop(){const c=['Vadodara, GJ','Ahmedabad, GJ','Surat, GJ','Anand, GJ','Bharuch, GJ'];return `<div class="dropdown location-dropdown" onclick="event.stopPropagation()">${c.map(x=>`<div class="dropdown-option" onclick="state.location='${x}';closeOverlay()">${x}${x===state.location?' ✓':''}</div>`).join('')}</div>`}
function languageDrop(){return `<div class="dropdown language-dropdown" onclick="event.stopPropagation()"><button onclick="state.language='EN';closeOverlay()">English</button><button onclick="state.language='HI';closeOverlay()">हिंदी</button><button onclick="state.language='GU';closeOverlay()">ગુજરાતી</button></div>`}
function profileDrop(){return `<div class="dropdown profile-dropdown" onclick="event.stopPropagation()"><div class="profile-header">${avatar()}<div><b>${esc(state.profile.full_name)}</b><div class="small">${esc(state.profile.email)}</div></div></div><button onclick="go('profile')">◎ My profile</button><button onclick="go('orders')">▣ My orders</button><button onclick="go('favorites')">♡ My favorites</button><button class="logout" onclick="logout()">↩ Log out</button></div>`}
function searchDrop(){const q=state.search.toLowerCase();const m=state.menu.filter(x=>!q||x.name.toLowerCase().includes(q)||x.desc.toLowerCase().includes(q)).slice(0,8);return `<div class="search-box" onclick="event.stopPropagation()"><div class="search-field">⌕<input autofocus placeholder="Search meals..." value="${esc(state.search)}" oninput="state.search=this.value;rerender();setTimeout(()=>document.querySelector('.search-field input')?.focus(),0)"></div><div class="search-results">${m.length?m.map(x=>`<div class="search-result" onclick="state.overlay=null;state.screen='menu';renderMenu()"><img src="${x.img}"><div><b>${esc(x.name)}</b><div class="small">${esc(x.desc)}</div></div><b class="price">₹${Number(x.price).toFixed(0)}</b></div>`).join(''):'<div class="search-empty">No meals found.</div>'}</div></div>`}
function cartDrawer(){const total=state.cart.reduce((s,x)=>s+Number(x.price),0);return `<aside class="cart-drawer" onclick="event.stopPropagation()"><div class="row"><h2>Your Order</h2><button class="btn btn-light" onclick="closeOverlay()">Close</button></div>${state.cart.length?state.cart.map((x,i)=>`<div class="cart-item"><img src="${x.img}"><div><b>${esc(x.name)}</b><div class="small">₹${Number(x.price).toFixed(0)}</div></div><button class="btn btn-light" onclick="state.cart.splice(${i},1);rerender()">Remove</button></div>`).join(''):'<p class="small">Your cart is empty.</p>'}<div class="row" style="margin-top:18px"><b>Total</b><b class="price">₹${total.toFixed(0)}</b></div><button class="btn btn-primary" style="width:100%;margin-top:15px" onclick="checkout()">Checkout</button></aside>`}
function foodCard(x){return `<article class="card food-card"><img src="${x.img}"><div class="body"><div class="row"><div class="title">${esc(x.name)}</div><button class="round-control" style="width:34px;height:34px" onclick="toggleFav('${x.id}')">${state.favorites.includes(x.id)?'♥':'♡'}</button></div><div class="desc">${esc(x.desc)}</div><div class="row" style="margin-top:14px"><div><div class="small">${esc(x.cat)}</div><div class="price">₹${Number(x.price).toFixed(0)}</div></div><button class="btn btn-primary" onclick="addCart('${x.id}')">Add to Order</button></div></div></article>`}
function renderHome(){state.screen='home';app.innerHTML=`${nav('home')}<main class="shell home-main"><section class="home-hero"><img src="${I.paneer}"><div class="hero-content"><div class="eyebrow">FRESH • HOMESTYLE • DAILY</div><h1>Order Your<br>Favorite <span>Tiffin</span></h1><p>Fresh, hygienic and home-style meals from trusted local food vendors.</p><button class="btn btn-primary" onclick="go('menu')">Explore Menu →</button><div class="hero-points"><span>◌ Hygienic Meals</span><span>▣ On-Time Delivery</span><span>⌂ Local Food Vendors</span></div></div></section><section class="section"><div class="section-head"><div><h2 class="section-title">Popular today</h2><div class="small">Live menu from approved TIFFORA vendors.</div></div><button class="btn btn-light" onclick="go('menu')">View full menu</button></div>${state.menu.length?`<div class="grid3">${state.menu.slice(0,3).map(foodCard).join('')}</div>`:'<div class="card" style="padding:28px">No vendor menu items are live yet.</div>'}</section></main>`}
function renderMenu(){state.screen='menu';app.innerHTML=`${nav('menu')}<main class="shell page"><h1 class="page-title">Full Menu</h1><div class="small">Only approved vendor dishes are shown.</div>${state.menu.length?`<div class="grid3" style="margin-top:24px">${state.menu.map(foodCard).join('')}</div>`:'<div class="card" style="padding:28px;margin-top:24px">No meals available yet.</div>'}</main>`}
function renderOrders(){state.screen='orders';app.innerHTML=`${nav('orders')}<main class="shell page"><h1 class="page-title">My Orders</h1><div class="table" style="margin-top:24px"><div class="trow head"><span>Order</span><span>Total</span><span>Status</span><span>Date</span></div>${state.orders.length?state.orders.map(o=>`<div class="trow"><span>#${esc(o.order_number)}</span><span>₹${Number(o.total).toFixed(0)}</span><span><b class="status prep">${esc(o.status)}</b></span><span>${new Date(o.created_at).toLocaleDateString()}</span></div>`).join(''):'<div style="padding:24px" class="small">No orders yet.</div>'}</div></main>`}
function renderFavorites(){state.screen='favorites';const list=state.menu.filter(x=>state.favorites.includes(x.id));app.innerHTML=`${nav('favorites')}<main class="shell page"><h1 class="page-title">Favorites</h1>${list.length?`<div class="grid3" style="margin-top:24px">${list.map(foodCard).join('')}</div>`:'<div class="card" style="padding:28px;margin-top:24px">No favorites yet.</div>'}</main>`}
function renderHow(){state.screen='how';app.innerHTML=`${nav('how')}<main class="shell page"><h1 class="page-title">How TIFFORA works</h1><div class="how-grid"><div class="how-card"><div class="step">01</div><h3>Choose a meal</h3></div><div class="how-card"><div class="step">02</div><h3>Place order</h3></div><div class="how-card"><div class="step">03</div><h3>Vendor prepares</h3></div><div class="how-card"><div class="step">04</div><h3>Delivery</h3></div></div></main>`}
function renderProfile(){state.screen='profile';const a=defaultAddress();app.innerHTML=`${nav('')}<main class="shell page"><h1 class="page-title">My Profile</h1><div class="form-card" style="max-width:720px;margin-top:24px"><div class="row" style="justify-content:flex-start">${avatar()}<div><b>${esc(state.profile.full_name)}</b><div class="small">${esc(state.profile.email)}</div></div></div><div class="field"><label>Full name</label><input id="pfName" value="${esc(state.profile.full_name)}"></div><div class="field"><label>Phone</label><input id="pfPhone" value="${esc(state.profile.phone||'')}"></div><button class="btn btn-primary" onclick="saveProfile()">Save Profile</button><hr style="margin:24px 0;border:0;border-top:1px solid #e7ded6"><h3 style="color:var(--navy);margin:0 0 12px">Default Delivery Address</h3><div class="field"><label>Label</label><input id="adLabel" value="${esc(a?.label||'Home')}"></div><div class="field"><label>Address</label><textarea id="adLine" rows="3" placeholder="House / flat / street">${esc(a?.address_line||'')}</textarea></div><div class="field"><label>City</label><input id="adCity" value="${esc(a?.city||'Vadodara')}"></div><div class="field"><label>Pincode</label><input id="adPin" value="${esc(a?.pincode||'')}"></div><button class="btn btn-primary" onclick="saveDefaultAddress()">Save Address</button></div></main>`}
async function saveProfile(){const full_name=document.getElementById('pfName').value.trim(),phone=document.getElementById('pfPhone').value.trim();const {error}=await sb.from('profiles').update({full_name,phone}).eq('id',state.user.id);if(error)return alert(error.message);state.profile={...state.profile,full_name,phone};alert('Profile saved.')}
async function saveDefaultAddress(){const label=document.getElementById('adLabel').value.trim()||'Home',address_line=document.getElementById('adLine').value.trim(),city=document.getElementById('adCity').value.trim(),pincode=document.getElementById('adPin').value.trim();if(!address_line||!city)return alert('Address and city are required.');const current=defaultAddress();let error;if(current){({error}=await sb.from('customer_addresses').update({label,address_line,city,pincode,is_default:true}).eq('id',current.id));}else{({error}=await sb.from('customer_addresses').insert({customer_id:state.user.id,label,address_line,city,pincode,is_default:true}));}if(error)return alert(error.message);await loadAddresses();alert('Address saved.');renderProfile()}

function addCart(id){const x=state.menu.find(m=>m.id===id);if(!x)return;if(state.cart.length&&state.cart[0].vendor_id!==x.vendor_id)return alert('One order can contain items from only one vendor. Please checkout or clear the current cart first.');state.cart.push(x);state.overlay='cart';rerender()}
function toggleFav(id){state.favorites=state.favorites.includes(id)?state.favorites.filter(x=>x!==id):[...state.favorites,id];rerender()}
function checkout(){if(!state.cart.length)return alert('Your cart is empty.');state.overlay=null;state.screen='checkout';const total=state.cart.reduce((s,x)=>s+Number(x.price),0);const a=defaultAddress();const saved=a?`${a.address_line}, ${a.city}${a.pincode?' - '+a.pincode:''}`:'Vadodara, Gujarat';app.innerHTML=`${nav('')}<main class="shell page"><h1 class="page-title">Checkout</h1><div class="checkout-grid" style="margin-top:24px"><div class="form-card"><div class="field"><label>Delivery address</label><textarea id="address" rows="4">${esc(saved)}</textarea></div><div class="field"><label>Delivery type</label><select id="deliveryType"><option value="vendor_delivery">Vendor Delivery</option><option value="pickup">Pickup</option></select></div><div class="field"><label>Payment</label><select id="payment"><option value="cod">Cash on Delivery</option><option value="upi">UPI (gateway later)</option></select></div></div><div class="card summary"><h3>Order summary</h3>${state.cart.map(x=>`<div class="row"><span>${esc(x.name)}</span><b>₹${Number(x.price).toFixed(0)}</b></div>`).join('')}<hr><div class="row"><b>Estimated Total</b><b class="price">₹${total.toFixed(0)}</b></div><button class="btn btn-primary" style="width:100%;margin-top:16px" onclick="placeOrder()">Place Order</button></div></div></main>`}
async function placeOrder(){if(!state.cart.length)return;const vendor_id=state.cart[0].vendor_id;const address=document.getElementById('address').value.trim();const delivery_type=document.getElementById('deliveryType').value;const payment_method=document.getElementById('payment').value;const {data:order,error}=await sb.from('orders').insert({customer_id:state.user.id,vendor_id,delivery_type,payment_method,delivery_address:{text:address}}).select().single();if(error)return alert(error.message);const items=state.cart.map(x=>({order_id:order.id,menu_item_id:x.id,quantity:1}));const {error:ie}=await sb.from('order_items').insert(items);if(ie)return alert('Order created but items failed: '+ie.message);state.cart=[];await loadOrders();renderOrders()}
function go(x){state.overlay=null;if(x==='home')renderHome();else if(x==='menu')renderMenu();else if(x==='orders')renderOrders();else if(x==='favorites')renderFavorites();else if(x==='how')renderHow();else if(x==='profile')renderProfile()}
function rerender(){if(state.screen==='home')renderHome();else if(state.screen==='menu')renderMenu();else if(state.screen==='orders')renderOrders();else if(state.screen==='favorites')renderFavorites();else if(state.screen==='how')renderHow();else if(state.screen==='profile')renderProfile();else if(state.screen==='checkout')checkout();else renderAuth()}
async function logout(){stopCustomerAutoSync();await sb.auth.signOut();Object.assign(state,{screen:'auth',otpSent:false,pending:null,user:null,profile:null,addresses:[],menu:[],orders:[],cart:[],overlay:null});renderAuth()}
try { renderAuth(); } catch(e) { console.error(e); }
setTimeout(()=>document.getElementById('loader')?.remove(),700);
boot().catch(e=>{console.error(e);document.getElementById('loader')?.remove();renderAuth('Could not connect to TIFFORA backend: '+(e?.message||e),true)});
