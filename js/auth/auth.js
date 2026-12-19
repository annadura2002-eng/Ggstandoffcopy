function getBalance(){ return +localStorage.getItem("gg_balance") || 0; }
function setBalance(v){ localStorage.setItem("gg_balance", v); }

const DAY = 24*60*60*1000;
function getResetAt(){ return +localStorage.getItem("gg_reset_at") || 0; }
function setResetAt(t){ localStorage.setItem("gg_reset_at", t); }
function getSpendLog(){ return JSON.parse(localStorage.getItem("gg_spend") || "[]"); }

function recordSpend(v){
  if(!getResetAt() || Date.now() > getResetAt()){
    localStorage.setItem("gg_spend", JSON.stringify([]));
    setResetAt(Date.now() + DAY);
  }
  const log = getSpendLog().filter(e => Date.now() - e.t < DAY);
  log.push({t: Date.now(), v: v});
  localStorage.setItem("gg_spend", JSON.stringify(log));
}

function getSpend24h(){
  if(!getResetAt() || Date.now() > getResetAt()) return 0;
  return getSpendLog().reduce((s,e) => s + e.v, 0);
}

function checkReset(){
  const r = getResetAt();
  if(r && Date.now() > r){
    localStorage.setItem("gg_spend", JSON.stringify([]));
    setResetAt(0);
    refreshUnlocks();
    updateProgressPanel();
  }
}

function nextThreshold(){
  const spend = getSpend24h();
  const locked = [...document.querySelectorAll(".cs[data-unlock]")]
    .map(c => +c.dataset.unlock).filter(v => v > spend).sort((a,b) => a-b);
  return locked[0] || null;
}

function updateProgressPanel(){
  const spent = getSpend24h();
  const need = nextThreshold();
  const pcSpent = document.getElementById("pcSpent");
  const pcNeed = document.getElementById("pcNeed");
  const pcFill = document.getElementById("pcFill");
  if(pcSpent && pcNeed && pcFill){
    if(need){
      pcSpent.textContent = Math.min(spent, need);
      pcNeed.textContent = need;
      pcFill.style.width = Math.min(100, (spent/need)*100) + "%";
    } else {
      pcSpent.textContent = spent;
      pcNeed.textContent = spent;
      pcFill.style.width = "100%";
    }
  }
}

function refreshUnlocks(){
  document.querySelectorAll(".cs[data-unlock]").forEach(card => {
    const need = +card.dataset.unlock;
    const done = getSpend24h() >= need;
    card.classList.toggle("unlocked-case", done);
    const lock = card.querySelector(".price.lk");
    const oldBtn = card.querySelector(".open-btn");
    const name = card.querySelector(".nm") ? card.querySelector(".nm").textContent : "";
    if(done && lock){
      lock.remove();
      const b = document.createElement("button");
      b.className = "open-btn"; b.dataset.open = name; b.textContent = "Открыть";
      card.appendChild(b);
    }
    if(!done && oldBtn){
      oldBtn.remove();
      const p = document.createElement("div");
      p.className = "price lk";
      p.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="6" y="11" width="12" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/></svg>`;
      const art = card.querySelector(".art");
      card.insertBefore(p, art.nextSibling);
    }
  });
  updateProgressPanel();
}

function tickTimer(){
  const el = document.getElementById("resetTimer");
  if(!el) return;
  const r = getResetAt();
  if(!r){ el.textContent = "24:00:00"; return; }
  let left = r - Date.now();
  if(left <= 0){ checkReset(); left = 0; }
  const h = Math.floor(left/3600000);
  const m = Math.floor((left%3600000)/60000);
  const s = Math.floor((left%60000)/1000);
  el.textContent = `${String(h).padStart(2,"0")}:${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")}`;
}
setInterval(tickTimer, 1000);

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

document.querySelectorAll(".modal-tab").forEach(tab => {
  tab.onclick = () => {
    document.querySelectorAll(".modal-tab").forEach(t => t.classList.remove("active"));
    tab.classList.add("active");
    const which = tab.dataset.tab;
    if(which === "login"){ loginForm.style.display = "flex"; registerForm.style.display = "none"; }
    else { registerForm.style.display = "flex"; loginForm.style.display = "none"; }
    loginError.textContent = ""; regError.textContent = "";
  };
});

function openAuth(){ authModal.classList.add("open"); }
function closeAuth(){ authModal.classList.remove("open"); loginError.textContent = ""; regError.textContent = ""; }
function openLogout(){
  const current = localStorage.getItem("gg_current");
  logoutSub.textContent = `Ты выйдешь из аккаунта "${current}"`;
  logoutModal.classList.add("open");
}
function closeLogout(){ logoutModal.classList.remove("open"); }

function handleLoginClick(){
  const current = localStorage.getItem("gg_current");
  if(current) openLogout(); else openAuth();
}
topLoginBtn.onclick = handleLoginClick;
bottomLoginBtn.onclick = handleLoginClick;
modalClose.onclick = closeAuth;
authModal.onclick = (e) => { if(e.target === authModal) closeAuth(); };
logoutModal.onclick = (e) => { if(e.target === logoutModal) closeLogout(); };
logoutCancel.onclick = closeLogout;
logoutConfirm.onclick = () => {
  localStorage.removeItem("gg_current");
  updateAuthUI();
  closeLogout();
};

registerForm.onsubmit = (e) => {
  e.preventDefault();
  const inputs = registerForm.querySelectorAll("input");
  const login = inputs[0].value.trim();
  const pass = inputs[1].value;
  const pass2 = inputs[2].value;
  if(pass !== pass2){ regError.textContent = "Пароли не совпадают"; return; }
  if(login.length < 3){ regError.textContent = "Логин минимум 3 символа"; return; }
  const users = JSON.parse(localStorage.getItem("gg_users") || "{}");
  if(users[login]){ regError.textContent = "Такой логин уже занят"; return; }
  users[login] = pass;
  localStorage.setItem("gg_users", JSON.stringify(users));
  localStorage.setItem("gg_current", login);
  updateAuthUI();
  closeAuth();
  registerForm.reset();
};

loginForm.onsubmit = (e) => {
  e.preventDefault();
  const inputs = loginForm.querySelectorAll("input");
  const login = inputs[0].value.trim();
  const pass = inputs[1].value;
  const users = JSON.parse(localStorage.getItem("gg_users") || "{}");
  if(!users[login] || users[login] !== pass){ loginError.textContent = "Неверный логин или пароль"; return; }
  localStorage.setItem("gg_current", login);
  updateAuthUI();
  closeAuth();
  loginForm.reset();
};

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

updateAuthUI();
refreshUnlocks();
tickTimer();
