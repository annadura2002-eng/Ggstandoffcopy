const casePage = document.getElementById("casePage");
const cpBack = document.getElementById("cpBack");
const cpTitle = document.getElementById("cpTitle");
const cpFav = document.getElementById("cpFav");
const cpLimit = document.getElementById("cpLimit");
const cpLimCur = document.getElementById("cpLimCur");
const cpLimMax = document.getElementById("cpLimMax");
const cpLimFill = document.getElementById("cpLimFill");
const cpCaseImg = document.getElementById("cpCaseImg");
const cpStateIdle = document.getElementById("cpStateIdle");
const cpStateSpin = document.getElementById("cpStateSpin");
const cpStateResult = document.getElementById("cpStateResult");
const cpStateNobal = document.getElementById("cpStateNobal");
const cpStateNoauth = document.getElementById("cpStateNoauth");
const cpOpenBtn = document.getElementById("cpOpenBtn");
const cpOpenPrice = document.getElementById("cpOpenPrice");
const cpFast = document.getElementById("cpFast");
const cpCarousel = document.getElementById("cpCarousel");
const cpDots = document.getElementById("cpDots");
const cpAgain = document.getElementById("cpAgain");
const cpSell = document.getElementById("cpSell");
const cpSellPrice = document.getElementById("cpSellPrice");
const cpContract = document.getElementById("cpContract");
const cpResultWrap = document.getElementById("cpResultWrap");
const cpNobalPrice = document.getElementById("cpNobalPrice");
const cpNobalNeed = document.getElementById("cpNobalNeed");
const cpAuthBtn = document.getElementById("cpAuthBtn");
const cpContentsGrid = document.getElementById("cpContentsGrid");

let currentCase = null; let currentMult = 1; let isFast = false; let currentWin = null;

document.addEventListener("click", (e) => {
  const card = e.target.closest(".cs[data-name]:not([data-unlock])");
  if(!card) return;
  if(e.target.closest(".open-btn")) return;
  const name = card.querySelector(".nm").textContent;
  const imgEl = card.querySelector("img.real");
  const img = imgEl ? imgEl.src : "";
  const price = +card.dataset.price;
  const progEl = card.querySelector(".prog");
  const limMax = progEl ? +progEl.querySelector(".max").textContent.replace(/\s/g,"").replace("/","").trim() : 0;
  const limCur = progEl ? +progEl.querySelector(".cur").textContent.replace(/\s/g,"") : 0;
  openCasePage({name, img, price, limMax, limCur});
});

function openCasePage(c){
  currentCase = c; currentMult = 1;
  cpTitle.textContent = c.name; cpOpenPrice.textContent = c.price;
  cpCaseImg.innerHTML = c.img ? `<img src="${c.img}" alt="">` : `<div style="font-size:80px">📦</div>`;
  if(c.limMax > 0){
    cpLimit.style.display = "block"; cpLimCur.textContent = c.limCur; cpLimMax.textContent = c.limMax;
    cpLimFill.style.width = (c.limCur/c.limMax*100) + "%";
  } else { cpLimit.style.display = "none"; }
  renderContents(); showState("idle"); updateMultUI();
  casePage.classList.add("open"); document.body.style.overflow = "hidden"; casePage.scrollTop = 0;
}

cpBack.onclick = () => { casePage.classList.remove("open"); document.body.style.overflow = ""; };
cpFav.onclick = () => cpFav.classList.toggle("active");

function showState(s){
  [cpStateIdle,cpStateSpin,cpStateResult,cpStateNobal,cpStateNoauth].forEach(el => el.style.display = "none");
  if(s === "idle") cpStateIdle.style.display = "flex";
  if(s === "spin") cpStateSpin.style.display = "flex";
  if(s === "result") cpStateResult.style.display = "flex";
  if(s === "nobal") cpStateNobal.style.display = "flex";
  if(s === "noauth") cpStateNoauth.style.display = "flex";
}

document.querySelectorAll(".cp-mult").forEach(b => {
  b.onclick = () => { currentMult = +b.dataset.m; updateMultUI(); };
});
function updateMultUI(){
  document.querySelectorAll(".cp-mult").forEach(b => { b.classList.toggle("active", +b.dataset.m === currentMult); });
  cpOpenPrice.textContent = currentCase.price * currentMult;
}

cpFast.onclick = () => { isFast = !isFast; cpFast.classList.toggle("on", isFast); };
cpOpenBtn.onclick = doOpen;
cpAuthBtn.onclick = () => { casePage.classList.remove("open"); document.body.style.overflow = ""; openAuth(); };

function doOpen(){
  const user = localStorage.getItem("gg_current");
  if(!user){ showState("noauth"); return; }
  const total = currentCase.price * currentMult;
  const bal = getBalance();
  if(bal < total){ cpNobalPrice.textContent = total; cpNobalNeed.textContent = (total - bal).toFixed(2); showState("nobal"); return; }
  setBalance(bal - total); recordSpend(total); updateAuthUI(); refreshUnlocks(); updateCaseLimit();
  const items = CASE_CONTENT[currentCase.img] || CASE_CONTENT["judy-hopps"];
  const wins = [];
  for(let i=0; i<currentMult; i++) wins.push(pickItem(items));
  currentCase._lastWins = wins;
  if(isFast){ showMultiResult(wins); } else { runMultiSpin(items, wins, 0); }
}

function runMultiSpin(items, wins, idx){
  if(idx >= wins.length){ setTimeout(() => showMultiResult(wins), 500); return; }
  currentWin = wins[idx]; showState("spin"); cpCarousel.innerHTML = ""; cpDots.innerHTML = "";
  const WIN_POS = 30; const TOTAL = 40; const strip = [];
  for(let i=0; i<TOTAL; i++){ strip.push(i === WIN_POS ? currentWin : items[Math.floor(Math.random()*items.length)]); }
  strip.forEach((it,i) => {
    const el = document.createElement("div");
    el.className = "cp-carousel-item" + (i === WIN_POS ? " win" : "");
    el.innerHTML = `<div class="cci-img"><img class="ccc-real" src="assets/${it.img||'box'}.png" alt="" onerror="this.style.display='none';this.nextElementSibling.style.display='block'"><div class="ccc-emoji" style="display:none">${it.em||'📦'}</div></div><div class="cci-name">${it.n}</div><div class="cci-sub">${it.s}</div>`;
    cpCarousel.appendChild(el);
  });
  for(let i=0; i<5; i++){ const d = document.createElement("i"); if(i === 2) d.classList.add("active"); cpDots.appendChild(d); }
  requestAnimationFrame(() => {
    const itemW = 150; const offset = WIN_POS * itemW - 170 + 70;
    cpCarousel.style.transition = "none"; cpCarousel.style.transform = "translateX(0)";
    requestAnimationFrame(() => {
      cpCarousel.style.transition = "transform 4s cubic-bezier(.15,.7,.2,1)";
      cpCarousel.style.transform = `translateX(-${offset}px)`;
    });
  });
  setTimeout(() => runMultiSpin(items, wins, idx+1), 4500);
}

function pickItem(items){
  const total = items.reduce((s,i) => s+i.ch, 0);
  let r = Math.random() * total;
  for(const it of items){ r -= it.ch; if(r <= 0) return it; }
  return items[items.length-1];
}

function showMultiResult(wins){
  showState("result"); currentWin = wins[0];
  const totalVal = wins.reduce((s,w) => s+w.val, 0);
  cpSellPrice.textContent = totalVal.toFixed(2);
  let html = '<div class="cp-results-row">';
  wins.forEach((w,i) => {
    const rarClass = w.r ? "rar-"+w.r : "rar-";
    html += `<div class="cp-result-card ${i===0?'center':''} ${rarClass}"><div class="cci-img"><img class="ccc-real" src="assets/${w.img||'box'}.png" alt="" onerror="this.style.display='none';this.nextElementSibling.style.display='block'"><div class="ccc-emoji" style="display:none">${w.em||'📦'}</div></div><div class="cci-name">${w.n}</div><div class="cci-sub">${w.s}</div><div class="cci-val">${w.val.toFixed(2)} G</div></div>`;
  });
  html += '</div>'; cpResultWrap.innerHTML = html;
}

function updateCaseLimit(){
  const cards = document.querySelectorAll(".cs[data-name]");
  cards.forEach(card => {
    const nameEl = card.querySelector(".nm");
    if(nameEl && nameEl.textContent === currentCase.name){
      const prog = card.querySelector(".prog");
      if(prog){
        const curEl = prog.querySelector(".cur"); const maxEl = prog.querySelector(".max");
        let cur = +curEl.textContent.replace(/\s/g,""); const max = +maxEl.textContent.replace(/\s/g,"").replace("/","").trim();
        cur = Math.min(cur + currentMult, max); curEl.textContent = cur.toLocaleString("ru");
        const pct = (cur/max)*100; prog.style.setProperty("--p", pct+"%");
        prog.querySelector(".fl").style.width = pct+"%"; prog.querySelector(".tb").style.left = pct+"%";
      }
      if(currentCase.limMax > 0){
        const newCur = Math.min((+cpLimCur.textContent || 0) + currentMult, currentCase.limMax);
        cpLimCur.textContent = newCur; cpLimFill.style.width = (newCur/currentCase.limMax*100) + "%";
      }
    }
  });
}

cpAgain.onclick = () => showState("idle");
cpSell.onclick = () => {
  const totalVal = currentCase._lastWins ? currentCase._lastWins.reduce((s,w) => s+w.val, 0) : currentWin.val;
  setBalance(getBalance() + totalVal); updateAuthUI();
  showToast(`Продано за ${totalVal.toFixed(2)} G`); showState("idle");
};
cpContract.onclick = () => { showToast("Добавлено в контракт"); showState("idle"); };

function renderContents(){
  const items = CASE_CONTENT[currentCase.img] || CASE_CONTENT["judy-hopps"];
  cpContentsGrid.innerHTML = items.map(it => {
    const rarClass = it.r ? "rar-"+it.r : "rar-";
    return `<div class="cp-content-card ${rarClass}">
      <div class="ccc-chance">ШАНС<b>${it.ch}%</b></div>
      <div class="ccc-img"><img class="ccc-real" src="assets/${it.img||'box'}.png" alt="" loading="lazy" onerror="this.style.display='none';this.nextElementSibling.style.display='block'"><div class="ccc-emoji" style="display:none">${it.em||'📦'}</div></div>
      <div class="ccc-name">${it.n}</div><div class="ccc-sub">${it.s}</div><div class="ccc-val">${it.val.toFixed(2)} G</div>
    </div>`;
  }).join("");
}
