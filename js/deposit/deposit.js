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
  depositPage.classList.add("open"); payForm.style.display = "none"; depositContent.style.display = "block";
  depositBalance.textContent = getBalance().toFixed(2) + " G"; renderMethods("all");
}
depositBack.onclick = () => depositPage.classList.remove("open");

document.querySelectorAll(".mtab").forEach(tab => {
  tab.onclick = () => {
    document.querySelectorAll(".mtab").forEach(t => t.classList.remove("active"));
    tab.classList.add("active"); renderMethods(tab.dataset.cat);
  };
});

function renderMethods(cat){
  const filtered = cat === "all" ? PAY_METHODS : PAY_METHODS.filter(m => m.cat === cat);
  methodsGrid.innerHTML = filtered.map(m => `<div class="method-card" data-id="${m.id}">${m.badge ? `<div class="mc-badge">${m.badge}</div>` : ""}<div class="mc-icon" style="color:${m.color}">${m.icon}</div>${m.sub ? `<div class="mc-sub">${m.sub}</div>` : ""}</div>`).join("");
  methodsGrid.querySelectorAll(".method-card").forEach(card => { card.onclick = () => openPayForm(card.dataset.id); });
}

function openPayForm(id){
  const m = PAY_METHODS.find(x => x.id === id); if(!m) return;
  pfSelName.textContent = m.name.toUpperCase(); pfSelLogo.textContent = m.icon; pfSelLogo.style.color = m.color;
  depositContent.style.display = "none"; payForm.style.display = "block";
  pfAmount.value = 100; updatePayTotal();
}

pfBack.onclick = () => { payForm.style.display = "none"; depositContent.style.display = "block"; };

document.querySelectorAll(".pf-q").forEach(q => {
  q.onclick = () => { pfAmount.value = q.dataset.v; updatePayTotal(); };
});
pfAmount.addEventListener("input", updatePayTotal);

function updatePayTotal(){
  const v = +pfAmount.value || 0; const bonus = v >= 100 ? 20 : 0; const total = v + bonus;
  pfTotal.textContent = total + " G"; pfBonus.style.display = v >= 100 ? "flex" : "none";
  const need = Math.max(0, 200 - v); pcbAdd.textContent = need + " G";
  pcbGet.textContent = "+ " + (v >= 200 ? 30 : 20) + " 🍪 за этот депозит";
  const pct = Math.min(100, (v/200)*100); pcbFill.style.width = pct + "%";
}

pfSubmit.onclick = () => {
  if(!pfAgree.checked){ showToast("Прими условия соглашения"); return; }
  const v = +pfAmount.value || 0; if(v < 100){ showToast("Минимум 100 G"); return; }
  const bonus = v >= 100 ? 20 : 0; const total = v + bonus;
  setBalance(getBalance() + total); updateAuthUI(); depositBalance.textContent = getBalance().toFixed(2) + " G";
  showToast(`Ваш баланс пополнен на ${total} G`);
  payForm.style.display = "none"; depositContent.style.display = "block"; pfAgree.checked = false;
};
