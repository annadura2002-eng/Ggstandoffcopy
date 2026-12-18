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
  const price = locked
    ? `<div class="price lk"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="6" y="11" width="12" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/></svg></div>`
    : `<div class="price">${c.p} <span class="c">G</span></div>`;
  const prog = c.prog ? `<div class="prog" style="--p:${(c.prog.c/c.prog.m)*100}%"><div class="fl"></div><div class="tb"></div><span class="cur">${c.prog.c.toLocaleString("ru")}</span><span class="max">/ ${c.prog.m.toLocaleString("ru")}</span></div>` : "";
  return `<div class="cs ${locked?"lk":""}">
    <div class="art" style="--h:${c.h}">${badge}${artHTML(c)}</div>
    ${price}<div class="rar">${rarHTML(c.r)}</div>
    <div class="nm">${c.n}</div>${prog}</div>`;
}

function caseInner(c){
  const badge = c.badge ? `<div class="badge ${c.badge}">${c.badge==="new"?"🔥 НОВОЕ":"⚡ ТОП"}</div>` : "";
  return `<div class="art" style="--h:${c.h}">${badge}${artHTML(c)}</div><div class="price">${c.p} <span class="c">G</span></div><div class="rar">${rarHTML(c.r)}</div><div class="nm">${c.n}</div>`;
}

const root = document.getElementById("root");
DATA.forEach(sec=>{
  const el = document.createElement("div");
  el.className = "sec";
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

/* ===== карусель оружейной ===== */
const weapSec = document.createElement("div");
weapSec.className = "sec";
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
const menu = document.getElementById("catMenu");
sel.onclick = ()=>{sel.classList.toggle("open");menu.classList.toggle("open")};
document.addEventListener("click",e=>{if(!sel.contains(e.target)){sel.classList.remove("open");menu.classList.remove("open")}});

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

/* ===== живые счётчики открытых кейсов ===== */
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

// переключение табов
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

// открыть/закрыть авторизацию
function openAuth(){authModal.classList.add("open")}
function closeAuth(){authModal.classList.remove("open");loginError.textContent="";regError.textContent=""}

// открыть/закрыть выход
function openLogout(){
  const current = localStorage.getItem("gg_current");
  logoutSub.textContent = `Ты выйдешь из аккаунта "${current}"`;
  logoutModal.classList.add("open");
}
function closeLogout(){logoutModal.classList.remove("open")}

// кнопки
topLoginBtn.onclick = ()=>{
  const current = localStorage.getItem("gg_current");
  if(current) openLogout(); else openAuth();
};
bottomLoginBtn.onclick = ()=>{
  const current = localStorage.getItem("gg_current");
  if(current) openLogout(); else openAuth();
};
modalClose.onclick = closeAuth;
authModal.onclick = (e)=>{if(e.target===authModal)closeAuth()};
logoutModal.onclick = (e)=>{if(e.target===logoutModal)closeLogout()};
logoutCancel.onclick = closeLogout;

// подтверждение выхода
logoutConfirm.onclick = ()=>{
  localStorage.removeItem("gg_current");
  updateAuthUI();
  closeLogout();
};

// регистрация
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

// вход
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

// обновить UI
function updateAuthUI(){
  const current = localStorage.getItem("gg_current");
  if(current){
    topLoginBtn.textContent = current.toUpperCase();
    bottomLoginBtn.textContent = current;
  } else {
    topLoginBtn.textContent = "ВОЙТИ";
    bottomLoginBtn.textContent = "Войти";
  }
}
updateAuthUI();
