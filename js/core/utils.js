const cvs = document.getElementById("snow");
const ctx = cvs.getContext("2d");
let W, H, flakes = [];
function resize(){ W = cvs.width = innerWidth; H = cvs.height = innerHeight; }
resize(); addEventListener("resize", resize);
for(let i=0; i<80; i++) flakes.push({x: Math.random()*W, y: Math.random()*H, r: Math.random()*2+1, s: Math.random()*.5+.2, w: Math.random()*.5-.25});
function snow(){
  ctx.clearRect(0,0,W,H); ctx.fillStyle = "#fff";
  flakes.forEach(f => {
    ctx.globalAlpha = .6; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI*2); ctx.fill();
    f.y += f.s; f.x += f.w;
    if(f.y > H){ f.y = -5; f.x = Math.random()*W; }
    if(f.x > W) f.x = 0; if(f.x < 0) f.x = W;
  });
  requestAnimationFrame(snow);
}
snow();

const sel = document.getElementById("catSel");
const catMenu = document.getElementById("catMenu");
DATA.forEach((sec,i) => {
  const d = document.createElement("div");
  d.innerHTML = `<span class="mi">${sec.icon||"📦"}</span> ${sec.title}`;
  d.onclick = () => {
    const target = document.getElementById("sec-"+i);
    if(target) target.scrollIntoView({behavior:"smooth", block:"start"});
    catMenu.classList.remove("open"); sel.classList.remove("open");
  };
  catMenu.appendChild(d);
});
sel.onclick = () => { sel.classList.toggle("open"); catMenu.classList.toggle("open"); };
document.addEventListener("click", e => { if(!sel.contains(e.target)){ sel.classList.remove("open"); catMenu.classList.remove("open"); }});

const counters = document.querySelectorAll("[data-count]");
const anim = (el) => {
  const target = +el.dataset.count, dur = 2000, start = performance.now();
  const step = (t) => {
    const p = Math.min((t-start)/dur, 1), ease = 1 - Math.pow(1-p, 3);
    el.textContent = Math.floor(target*ease).toLocaleString("ru");
    if(p < 1) requestAnimationFrame(step); else el.textContent = target.toLocaleString("ru");
  };
  requestAnimationFrame(step);
};
const io = new IntersectionObserver(es => es.forEach(e => { if(e.isIntersecting){ anim(e.target); io.unobserve(e.target); }}));
counters.forEach(c => io.observe(c));

const progRefs = [];
document.querySelectorAll(".prog").forEach(el => {
  const cur = +el.querySelector(".cur").textContent.replace(/\s/g, "");
  const max = +el.querySelector(".max").textContent.replace(/\s/g, "").replace("/","").trim();
  const fl = el.querySelector(".fl"); const tb = el.querySelector(".tb");
  progRefs.push({el, cur, max, fl, tb});
});
setInterval(() => {
  const hits = 1 + Math.floor(Math.random()*4);
  for(let i=0; i<hits; i++){
    const ref = progRefs[Math.floor(Math.random()*progRefs.length)];
    if(!ref) continue;
    const inc = 1 + Math.floor(Math.random()*3);
    ref.cur += inc;
    if(ref.cur >= ref.max) ref.cur = 0;
    const pct = (ref.cur/ref.max)*100;
    ref.el.style.setProperty("--p", pct+"%");
    ref.fl.style.width = pct+"%"; ref.tb.style.left = pct+"%";
    ref.el.querySelector(".cur").textContent = ref.cur.toLocaleString("ru");
  }
}, 2500);

function showToast(msg){
  const t = document.getElementById("toast");
  t.textContent = msg; t.classList.add("show");
  setTimeout(() => t.classList.remove("show"), 2500);
}

const filterBtn = document.getElementById("filterBtn");
const filterOverlay = document.getElementById("filterOverlay");
const fClose = document.getElementById("fClose");
const fClear = document.getElementById("fClear");
const fName = document.getElementById("fName");
const fMin = document.getElementById("fMin");
const fMax = document.getElementById("fMax");
const adrenCells = document.querySelectorAll(".f-adren-cell");

filterBtn.onclick = () => filterOverlay.classList.add("open");
fClose.onclick = () => filterOverlay.classList.remove("open");
filterOverlay.onclick = (e) => { if(e.target === filterOverlay) filterOverlay.classList.remove("open"); };
adrenCells.forEach(cell => { cell.onclick = () => cell.classList.toggle("sel"); });
fClear.onclick = () => { fName.value=""; fMin.value=0; fMax.value=29999; adrenCells.forEach(c => c.classList.remove("sel")); applyFilter(); };
[fName,fMin,fMax].forEach(el => el.addEventListener("input", applyFilter));
adrenCells.forEach(el => el.addEventListener("click", applyFilter));

function applyFilter(){
  const q = fName.value.trim().toLowerCase();
  const lo = +fMin.value || 0; const hi = +fMax.value || Infinity;
  const levels = [...adrenCells].filter(c => c.classList.contains("sel")).map(c => c.dataset.lvl);
  document.querySelectorAll(".cs[data-name]").forEach(card => {
    const name = card.dataset.name; const price = +card.dataset.price;
    const rar = card.dataset.rar ? card.dataset.rar.split(",") : [];
    const okName = !q || name.includes(q);
    const okPrice = price >= lo && price <= hi;
    const okLvl = levels.length === 0 || levels.some(l => rar.includes(l));
    card.style.display = (okName && okPrice && okLvl) ? "" : "none";
  });
}
