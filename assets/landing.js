(function () {
  const K = window.KAIRN;
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const initials = (n) => n.split(" ").map((p) => p[0]).join("").slice(0, 2);

  // Nav
  const nav = $(".nav");
  addEventListener("scroll", () => nav.classList.toggle("scrolled", scrollY > 10), { passive: true });

  // Score ring + compteur
  setTimeout(() => {
    const ring = $(".ring"); if (ring) ring.style.strokeDashoffset = 314 * (1 - 0.91);
    const el = $("[data-count]"); const target = +el.dataset.count; let v = 0;
    const tick = () => { v += Math.ceil((target - v) / 8); el.textContent = v; if (v < target) requestAnimationFrame(tick); };
    tick();
  }, 300);

  // Critères Qualiopi
  const STATUS = { ok: ["mint", "Conforme"], todo: ["sun", "À compléter"], ko: ["danger", "Non conforme"], na: ["", "Non applicable"] };
  const critScore = (c) => {
    const app = c.ind.filter(([n]) => K.INDICATORS[n].s !== "na");
    if (!app.length) return 100;
    return Math.round(app.reduce((a, [n]) => a + (K.INDICATORS[n].s === "ok" ? 1 : K.INDICATORS[n].s === "todo" ? .5 : 0), 0) / app.length * 100);
  };
  const box = $("#criteria");
  box.innerHTML = K.QUALIOPI.map((c, i) => `
    <button class="crit${i === 0 ? " active" : ""}" data-i="${i}">
      <span class="n">C${c.c}</span><span class="t">${esc(c.title)}</span>
      <span class="bar"><i style="width:${critScore(c)}%"></i></span>
    </button>`).join("");
  const show = (i) => {
    const c = K.QUALIOPI[i]; const sc = critScore(c);
    $("#qd-num").textContent = `Critère ${c.c} · ${c.ind.length} indicateurs`;
    const chip = $("#qd-score"); chip.textContent = sc + " %"; chip.className = "chip " + (sc >= 90 ? "mint" : sc >= 60 ? "sun" : "danger");
    $("#qd-title").textContent = c.title;
    $("#qd-list").innerHTML = c.ind.map(([n, t]) => { const st = STATUS[K.INDICATORS[n].s];
      return `<li><span class="mono">${String(n).padStart(2, "0")}</span><span>${esc(t)}</span><span class="chip ${st[0]}">${st[1]}</span></li>`; }).join("");
    box.querySelectorAll(".crit").forEach((b) => b.classList.toggle("active", +b.dataset.i === i));
  };
  box.addEventListener("click", (e) => { const b = e.target.closest(".crit"); if (b) show(+b.dataset.i); });
  show(0);

  // Formateurs
  $("#talent-row").innerHTML = K.TRAINERS.slice(0, 4).map((t, i) => `
    <a class="talent" href="app.html#/formateurs/${t.id}" style="text-decoration:none">
      <div class="talent-top"><div class="avatar" style="background:${K.COLORS[i]}">${initials(t.name)}</div>
        <div><b>${esc(t.name)}</b><small>${esc(t.title)}</small></div></div>
      ${t.verified ? '<span class="chip mint">✓ CV vérifié</span>' : '<span class="chip">Vérification en cours</span>'}
      <div class="tags">${t.skills.slice(0, 3).map((s) => `<span class="chip sky">${esc(s)}</span>`).join("")}</div>
      <div class="meta"><span>${t.city} · ${t.years} ans</span><span class="mono">★ ${t.rating}</span></div>
    </a>`).join("");

  // Tarifs
  let aud = "of", per = "m";
  const fmt = (n) => n.toLocaleString("fr-FR");
  function renderPricing() {
    const plans = K.PLANS[aud];
    const grid = $("#pricing");
    grid.className = "pricing" + (plans.length === 4 ? " four" : "");
    grid.innerHTML = plans.map((p) => {
      let amount;
      if (p.m === null) amount = `<b class="serif" style="font-size:34px">Sur devis</b>`;
      else if (p.m === 0) amount = `<b class="serif">0 €</b><small>pour toujours</small>`;
      else if (per === "y") amount = `<b class="serif">${fmt(Math.round(p.m * 10 / 12))} €</b><small>/ mois</small><span class="was">${p.m} €</span><div class="for">soit ${fmt(p.m * 10)} € facturés par an</div>`;
      else amount = `<b class="serif">${p.m} €</b><small>/ mois HT</small>`;
      const cta = p.m === null ? ["ghost", "Parler à un conseiller", "#faq"] : p.m === 0 ? ["ghost", "Créer mon profil", "app.html#/formateurs"] : [p.featured ? "accent" : "ghost", "Essai gratuit 30 jours", "app.html#/abonnement"];
      return `<div class="price${p.featured ? " featured" : ""}">
        ${p.featured ? '<span class="chip accent">Le plus choisi</span>' : ""}
        <h4>${p.name}</h4><p class="for">${p.for}</p>
        <div class="amount">${amount}</div>
        <ul>${p.feats.map((f) => `<li>${f}</li>`).join("")}${(p.off || []).map((f) => `<li class="off">${f}</li>`).join("")}</ul>
        <a class="btn ${cta[0]}" href="${cta[2]}">${cta[1]}</a></div>`;
    }).join("");
  }
  $("#addons").innerHTML = K.PLANS.addons.map((a) => `<div class="addon"><b>${a.name}</b><small>${a.desc}</small><span class="mono">${a.price}</span> <small style="display:inline">${a.unit}</small></div>`).join("");
  const seg = (id, cb) => $(id).addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return;
    $(id).querySelectorAll("button").forEach((x) => x.classList.toggle("on", x === b)); cb(b); renderPricing(); });
  seg("#seg-audience", (b) => (aud = b.dataset.aud));
  seg("#seg-period", (b) => (per = b.dataset.per));
  renderPricing();

  // Reveal
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: .15 });
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
})();
