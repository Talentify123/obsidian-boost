/* ============================================================
   OBSIDIAN — R6 Siege Account Boosting
   Static, no backend, no external requests. Edit CONFIG to update.
   ============================================================ */
const CONFIG = {
  brand: "OBSIDIAN",
  discordUrl: "https://discord.gg/RccEvKTMc",
  platform: "PC — Rainbow Six Siege",
  matchmaking: "Solo Queue only",
  ranks: ["Copper", "Bronze", "Silver", "Gold", "Platinum", "Diamond", "Champion"],
  // cost to climb INTO that rank from the previous one; full Copper -> Champion = $7
  rankStepPrices: [0, 1, 1, 1, 1, 1, 2]
};

const $ = (id) => document.getElementById(id);

function estimatePrice(fromIdx, toIdx) {
  if (toIdx <= fromIdx) return 0;
  let total = 0;
  for (let i = fromIdx + 1; i <= toIdx; i++) total += CONFIG.rankStepPrices[i] || 0;
  return total;
}

function renderPrices() {
  const grid = $("priceGrid");
  grid.innerHTML = "";
  for (let i = 1; i < CONFIG.ranks.length; i++) {
    const card = document.createElement("div");
    card.className = "price-card";
    card.innerHTML =
      `<div class="price-route">${CONFIG.ranks[i - 1].toUpperCase()} → ${CONFIG.ranks[i].toUpperCase()}<small>Single rank step</small></div>` +
      `<div class="price-val">$${CONFIG.rankStepPrices[i]}</div>`;
    grid.appendChild(card);
  }
}

function fillRanks() {
  const current = $("currentRank");
  const target = $("targetRank");
  CONFIG.ranks.forEach((rank, idx) => {
    current.add(new Option(rank.toUpperCase(), idx));
    target.add(new Option(rank.toUpperCase(), idx));
  });
  current.value = "2";
  target.value = "3";
  updateSummary();
  current.addEventListener("change", updateSummary);
  target.addEventListener("change", updateSummary);
}

function updateSummary() {
  const fromIdx = Number($("currentRank").value);
  let toIdx = Number($("targetRank").value);
  if (toIdx <= fromIdx) {
    toIdx = Math.min(CONFIG.ranks.length - 1, fromIdx + 1);
    $("targetRank").value = String(toIdx);
  }
  const from = CONFIG.ranks[fromIdx].toUpperCase();
  const to = CONFIG.ranks[toIdx].toUpperCase();
  const price = estimatePrice(fromIdx, toIdx);
  $("sumFrom").textContent = from;
  $("sumTo").textContent = to;
  $("sumPrice").textContent = `$${price.toFixed(2)}`;
  return { from, to, price };
}

function ticketSummary() {
  const { from, to, price } = updateSummary();
  return (
`// ${CONFIG.brand} BOOSTING TICKET
Service:  Account Boosting
Platform: ${CONFIG.platform}
Current rank:  ${from}
Desired rank:  ${to}
Price:  $${price.toFixed(2)}

- Solo Queue matchmaking only
- Direct boost on your account
- Confirm order and availability
- Review account-access requirements`
  );
}

async function copySummary() {
  const text = ticketSummary();
  try {
    await navigator.clipboard.writeText(text);
    $("copyFeedback").textContent = "Summary copied — paste it in your Discord ticket.";
    return true;
  } catch {
    $("copyFeedback").textContent = "Copy blocked by browser — open Discord and paste your ranks.";
    return false;
  }
}

function bindControls() {
  $("copyOnlyBtn").addEventListener("click", copySummary);
  $("orderDiscordBtn").addEventListener("click", async () => {
    await copySummary();
    window.open(CONFIG.discordUrl, "_blank", "noopener,noreferrer");
  });
}

$("year").textContent = new Date().getFullYear();
renderPrices();
fillRanks();
bindControls();
