function rarHTML(r){ return (r||["","","",""]).map(x=>`<i class="${x}"></i>`).join(""); }

function artHTML(c){
  const img = c.img ? `<img class="real" src="assets/${c.img}.png" alt="" loading="lazy" onerror="this.style.display='none';this.parentNode.querySelector('.bx').style.display='block'">` : "";
  const fb = `<div class="bx" style="${c.img?'display:none':''}">📦</div>`;
  return `<div class="gl"></div>${img}${fb}<div class="wm">GGSTAND</div>`;
}

function caseHTML(c, locked){
  const badge = c.badge ? `<div class="badge ${c.badge}">${c.badge==="new"?"🔥 НОВОЕ":"⚡ ТОП"}</div>` : "";
  const rar = (c.r||["","","",""]).filter(Boolean).join(",");
  if(c.unlockAt){
    const done = getSpend24h() >= c.unlockAt;
    const price = done ? `<button class="open-btn" data-open="${c.n}">Открыть</button>` : `<div class="price lk"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="6" y="11" width="12" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/></svg></div>`;
    return `<div class="cs ${done?"unlocked-case":""}" data-name="${c.n.toLowerCase()}" data-price="${c.unlockAt}" data-rar="${rar}" data-unlock="${c.unlockAt}"><div class="art" style="--h:${c.h}">${badge}${artHTML(c)}</div>${price}<div class="nm">${c.n}</div></div>`;
  }
  const price = locked ? `<div class="price lk"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="6" y="11" width="12" height="10" rx="2"/><path d="M8 11V7a4 4 0 018 0v4"/></svg></div>` : `<div class="price">${c.p} <span class="c">G</span></div>`;
  const prog = c.prog ? `<div class="prog" style="--p:${(c.prog.c/c.prog.m)*100}%"><div class="fl"></div><div class="tb"></div><span class="cur">${c.prog.c.toLocaleString("ru")}</span><span class="max">/ ${c.prog.m.toLocaleString("ru")}</span></div>` : "";
  return `<div class="cs ${locked?"lk":""}" data-name="${c.n.toLowerCase()}" data-price="${c.p}" data-rar="${rar}"><div class="art" style="--h:${c.h}">${badge}${artHTML(c)}</div>${price}<div class="rar">${rarHTML(c.r)}</div><div class="nm">${c.n}</div>${prog}</div>`;
}

function caseInner(c){
  const badge = c.badge ? `<div class="badge ${c.badge}">${c.badge==="new"?"🔥 НОВОЕ":"⚡ ТОП"}</div>` : " ";
  const rar = (c.r||["","","",""]).filter(Boolean).join(",");
  return `<div class="cs" data-name="${c.n.toLowerCase()}" data-price="${c.p}" data-rar="${rar}"><div class="art" style="--h:${c.h}">${badge}${artHTML(c)}</div><div class="price">${c.p} <span class="c">G</span></div><div class="rar">${rarHTML(c.r)}</div><div class="nm">${c.n}</div></div>`;
}

const root = document.getElementById("root");
DATA.forEach((sec,i) => {
  const el = document.createElement("div");
  el.className = "sec"; el.id = "sec-"+i;
  let html = `<div class="sh"><div class="t">${sec.icon||""} ${sec.title}</div><button class="cb"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 15l6-6 6 6"/></svg></button></div>`;
  if(sec.extras){
    html += `<div class="extras">`;
    sec.extras.forEach(e => {
      if(e.type==="progress") html += `<div class="prog-card"><div class="prog-card-title">Кейсы Паорг Мобайл бесплатно</div><div class="prog-card-row"><span class="pcr-label">До следующего кейса</span><span class="pcr-value"><span id="pcSpent">0</span> G из <span id="pcNeed">100</span> G</span></div><div class="pcr-bar"><div class="pcr-fill" id="pcFill" style="width:0%"></div></div></div>`;
      if(e.type==="timer24") html += `<div class="timer-box">🕐 <span id="resetTimer">24:00:00</span></div>`;
    });
    html += `</div>`;
  }
  if(sec.row3){
    html += `<div class="row3">`;
    sec.items.forEach(c => { html += `<div class="cs ${c.full?"full":""}">` + caseInner(c) + `</div>`; });
    html += `</div>`;
  } else {
    html += `<div class="grid">`;
    sec.items.forEach(c => { html += caseHTML(c, c.lk); });
    html += `</div>`;
  }
  el.innerHTML = html;
  el.querySelector(".cb").onclick = () => el.classList.toggle("col");
  root.appendChild(el);
});

const weapSec = document.createElement("div");
weapSec.className = "sec"; weapSec.id = "sec-weap";
weapSec.innerHTML = `<div class="sh"><div class="t">🔫 Оружейная</div><button class="cb"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 15l6-6 6 6"/></svg></button></div><div class="carousel-wrap"><div class="carousel-bg"></div><div class="carousel"><button class="car-btn prev">◀</button><div class="carousel-track" id="carTrack">${WEAPONS.map(w => `<div class="carousel-item"><div class="art" style="--h:${w.h}">${artHTML(w)}</div><div class="price">${w.p} <span class="c">G</span></div><div class="nm">${w.n}</div></div>`).join("")}</div><button class="car-btn next">▶</button></div></div>`;
weapSec.querySelector(".cb").onclick = () => weapSec.classList.toggle("col");
weapSec.querySelector(".prev").onclick = () => document.getElementById("carTrack").scrollBy({left:-220, behavior:"smooth"});
weapSec.querySelector(".next").onclick = () => document.getElementById("carTrack").scrollBy({left:220, behavior:"smooth"});
root.appendChild(weapSec);
