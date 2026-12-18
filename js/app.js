/* ===== рендер ===== */
function rarHTML(r){return (r||["","","",""]).map(x=>`<i class="${x}"></i>`).join("");}

function artHTML(c){
  const img = c.img
    ? `<img class="real" src="assets/${c.img}.png" alt="" loading="lazy"
        onerror="this.style.display='none';this.parentNode.querySelector('.bx').style.display='block'">`
    : "";
  const fb  = `<div class="bx" style="${c.img?'display:none':''}">📦</div>`;
  return `<div class="gl"></div>${img}${fb}<div class="wm">GGSTAND</div>`;
}

function caseHTML(c, locked){
  const badge = c.badge ? `<div class="badge ${c.badge}">${c.badge==="new"?"🔥 НОВОЕ":"⚡ ТОП"}</div>` : "";
  const rar = (c.r||["","","",""]).filter(Boolean).join(",");

  // прокачка инвентаря — порог трат за 24ч
  if(c.unlockAt){
    const done = getSpend24h() >= c.unlockAt;
    const price = done
      ? `<button class="open-btn" data-open="${c.n}">Открыть</button>`
      : `<div class="price lk"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="6" y="11" width="12" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/></svg></div>
         <div class="unlock-hint">Потрать <b>${c.unlockAt} G</b> за 24ч<br>(${Math.min(getSpend24h(),c.unlockAt)} / ${c.unlockAt} G)</div>`;
    return `<div class="cs ${done?"unlocked-case":""}" data-name="${c.n.toLowerCase()}" data-price="${c.unlockAt}" data-rar="${rar}" data-unlock="${c.unlockAt}">
      <div class="art" style="--h:${c.h}">${badge}${artHTML(c)}</div>
      ${price}</div>`;
  }

  const price = locked
    ? `<div class="price lk"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="6" y="11" width="12" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/></svg></div>`
    : `<div class="price">${c.p} <span class="c">G</span></div>`;
  const prog = c.prog ? `<div class="prog" style="--p:${(c.prog.c/c.prog.m)*100}%"><div class="fl"></div><div class="tb"></div><span class="cur">${c.prog.c.toLocaleString("ru")}</span><span class="max">/ ${c.prog.m.toLocaleString("ru")}</span></div>` : "";
  return `<div class="cs ${locked?"lk":""}" data-name="${c.n.toLowerCase()}" data-price="${c.p}" data-rar="${rar}">
    <div class="art" style="--h:${c.h}">${badge}${artHTML(c)}</div>
    ${price}<div class="rar">${rarHTML(c.r)}</div>
    <div class="nm">${c.n}</div>${prog}</div>`;
}

function caseInner(c){
  const badge = c.badge ? `<div class="badge ${c.badge}">${c.badge==="new"?"🔥 НОВОЕ":"⚡ ТОП"}</div>` : "";
  const rar = (c.r||["","","",""]).filter(Boolean).join(",");
  return `<div class="cs" data-name="${c.n.toLowerCase()}" data-price="${c.p}" data-rar="${rar}"><div class="art" style="--h:${c.h}">${badge}${artHTML(c)}</div><div class="price">${c.p} <span class="c">G</span></div><div class="rar">${rarHTML(c.r)}</div><div class="nm">${c.n}</div></div>`;
}

const root = document.getElementById("root");
DATA.forEach((sec,i)=>{
  const el = document.createElement("div");
  el.className = "sec";
  el.id = "sec-"+i;
  let html = `<div class="sh"><div class="t">${sec.icon||""} ${sec.title}</div><button class="cb"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 15l6-6 6 6"/></svg></button></div>`;
  if(sec.extras){
    html += `<div class="extras">`;
    sec.extras.forEach(e=>{
      if(e.type==="banner") html += `<div class="banner">${e.text}</div>`;
      if(e.type==="timer")  html += `<div class="timer-box">🕐 ${e.text}</div>`;
    });
    html += `</div>`;
  }
  if(sec.row3){
    html += `<div class="row3">`;
    sec.items.forEach(c=>{ html += `<div class="cs ${c.full?"full":""}">`+caseInner(c)+`</div>`; });
    html += `</div>`;
  } else {
    html += `<div class="grid">`;
    sec.items.forEach(c=>{ html += caseHTML(c, c.lk); });
    html += `</div>`;
  }
  el.innerHTML = html;
  el.querySelector(".cb").onclick = ()=> el.classList.toggle("col");
  root.appendChild(el);
});

/* ===== карусель ===== */
const weapSec = document.createElement("div");
weapSec.className = "sec";
weapSec.id = "sec-weap";
weapSec.innerHTML = `
  <div class="sh"><div class="t">🔫 Оружейная</div><button class="cb"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 15l6-6 6 6"/></svg></button></div>
  <div class="carousel-wrap">
    <div class="carousel-bg"></div>
    <div class="carousel">
      <button class="car-btn prev">◀</button>
      <div class="carousel-track" id="carTrack">
        ${WEAPONS.map(w=>`<div class="carousel-item"><div class="art" style="--h:${w.h}">${artHTML(w)}</div><div class="price">${w.p} <span class="c">G</span></div><div class="nm">${w.n}</div></div>`).join("")}
      </div>
      <button class="car-btn next">▶</button>
    </div>
  </div>`;
weapSec.querySelector(".cb").onclick = ()=> weapSec.classList.toggle("col");
weapSec.querySelector(".prev").onclick = ()=> document.getElementById("carTrack").scrollBy({left:-220,behavior:"smooth"});
weapSec.querySelector(".next").onclick = ()=> document.getElementById("carTrack").scrollBy({left:220,behavior:"smooth"});
root.appendChild(weapSec);

/* ===== снег ===== */
const cvs = document.getElementById("snow");
const ctx = cvs.getContext("2d");
let W,H,flakes=[];
function resize(){W=cvs.width=innerWidth;H=cvs.height=innerHeight}
resize();addEventListener("resize",resize);
for(let i=0;i<80;i++) flakes.push({x:Math.random()*W,y:Math.random()*H,r:Math.random()*2+1,s:Math.random()*.5+.2,w:Math.random()*.5-.25});
function snow(){
  ctx.clearRect(0,0,W,H);
  ctx.fillStyle="#fff";
  flakes.forEach(f=>{
    ctx.globalAlpha=.6;
    ctx.beginPath();ctx.arc(f.x,f.y,f.r,0,Math.PI*2);ctx.fill();
    f.y+=f.s;f.x+=f.w;
    if(f.y>H){f.y=-5;f.x=Math.random()*W}
    if(f.x>W)f.x=0;if(f.x<0)f.x=W;
  });
  requestAnimationFrame(snow);
}
snow();

/* ===== меню категорий ===== */
const sel = document.getElementById("catSel");
const catMenu = document.getElementById("catMenu");
DATA.forEach((sec,i)=>{
  const d = document.createElement("div");
  d.innerHTML = `<span class="mi">${sec.icon||"📦"}</span> ${sec.title}`;
  d.onclick = ()=>{
    const target = document.getElementById("sec-"+i);
    if(target) target.scrollIntoView({behavior:"smooth",block:"start"});
    catMenu.classList.remove("open"); sel.classList.remove("open");
  };
  catMenu.appendChild(d);
});
sel.onclick = ()=>{sel.classList.toggle("open");catMenu.classList.toggle("open")};
document.addEventListener("click",e=>{if(!sel.contains(e.target)){sel.classList.remove("open");catMenu.classList.remove("open")}});

/* ===== счётчики футера ===== */
const counters = document.querySelectorAll("[data-count]");
const anim = (el)=>{
  const target = +el.dataset.count, dur = 2000, start = performance.now();
  const step = (t)=>{
    const p = Math.min((t-start)/dur,1), ease = 1-Math.pow(1-p,3);
    el.textContent = Math.floor(target*ease).toLocaleString("ru");
    if(p<1) requestAnimationFrame(step); else el.textContent = target.toLocaleString("ru");
  };
  requestAnimationFrame(step);
};
const io = new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){anim(e.target);io.unobserve(e.target)}}));
counters.forEach(c=>io.observe(c));

/* ===== живые счётчики ===== */
const progRefs = [];
document.querySelectorAll(".prog").forEach(el=>{
  const cur = +el.querySelector(".cur").textContent.replace(/\s/g,"");
  const max = +el.querySelector(".max").textContent.replace(/\s/g,"");
  const fl  = el.querySelector(".fl");
  const tb  = el.querySelector(".tb");
  progRefs.push({el, cur, max, fl, tb});
});
setInterval(()=>{
  const hits = 1 + Math.floor(Math.random()*4);
  for(let i=0;i<hits;i++){
    const ref = progRefs[Math.floor(Math.random()*progRefs.length)];
    if(!ref) continue;
    const inc = 1 + Math.floor(Math.random()*3);
    ref.cur += inc;
    if(ref.cur >= ref.max) ref.cur = 0;
    const pct = (ref.cur/ref.max)*100;
    ref.el.style.setProperty("--p", pct+"%");
    ref.fl.style.width = pct+"%";
    ref.tb.style.left   = pct+"%";
    ref.cur.textContent = ref.cur.toLocaleString("ru");
  }
}, 2500);

/* ===== АВТОРИЗАЦИЯ ===== */
const authModal = document.getElementById("authModal");
const logoutModal = document.getElementById("logoutModal");
const modalClose = document.getElementById("modalClose");
const loginForm = document.getElementById("loginForm");
const registerForm = document.getElementById("registerForm");
const loginError = document.getElementById("loginError");
const regError = document.getElementById("regError");
const topLoginBtn = document.getElementById("topLoginBtn");
const bottomLoginBtn = document.getElementById("bottomLoginBtn");
const logoutSub = document.getElementById("logoutSub");
const logoutCancel = document.getElementById("logoutCancel");
const logoutConfirm = document.getElementById("logoutConfirm");

document.querySelectorAll(".modal-tab").forEach(tab=>{
  tab.onclick = ()=>{
    document.querySelectorAll(".modal-tab").forEach(t=>t.classList.remove("active"));
    tab.classList.add("active");
    const which = tab.dataset.tab;
    if(which==="login"){loginForm.style.display="flex";registerForm.style.display="none"}
    else{registerForm.style.display="flex";loginForm.style.display="none"}
    loginError.textContent="";regError.textContent="";
  };
});

function openAuth(){authModal.classList.add("open")}
function closeAuth(){authModal.classList.remove("open");loginError.textContent="";regError.textContent=""}

function openLogout(){
  const current = localStorage.getItem("gg_current");
  logoutSub.textContent = `Ты выйдешь из аккаунта "${current}"`;
  logoutModal.classList.add("open");
}
function closeLogout(){logoutModal.classList.remove("open")}

function handleLoginClick(){
  const current = localStorage.getItem("gg_current");
  if(current) openLogout(); else openAuth();
}
topLoginBtn.onclick = handleLoginClick;
bottomLoginBtn.onclick = handleLoginClick;

modalClose.onclick = closeAuth;
authModal.onclick = (e)=>{if(e.target===authModal)closeAuth()};
logoutModal.onclick = (e)=>{if(e.target===logoutModal)closeLogout()};
logoutCancel.onclick = closeLogout;

logoutConfirm.onclick = ()=>{
  localStorage.removeItem("gg_current");
  updateAuthUI();
  closeLogout();
};

registerForm.onsubmit = (e)=>{
  e.preventDefault();
  const inputs = registerForm.querySelectorAll("input");
  const login = inputs[0].value.trim();
  const pass = inputs[1].value;
  const pass2 = inputs[2].value;
  if(pass!==pass2){regError.textContent="Пароли не совпадают";return}
  if(login.length<3){regError.textContent="Логин минимум 3 символа";return}
  const users = JSON.parse(localStorage.getItem("gg_users")||"{}");
  if(users[login]){regError.textContent="Такой логин уже занят";return}
  users[login] = pass;
  localStorage.setItem("gg_users", JSON.stringify(users));
  localStorage.setItem("gg_current", login);
  updateAuthUI();
  closeAuth();
  registerForm.reset();
};

loginForm.onsubmit = (e)=>{
  e.preventDefault();
  const inputs = loginForm.querySelectorAll("input");
  const login = inputs[0].value.trim();
  const pass = inputs[1].value;
  const users = JSON.parse(localStorage.getItem("gg_users")||"{}");
  if(!users[login] || users[login]!==pass){loginError.textContent="Неверный логин или пароль";return}
  localStorage.setItem("gg_current", login);
  updateAuthUI();
  closeAuth();
  loginForm.reset();
};

/* ===== БАЛАНС ===== */
function getBalance(){return +localStorage.getItem("gg_balance")||0}
function setBalance(v){localStorage.setItem("gg_balance",v)}

function updateAuthUI(){
  const current = localStorage.getItem("gg_current");
  if(current){
    topLoginBtn.textContent = current.toUpperCase();
    topLoginBtn.onclick = openLogout;
    bottomLoginBtn.className = "enter balance-btn";
    bottomLoginBtn.innerHTML = `<span class="bb-plus">+</span><span class="bb-amt">${getBalance().toFixed(2)} G</span>`;
    bottomLoginBtn.onclick = openDeposit;
  } else {
    topLoginBtn.textContent = "ВОЙТИ";
    topLoginBtn.onclick = openAuth;
    bottomLoginBtn.className = "enter";
    bottomLoginBtn.textContent = "Войти";
    bottomLoginBtn.onclick = openAuth;
  }
}

/* ===== ТРАТЫ ЗА 24 ЧАСА + ПРОКАЧКА ===== */
function getSpendLog(){return JSON.parse(localStorage.getItem("gg_spend")||"[]")}
function recordSpend(v){
  const log = getSpendLog().filter(e => Date.now()-e.t < 24*60*60*1000);
  log.push({t:Date.now(), v:v});
  localStorage.setItem("gg_spend", JSON.stringify(log));
}
function getSpend24h(){
  return getSpendLog().reduce((s,e)=> s + (Date.now()-e.t < 24*60*60*1000 ? e.v : 0), 0);
}

function refreshUnlocks(){
  document.querySelectorAll(".cs[data-unlock]").forEach(card=>{
    const need = +card.dataset.unlock;
    const done = getSpend24h() >= need;
    card.classList.toggle("unlocked-case", done);
    const art = card.querySelector(".art");
    const oldBtn = card.querySelector(".open-btn");
    const oldLock = card.querySelector(".price.lk");
    const oldHint = card.querySelector(".unlock-hint");
    const name = card.querySelector(".nm") ? card.querySelector(".nm").textContent : "";
    if(done){
      if(oldLock) oldLock.remove();
      if(oldHint) oldHint.remove();
      if(!oldBtn){
        const b = document.createElement("button");
        b.className = "open-btn";
        b.dataset.open = name;
        b.textContent = "Открыть";
        card.appendChild(b);
      }
    } else {
      if(oldBtn) oldBtn.remove();
      if(!oldLock){
        const p = document.createElement("div");
        p.className = "price lk";
        p.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="6" y="11" width="12" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/></svg>`;
        card.insertBefore(p, art.nextSibling);
        const h = document.createElement("div");
        h.className = "unlock-hint";
        h.innerHTML = `Потрать <b>${need} G</b> за 24ч<br>(${Math.min(getSpend24h(),need)} / ${need} G)`;
        p.after(h);
      } else if(oldHint){
        oldHint.innerHTML = `Потрать <b>${need} G</b> за 24ч<br>(${Math.min(getSpend24h(),need)} / ${need} G)`;
      }
    }
  });
}

/* ===== КЛИК ПО КАРТОЧКЕ (покупка обычного кейса) ===== */
document.addEventListener("click",(e)=>{
  const openBtn = e.target.closest(".open-btn");
  if(openBtn){
    showToast(`Меню кейса "${openBtn.dataset.open}" — в разработке`);
    return;
  }
  const card = e.target.closest(".cs[data-name]:not([data-unlock])");
  if(!card) return;
  const price = +card.dataset.price;
  const nameEl = card.querySelector(".nm");
  if(!nameEl) return;
  const name = nameEl.textContent;
  const bal = getBalance();
  if(bal < price){showToast(`Недостаточно G. Нужно ${price} G`);return}
  setBalance(bal - price);
  recordSpend(price);
  showToast(`Кейс "${name}" открыт за ${price} G`);
  updateAuthUI();
  refreshUnlocks();
});

/* ===== СТРАНИЦА ПОПОЛНЕНИЯ ===== */
const depositPage = document.getElementById("depositPage");
const depositBack = document.getElementById("depositBack");
const methodsGrid = document.getElementById("methodsGrid");
const payForm = document.getElementById("payForm");
const depositContent = document.getElementById("depositContent");
const pfSelName = document.getElementById("pfSelName");
const pfSelLogo = document.getElementById("pfSelLogo");
const pfBack = document.getElementById("pfBack");
const pfAmount = document.getElementById("pfAmount");
const pfTotal = document.getElementById("pfTotal");
const pfBonus = document.getElementById("pfBonus");
const pfSubmit = document.getElementById("pfSubmit");
const pfAgree = document.getElementById("pfAgree");
const pcbAdd = document.getElementById("pcbAdd");
const pcbGet = document.getElementById("pcbGet");
const pcbFill = document.getElementById("pcbFill");
const depositBalance = document.getElementById("depositBalance");

function openDeposit(){
  depositPage.classList.add("open");
  payForm.style.display = "none";
  depositContent.style.display = "block";
  depositBalance.textContent = getBalance().toFixed(2) + " G";
  renderMethods("all");
}
depositBack.onclick = ()=> depositPage.classList.remove("open");

document.querySelectorAll(".mtab").forEach(tab=>{
  tab.onclick = ()=>{
    document.querySelectorAll(".mtab").forEach(t=>t.classList.remove("active"));
    tab.classList.add("active");
    renderMethods(tab.dataset.cat);
  };
});

function renderMethods(cat){
  const filtered = cat==="all" ? PAY_METHODS : PAY_METHODS.filter(m=>m.cat===cat);
  methodsGrid.innerHTML = filtered.map(m=>`
    <div class="method-card" data-id="${m.id}">
      ${m.badge?`<div class="mc-badge">${m.badge}</div>`:""}
      <div class="mc-icon" style="color:${m.color}">${m.icon}</div>
      ${m.sub?`<div class="mc-sub">${m.sub}</div>`:""}
    </div>
  `).join("");
  methodsGrid.querySelectorAll(".method-card").forEach(card=>{
    card.onclick = ()=> openPayForm(card.dataset.id);
  });
}

function openPayForm(id){
  const m = PAY_METHODS.find(x=>x.id===id);
  if(!m) return;
  pfSelName.textContent = m.name.toUpperCase();
  pfSelLogo.textContent = m.icon;
  pfSelLogo.style.color = m.color;
  depositContent.style.display = "none";
  payForm.style.display = "block";
  pfAmount.value = 100;
  updatePayTotal();
}
pfBack.onclick = ()=>{
  payForm.style.display = "none";
  depositContent.style.display = "block";
};

document.querySelectorAll(".pf-q").forEach(q=>{
  q.onclick = ()=>{
    pfAmount.value = q.dataset.v;
    updatePayTotal();
  };
});
pfAmount.addEventListener("input", updatePayTotal);

function updatePayTotal(){
  const v = +pfAmount.value || 0;
  const bonus = v >= 100 ? 20 : 0;
  const total = v + bonus;
  pfTotal.textContent = total + " G";
  pfBonus.style.display = v >= 100 ? "flex" : "none";
  const need = Math.max(0, 200 - v);
  pcbAdd.textContent = need + " G";
  pcbGet.textContent = "+" + (v >= 200 ? 30 : 20) + " 🍪";
  const pct = Math.min(100, (v/200)*100);
  pcbFill.style.width = pct + "%";
}

pfSubmit.onclick = ()=>{
  if(!pfAgree.checked){showToast("Прими условия соглашения");return}
  const v = +pfAmount.value || 0;
  if(v < 100){showToast("Минимум 100 G");return}
  const bonus = v >= 100 ? 20 : 0;
  const total = v + bonus;
  setBalance(getBalance() + total);
  updateAuthUI();
  depositBalance.textContent = getBalance().toFixed(2) + " G";
  showToast(`Ваш баланс пополнен на ${total} G`);
  payForm.style.display = "none";
  depositContent.style.display = "block";
  pfAgree.checked = false;
};

function showToast(msg){
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.add("show");
  setTimeout(()=>t.classList.remove("show"), 2500);
}

/* ===== ПАНЕЛЬ ФИЛЬТРА ===== */
const filterBtn = document.getElementById("filterBtn");
const filterOverlay = document.getElementById("filterOverlay");
const fClose = document.getElementById("fClose");
const fClear = document.getElementById("fClear");
const fName = document.getElementById("fName");
const fMin = document.getElementById("fMin");
const fMax = document.getElementById("fMax");
const adrenCells = document.querySelectorAll(".f-adren-cell");

filterBtn.onclick = ()=> filterOverlay.classList.add("open");
fClose.onclick = ()=> filterOverlay.classList.remove("open");
filterOverlay.onclick = (e)=>{ if(e.target===filterOverlay) filterOverlay.classList.remove("open"); };

adrenCells.forEach(cell=>{ cell.onclick = ()=> cell.classList.toggle("sel"); });

fClear.onclick = ()=>{
  fName.value=""; fMin.value=0; fMax.value=29999;
  adrenCells.forEach(c=>c.classList.remove("sel"));
  applyFilter();
};

[fName,fMin,fMax].forEach(el=> el.addEventListener("input", applyFilter));
adrenCells.forEach(el=> el.addEventListener("click", applyFilter));

function applyFilter(){
  const q = fName.value.trim().toLowerCase();
  const lo = +fMin.value || 0;
  const hi = +fMax.value || Infinity;
  const levels = [...adrenCells].filter(c=>c.classList.contains("sel")).map(c=>c.dataset.lvl);
  document.querySelectorAll(".cs[data-name]").forEach(card=>{
    const name = card.dataset.name;
    const price = +card.dataset.price;
    const rar = card.dataset.rar ? card.dataset.rar.split(",") : [];
    const okName = !q || name.includes(q);
    const okPrice = price>=lo && price<=hi;
    const okLvl = levels.length===0 || levels.some(l=>rar.includes(l));
    card.style.display = (okName && okPrice && okLvl) ? "" : "none";
  });
}

updateAuthUI();
refreshUnlocks();
