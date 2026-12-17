
const I={
 paneer:"assets/paneer.png",
 dal:"assets/dal.png",
 rice:"assets/rice.png",
 salad:"assets/salad.png",
 roti:"assets/roti.png",
 thali:"assets/thali.png"
};

const defaultMenu=[
 {id:1,name:"Paneer Homestyle Tiffin",desc:"Paneer curry, 4 rotis, rice and salad.",price:149,cat:"Veg",img:I.paneer,active:true},
 {id:2,name:"Dal Rice Comfort Bowl",desc:"Yellow dal with steamed rice and fresh herbs.",price:119,cat:"Veg",img:I.dal,active:true},
 {id:3,name:"Chapati & Mixed Veg Meal",desc:"Soft chapatis with mixed vegetable sabzi.",price:129,cat:"Veg",img:I.roti,active:true},
 {id:4,name:"Basmati Curry Bowl",desc:"Basmati rice with rich Indian curry.",price:139,cat:"Veg",img:I.rice,active:true},
 {id:5,name:"Fresh Kachumber Salad",desc:"Cucumber, tomato, onion and lemon.",price:79,cat:"Healthy",img:I.salad,active:true},
 {id:6,name:"Classic Vegetarian Thali",desc:"Rice, chapati, dal, curries, raita and sides.",price:189,cat:"Thali",img:I.thali,active:true}
];

const defaultOrders=[
 {id:"TF1051",customer:"Riya",meal:"Paneer Homestyle Tiffin",amount:149,status:"New",date:"Today"},
 {id:"TF1050",customer:"Aman",meal:"Dal Rice Comfort Bowl",amount:119,status:"Preparing",date:"Today"},
 {id:"TF1049",customer:"Neha",meal:"Classic Vegetarian Thali",amount:189,status:"Ready",date:"Today"}
];

const state={
 screen:"auth",
 authMode:"signup",
 authRole:"vendor",
 vendorApproved:false,
 user:null,
 cart:[],
 favorites:[],
 menu:JSON.parse(localStorage.getItem("tiffora_menu_final")||"null")||defaultMenu,
 orders:JSON.parse(localStorage.getItem("tiffora_orders_final")||"null")||defaultOrders,
 vendorPage:"dashboard"
};

const ui={
 overlay:null,
 search:"",
 location:"Vadodara, GJ",
 language:"EN",
 vendorOpen:true,
 vendorOverlay:null
};

const app=document.getElementById("app");

function save(){
 localStorage.setItem("tiffora_menu_final",JSON.stringify(state.menu));
 localStorage.setItem("tiffora_orders_final",JSON.stringify(state.orders));
}


function initials(name){
  const parts=(name||"TIFFORA User").trim().split(/\s+/).filter(Boolean);
  if(!parts.length) return "TU";
  if(parts.length===1) return parts[0][0].toUpperCase();
  return (parts[0][0]+parts[1][0]).toUpperCase();
}
function initialAvatar(name, cls=""){
  return `<div class="initial-avatar ${cls}">${initials(name)}</div>`;
}
function chefIcon(){
 return `<svg viewBox="0 0 32 32" fill="none" aria-hidden="true">
 <path d="M10 24V15.8C7.5 15.4 6 13.7 6 11.4C6 8.8 8.1 6.8 10.7 6.8C11.4 4.5 13.5 3 16 3C18.5 3 20.6 4.5 21.3 6.8C23.9 6.8 26 8.8 26 11.4C26 13.7 24.5 15.4 22 15.8V24M10 24H22M12 28H20" stroke="#F05D12" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/>
 </svg>`;
}
function searchIcon(){return `<svg viewBox="0 0 24 24" width="20" height="20" fill="none"><circle cx="11" cy="11" r="6.5" stroke="currentColor" stroke-width="2"/><path d="M16 16L21 21" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`}
function cartIcon(){return `<svg viewBox="0 0 24 24" width="20" height="20" fill="none"><path d="M3 5h2l2 10h10l2-7H7" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="9" cy="19" r="1.5" fill="currentColor"/><circle cx="17" cy="19" r="1.5" fill="currentColor"/></svg>`}
function homeIcon(){return "⌂"}
function closeAll(){ui.overlay=null}

function brandLockup(){
 return `<div class="brand-lockup"><div class="chef-logo">${chefIcon()}</div><div class="brand-copy"><b>TIFFORA</b><span>Tiffin & Home Food</span></div></div>`;
}

function boot(){
 setTimeout(()=>document.getElementById("loader")?.classList.add("hide"),900);
 setTimeout(()=>document.getElementById("loader")?.remove(),1350);
 renderAuth();
}

function renderAuth(){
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
    <h2 class="auth-title">${state.authMode==="signup"?"Create Account":"Welcome Back"}</h2>
    <div class="auth-sub">Vendor access</div>
    ${state.authMode==="signup"?`<div class="field"><label>Full name</label><input id="name" placeholder="Your name"></div>`:""}
    ${state.authMode==="signup"?`<div class="field"><label>Business name</label><input id="business" placeholder="Your tiffin service"></div>`:""}
    <div class="field"><label>Email address</label><input id="email" placeholder="you@example.com"></div>
    <div class="field"><label>Password</label><input id="password" type="password" placeholder="••••••••"></div>
    ${state.authMode==="signup"?`<div class="vendor-policy"><b>Important Vendor Condition</b><p>TIFFORA may introduce a platform commission / service fee in the future. Advance notice will be provided before it starts.</p><label class="vendor-policy-check"><input id="vendorPolicy" type="checkbox"> <span>I understand and accept this condition. My account cannot be created without accepting it.</span></label></div>`:""}
    <button class="auth-submit" onclick="submitAuth()">${state.authMode==="signup"?"Sign Up →":"Sign In →"}</button>
   </div>
   <div class="auth-info">
    <div class="eyebrow">TIFFORA PARTNER PORTAL</div>
    <h1>Manage, Grow,<br>Serve with <em>tiffora</em></h1>
    <p>A dedicated vendor portal for menu management and customer orders.</p>
    <div class="benefits">
      <div class="benefit"><div class="num">01</div><div><b>Order familiar meals</b><span>Real dishes, clear pricing and matching photos.</span></div></div>
      <div class="benefit"><div class="num">02</div><div><b>Run your food business</b><span>Manage menu availability and customer orders.</span></div></div>
      <div class="benefit"><div class="num">03</div><div><b>Clear order flow</b><span>Confirmed, preparing, ready and delivered.</span></div></div>
    </div>
   </div>
  </main>
 </section>`;
}
function setAuthMode(x){state.authMode=x;renderAuth()}
function setAuthRole(x){state.authRole="vendor";renderAuth()}
function submitAuth(){
 const name=document.getElementById("name")?.value.trim()||"Kitchen Partner";
 const email=document.getElementById("email")?.value.trim()||"vendor@tiffora.in";
 const business=document.getElementById("business")?.value.trim()||"TIFFORA Partner";
 state.authRole="vendor"; state.user={name,email,business,role:"vendor"}; state.cart=[]; closeAll();
 if(state.authMode==="signup"){
   const cb=document.getElementById("vendorPolicy");
   if(!cb || !cb.checked){alert("Please accept the TIFFORA commission policy to create your vendor account."); return;}
   localStorage.setItem("tiffora_vendor_policy_consent",JSON.stringify({accepted:true,version:"v1",accepted_at:new Date().toISOString(),email}));
   state.vendorApproved=false; renderPendingApproval();
 } else { state.vendorApproved=true; state.screen="vendor"; state.vendorPage="dashboard"; renderVendor(); }
}

function renderPendingApproval(){
 state.screen="pending";
 app.innerHTML=`<main class="pending-wrap"><div class="pending-card">${brandLockup()}<div class="pending-icon">✓</div><h1>Registration Submitted</h1><p>Your vendor account has been created and is now <b>Pending Admin Approval</b>.</p><p class="small">Your commission-policy consent has been saved locally for this frontend demo. Real approval will come from the database/admin panel later.</p><div class="pending-actions"><button class="btn btn-primary" onclick="state.vendorApproved=true;state.screen='vendor';state.vendorPage='dashboard';renderVendor()">Simulate Admin Approval</button><button class="btn btn-light" onclick="renderAuth()">Back to Login</button></div></div></main>`;
}

function nav(active){
 const items=[["home","Home"],["menu","Menu"],["orders","Orders"],["favorites","Favorites"],["how","How it works"]];
 const overlayOpen=!!ui.overlay;
 return `
 ${overlayOpen?`<div class="ui-backdrop" onclick="closeOverlay()"></div>`:""}
 <header class="customer-nav">
  ${brandLockup()}
  <nav class="customer-nav-center">
    ${items.map(([k,n])=>`<button class="nav-tab ${active===k?"active":""}" onclick="go('${k}')"><span>${k==="home"?"⌂":k==="menu"?"▦":k==="orders"?"▣":k==="favorites"?"♡":"◇"}</span>${n}</button>`).join("")}
  </nav>
  <div class="customer-actions">

    <div class="location-wrap">
      <button class="control-pill" onclick="toggleOverlay('location',event)">
        <span class="loc-symbol"><span class="circle"></span><span class="tail"></span><span class="dot"></span></span>
        ${ui.location}<span>⌄</span>
      </button>
      ${ui.overlay==="location"?locationDrop():""}
    </div>

    <div style="position:relative">
      <button class="round-control" title="Search" onclick="toggleOverlay('search',event)">${searchIcon()}</button>
      ${ui.overlay==="search"?searchPanel():""}
    </div>

    <button class="round-control" title="Cart" onclick="toggleOverlay('cart',event)">
      ${cartIcon()}${state.cart.length?`<span class="cart-badge">${state.cart.length}</span>`:""}
    </button>

    <div class="language-wrap">
      <button class="control-pill" onclick="toggleOverlay('language',event)">◎ ${ui.language} <span>⌄</span></button>
      ${ui.overlay==="language"?languageDrop():""}
    </div>

    <div class="profile-wrap">
      <button class="avatar-btn" onclick="toggleOverlay('profile',event)">${initialAvatar(state.user?.name)}</button>
      ${ui.overlay==="profile"?profileDrop():""}
    </div>
  </div>
 </header>
 ${ui.overlay==="cart"?cartDrawer():""}`;
}

function toggleOverlay(name,e){
 e?.stopPropagation();
 ui.overlay=ui.overlay===name?null:name;
 rerenderCurrent();
}
function closeOverlay(){ui.overlay=null;rerenderCurrent()}

function locationDrop(){
 const cities=["Vadodara, GJ","Ahmedabad, GJ","Surat, GJ","Anand, GJ","Bharuch, GJ"];
 return `<div class="dropdown location-dropdown" onclick="event.stopPropagation()">
  <input id="locSearch" placeholder="Search city..." oninput="filterCities(this.value)">
  <div id="locList">${cities.map(c=>`<div class="dropdown-option" onclick="setLocation('${c}')"><span>${c}</span>${c===ui.location?"<b>✓</b>":""}</div>`).join("")}</div>
 </div>`;
}
function filterCities(q){
 const cities=["Vadodara, GJ","Ahmedabad, GJ","Surat, GJ","Anand, GJ","Bharuch, GJ"].filter(c=>c.toLowerCase().includes(q.toLowerCase()));
 const list=document.getElementById("locList");if(list)list.innerHTML=cities.map(c=>`<div class="dropdown-option" onclick="setLocation('${c}')"><span>${c}</span>${c===ui.location?"<b>✓</b>":""}</div>`).join("");
}
function setLocation(x){ui.location=x;ui.overlay=null;rerenderCurrent()}

function languageDrop(){
 return `<div class="dropdown language-dropdown" onclick="event.stopPropagation()">
  <button onclick="setLang('EN')">English ${ui.language==="EN"?"✓":""}</button>
  <button onclick="setLang('HI')">हिंदी ${ui.language==="HI"?"✓":""}</button>
  <button onclick="setLang('GU')">ગુજરાતી ${ui.language==="GU"?"✓":""}</button>
 </div>`;
}
function setLang(x){ui.language=x;ui.overlay=null;rerenderCurrent()}

function profileDrop(){
 return `<div class="dropdown profile-dropdown" onclick="event.stopPropagation()">
   <div class="profile-header">${initialAvatar(state.user?.name)}<div><b>${state.user?.name||"Sujal Panchal"}</b><div class="small">${state.user?.email||"sujal@email.com"}</div></div></div>
   <button onclick="go('profile')">◎ My profile</button>
   <button onclick="go('orders')">▣ My orders</button>
   <button onclick="go('favorites')">♡ My favorites</button>
   <button onclick="alert('Account settings frontend preview')">⚙ Account settings</button>
   <button class="logout" onclick="signOut()">↩ Log out</button>
 </div>`;
}

function searchPanel(){
 const q=ui.search.toLowerCase();
 const matches=state.menu.filter(x=>!q||x.name.toLowerCase().includes(q)||x.desc.toLowerCase().includes(q)).slice(0,6);
 return `<div class="search-box" onclick="event.stopPropagation()">
   <div class="search-field">${searchIcon()}<input autofocus placeholder="Search meals, dishes..." value="${ui.search}" oninput="updateSearch(this.value)"></div>
   <div class="search-results">${matches.length?matches.map(x=>`<div class="search-result" onclick="openDishFromSearch(${x.id})"><img src="${x.img}"><div><b>${x.name}</b><div class="small">${x.desc}</div></div><span class="price">₹${x.price}</span></div>`).join(""):`<div class="search-empty">No matching dish found.</div>`}</div>
 </div>`;
}
function updateSearch(v){ui.search=v;rerenderCurrent();setTimeout(()=>document.querySelector(".search-field input")?.focus(),0)}
function openDishFromSearch(id){ui.overlay=null;state.screen="menu";renderMenu("All",id)}

function cartDrawer(){
 const total=state.cart.reduce((s,x)=>s+x.price,0);
 return `<aside class="cart-drawer" onclick="event.stopPropagation()">
   <div class="row"><h2 style="font-family:'Playfair Display',serif;color:var(--navy);margin:0">Your Order</h2><button class="btn btn-light" onclick="closeOverlay()">Close</button></div>
   ${state.cart.length?state.cart.map((x,i)=>`<div class="cart-item"><img src="${x.img}"><div><b>${x.name}</b><div class="small">₹${x.price}</div></div><button style="border:0;background:none;color:var(--danger);font-weight:800" onclick="removeCart(${i})">Remove</button></div>`).join(""):`<p class="small" style="margin-top:25px">Your cart is empty.</p>`}
   <div class="row" style="margin-top:18px"><b>Total</b><b class="price">₹${total}</b></div>
   <button class="btn btn-primary" style="width:100%;margin-top:16px" onclick="checkout()">Checkout</button>
 </aside>`;
}

function renderHome(){
 state.screen="home";
 app.innerHTML=`${nav("home")}
 <main class="shell home-main">
  <section class="home-hero">
   <img src="${I.paneer}" alt="Paneer curry">
   <div class="hero-content">
     <div class="eyebrow">FRESH • HOMESTYLE • DAILY</div>
     <h1>Order Your<br>Favorite <span>Tiffin</span></h1>
     <p>Fresh, hygienic and home-style meals from trusted local food vendors.</p>
     <button class="btn btn-primary" onclick="go('menu')">Explore Menu →</button>
     <div class="hero-points"><span>◌ Hygienic Meals</span><span>▣ On-Time Delivery</span><span>⌂ Local Food Vendors</span></div>
   </div>
  </section>

  <section class="section">
   <div class="section-head"><div><h2 class="section-title">Popular today</h2><div class="small">Fresh meals with matching names and real local images.</div></div><button class="btn btn-light" onclick="go('menu')">View full menu</button></div>
   <div class="grid3">${state.menu.filter(x=>x.active).slice(0,3).map(foodCard).join("")}</div>
  </section>
 </main>`;
}

function foodCard(x){
 const fav=state.favorites.includes(x.id);
 return `<article class="card food-card" id="dish-${x.id}">
  <img src="${x.img}" alt="${x.name}">
  <div class="body">
   <div class="row"><div class="title">${x.name}</div><button class="round-control" style="width:34px;height:34px" onclick="toggleFav(${x.id})">${fav?"♥":"♡"}</button></div>
   <div class="desc">${x.desc}</div>
   <div class="row" style="margin-top:14px"><div><div class="small">${x.cat}</div><div class="price">₹${x.price}</div></div><button class="btn btn-primary" onclick="addCart(${x.id})">Add to Order</button></div>
  </div>
 </article>`;
}

function renderMenu(filter="All",focusId=null){
 state.screen="menu";closeAll();
 const filters=["All","Veg","Thali","Healthy"];
 const list=state.menu.filter(x=>x.active&&(filter==="All"||x.cat===filter));
 app.innerHTML=`${nav("menu")}<main class="shell page">
  <h1 class="page-title">Full Menu</h1><div class="small">Browse all available TIFFORA meals.</div>
  <div class="menu-filters">${filters.map(f=>`<button class="${filter===f?"active":""}" onclick="renderMenu('${f}')">${f}</button>`).join("")}</div>
  <div class="grid3">${list.map(foodCard).join("")}</div>
 </main>`;
 if(focusId)setTimeout(()=>document.getElementById(`dish-${focusId}`)?.scrollIntoView({behavior:"smooth",block:"center"}),50);
}

function renderOrders(){
 state.screen="orders";closeAll();
 const mine=state.orders.filter(o=>o.customer===state.user?.name||o.customer==="You");
 const show=mine.length?mine:[{id:"TF1042",meal:"Paneer Homestyle Tiffin",amount:149,status:"Preparing",date:"Today"}];
 app.innerHTML=`${nav("orders")}<main class="shell page"><h1 class="page-title">My Orders</h1><div class="small">Track current and previous orders.</div>
 <div class="table" style="margin-top:24px"><div class="trow head"><span>Order</span><span>Total</span><span>Status</span><span>Date</span></div>
 ${show.map(o=>`<div class="trow"><span>#${o.id} · ${o.meal}</span><span>₹${o.amount}</span><span><b class="status ${statusClass(o.status)}">${o.status}</b></span><span>${o.date}</span></div>`).join("")}</div></main>`;
}

function renderFavorites(){
 state.screen="favorites";closeAll();
 const list=state.menu.filter(x=>state.favorites.includes(x.id));
 app.innerHTML=`${nav("favorites")}<main class="shell page"><h1 class="page-title">Favorites</h1><div class="small">Meals you saved for later.</div>
 ${list.length?`<div class="grid3" style="margin-top:24px">${list.map(foodCard).join("")}</div>`:`<div class="fav-empty" style="margin-top:24px"><h3>No favorites yet</h3><p>Tap the heart on any menu item to save it here.</p><button class="btn btn-primary" onclick="go('menu')">Browse Menu</button></div>`}</main>`;
}

function renderProfile(){
 state.screen="profile";closeAll();
 app.innerHTML=`${nav("")}<main class="shell page"><h1 class="page-title">My Profile</h1><div class="small">Manage customer details.</div>
 <div class="form-card" style="max-width:720px;margin-top:24px">
  <div class="row" style="justify-content:flex-start;margin-bottom:15px">${initialAvatar(state.user?.name)}<div><b style="font-size:20px">${state.user?.name}</b><div class="small">${state.user?.email}</div></div></div>
  <div class="field"><label>Full name</label><input value="${state.user?.name||""}"></div>
  <div class="field"><label>Email</label><input value="${state.user?.email||""}"></div>
  <div class="field"><label>Phone</label><input value="+91 98765 43210"></div>
  <div class="field"><label>Delivery address</label><textarea rows="3">Vadodara, Gujarat</textarea></div>
  <button class="btn btn-primary">Save Changes</button>
 </div></main>`;
}

function renderHow(){
 state.screen="how";closeAll();
 app.innerHTML=`${nav("how")}<main class="shell page"><h1 class="page-title">How TIFFORA works</h1><div class="small">A simple customer-to-vendor flow.</div>
 <div class="how-grid">
  <div class="how-card"><div class="step">01</div><h3>Choose a meal</h3><p class="small">Browse menu items and select your tiffin.</p></div>
  <div class="how-card"><div class="step">02</div><h3>Place your order</h3><p class="small">Review cart, address and payment method.</p></div>
  <div class="how-card"><div class="step">03</div><h3>Vendor prepares</h3><p class="small">Your order moves through preparation and ready states.</p></div>
  <div class="how-card"><div class="step">04</div><h3>Delivery</h3><p class="small">Track the order until it is delivered.</p></div>
 </div></main>`;
}

function go(screen){
 closeAll();
 if(screen==="home")renderHome();
 else if(screen==="menu")renderMenu();
 else if(screen==="orders")renderOrders();
 else if(screen==="favorites")renderFavorites();
 else if(screen==="profile")renderProfile();
 else if(screen==="how")renderHow();
 window.scrollTo(0,0);
}

function rerenderCurrent(){
 if(state.screen==="home")renderHome();
 else if(state.screen==="menu")renderMenu();
 else if(state.screen==="orders")renderOrders();
 else if(state.screen==="favorites")renderFavorites();
 else if(state.screen==="profile")renderProfile();
 else if(state.screen==="how")renderHow();
 else if(state.screen==="checkout")checkout();
 else if(state.screen==="vendor")renderVendor();
 else renderAuth();
}

function addCart(id){const x=state.menu.find(m=>m.id===id);if(x)state.cart.push(x);ui.overlay="cart";rerenderCurrent()}
function removeCart(i){state.cart.splice(i,1);ui.overlay="cart";rerenderCurrent()}
function toggleFav(id){state.favorites=state.favorites.includes(id)?state.favorites.filter(x=>x!==id):[...state.favorites,id];rerenderCurrent()}

function checkout(){
 if(!state.cart.length)return alert("Your cart is empty.");
 closeAll();
 const total=state.cart.reduce((s,x)=>s+x.price,0);
 state.screen="checkout";
 app.innerHTML=`${nav("")}<main class="shell page"><h1 class="page-title">Checkout</h1><div class="small">Review your order and delivery details.</div>
 <div class="checkout-grid" style="margin-top:24px">
  <div class="form-card"><h3>Delivery details</h3><div class="field"><label>Full name</label><input value="${state.user?.name||""}"></div><div class="field"><label>Phone</label><input value="+91 98765 43210"></div><div class="field"><label>Address</label><textarea rows="4">Vadodara, Gujarat</textarea></div><div class="field"><label>Payment method</label><select><option>Cash on Delivery</option><option>UPI (frontend demo)</option></select></div></div>
  <div class="card summary"><h3>Order summary</h3>${state.cart.map(x=>`<div class="row" style="margin:12px 0"><span>${x.name}</span><b>₹${x.price}</b></div>`).join("")}<hr style="border:none;border-top:1px solid var(--line)"><div class="row"><b>Total</b><b class="price">₹${total}</b></div><button class="btn btn-primary" style="width:100%;margin-top:16px" onclick="placeOrder()">Place Order</button></div>
 </div></main>`;
}
function placeOrder(){
 const total=state.cart.reduce((s,x)=>s+x.price,0);
 const meal=state.cart.length===1?state.cart[0].name:`${state.cart.length} items`;
 state.orders.unshift({id:"TF"+Math.floor(1100+Math.random()*800),customer:state.user?.name||"You",meal,amount:total,status:"New",date:"Today"});
 state.cart=[];save();renderOrders();
}

/* vendor */
function vendorSide(){
 const items=[["dashboard","⌂","Dashboard"],["orders","▣","Orders"],["menu","🍴","Menu Management"],["customers","◎","Customers"],["settings","⚙","Settings"]];
 return `<aside class="vendor-side"><div class="vendor-brand"><div class="chef-logo">${chefIcon()}</div><div><b>TIFFORA</b><span>Vendor Portal</span></div></div>
 ${items.map(([k,ic,n])=>`<button class="side-btn ${state.vendorPage===k?"active":""}" onclick="vendorGo('${k}')"><span>${ic}</span>${n}</button>`).join("")}
 <button class="side-btn" style="margin-top:28px" onclick="signOut()">↩ Sign Out</button></aside>`;
}
function vendorTop(){
 const name=state.user?.name||"Kitchen Partner";
 return `<div class="vendor-topbar">
   <div><h2>Good Evening, ${name} 👋</h2><div class="small">${state.user?.business||"TIFFORA Vendor"} · Vendor</div></div>

   <div class="vendor-actions">
     <button class="open-toggle ${ui.vendorOpen?"":"closed"}" onclick="toggleVendorStatus()">● ${ui.vendorOpen?"Open":"Closed"} ⌄</button>

     <div style="position:relative">
       <button class="vendor-notify" onclick="toggleVendorOverlay('notify',event)">
         ♢<span class="n-dot"></span>
       </button>
       ${ui.vendorOverlay==="notify"?`<div class="vendor-notification-menu" onclick="event.stopPropagation()">
         <div class="row" style="margin-bottom:8px"><b style="color:var(--navy)">Notifications</b><span class="small">${state.orders.length?Math.min(state.orders.length,2):0} new</span></div>
         ${state.orders.length?state.orders.slice(0,2).map(o=>`<div class="notification-item"><b>${o.status==="new"?"New order received":"Order update"}</b><div class="small">${o.meal} · ₹${o.amount}</div></div>`).join(""):`<div class="notification-item"><div class="small">No new notifications.</div></div>`}
       </div>`:""}
     </div>

     <div class="vendor-profile-wrap">
       <button class="vendor-profile-btn" onclick="toggleVendorOverlay('profile',event)">
         ${initialAvatar(name)}<span>⌄</span>
       </button>

       ${ui.vendorOverlay==="profile"?`<div class="vendor-profile-menu" onclick="event.stopPropagation()">
         <div class="profile-header">${initialAvatar(name)}<div><b>${name}</b><div class="small">${state.user?.email||"vendor@tiffora.in"}</div></div></div>

         <button onclick="vendorGo('settings')">◎ My Profile</button>
         <button onclick="vendorGo('orders')">▣ My Orders</button>
         <button onclick="vendorGo('menu')">🍴 Menu Management</button>
         <button onclick="vendorGo('settings')">⚙ Account Settings</button>
         <button class="logout" onclick="signOut()">↩ Log out</button>
       </div>`:""}
     </div>
   </div>
 </div>`;
}

function toggleVendorOverlay(name,e){
  e?.stopPropagation();
  ui.vendorOverlay = ui.vendorOverlay===name ? null : name;
  renderVendor();
}
function closeVendorOverlay(){
  if(ui.vendorOverlay){ui.vendorOverlay=null;renderVendor()}
}
function renderVendor(){
 state.screen="vendor";
 let body=state.vendorPage==="dashboard"?vendorDashboard():state.vendorPage==="orders"?vendorOrders():state.vendorPage==="menu"?vendorMenu():state.vendorPage==="analytics"?vendorAnalytics():state.vendorPage==="customers"?vendorCustomers():state.vendorPage==="payouts"?vendorPayouts():vendorSettings();
 app.innerHTML=`<div class="vendor-layout">${vendorSide()}<main class="vendor-main">${vendorTop()}${body}</main></div>`;
}
function vendorDashboard(){
 const revenue=state.orders.reduce((sum,x)=>sum+Number(x.amount||0),0);
 const active=state.menu.filter(x=>x.active).length;
 const customerCount=new Set(state.orders.map(x=>x.customerId||x.customer).filter(Boolean)).size;
 const statusCounts={};
 state.orders.forEach(o=>statusCounts[o.status]=(statusCounts[o.status]||0)+1);
 return `<div class="vendor-kpis">
  <div class="kpi featured"><div class="label">Total Orders</div><div class="value">${state.orders.length}</div><div class="small" style="color:#cce3da">${state.orders.length?"Real customer orders":"No orders yet"}</div></div>
  <div class="kpi"><div class="label">Total Revenue</div><div class="value">₹${revenue}</div><div class="small">From recorded orders</div></div>
  <div class="kpi"><div class="label">Total Dishes</div><div class="value">${state.menu.length}</div><div class="small">${active} available</div></div>
  <div class="kpi"><div class="label">Customers</div><div class="value">${customerCount}</div><div class="small">${customerCount?"Real ordering customers":"No customers yet"}</div></div>
 </div>
 <div class="vendor-grid">
  <div class="chart-card"><div class="row"><div><b style="font-size:20px;color:var(--navy)">Order Activity</b><div class="small">Live data only</div></div></div>
    ${state.orders.length
      ? `<div style="display:grid;gap:12px;margin-top:22px">${Object.entries(statusCounts).map(([k,v])=>`<div class="row"><span style="text-transform:capitalize">${k.replaceAll("_"," ")}</span><b>${v}</b></div>`).join("")}</div>`
      : `<div class="small" style="padding:36px 0;text-align:center">No order activity yet.</div>`}
  </div>
  <div class="recent-card"><div class="row"><b style="font-size:20px;color:var(--navy)">Recent Orders</b><button style="border:0;background:none;color:var(--orange);font-weight:800" onclick="vendorGo('orders')">View All →</button></div>
    ${state.orders.length?state.orders.slice(0,3).map(o=>`<div class="recent-row"><div style="width:46px;height:46px;border-radius:12px;background:#f3eee8;display:grid;place-items:center;font-weight:800;color:var(--navy)">#</div><div><b>${o.meal}</b><div class="small">${o.customer}</div></div><div style="text-align:right"><b>₹${o.amount}</b><div><span class="status ${statusClass(o.status)}">${o.status}</span></div></div></div>`).join(""):`<div class="small" style="padding:28px 0;text-align:center">No orders yet.</div>`}
  </div>
  <div class="promo-card"><h3>Keep Your Menu Fresh!</h3><p>Add new dishes, update prices and keep customers interested.</p><button class="btn btn-primary" onclick="vendorGo('menu')">Manage Menu →</button></div>
 </div>`;
}
function vendorOrders(){
 return `<div class="table"><div class="trow head"><span>Customer / Order</span><span>Amount</span><span>Status</span><span>Action</span></div>${state.orders.length?state.orders.map(o=>`<div class="trow"><span>${o.customer} · ${o.meal}</span><span>₹${o.amount}</span><span><b class="status ${statusClass(o.status)}">${o.status}</b></span><button class="btn btn-light" onclick="advanceOrder('${o.id}')">${o.status==="new"?"Accept":o.status==="accepted"?"Start Preparing":o.status==="preparing"?"Mark Ready":o.status==="ready"?"Out for Delivery":o.status==="out_for_delivery"?"Delivered":"Done"}</button></div>`).join(""):`<div style="padding:28px;text-align:center;color:#777">No orders yet.</div>`}</div>`;
}
function vendorMenu(){
 return `<div class="row" style="margin-bottom:20px"><div><h1 class="page-title" style="font-size:38px">Menu Management</h1><div class="small">Add, edit or pause dishes.</div></div><button class="btn btn-primary" onclick="addDishModal()">+ Add Dish</button></div>
 <div class="grid3">${state.menu.length?state.menu.map(x=>`<article class="card food-card">${x.img?`<img src="${x.img}">`:``}<div class="body"><div class="title">${x.name}</div><div class="desc">${x.desc}</div><div class="row" style="margin-top:14px"><span class="price">₹${x.price}</span><div><button class="btn btn-light" onclick="editDish('${x.id}')">Edit</button> <button class="btn btn-light" onclick="toggleDish('${x.id}')">${x.active?"Available":"Unavailable"}</button></div></div></div></article>`).join(""):`<div class="form-card" style="grid-column:1/-1;text-align:center"><b>No dishes added yet.</b><div class="small" style="margin-top:6px">Use “Add Dish” to create your first menu item.</div></div>`}</div>`;
}
function vendorAnalytics(){
 const revenue=state.orders.reduce((s,x)=>s+x.amount,0);
 return `<div class="vendor-kpis"><div class="kpi featured"><div class="label">Total Orders</div><div class="value">${state.orders.length}</div></div><div class="kpi"><div class="label">Revenue</div><div class="value">₹${revenue}</div></div><div class="kpi"><div class="label">Active Dishes</div><div class="value">${state.menu.filter(x=>x.active).length}</div></div><div class="kpi"><div class="label">Avg Order</div><div class="value">₹${state.orders.length?Math.round(revenue/state.orders.length):0}</div></div></div>`;
}
function vendorCustomers(){
 const grouped={};
 state.orders.forEach(o=>{
   const key=o.customerId||o.customer||"customer";
   if(!grouped[key])grouped[key]={name:o.customer||"Customer",orders:0};
   grouped[key].orders++;
 });
 const rows=Object.values(grouped);
 return `<div class="table"><div class="trow head"><span>Customer</span><span>Orders</span><span>Status</span><span>Area</span></div>${rows.length?rows.map(c=>`<div class="trow"><span>${c.name}</span><span>${c.orders}</span><span><b class="status ready">Active</b></span><span>—</span></div>`).join(""):`<div style="padding:28px;text-align:center;color:#777">No customers yet. Customers will appear after real orders are placed.</div>`}</div>`;
}
function vendorPayouts(){
 return `<div class="form-card"><h2 style="font-family:'Playfair Display',serif;color:var(--navy)">Payouts</h2><div class="small">Payouts will be enabled later with the payment system.</div></div>`;
}
function vendorSettings(){
 return `<div class="form-card" style="max-width:720px"><h2 style="font-family:'Playfair Display',serif;color:var(--navy)">Vendor Settings</h2><div class="field"><label>Business name</label><input value="TIFFORA Kitchen Partner"></div><div class="field"><label>Phone</label><input value="+91 98765 43210"></div><div class="field"><label>Service area</label><input value="Vadodara"></div><div class="field"><label>Opening hours</label><input value="08:00 AM - 09:00 PM"></div><button class="btn btn-primary">Save Settings</button></div>`;
}
function vendorGo(x){ui.vendorOverlay=null;state.vendorPage=x;renderVendor();window.scrollTo(0,0)}
function toggleVendorStatus(){ui.vendorOverlay=null;ui.vendorOpen=!ui.vendorOpen;renderVendor()}
function advanceOrder(id){const o=state.orders.find(x=>x.id===id);if(!o)return;if(o.status==="New")o.status="Preparing";else if(o.status==="Preparing")o.status="Ready";else if(o.status==="Ready")o.status="Delivered";save();renderVendor()}
function toggleDish(id){const x=state.menu.find(m=>m.id===id);if(x){x.active=!x.active;save();renderVendor()}}
function editDish(id){const x=state.menu.find(m=>m.id===id);if(!x)return;const n=prompt("Dish name",x.name);if(n!==null&&n.trim())x.name=n.trim();const p=prompt("Price",x.price);if(p!==null)x.price=+p||x.price;save();renderVendor()}
function addDishModal(){
 document.body.insertAdjacentHTML("beforeend",`<div class="modal" id="dishModal"><div class="modal-box"><div class="row"><h2 style="font-family:'Playfair Display',serif;color:var(--navy);margin:0">Add Dish</h2><button class="btn btn-light" onclick="dishModal.remove()">Close</button></div><div class="field"><label>Dish name</label><input id="dn" placeholder="Gujarati Mini Thali"></div><div class="field"><label>Price</label><input id="dp" type="number" placeholder="129"></div><div class="field"><label>Category</label><select id="dc"><option>Veg</option><option>Thali</option><option>Healthy</option></select></div><div class="field"><label>Description</label><textarea id="dd" rows="3"></textarea></div><button class="btn btn-primary" style="width:100%" onclick="saveDish()">Add Dish</button></div></div>`);
}
function saveDish(){const n=dn.value.trim();if(!n)return alert("Enter dish name");state.menu.unshift({id:Date.now(),name:n,price:+dp.value||99,cat:dc.value,desc:dd.value||"Freshly prepared meal.",img:I.thali,active:true});save();dishModal.remove();renderVendor()}

function statusClass(s){return s==="New"?"new":s==="Preparing"?"prep":s==="Ready"?"ready":"done"}
function signOut(){state.user=null;state.cart=[];ui.vendorOverlay=null;state.authMode="signin";state.authRole="customer";closeAll();renderAuth()}

document.addEventListener("keydown",e=>{
 if(e.key==="Escape"){
   if(ui.overlay){ui.overlay=null;rerenderCurrent()}
   else if(ui.vendorOverlay){ui.vendorOverlay=null;renderVendor()}
 }
});
document.addEventListener("click",e=>{
 if(state.screen==="vendor" && ui.vendorOverlay && !e.target.closest(".vendor-profile-wrap") && !e.target.closest(".vendor-notify")){
   ui.vendorOverlay=null;renderVendor();
 }
});

boot();
