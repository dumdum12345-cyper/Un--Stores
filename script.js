/* =============================================
   UN PROVISION STORE — script.js
   Frontend SPA — Firebase ready (coming soon)
   ============================================= */

/* ── Session ──────────────────────────────── */
function getSession()   { return JSON.parse(localStorage.getItem('unps_session')||'null'); }
function saveSession(u) { localStorage.setItem('unps_session', JSON.stringify(u)); }
function clearSession() { localStorage.removeItem('unps_session'); }

/* ── Auth screen switcher ─────────────────── */
function showAuthScreen(id) {
  document.querySelectorAll('.auth-screen').forEach(function(s){ s.classList.remove('active'); });
  var el=document.getElementById(id); if(el) el.classList.add('active');
  ['login-err','signup-err','admin-err'].forEach(function(eid){ var e=document.getElementById(eid); if(e) e.textContent=''; });
}

/* ── Secret ?admin URL ────────────────────── */
function checkSecretAdminURL() {
  var params=new URLSearchParams(window.location.search);
  if(params.has('admin')){ window.history.replaceState({},'',window.location.pathname); showAuthScreen('auth-admin'); }
}

/* ── Admin credentials ────────────────────── */
var ADMIN_EMAIL='Ugwokechidubem56@gmail.com', ADMIN_PASSWORD='admin1234';

function loginAsAdmin(){
  var email=document.getElementById('admin-email').value.trim().toLowerCase();
  var pass=document.getElementById('admin-password').value;
  var errEl=document.getElementById('admin-err'); errEl.textContent='';
  if(!email||!pass){ errEl.textContent='Please fill in all fields.'; return; }
  if(email===ADMIN_EMAIL.toLowerCase()&&pass===ADMIN_PASSWORD){
    saveSession({name:'Admin',email:ADMIN_EMAIL,role:'admin'}); bootApp(getSession());
  } else { errEl.textContent='Invalid credentials.'; }
}

/* ── Customer auth (simulated — Firebase later) ── */
function getUsers()     { return JSON.parse(localStorage.getItem('unps_users')||'[]'); }
function saveUsers(arr) { localStorage.setItem('unps_users',JSON.stringify(arr)); }

function loginWithGoogle(){
  if(window._fbAuth){ window._fbAuth.loginWithGoogle(); return; }
  /* fallback simulation (no Firebase) */
  var email='googleuser@gmail.com',name='Google User';
  var users=getUsers(),user=users.find(function(u){return u.email===email;});
  if(!user){user={name:name,email:email,role:'customer'};users.push(user);saveUsers(users);}
  saveSession(user); bootApp(user);
}
function signUpWithGoogle(){
  if(window._fbAuth){ window._fbAuth.signUpWithGoogle(); return; }
  loginWithGoogle();
}

function loginWithEmail(){
  if(window._fbAuth){ window._fbAuth.loginWithEmail(); return; }
  /* fallback simulation */
  var email=document.getElementById('login-email').value.trim().toLowerCase();
  var pass=document.getElementById('login-password').value;
  var errEl=document.getElementById('login-err'); errEl.textContent='';
  if(!email||!pass){errEl.textContent='Please fill in all fields.';return;}
  var user=getUsers().find(function(u){return u.email===email&&u.password===pass;});
  if(!user){errEl.textContent='Incorrect email or password.';return;}
  saveSession(user); bootApp(user);
}

function signUpWithEmail(){
  if(window._fbAuth){ window._fbAuth.signUpWithEmail(); return; }
  /* fallback simulation */
  var name=document.getElementById('signup-name').value.trim();
  var email=document.getElementById('signup-email').value.trim().toLowerCase();
  var pass=document.getElementById('signup-password').value;
  var errEl=document.getElementById('signup-err'); errEl.textContent='';
  if(!name){errEl.textContent='Please enter your name.';return;}
  if(!email){errEl.textContent='Please enter your email.';return;}
  if(pass.length<6){errEl.textContent='Password must be at least 6 characters.';return;}
  if(!/\S+@\S+\.\S+/.test(email)){errEl.textContent='Please enter a valid email address.';return;}
  var users=getUsers();
  if(users.find(function(u){return u.email===email;})){errEl.textContent='An account with this email already exists.';return;}
  var newUser={name:name,email:email,password:pass,role:'customer',phone:'',address:''};
  users.push(newUser); saveUsers(users); saveSession(newUser); bootApp(newUser);
}

function logout(){
  if(window._fbAuth){ window._fbAuth.logout(); return; }
  clearSession();
  document.getElementById('app').style.display='none';
  document.getElementById('auth-gate').style.display='flex';
  showAuthScreen('auth-login');
  toast('Signed out','info');
}

/* ── Expose to window so Firebase module can call them ── */
window.saveSession   = saveSession;
window.clearSession  = clearSession;
window.showAuthScreen= showAuthScreen;
window.toast         = function(m,t){ toast(m,t); };
window._appBooted    = false;

/* ── bootApp ─────────────────────────────── */
function bootApp(user){
  window._appBooted = true;
  window.bootApp = bootApp; /* expose after definition to avoid recursion */
  document.getElementById('auth-gate').style.display='none';
  document.getElementById('app').style.display='block';
  document.getElementById('nav-avatar').textContent=(user.name||'U')[0].toUpperCase();
  document.getElementById('nav-uname').textContent=user.name.split(' ')[0];
  var isAdmin=user.role==='admin';
  document.getElementById('nav-admin-li').style.display=isAdmin?'':'none';
  document.getElementById('mob-admin-li').style.display=isAdmin?'':'none';
  document.getElementById('nav-account-li').style.display=isAdmin?'none':'';
  document.getElementById('mob-account-li').style.display=isAdmin?'none':'';
  document.querySelectorAll('#app [data-page]').forEach(function(el){
    var fresh=el.cloneNode(true); el.parentNode.replaceChild(fresh,el);
    fresh.addEventListener('click',function(e){
      e.preventDefault();
      if(fresh.dataset.page==='admin'&&!isAdmin) return;
      navigate(fresh.dataset.page);
    });
  });
  navigate('home'); updateBadge();
}

/* ═══════════════════════════════════════════
   PRODUCTS
═══════════════════════════════════════════ */
var BASE_PRODUCTS=[
  {id:1, name:"Ivory Betaine Soap",            cat:"Personal Care",   price:350,  unit:"per bar",     desc:"Gentle ivory soap, mild and moisturising for all skin types.",    featured:true  },
  {id:2, name:"Dettol Original Soap",           cat:"Personal Care",   price:400,  unit:"per bar",     desc:"Antibacterial soap with classic Dettol protection.",               featured:false },
  {id:3, name:"Dettol Cool Soap",               cat:"Personal Care",   price:400,  unit:"per bar",     desc:"Refreshing cool-mint antibacterial Dettol soap.",                  featured:false },
  {id:4, name:"Dettol Antiseptic Liquid",       cat:"Personal Care",   price:1200, unit:"per bottle",  desc:"Original Dettol antiseptic — disinfect wounds, surfaces & more.",  featured:true  },
  {id:5, name:"Dettol Liquid Hand Wash",        cat:"Personal Care",   price:900,  unit:"per bottle",  desc:"Moisturising liquid hand wash with Dettol antibacterial formula.",  featured:false },
  {id:6, name:"Hypo Toilet Cleaner",            cat:"Personal Care",   price:700,  unit:"per bottle",  desc:"Powerful bleach-based toilet cleaner that kills 99.9% of germs.",   featured:false },
  {id:7, name:"Toothbrush",                     cat:"Personal Care",   price:300,  unit:"per piece",   desc:"Medium-bristle toothbrush for effective daily oral hygiene.",       featured:false },
  {id:8, name:"Close-Up Toothpaste",            cat:"Personal Care",   price:650,  unit:"per tube",    desc:"Close-Up whitening toothpaste for fresh breath and bright teeth.",  featured:false },
  {id:9, name:"Triple Fresh Toothpaste (Red)",  cat:"Personal Care",   price:600,  unit:"per tube",    desc:"Triple Fresh red variant — triple protection for your teeth.",      featured:false },
  {id:10,name:"Ever Fresh Toothpaste (Green)",  cat:"Personal Care",   price:600,  unit:"per tube",    desc:"Ever Fresh green variant — long-lasting minty freshness.",          featured:false },
  {id:11,name:"Milo Sachet Roll",               cat:"Beverages",       price:500,  unit:"per roll",    desc:"Milo sachet roll — convenient single-serve sachets of Milo.",      featured:true  },
  {id:12,name:"Milo Refill Pack (500g)",        cat:"Beverages",       price:2800, unit:"500g pack",   desc:"Milo refill pack — 500g of energy-boosting chocolate malt.",       featured:false },
  {id:13,name:"Milo Refill Pack (900g)",        cat:"Beverages",       price:4800, unit:"900g pack",   desc:"Milo refill pack — 900g economy size chocolate malt drink.",       featured:false },
  {id:14,name:"Milo Drink (Ready-to-Drink)",    cat:"Beverages",       price:350,  unit:"per can",     desc:"Ready-to-drink Milo in a can — cold, refreshing, energising.",     featured:false },
  {id:15,name:"Milo Container (Refillable)",    cat:"Beverages",       price:5500, unit:"per tin",     desc:"Milo in the classic refillable tin — perfect for home use.",        featured:false },
  {id:16,name:"Dano Sachet Roll",               cat:"Beverages",       price:600,  unit:"per roll",    desc:"Dano full-cream milk sachets — creamy and nutritious.",             featured:false },
  {id:17,name:"Dano Refill Pack",               cat:"Beverages",       price:3200, unit:"per pack",    desc:"Dano refill pack — rich full-cream powdered milk.",                 featured:false },
  {id:18,name:"Dano Container (Refillable)",    cat:"Beverages",       price:6000, unit:"per tin",     desc:"Dano milk in the iconic refillable container.",                    featured:false },
  {id:19,name:"Big Milk Sachet Roll",           cat:"Beverages",       price:500,  unit:"per roll",    desc:"Big Milk sachet roll — affordable everyday milk sachets.",          featured:false },
  {id:20,name:"Big Milk Refill Pack",           cat:"Beverages",       price:2600, unit:"per pack",    desc:"Big Milk powder refill — value-for-money family pack.",             featured:false },
  {id:21,name:"Big Milk Container (Refillable)",cat:"Beverages",       price:5000, unit:"per tin",     desc:"Big Milk in a handy refillable tin.",                              featured:false },
  {id:22,name:"Cowbell Milk Sachet Roll",       cat:"Beverages",       price:500,  unit:"per roll",    desc:"Cowbell sweetened milk sachets — great in tea, cocoa, or cereal.",  featured:false },
  {id:23,name:"Cowbell Milk Refill Pack",       cat:"Beverages",       price:2500, unit:"per pack",    desc:"Cowbell refill pack — sweetened powdered milk for the family.",     featured:false },
  {id:24,name:"Nutri-C Drink",                  cat:"Beverages",       price:200,  unit:"per sachet",  desc:"Nutri-C vitamin C-enriched drink — tasty and immune-boosting.",    featured:false },
  {id:25,name:"Cornflakes Sachet Roll",         cat:"Beverages",       price:700,  unit:"per roll",    desc:"Classic cornflakes in handy single-serve sachets.",                featured:false },
  {id:26,name:"Cornflakes Box",                 cat:"Beverages",       price:2800, unit:"per box",     desc:"Kellogg's cornflakes — crispy, light breakfast cereal.",            featured:false },
  {id:27,name:"Golden Morn Sachet Roll",        cat:"Beverages",       price:600,  unit:"per roll",    desc:"Golden Morn maize porridge sachets — quick nutritious breakfast.",  featured:true  },
  {id:28,name:"Golden Morn Refill Pack",        cat:"Beverages",       price:2200, unit:"per pack",    desc:"Golden Morn refill pack — wholesome maize breakfast cereal.",       featured:false },
  {id:29,name:"Golden Morn (500g)",             cat:"Beverages",       price:3000, unit:"500g pack",   desc:"Golden Morn medium pack — great value family breakfast.",           featured:false },
  {id:30,name:"Golden Morn (900g)",             cat:"Beverages",       price:5000, unit:"900g pack",   desc:"Golden Morn large pack — best value for big families.",             featured:false },
  {id:31,name:"Cocoa Pops Sachet Roll",         cat:"Beverages",       price:700,  unit:"per roll",    desc:"Kellogg's Cocoa Pops sachets — chocolatey breakfast for kids.",     featured:false },
  {id:32,name:"Cocoa Pops Refill Pack",         cat:"Beverages",       price:2800, unit:"per pack",    desc:"Kellogg's Cocoa Pops refill — crispy chocolate rice cereal.",       featured:false },
  {id:33,name:"Cocoa Pops Box",                 cat:"Beverages",       price:3500, unit:"per box",     desc:"Kellogg's Cocoa Pops in the classic cereal box.",                  featured:false },
  {id:34,name:"Custard Sachet",                 cat:"Beverages",       price:200,  unit:"per sachet",  desc:"Smooth vanilla custard sachet — quick dessert or breakfast.",      featured:false },
  {id:35,name:"Custard (Medium Container)",     cat:"Beverages",       price:1800, unit:"medium tin",  desc:"Medium-sized tin of smooth, creamy vanilla custard powder.",       featured:false },
  {id:36,name:"Custard (Large Plastic Tub)",    cat:"Beverages",       price:3500, unit:"large tub",   desc:"Large plastic tub of custard — family-size, great value.",         featured:false },
  {id:37,name:"Pure Cocoa Powder (Luji)",       cat:"Beverages",       price:1500, unit:"per pack",    desc:"Luji 100% pure cocoa powder — for rich hot chocolate & baking.",   featured:false },
  {id:38,name:"Dangote Sugar Sachet",           cat:"Food & Groceries",price:200,  unit:"per sachet",  desc:"Dangote refined sugar sachets — perfectly measured sweetness.",    featured:false },
  {id:39,name:"Dangote Sugar (Medium Sack)",    cat:"Food & Groceries",price:4500, unit:"medium sack", desc:"Dangote medium sugar sack — for homes and small businesses.",      featured:false },
  {id:40,name:"Dangote Sugar (Large Sack)",     cat:"Food & Groceries",price:8500, unit:"large sack",  desc:"Dangote large sugar sack — bulk buy for maximum savings.",         featured:true  },
  {id:41,name:"Kivo Garri Mix",                 cat:"Food & Groceries",price:500,  unit:"per sachet",  desc:"Kivo garri mix sachet — seasoned and ready to soak or eat.",      featured:false },
  {id:42,name:"Three Crowns Canned Milk",       cat:"Dairy",           price:800,  unit:"per can",     desc:"Three Crowns evaporated milk — rich and creamy, great in tea.",    featured:true  },
  {id:43,name:"Hollandia Milk (Small Pack)",    cat:"Dairy",           price:650,  unit:"small pack",  desc:"Hollandia fresh milk small pack — no cover, consume same day.",    featured:false },
  {id:44,name:"Hollandia Milk (Big Pack)",      cat:"Dairy",           price:1200, unit:"big pack",    desc:"Hollandia fresh milk big pack — resealable cover for freshness.",   featured:false },
  {id:45,name:"Center Fresh Gum",               cat:"Snacks",          price:100,  unit:"per pack",    desc:"Center Fresh chewing gum — long-lasting fresh mint flavour.",     featured:false },
  {id:46,name:"Center Fruit Gum",               cat:"Snacks",          price:100,  unit:"per pack",    desc:"Center Fruit gum — fruity flavours with a liquid-filled centre.",  featured:false },
  {id:47,name:"Free Gels Candy",                cat:"Snacks",          price:50,   unit:"per piece",   desc:"Free Gels soft candy — colourful, chewy and fun for all ages.",    featured:false },
  {id:48,name:"Cash Chocolate",                 cat:"Snacks",          price:200,  unit:"per bar",     desc:"Cash chocolate bar — smooth milk chocolate, classic Nigerian treat.",featured:true },
  {id:49,name:"Mentor Chocolate",               cat:"Snacks",          price:200,  unit:"per bar",     desc:"Mentor chocolate bar — rich cocoa taste, a family favourite.",     featured:false }
];

var CATS=["All","Personal Care","Beverages","Food & Groceries","Dairy","Snacks"];
var BANK={bank:"First Bank of Nigeria",name:"UN Provision Store Ltd",acct:"3012345678"};

/* ── Admin overrides (images, featured, prices) + custom products ── */
function getAdmin()      { return JSON.parse(localStorage.getItem('unps_admin')||'{}'); }
function saveAdmin(d)    { localStorage.setItem('unps_admin',JSON.stringify(d)); }
function getCustoms()    { return JSON.parse(localStorage.getItem('unps_custom')||'[]'); }
function saveCustoms(a)  { localStorage.setItem('unps_custom',JSON.stringify(a)); }

function getProducts(){
  var a=getAdmin();
  var base=BASE_PRODUCTS.map(function(p){
    var ov=a[p.id]||{};
    return{id:p.id,name:p.name,cat:p.cat,
      price: ov.price!==undefined ? ov.price : p.price,
      unit:p.unit,desc:p.desc,
      img:ov.img||null,
      featured:ov.featured!==undefined?ov.featured:p.featured};
  });
  return base.concat(getCustoms());
}

function setImg(id,url)       { var a=getAdmin();if(!a[id])a[id]={};a[id].img=url;saveAdmin(a); }
function removeImg(id)        { var a=getAdmin();if(a[id])delete a[id].img;saveAdmin(a); }
function setFeatured(id,val)  { var a=getAdmin();if(!a[id])a[id]={};a[id].featured=val;saveAdmin(a); }
function setPrice(id,price)   { var a=getAdmin();if(!a[id])a[id]={};a[id].price=price;saveAdmin(a); }

/* ── Helpers ─────────────────────────────── */
var fmt     = function(n){ return '\u20a6'+Number(n).toLocaleString('en-NG'); };
var fmtDate = function(d){ return new Date(d).toLocaleDateString('en-NG',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}); };
var mkId    = function(){ return 'UNPS-'+Date.now().toString(36).toUpperCase()+'-'+Math.random().toString(36).substr(2,5).toUpperCase(); };
var esc     = function(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); };

function placeholder(name){
  var ini=name.split(' ').slice(0,2).map(function(w){return w[0];}).join('').toUpperCase();
  return 'data:image/svg+xml,'+encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="280"><rect width="400" height="280" fill="#EDE3D8"/>'+
    '<text x="200" y="115" text-anchor="middle" font-family="Georgia,serif" font-size="62" fill="#C4552A" dominant-baseline="middle">'+ini+'</text>'+
    '<text x="200" y="175" text-anchor="middle" font-family="sans-serif" font-size="12" fill="#9B8B7A">No image uploaded</text></svg>');
}
function imgSrc(p){ return p.img||placeholder(p.name); }

/* ── Toast ───────────────────────────────── */
function toast(msg,type){
  type=type||'info';
  var c=document.querySelector('.toast-container');
  if(!c){c=document.createElement('div');c.className='toast-container';document.body.appendChild(c);}
  var el=document.createElement('div');
  el.className='toast '+type;
  el.innerHTML={'success':'✓','error':'✕','info':'ℹ'}[type]+' '+msg;
  c.appendChild(el);
  setTimeout(function(){el.style.cssText+=';opacity:0;transform:translateY(12px);transition:all .3s';setTimeout(function(){el.remove();},300);},3000);
}

/* ── Cart ────────────────────────────────── */
function getCart()   { return JSON.parse(localStorage.getItem('unps_cart')||'[]'); }
function saveCart(c) { localStorage.setItem('unps_cart',JSON.stringify(c));updateBadge(); }
function getTotal()  { var P=getProducts();return getCart().reduce(function(s,i){var p=P.find(function(x){return x.id===i.id;});return s+(p?p.price*i.qty:0);},0); }
function getCount()  { return getCart().reduce(function(s,i){return s+i.qty;},0); }
function updateBadge(){ document.querySelectorAll('.cart-count').forEach(function(b){b.textContent=getCount();}); }

function addToCart(id){
  var c=getCart(),ex=c.find(function(i){return i.id===id;});
  if(ex)ex.qty++;else c.push({id:id,qty:1});
  saveCart(c);toast('Added to cart','success');
}
function removeFromCart(id){ saveCart(getCart().filter(function(i){return i.id!==id;})); }
function updateQty(id,qty){ var c=getCart(),i=c.find(function(x){return x.id===id;});if(i){i.qty=Math.max(1,qty);saveCart(c);} }

/* ── Orders ──────────────────────────────── */
function getOrders()     { return JSON.parse(localStorage.getItem('unps_orders')||'[]'); }
function saveOrder(o)    { var arr=getOrders();arr.push(o);localStorage.setItem('unps_orders',JSON.stringify(arr)); }
function getOrderById(id){ return getOrders().find(function(o){return o.id===id;}); }
function updateOrder(updated){
  var orders=getOrders().map(function(o){return o.id===updated.id?updated:o;});
  localStorage.setItem('unps_orders',JSON.stringify(orders));
}

/* ── User profile ────────────────────────── */
function getProfile(){
  var sess=getSession(); if(!sess) return {};
  var profiles=JSON.parse(localStorage.getItem('unps_profiles')||'{}');
  return profiles[sess.email]||{name:sess.name||'',phone:'',address:''};
}
function saveProfile(data){
  var sess=getSession(); if(!sess) return;
  var profiles=JSON.parse(localStorage.getItem('unps_profiles')||'{}');
  profiles[sess.email]=data;
  localStorage.setItem('unps_profiles',JSON.stringify(profiles));
  /* also update session name */
  sess.name=data.name; saveSession(sess);
  document.getElementById('nav-avatar').textContent=(data.name||'U')[0].toUpperCase();
  document.getElementById('nav-uname').textContent=(data.name||'').split(' ')[0];
}

/* ═══════════════════════════════════════════
   ROUTER
═══════════════════════════════════════════ */
var STATUS_SEQ   =['pending','verified','processing','shipped','delivered'];
var STATUS_LABELS={pending:'Pending Verification',verified:'Payment Verified',processing:'Processing',shipped:'Shipped',delivered:'Delivered'};

function navigate(page){
  document.querySelectorAll('.page').forEach(function(p){p.classList.remove('active');});
  document.querySelectorAll('#app [data-page]').forEach(function(a){a.classList.toggle('active',a.dataset.page===page);});
  var t=document.getElementById('page-'+page);
  if(t){t.classList.add('active');window.scrollTo({top:0,behavior:'smooth'});}
  if(page==='home')     renderFeatured();
  if(page==='products') renderProducts();
  if(page==='cart')     renderCart();
  if(page==='checkout') initCheckout();
  if(page==='track')    initTrack();
  if(page==='account')  renderAccount();
  if(page==='admin')    renderAdmin();
}

/* ── Product Card ────────────────────────── */
function prodCard(p,showCheck){
  var src=imgSrc(p);
  var badge=p.featured?'<span class="prod-badge">⭐</span>':'';
  var check=showCheck
    ?'<label class="feat-check-label" onclick="event.stopPropagation()">'+
       '<input type="checkbox" class="feat-check"'+(p.featured?' checked':'')+' onchange="onFeaturedCheck('+p.id+',this.checked)">'+
       '<span class="feat-check-text">'+(p.featured?'⭐ Featured':'☆ Feature')+'</span>'+
     '</label>'
    :'';
  return '<div class="prod-card" id="pc-'+p.id+'">'+
    '<div class="prod-img-wrap"><img class="prod-img-photo" src="'+src+'" alt="'+esc(p.name)+'" loading="lazy"/>'+badge+'</div>'+
    '<div class="prod-body">'+
      '<div class="prod-card-top"><span class="prod-cat">'+esc(p.cat)+'</span>'+check+'</div>'+
      '<div class="prod-name">'+esc(p.name)+'</div>'+
      '<p class="prod-desc">'+esc(p.desc)+'</p>'+
      '<div class="prod-foot">'+
        '<div class="prod-price">'+fmt(p.price)+'<span class="prod-unit">/ '+esc(p.unit)+'</span></div>'+
        '<button class="atc-btn" onclick="atcAnim('+p.id+',this)">+</button>'+
      '</div>'+
    '</div>'+
  '</div>';
}

function onFeaturedCheck(id,val){
  setFeatured(id,val);
  var card=document.getElementById('pc-'+id);
  if(card){var lbl=card.querySelector('.feat-check-text');if(lbl)lbl.textContent=val?'⭐ Featured':'☆ Feature';}
  toast(val?'Added to Featured ⭐':'Removed from Featured',val?'success':'info');
}
function atcAnim(id,btn){
  addToCart(id);
  btn.textContent='✓';btn.style.background='var(--sage)';
  setTimeout(function(){btn.textContent='+';btn.style.background='';},1200);
}

/* ── HOME ────────────────────────────────── */
function renderFeatured(){
  var featured=getProducts().filter(function(p){return p.featured;});
  var grid=document.getElementById('featured-grid');if(!grid)return;
  var cnt=document.getElementById('hero-prod-count');if(cnt)cnt.textContent=getProducts().length+'+';
  if(!featured.length){
    grid.innerHTML='<div class="empty-featured"><div style="font-size:2rem">⭐</div>'+
      '<p>No featured products set.</p><p style="font-size:.85rem;margin:.25rem 0 1rem">Go to <strong>Products</strong> and tick ☆ Feature on any card.</p></div>';
    return;
  }
  grid.innerHTML=featured.map(function(p){return prodCard(p,false);}).join('');
}

/* ── PRODUCTS ────────────────────────────── */
var pCat='All',pSearch='',pSort='default';

function renderProducts(){ renderFilterTabs(); renderProdGrid(); }

function renderFilterTabs(){
  document.getElementById('filter-tabs').innerHTML=CATS.map(function(c){
    return '<button class="ftab'+(c===pCat?' active':'')+'" onclick="setCat(this.dataset.c)" data-c="'+esc(c)+'">'+esc(c)+'</button>';
  }).join('');
}

function getFiltered(){
  var list=getProducts().slice();
  if(pCat!=='All') list=list.filter(function(p){return p.cat===pCat;});
  if(pSearch.trim()){var q=pSearch.toLowerCase();list=list.filter(function(p){return p.name.toLowerCase().indexOf(q)>-1||p.desc.toLowerCase().indexOf(q)>-1||p.cat.toLowerCase().indexOf(q)>-1;});}
  if(pSort==='price-asc')  list.sort(function(a,b){return a.price-b.price;});
  else if(pSort==='price-desc') list.sort(function(a,b){return b.price-a.price;});
  else if(pSort==='name-asc')   list.sort(function(a,b){return a.name.localeCompare(b.name);});
  return list;
}

function renderProdGrid(){
  var list=getFiltered(),grid=document.getElementById('prod-grid');
  var empty=document.getElementById('prod-empty'),count=document.getElementById('results-txt');
  if(!grid)return;
  if(!list.length){grid.innerHTML='';empty.style.display='block';count.textContent='No products found';return;}
  empty.style.display='none';
  var isAdmin=(getSession()||{}).role==='admin';
  grid.innerHTML=list.map(function(p){return prodCard(p,isAdmin);}).join('');
  count.textContent='Showing '+list.length+' of '+getProducts().length+' products';
  grid.querySelectorAll('.prod-card').forEach(function(c,i){
    c.style.opacity='0';c.style.transform='translateY(16px)';
    c.style.transition='opacity .35s ease '+(i*.03)+'s,transform .35s ease '+(i*.03)+'s';
    requestAnimationFrame(function(){c.style.opacity='1';c.style.transform='translateY(0)';});
  });
}

function setCat(c){pCat=c;renderFilterTabs();renderProdGrid();}
function clearFilters(){pCat='All';pSearch='';document.getElementById('search-inp').value='';document.getElementById('search-clr').style.display='none';renderFilterTabs();renderProdGrid();}
function goToCategory(cat){pCat=cat;navigate('products');}

/* ── CART ────────────────────────────────── */
function renderCart(){
  var cart=getCart(),P=getProducts();
  var hi=document.getElementById('cart-has-items'),empty=document.getElementById('cart-empty');
  if(!cart.length){hi.style.display='none';empty.style.display='block';return;}
  hi.style.display='block';empty.style.display='none';
  document.getElementById('cart-list').innerHTML=cart.map(function(item){
    var p=P.find(function(x){return x.id===item.id;});if(!p)return'';
    return '<div class="cart-item" id="ci-'+item.id+'">'+
      '<div class="ci-thumb"><img src="'+imgSrc(p)+'" alt="'+esc(p.name)+'" /></div>'+
      '<div><div class="ci-name">'+esc(p.name)+'</div><div class="ci-unit">'+esc(p.unit)+'</div><div class="ci-unit-price">'+fmt(p.price)+' each</div></div>'+
      '<div class="ci-controls">'+
        '<div class="qty-ctrl"><button class="qty-btn" onclick="cQty('+item.id+',-1)">−</button><span class="qty-val" id="qv-'+item.id+'">'+item.qty+'</span><button class="qty-btn" onclick="cQty('+item.id+',1)">+</button></div>'+
        '<div class="ci-sub" id="cs-'+item.id+'">'+fmt(p.price*item.qty)+'</div>'+
        '<button class="rm-btn" onclick="rmItem('+item.id+')">🗑 Remove</button>'+
      '</div>'+
    '</div>';
  }).join('');
  renderSummary();
}

function renderSummary(){
  var cart=getCart(),P=getProducts();
  document.getElementById('sum-lines').innerHTML=cart.map(function(i){var p=P.find(function(x){return x.id===i.id;});if(!p)return'';return'<div class="sum-line"><span class="sln">'+esc(p.name)+' ×'+i.qty+'</span><span>'+fmt(p.price*i.qty)+'</span></div>';}).join('');
  document.getElementById('sum-total').textContent=fmt(getTotal());
}

function cQty(id,d){
  var cart=getCart(),item=cart.find(function(i){return i.id===id;});if(!item)return;
  var nq=item.qty+d;if(nq<1){rmItem(id);return;}
  updateQty(id,nq);
  var p=getProducts().find(function(x){return x.id===id;});
  if(p){document.getElementById('qv-'+id).textContent=nq;document.getElementById('cs-'+id).textContent=fmt(p.price*nq);}
  renderSummary();
}
function rmItem(id){var el=document.getElementById('ci-'+id);if(el){el.style.cssText+=';opacity:0;transform:translateX(-12px);transition:all .25s';setTimeout(function(){removeFromCart(id);renderCart();},250);}}
function confirmClear(){document.getElementById('clear-modal').classList.add('open');}
function doClear(){localStorage.removeItem('unps_cart');updateBadge();closeModal('clear-modal');renderCart();toast('Cart cleared','info');}
function closeModal(id){document.getElementById(id).classList.remove('open');}

/* ═══════════════════════════════════════════
   CHECKOUT — with payment method selection
═══════════════════════════════════════════ */
var custData={},uploadedFile=null,uploadedFileData=null,ckStep=1,payMethod='bank';

function initCheckout(){
  ckStep=1;uploadedFile=null;uploadedFileData=null;payMethod='bank';activateCkStep(1);
  renderCoSummary('co-sum-1');renderCoSummary('co-sum-2');
  /* Pre-fill from saved profile */
  var prof=getProfile();
  var nf=document.getElementById('ck-name'),pf=document.getElementById('ck-phone'),af=document.getElementById('ck-addr');
  if(nf&&!nf.value&&prof.name) nf.value=prof.name;
  if(pf&&!pf.value&&prof.phone) pf.value=prof.phone;
  if(af&&!af.value&&prof.address) af.value=prof.address;
  /* wire drag-drop on upload zone */
  var zone=document.getElementById('upload-zone');
  if(zone){
    zone.ondragover=function(e){e.preventDefault();zone.classList.add('drag');};
    zone.ondragleave=function(){zone.classList.remove('drag');};
    zone.ondrop=function(e){e.preventDefault();zone.classList.remove('drag');if(e.dataTransfer.files[0])handleFile(e.dataTransfer.files[0]);};
  }
}

function renderCoSummary(id){
  var cart=getCart(),el=document.getElementById(id),P=getProducts();if(!el)return;
  if(!cart.length){el.innerHTML='<p style="color:var(--muted);text-align:center;font-size:.85rem">Cart is empty</p>';return;}
  el.innerHTML='<div class="co-summary-box"><h3 style="margin:0 0 1rem">Order Summary</h3>'+
    cart.map(function(i){var p=P.find(function(x){return x.id===i.id;});if(!p)return'';return'<div class="co-item"><div><div class="co-iname">'+esc(p.name)+'</div><div class="co-iqty">'+fmt(p.price)+' × '+i.qty+'</div></div><div class="co-iprice">'+fmt(p.price*i.qty)+'</div></div>';}).join('')+
    '<div class="co-total"><span>Total</span><span class="co-total-price">'+fmt(getTotal())+'</span></div></div>';
}

function activateCkStep(n){
  ckStep=n;
  document.querySelectorAll('.ck-step-content').forEach(function(el,i){el.classList.toggle('active',i+1===n);});
  document.querySelectorAll('.ck-step').forEach(function(el,i){el.classList.remove('active','done');if(i+1===n)el.classList.add('active');if(i+1<n)el.classList.add('done');});
  document.querySelectorAll('.sline').forEach(function(el,i){el.classList.toggle('done',n>i+1);});
  window.scrollTo({top:0,behavior:'smooth'});
}

function selectPayMethod(method){
  payMethod=method;
  document.querySelectorAll('.pay-opt').forEach(function(el){el.classList.toggle('selected',el.dataset.method===method);});
  document.getElementById('pay-bank-section').style.display=method==='bank'?'block':'none';
  document.getElementById('pay-delivery-section').style.display=method==='delivery'?'block':'none';
}

function goToPayment(){
  var name=document.getElementById('ck-name').value.trim();
  var phone=document.getElementById('ck-phone').value.trim();
  var addr=document.getElementById('ck-addr').value.trim();
  if(!name){toast('Please enter your full name','error');document.getElementById('ck-name').focus();return;}
  if(!phone||phone.length<7){toast('Please enter a valid phone number','error');document.getElementById('ck-phone').focus();return;}
  if(!addr||addr.length<10){toast('Please enter a complete address','error');document.getElementById('ck-addr').focus();return;}
  custData={name:name,phone:phone,addr:addr,note:document.getElementById('ck-note').value.trim()};
  /* Update bank details */
  document.getElementById('b-bank').textContent=BANK.bank;
  document.getElementById('b-name').textContent=BANK.name;
  document.getElementById('b-acct').textContent=BANK.acct;
  document.getElementById('b-amt').textContent=fmt(getTotal());
  var pa=document.getElementById('pod-amount');if(pa)pa.textContent=fmt(getTotal());
  renderCoSummary('co-sum-2');
  activateCkStep(2);
  selectPayMethod('bank'); /* default to bank */
}

function handleFile(file){
  if(file.size>10*1024*1024){toast('File too large. Max 10MB','error');return;}
  uploadedFile=file;
  /* Read as base64 so admin can view it */
  var reader=new FileReader();
  reader.onload=function(e){uploadedFileData=e.target.result;};
  reader.readAsDataURL(file);
  document.getElementById('upload-zone').classList.add('done');
  document.getElementById('u-fn').textContent=file.name.length>40?file.name.slice(0,40)+'...':file.name;
  document.getElementById('u-preview').classList.add('show');
  toast('Payment proof uploaded','success');
}

function submitOrder(){
  var cart=getCart();if(!cart.length){toast('Cart is empty!','error');return;}
  if(payMethod==='bank'&&!uploadedFile){toast('Please upload your payment proof','error');return;}
  var P=getProducts(),id=mkId(),sess=getSession();
  var order={
    id:id,
    customer:custData,
    userEmail:(sess||{}).email||'',
    userName:(sess||{}).name||'',
    items:cart.map(function(i){var p=P.find(function(x){return x.id===i.id;});return{id:i.id,name:p?p.name:'',price:p?p.price:0,qty:i.qty,unit:p?p.unit:''};}),
    total:getTotal(),
    paymentMethod:payMethod,
    proofFile:uploadedFile?uploadedFile.name:null,
    proofData:uploadedFileData||null,   /* base64 stored for admin viewing */
    status:'pending',
    statusHistory:[{status:'pending',date:new Date().toISOString()}],
    date:new Date().toISOString()
  };
  saveOrder(order);
  localStorage.removeItem('unps_cart');updateBadge();
  document.getElementById('confirm-oid').textContent=id;
  document.getElementById('confirm-rows').innerHTML=
    '<div class="crow"><span>Customer</span><span>'+esc(custData.name)+'</span></div>'+
    '<div class="crow"><span>Phone</span><span>'+esc(custData.phone)+'</span></div>'+
    '<div class="crow"><span>Address</span><span>'+esc(custData.addr)+'</span></div>'+
    '<div class="crow"><span>Items</span><span>'+order.items.length+' item(s)</span></div>'+
    '<div class="crow"><span>Total</span><span>'+fmt(order.total)+'</span></div>'+
    '<div class="crow"><span>Payment</span><span>'+(payMethod==='bank'?'🏦 Bank Transfer':'🚚 Pay on Delivery')+'</span></div>'+
    '<div class="crow"><span>Date</span><span>'+fmtDate(order.date)+'</span></div>'+
    (payMethod==='bank'?'<div class="crow"><span>Receipt</span><span>✓ Uploaded</span></div>':'<div class="crow info-row"><span>💡 Please have cash ready for the delivery rider</span></div>');
  localStorage.setItem('unps_last_order',id);
  activateCkStep(3);
  toast('Order placed!','success');
}

function copyText(text){navigator.clipboard.writeText(text).then(function(){toast('Copied!','success');}).catch(function(){toast('Copy manually','info');});}

/* ═══════════════════════════════════════════
   MY ACCOUNT PAGE
═══════════════════════════════════════════ */
function renderAccount(){
  var sess=getSession();if(!sess)return;
  var prof=getProfile();
  /* Fill profile form */
  var fn=document.getElementById('acc-name'),fp=document.getElementById('acc-phone'),fa=document.getElementById('acc-addr'),fe=document.getElementById('acc-email');
  if(fn) fn.value=prof.name||sess.name||'';
  if(fp) fp.value=prof.phone||'';
  if(fa) fa.value=prof.address||'';
  if(fe) fe.value=sess.email||'';
  /* Order history */
  renderOrderHistory();
}

function saveAccountProfile(){
  var name=document.getElementById('acc-name').value.trim();
  var phone=document.getElementById('acc-phone').value.trim();
  var address=document.getElementById('acc-addr').value.trim();
  if(!name){toast('Please enter your name','error');return;}
  saveProfile({name:name,phone:phone,address:address});
  toast('Profile saved!','success');
}

function renderOrderHistory(){
  var sess=getSession();if(!sess)return;
  var myOrders=getOrders().filter(function(o){return o.userEmail===sess.email;});
  var cont=document.getElementById('acc-orders');if(!cont)return;
  if(!myOrders.length){
    cont.innerHTML='<div class="acc-empty"><div style="font-size:2.5rem">📦</div><p>No orders yet.</p><p style="font-size:.85rem;color:var(--muted)">Your order history will appear here once you place an order.</p><button class="btn btn-primary" onclick="navigate(\'products\')">Start Shopping →</button></div>';
    return;
  }
  /* Sort newest first */
  myOrders=myOrders.slice().sort(function(a,b){return new Date(b.date)-new Date(a.date);});
  cont.innerHTML=myOrders.map(function(o){
    var pmIcon=o.paymentMethod==='delivery'?'🚚':'🏦';
    var pmLabel=o.paymentMethod==='delivery'?'Pay on Delivery':'Bank Transfer';
    var statusClass=o.status||'pending';
    return '<div class="order-card">'+
      '<div class="oc-head">'+
        '<div>'+
          '<div class="oc-id">Order #'+esc(o.id)+'</div>'+
          '<div class="oc-date">'+fmtDate(o.date)+'</div>'+
        '</div>'+
        '<div class="oc-right">'+
          '<span class="sbadge '+statusClass+'">'+esc(STATUS_LABELS[o.status]||o.status)+'</span>'+
          '<div class="oc-total">'+fmt(o.total)+'</div>'+
        '</div>'+
      '</div>'+
      '<div class="oc-items">'+
        o.items.slice(0,3).map(function(i){return '<span class="oc-item">'+esc(i.name)+' ×'+i.qty+'</span>';}).join('')+
        (o.items.length>3?'<span class="oc-item muted">+'+(o.items.length-3)+' more</span>':'')+
      '</div>'+
      '<div class="oc-foot">'+
        '<span class="oc-pay">'+pmIcon+' '+pmLabel+'</span>'+
        '<button class="btn btn-outline btn-sm" onclick="fillTrackAndGo(\''+o.id+'\')">Track →</button>'+
      '</div>'+
    '</div>';
  }).join('');
}

function fillTrackAndGo(id){
  navigate('track');
  setTimeout(function(){
    var inp=document.getElementById('track-inp');if(inp)inp.value=id;
    doTrack();
  },100);
}

/* ── TRACK ───────────────────────────────── */
var trackingOrderId=null;
var TL={pending:'tl-pending',verified:'tl-verified',processing:'tl-processing',shipped:'tl-shipped',delivered:'tl-delivered'};

function initTrack(){
  var last=localStorage.getItem('unps_last_order');
  var hint=document.getElementById('recent-hint'),rbtn=document.getElementById('recent-btn');
  if(last&&hint&&rbtn){rbtn.textContent=last;hint.style.display='block';}
}

function doTrack(){
  var inp=document.getElementById('track-inp'),id=inp.value.trim().toUpperCase();
  if(!id){toast('Please enter an Order ID','error');inp.focus();return;}
  var order=getOrderById(id),result=document.getElementById('track-result');
  result.style.display='block';result.scrollIntoView({behavior:'smooth',block:'start'});
  document.getElementById('track-not-found').style.display=order?'none':'block';
  document.getElementById('track-found').style.display=order?'block':'none';
  if(order){trackingOrderId=id;renderTrackDetails(order);}
}

function renderTrackDetails(order){
  document.getElementById('tr-id').textContent='Order #'+order.id;
  document.getElementById('tr-date').textContent='Placed '+fmtDate(order.date);
  var badge=document.getElementById('tr-badge');
  badge.textContent=STATUS_LABELS[order.status]||order.status;
  badge.className='sbadge '+order.status;
  var curIdx=STATUS_SEQ.indexOf(order.status);
  STATUS_SEQ.forEach(function(s,i){
    var step=document.getElementById(TL[s]),dateEl=document.getElementById('tld-'+s);if(!step)return;
    step.classList.remove('done','active');
    var hist=order.statusHistory?order.statusHistory.find(function(h){return h.status===s;}):null;
    if(i<curIdx){step.classList.add('done');if(dateEl)dateEl.textContent=hist?fmtDate(hist.date):'—';}
    else if(i===curIdx){step.classList.add('active');if(dateEl)dateEl.textContent=hist?fmtDate(hist.date):'In progress';}
    else{if(dateEl)dateEl.textContent='Pending';}
  });
  document.getElementById('tr-items').innerHTML=order.items.map(function(i){return'<div class="ti"><span class="ti-name">'+esc(i.name)+'</span><span class="ti-qty">×'+i.qty+'</span><span class="ti-price">'+fmt(i.price*i.qty)+'</span></div>';}).join('');
  document.getElementById('tr-total').textContent=fmt(order.total);
  document.getElementById('tr-delivery').innerHTML=
    '<div class="drow"><span class="dl">Name</span><span class="dv">'+esc(order.customer.name)+'</span></div>'+
    '<div class="drow"><span class="dl">Phone</span><span class="dv">'+esc(order.customer.phone)+'</span></div>'+
    '<div class="drow"><span class="dl">Address</span><span class="dv">'+esc(order.customer.addr||'—')+'</span></div>'+
    '<div class="drow"><span class="dl">Payment</span><span class="dv">'+(order.paymentMethod==='delivery'?'🚚 Pay on Delivery':'🏦 Bank Transfer')+'</span></div>'+
    (order.customer.note?'<div class="drow"><span class="dl">Note</span><span class="dv">'+esc(order.customer.note)+'</span></div>':'');
}

function simulateStatus(s){
  if(!trackingOrderId)return;
  var orders=getOrders(),order=orders.find(function(o){return o.id===trackingOrderId;});if(!order)return;
  var ci=STATUS_SEQ.indexOf(order.status),ni=STATUS_SEQ.indexOf(s);
  if(ni<=ci){toast('Already at this status','info');return;}
  order.status=s;if(!order.statusHistory)order.statusHistory=[];
  for(var i=ci+1;i<=ni;i++){var st=STATUS_SEQ[i];if(!order.statusHistory.find(function(h){return h.status===st;}))order.statusHistory.push({status:st,date:new Date().toISOString()});}
  localStorage.setItem('unps_orders',JSON.stringify(orders));
  renderTrackDetails(order);toast('Status: '+STATUS_LABELS[s],'success');
}

function resetTrack(){document.getElementById('track-result').style.display='none';document.getElementById('track-inp').value='';trackingOrderId=null;window.scrollTo({top:0,behavior:'smooth'});}
function fillLast(){var last=localStorage.getItem('unps_last_order');if(last){document.getElementById('track-inp').value=last;doTrack();}}

/* ═══════════════════════════════════════════
   ADMIN PANEL
═══════════════════════════════════════════ */
var adminFilter='All',addFormOpen=false,newProductImg=null,adminTab='products';

function renderAdmin(){
  /* Render whichever tab is active */
  renderAdminTabBtns();
  if(adminTab==='products') renderAdminProducts();
  if(adminTab==='orders')   renderAdminOrders();
}

function renderAdminTabBtns(){
  document.querySelectorAll('.admin-tab-btn').forEach(function(btn){
    btn.classList.toggle('active',btn.dataset.tab===adminTab);
  });
  document.querySelectorAll('.admin-tab-panel').forEach(function(p){
    p.style.display=p.dataset.tab===adminTab?'block':'none';
  });
}

function switchAdminTab(tab){ adminTab=tab; renderAdmin(); }

/* ─── ADMIN: Products tab ───────────────── */
function renderAdminProducts(){
  var P=getProducts();
  document.getElementById('admin-total-count').textContent=P.length;
  document.getElementById('admin-img-count').textContent=P.filter(function(p){return p.img;}).length;
  document.getElementById('admin-feat-count').textContent=P.filter(function(p){return p.featured;}).length;

  var allCats=['All'].concat(CATS.slice(1));
  document.getElementById('admin-filter-row').innerHTML=allCats.map(function(c){
    return '<button class="ftab'+(c===adminFilter?' active':'')+'" onclick="adminSetFilter(this.dataset.c)" data-c="'+esc(c)+'">'+esc(c)+'</button>';
  }).join('');

  var list=P.slice();
  if(adminFilter!=='All') list=list.filter(function(p){return p.cat===adminFilter;});

  document.getElementById('admin-product-list').innerHTML=list.map(function(p){
    var src=imgSrc(p),hasImg=!!p.img,isCustom=p.id>10000;
    return '<div class="admin-row" id="ar-'+p.id+'">'+
      '<div class="admin-thumb" onclick="triggerUpload('+p.id+')" title="Click to upload image">'+
        '<img src="'+src+'" alt="'+esc(p.name)+'" id="aimg-'+p.id+'" />'+
        '<div class="admin-thumb-overlay"><span>📷<br>Upload</span></div>'+
      '</div>'+
      '<input type="file" id="afile-'+p.id+'" accept="image/*" style="display:none" onchange="onAdminUpload('+p.id+',this)">'+
      '<div class="admin-info">'+
        '<div class="admin-pname">'+esc(p.name)+'</div>'+
        '<div class="admin-pmeta">'+esc(p.cat)+' · <span id="price-display-'+p.id+'">'+fmt(p.price)+'</span> / '+esc(p.unit)+'</div>'+
        '<div class="price-edit-row" id="price-edit-'+p.id+'" style="display:none;margin-top:.4rem;align-items:center;gap:.4rem">'+
          '<input type="number" class="form-control" style="width:110px;padding:.3rem .5rem;font-size:.82rem" id="price-inp-'+p.id+'" value="'+p.price+'" min="0" />'+
          '<button class="btn btn-primary btn-sm" onclick="savePrice('+p.id+')">Save</button>'+
          '<button class="btn btn-outline btn-sm" onclick="cancelPrice('+p.id+')">Cancel</button>'+
        '</div>'+
        (hasImg?'<span class="admin-img-tag has">✓ Image uploaded</span>':'<span class="admin-img-tag none">No image — click thumbnail</span>')+
      '</div>'+
      '<div class="admin-actions">'+
        '<button class="btn btn-outline btn-sm edit-price-btn" onclick="togglePriceEdit('+p.id+')">✏️ Edit Price</button>'+
        '<button class="btn btn-dark btn-sm upload-btn" onclick="triggerUpload('+p.id+')">📁 Image</button>'+
        (hasImg?'<button class="btn btn-outline btn-sm" onclick="onRemoveImg('+p.id+')">✕ Img</button>':'')+
        (isCustom?'<button class="btn btn-outline btn-sm delete-btn" onclick="deleteCustom('+p.id+')">🗑</button>':'')+
      '</div>'+
    '</div>';
  }).join('');
}

function togglePriceEdit(id){
  var row=document.getElementById('price-edit-'+id);
  if(row) row.style.display=row.style.display==='none'?'flex':'none';
}
function cancelPrice(id){ document.getElementById('price-edit-'+id).style.display='none'; }
function savePrice(id){
  var inp=document.getElementById('price-inp-'+id);
  var val=parseInt(inp.value);
  if(isNaN(val)||val<0){toast('Enter a valid price','error');return;}
  setPrice(id,val);
  document.getElementById('price-display-'+id).textContent=fmt(val);
  document.getElementById('price-edit-'+id).style.display='none';
  toast('Price updated!','success');
}

function adminSetFilter(cat){adminFilter=cat;renderAdminProducts();}
function triggerUpload(id){var f=document.getElementById('afile-'+id);if(f)f.click();}

function onAdminUpload(id,input){
  var file=input.files[0];if(!file)return;
  if(file.size>5*1024*1024){toast('Max 5MB per image','error');return;}
  var reader=new FileReader();
  reader.onload=function(e){setImg(id,e.target.result);var img=document.getElementById('aimg-'+id);if(img)img.src=e.target.result;renderAdminProducts();toast('Image uploaded!','success');};
  reader.readAsDataURL(file);
}

function onRemoveImg(id){removeImg(id);renderAdminProducts();toast('Image removed','info');}
function adminClearAll(){if(!confirm('Remove ALL uploaded images?'))return;var a=getAdmin();Object.keys(a).forEach(function(id){if(a[id])delete a[id].img;});saveAdmin(a);renderAdminProducts();toast('All images cleared','info');}

/* Add New Product */
function toggleAddForm(){
  addFormOpen=!addFormOpen;
  document.getElementById('add-product-form').style.display=addFormOpen?'block':'none';
  document.getElementById('add-toggle-icon').textContent=addFormOpen?'▲':'▼';
}
function onNewProductImg(input){
  var file=input.files[0];if(!file)return;
  if(file.size>5*1024*1024){toast('Max 5MB','error');return;}
  var reader=new FileReader();
  reader.onload=function(e){
    newProductImg=e.target.result;
    document.getElementById('new-img-preview-wrap').innerHTML='<img src="'+e.target.result+'" style="width:100%;height:120px;object-fit:cover;border-radius:var(--r)"/>';
    toast('Image ready','success');
  };
  reader.readAsDataURL(file);
}
function submitNewProduct(){
  var name=document.getElementById('new-name').value.trim();
  var cat=document.getElementById('new-cat').value;
  var price=parseInt(document.getElementById('new-price').value);
  var unit=document.getElementById('new-unit').value.trim();
  var desc=document.getElementById('new-desc').value.trim();
  var feat=document.getElementById('new-featured').checked;
  var errEl=document.getElementById('add-prod-err');errEl.textContent='';
  if(!name){errEl.textContent='Product name is required.';return;}
  if(!cat){errEl.textContent='Please select a category.';return;}
  if(!price||price<1){errEl.textContent='Please enter a valid price.';return;}
  if(!unit){errEl.textContent='Unit is required.';return;}
  if(!desc){errEl.textContent='Please add a short description.';return;}
  var customs=getCustoms();
  var newId=Date.now()+Math.floor(Math.random()*10000)+10001;
  customs.push({id:newId,name:name,cat:cat,price:price,unit:unit,desc:desc,img:newProductImg,featured:feat});
  saveCustoms(customs);
  resetNewProductForm();
  renderAdmin();
  toast('"'+name+'" added to store!','success');
}
function resetNewProductForm(){
  ['new-name','new-unit','new-desc'].forEach(function(id){var el=document.getElementById(id);if(el)el.value='';});
  document.getElementById('new-cat').value='';
  document.getElementById('new-price').value='';
  document.getElementById('new-featured').checked=false;
  document.getElementById('new-img-preview-wrap').innerHTML='<div class="new-img-placeholder">📷<br><span>Click to upload image</span></div>';
  document.getElementById('add-prod-err').textContent='';
  newProductImg=null;
}
function deleteCustom(id){
  if(!confirm('Delete this product? This cannot be undone.'))return;
  saveCustoms(getCustoms().filter(function(p){return p.id!==id;}));
  renderAdmin();toast('Product deleted','info');
}

/* ─── ADMIN: Orders tab ─────────────────── */
var adminOrderFilter='all',adminOrderSearch='';

function renderAdminOrders(){
  var orders=getOrders().slice().sort(function(a,b){return new Date(b.date)-new Date(a.date);});

  /* Stats */
  var total=orders.length;
  var pending=orders.filter(function(o){return o.status==='pending';}).length;
  var delivered=orders.filter(function(o){return o.status==='delivered';}).length;
  var revenue=orders.reduce(function(s,o){return s+o.total;},0);
  document.getElementById('ao-stat-total').textContent=total;
  document.getElementById('ao-stat-pending').textContent=pending;
  document.getElementById('ao-stat-delivered').textContent=delivered;
  document.getElementById('ao-stat-revenue').textContent=fmt(revenue);

  /* Filter */
  if(adminOrderFilter!=='all') orders=orders.filter(function(o){return o.status===adminOrderFilter;});
  if(adminOrderSearch.trim()){
    var q=adminOrderSearch.toLowerCase();
    orders=orders.filter(function(o){
      return o.id.toLowerCase().indexOf(q)>-1||
        (o.userEmail||'').toLowerCase().indexOf(q)>-1||
        (o.customer&&o.customer.name||'').toLowerCase().indexOf(q)>-1;
    });
  }

  var cont=document.getElementById('admin-orders-list');
  if(!orders.length){
    cont.innerHTML='<div class="acc-empty" style="padding:3rem"><div style="font-size:2rem">📋</div><p>No orders found.</p></div>';
    return;
  }

  cont.innerHTML=orders.map(function(o){
    var pmIcon=o.paymentMethod==='delivery'?'🚚':'🏦';
    var pmLabel=o.paymentMethod==='delivery'?'Pay on Delivery':'Bank Transfer';
    var hasProof=!!(o.proofData);
    return '<div class="admin-order-card" id="aoc-'+o.id+'">'+
      '<div class="aoc-head">'+
        '<div>'+
          '<div class="aoc-id">'+esc(o.id)+'</div>'+
          '<div class="aoc-meta">'+fmtDate(o.date)+' · '+esc((o.customer&&o.customer.name)||o.userName||'Unknown')+'</div>'+
          '<div class="aoc-contact">📞 '+esc((o.customer&&o.customer.phone)||'—')+' · 📍 '+esc((o.customer&&o.customer.addr)||'—')+'</div>'+
        '</div>'+
        '<div class="aoc-right">'+
          '<span class="sbadge '+(o.status||'pending')+'">'+esc(STATUS_LABELS[o.status]||o.status)+'</span>'+
          '<div class="aoc-total">'+fmt(o.total)+'</div>'+
          '<div class="aoc-pm">'+pmIcon+' '+pmLabel+'</div>'+
        '</div>'+
      '</div>'+
      '<div class="aoc-items">'+
        o.items.map(function(i){return'<span class="oc-item">'+esc(i.name)+' ×'+i.qty+' ('+fmt(i.price*i.qty)+')</span>';}).join('')+
      '</div>'+
      (hasProof?'<div class="aoc-proof"><button class="btn btn-outline btn-sm" onclick="viewProof(\''+o.id+'\')">🖼 View Payment Proof</button></div>':
        (o.paymentMethod==='delivery'?'<div class="aoc-proof-label">🚚 Cash on delivery — no receipt</div>':'<div class="aoc-proof-label warn">⚠️ No receipt uploaded</div>'))+
      '<div class="aoc-actions">'+
        '<span style="font-size:.78rem;color:var(--muted);font-weight:600">Update Status:</span>'+
        STATUS_SEQ.map(function(s){
          var done=STATUS_SEQ.indexOf(s)<=STATUS_SEQ.indexOf(o.status||'pending');
          return '<button class="dbtn'+(done?' done':'')+'" onclick="adminSetStatus(\''+o.id+'\',\''+s+'\')">'+STATUS_LABELS[s]+'</button>';
        }).join('')+
      '</div>'+
    '</div>';
  }).join('');
}

function adminSetStatus(orderId,status){
  var orders=getOrders();
  var order=orders.find(function(o){return o.id===orderId;});
  if(!order)return;
  order.status=status;
  if(!order.statusHistory)order.statusHistory=[];
  if(!order.statusHistory.find(function(h){return h.status===status;}))
    order.statusHistory.push({status:status,date:new Date().toISOString()});
  localStorage.setItem('unps_orders',JSON.stringify(orders));
  renderAdminOrders();
  toast('Order updated: '+STATUS_LABELS[status],'success');
}

function viewProof(orderId){
  var order=getOrderById(orderId);
  if(!order||!order.proofData){toast('No proof image available','info');return;}
  /* Open in new tab */
  var win=window.open();
  win.document.write('<html><body style="margin:0;background:#111;display:flex;align-items:center;justify-content:center;min-height:100vh">'+
    '<img src="'+order.proofData+'" style="max-width:100%;max-height:100vh;object-fit:contain" /></body></html>');
}

function setAdminOrderFilter(f){
  adminOrderFilter=f;
  document.querySelectorAll('.ao-filter-btn').forEach(function(b){b.classList.toggle('active',b.dataset.f===f);});
  renderAdminOrders();
}

/* ═══════════════════════════════════════════
   INIT
═══════════════════════════════════════════ */
document.addEventListener('DOMContentLoaded',function(){
  checkSecretAdminURL();
  var sess=getSession();
  if(sess){ bootApp(sess); }
  else { document.getElementById('auth-gate').style.display='flex'; document.getElementById('app').style.display='none'; }

  /* Enter keys */
  ['login-password','login-email'].forEach(function(id){var el=document.getElementById(id);if(el)el.addEventListener('keydown',function(e){if(e.key==='Enter')loginWithEmail();});});
  document.getElementById('signup-password').addEventListener('keydown',function(e){if(e.key==='Enter')signUpWithEmail();});
  ['admin-password','admin-email'].forEach(function(id){var el=document.getElementById(id);if(el)el.addEventListener('keydown',function(e){if(e.key==='Enter')loginAsAdmin();});});

  /* Global delegated events */
  document.addEventListener('click',function(e){
    if(e.target.closest('.hamburger')){document.querySelector('.mobile-nav').classList.add('open');}
    if(e.target.closest('.mobile-close')){document.querySelector('.mobile-nav').classList.remove('open');}
    if(e.target.id==='search-clr'){var s=document.getElementById('search-inp');if(s){s.value='';pSearch='';}e.target.style.display='none';renderProdGrid();}
    if(e.target.id==='upload-zone'||e.target.closest('#upload-zone')){var pf=document.getElementById('proof-file');if(pf&&e.target.id!=='proof-file')pf.click();}
  });
  document.addEventListener('input',function(e){
    if(e.target.id==='search-inp'){pSearch=e.target.value;var sc=document.getElementById('search-clr');if(sc)sc.style.display=pSearch?'block':'none';renderProdGrid();}
    if(e.target.id==='ao-search'){adminOrderSearch=e.target.value;renderAdminOrders();}
  });
  document.addEventListener('change',function(e){
    if(e.target.id==='sort-sel'){pSort=e.target.value;renderProdGrid();}
    if(e.target.id==='proof-file'&&e.target.files[0])handleFile(e.target.files[0]);
  });
  document.addEventListener('keydown',function(e){
    if(e.target.id==='track-inp'&&e.key==='Enter')doTrack();
  });

  window.addEventListener('scroll',function(){
    var nb=document.querySelector('.navbar');if(nb)nb.classList.toggle('scrolled',window.scrollY>20);
  });

  var obs=new IntersectionObserver(function(entries){
    entries.forEach(function(entry){if(entry.isIntersecting){entry.target.style.opacity='1';entry.target.style.transform='translateY(0)';obs.unobserve(entry.target);}});
  },{threshold:0.1});
  document.querySelectorAll('.feat-card,.step-card').forEach(function(el){
    el.style.opacity='0';el.style.transform='translateY(20px)';el.style.transition='all .45s ease';obs.observe(el);
  });
});