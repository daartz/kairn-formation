/* Kairn — application de démonstration (100 % navigateur, données en localStorage) */
(function () {
  "use strict";
  const K = window.KAIRN;
  const KEY = "kairn-demo-v1";
  const TODAY = new Date("2026-12-02T09:00:00");
  const AUDIT_DATE = new Date("2027-03-12T09:00:00");

  /* ---------- Helpers ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const norm = (s) => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const initials = (n) => n.split(" ").map((p) => p[0]).join("").slice(0, 2).toUpperCase();
  const money = (n) => Math.round(n).toLocaleString("fr-FR") + " €";
  const d = (s) => new Date(s + "T09:00:00");
  const MONTHS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
  const MONTHS_L = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
  const fdate = (s) => { const x = d(s); return `${x.getDate()} ${MONTHS[x.getMonth()]} ${x.getFullYear()}`; };
  const days = (a, b) => Math.round((d(b) - d(a)) / 864e5) + 1;
  const uid = (p) => p + Math.random().toString(36).slice(2, 8);
  const DOMAIN_COLORS = { Bureautique: "#3a7bd5", Management: "#7b4bd1", Sécurité: "#d6453d", Numérique: "#ff6a3d", Gestion: "#2b8a9e", Langues: "#22a77a", Commercial: "#f4b42a", Data: "#10261f", Pédagogie: "#7b4bd1", Qualité: "#22a77a", "Soft skills": "#ff6a3d", QHSE: "#d6453d", RH: "#2b8a9e" };
  const dc = (dom) => DOMAIN_COLORS[dom] || "#6b7a72";

  /* ---------- State ---------- */
  const fresh = () => ({
    missions: clone(K.MISSIONS), trainers: clone(K.TRAINERS), programs: clone(K.PROGRAMS), sessions: clone(K.SESSIONS),
    learners: clone(K.LEARNERS), ind: clone(K.INDICATORS), att: {}, applied: [], shortlist: {},
    plan: "essentiel", period: "m", trial: false, role: "of", sent: {}
  });
  let S;
  try { S = JSON.parse(localStorage.getItem(KEY)) || fresh(); } catch (e) { S = fresh(); }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} updateBadges(); };

  const LIMITS = {
    solo: { ann: 1, score: false, sim: false, contacts: 5, learners: 50, users: 1, storage: 2 },
    essentiel: { ann: 3, score: true, sim: false, contacts: 15, learners: 300, users: 3, storage: 10 },
    pro: { ann: Infinity, score: true, sim: true, contacts: Infinity, learners: Infinity, users: 10, storage: 50 },
    reseau: { ann: Infinity, score: true, sim: true, contacts: Infinity, learners: Infinity, users: Infinity, storage: 500 }
  };
  const plan = () => K.PLANS.of.find((p) => p.id === S.plan);
  const lim = () => LIMITS[S.plan];

  const trainer = (id) => S.trainers.find((t) => t.id === id);
  const prog = (id) => S.programs.find((p) => p.id === id);
  const tColor = (t) => K.COLORS[S.trainers.indexOf(t) % K.COLORS.length];
  const learnerSession = (lid) => S.sessions.find((s) => s.learners.includes(lid));

  /* ---------- Qualiopi scoring ---------- */
  function qScore() {
    const r = { ok: 0, todo: 0, ko: 0, na: 0 };
    Object.values(S.ind).forEach((i) => r[i.s]++);
    r.app = 32 - r.na;
    r.pct = Math.round(((r.ok + r.todo * 0.5) / r.app) * 100);
    return r;
  }
  function critScore(c) {
    const app = c.ind.filter(([n]) => S.ind[n].s !== "na");
    if (!app.length) return null;
    return Math.round((app.reduce((a, [n]) => a + (S.ind[n].s === "ok" ? 1 : S.ind[n].s === "todo" ? 0.5 : 0), 0) / app.length) * 100);
  }
  const ST = { ok: ["mint", "Conforme"], todo: ["sun", "À compléter"], ko: ["danger", "Non conforme"], na: ["", "Non applicable"] };
  function addEvidence(n, label, silent) {
    const i = S.ind[n];
    if (!i.ev.includes(label)) i.ev.push(label);
    if (i.s === "ko") i.s = "todo";
    save();
    if (!silent) toast(`Preuve ajoutée à l'<b>indicateur ${n}</b> · ${esc(label)}`);
  }

  /* ---------- Matching ---------- */
  function match(t, m) {
    const ts = t.skills.map(norm), ms = m.skills.map(norm);
    const overlap = ms.filter((s) => ts.some((x) => x.includes(s) || s.includes(x))).length / Math.max(ms.length, 1);
    const dom = t.domains.includes(m.domain) ? 1 : 0;
    const loc = m.mode === "Distanciel" ? (t.remote ? 1 : 0.4) : norm(t.city) === norm(m.city) ? 1 : t.remote && m.mode === "Hybride" ? 0.6 : 0.2;
    return Math.round(overlap * 55 + dom * 25 + loc * 15 + (t.verified ? 5 : 0));
  }

  /* ---------- UI primitives ---------- */
  function ring(pct, size = 86, color = "#22a77a", track = "#ece6d8", label) {
    const r = 40, c = 2 * Math.PI * r;
    return `<div class="ring-wrap" style="--sz:${size}px"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="${r}" fill="none" stroke="${track}" stroke-width="11"/>
      <circle class="ring-fg" cx="50" cy="50" r="${r}" fill="none" stroke="${color}" stroke-width="11" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c}" data-off="${c * (1 - pct / 100)}"/></svg>
      <div class="rv">${label ?? pct + "%"}</div></div>`;
  }
  const animateRings = () => requestAnimationFrame(() => setTimeout(() => $$(".ring-fg[data-off]").forEach((e) => (e.style.strokeDashoffset = e.dataset.off)), 30));
  const av = (t, cls = "") => `<div class="av ${cls}" style="background:${tColor(t)}">${initials(t.name)}</div>`;
  const lav = (l) => `<div class="av" style="background:${K.COLORS[(+l.id.slice(1)) % K.COLORS.length]}">${initials(l.name)}</div>`;

  function toast(html) {
    const el = document.createElement("div");
    el.className = "toast"; el.innerHTML = "✓ <span>" + html + "</span>";
    $("#toasts").appendChild(el);
    setTimeout(() => { el.style.transition = "opacity .3s"; el.style.opacity = 0; setTimeout(() => el.remove(), 300); }, 3200);
  }
  const overlay = $("#overlay");
  function openDrawer(html) { $("#drawer").innerHTML = html; $("#drawer").classList.add("on"); overlay.classList.add("on"); $("#drawer").scrollTop = 0; animateRings(); }
  function closeAll() { $("#drawer").classList.remove("on"); $("#modal").innerHTML = ""; overlay.classList.remove("on"); $("#side").classList.remove("on"); }
  function openModal(title, body, sub = "") {
    $("#modal").innerHTML = `<div class="modal-box" role="dialog" aria-modal="true"><div class="modal-head"><div>${sub ? `<span class="chip accent">${sub}</span>` : ""}<h2>${title}</h2></div><button class="x" data-close>✕</button></div><div class="modal-body">${body}</div></div>`;
    overlay.classList.add("on");
    const f = $("#modal input, #modal select, #modal textarea"); if (f) setTimeout(() => f.focus(), 50);
  }
  function closeModal() { $("#modal").innerHTML = ""; if (!$("#drawer").classList.contains("on")) overlay.classList.remove("on"); }
  overlay.addEventListener("click", closeAll);
  document.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) closeModal(); });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") { if ($("#cmd").classList.contains("on")) closeCmd(); else closeAll(); } });

  function upsell(feature, why) {
    openModal(`Débloquez ${feature}`, `
      <p>${why}</p>
      <div class="lock"><span class="ic">◇</span><div><b>Formule Pro · 179 € / mois</b><small>Simulateur d'audit, annonces et CVthèque illimitées, signature électronique, BPF automatique.</small></div></div>
      <div class="modal-foot"><button class="btn ghost" data-close>Plus tard</button><a class="btn ghost" href="#/abonnement" data-close>Comparer les formules</a><button class="btn accent" id="go-trial">Essayer Pro 30 jours</button></div>`, "Formule Pro");
    $("#go-trial").onclick = () => { S.plan = "pro"; S.trial = true; save(); closeModal(); render(); toast("Essai <b>Pro</b> activé pour 30 jours — sans carte bancaire"); };
  }

  /* ---------- Badges ---------- */
  function updateBadges() {
    const q = qScore();
    $("#cnt-q").textContent = q.todo + q.ko || "";
    $("#cnt-ann").textContent = S.missions.filter((m) => m.mine).reduce((a, m) => a + m.applicants, 0) || "";
    $("#plan-label").textContent = "Formule " + plan().name + (S.trial ? " · essai" : "");
    $$("#role-switch button").forEach((b) => b.classList.toggle("on", b.dataset.role === S.role));
  }

  /* =========================================================
     VUES
     ========================================================= */

  /* ---------- Tableau de bord ---------- */
  function vTableau() {
    const q = qScore();
    const upcoming = S.sessions.filter((s) => d(s.end) >= TODAY).sort((a, b) => d(a.start) - d(b.start));
    const dec = S.sessions.filter((s) => d(s.start).getMonth() === TODAY.getMonth() && d(s.start).getFullYear() === TODAY.getFullYear());
    const ca = dec.reduce((a, s) => a + prog(s.prog).price * s.learners.length, 0);
    const learnersMonth = dec.reduce((a, s) => a + s.learners.length, 0);
    const sat = (S.programs.reduce((a, p) => a + p.sat, 0) / S.programs.length).toFixed(1);

    const todos = [];
    S.sessions.filter((s) => s.status === "À confirmer").forEach((s) => todos.push({ ic: "!", c: "sun", t: `Confirmer « ${prog(s.prog).title} »`, s: `${s.learners.length}/${s.seats} inscrits · début le ${fdate(s.start)}`, go: `#/sessions/${s.id}` }));
    upcoming.forEach((s) => { const t = trainer(s.trainer); if (!t.verified) todos.push({ ic: "21", c: "plum", t: `Vérifier le CV de ${t.name}`, s: `Intervient le ${fdate(s.start)} · indicateur 21`, go: `#/formateurs/${t.id}` }); });
    Object.entries(S.ind).filter(([, i]) => i.s === "ko").forEach(([n, i]) => todos.push({ ic: n, c: "danger", t: `Indicateur ${n} non conforme`, s: i.note || "Preuve manquante", go: "#/qualiopi" }));
    Object.entries(S.ind).filter(([, i]) => i.s === "todo").slice(0, 3).forEach(([n, i]) => todos.push({ ic: n, c: "sun", t: `Indicateur ${n} à compléter`, s: i.note || "Compléter les preuves", go: "#/qualiopi" }));

    const months = [["juil.", 18400], ["août", 6200], ["sept.", 24800], ["oct.", 31200], ["nov.", 27900], ["déc.", ca], ["janv.", S.sessions.filter((s) => d(s.start).getMonth() === 0).reduce((a, s) => a + prog(s.prog).price * s.learners.length, 0) + 9400]];
    const max = Math.max(...months.map((m) => m[1]));

    const mine = S.missions.filter((m) => m.mine);
    const cands = mine.flatMap((m) => S.trainers.map((t) => ({ t, m, sc: match(t, m) }))).sort((a, b) => b.sc - a.sc).slice(0, 4);

    return `
    <div class="page-head"><div><span class="kick">${TODAY.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}</span><h1>Bonjour Camille, voici votre organisme.</h1><p>${upcoming.length} sessions à venir · ${todos.length} actions recommandées</p></div>
      <div class="actions"><button class="btn ghost sm" data-act="new-mission">✦ Publier une annonce</button><button class="btn sm" data-act="new-session">+ Nouvelle session</button></div></div>

    <div class="grid g4">
      <div class="card kpi" style="--kc:var(--accent-soft)"><div class="lab">CA prévisionnel · décembre</div><div class="val">${money(ca)}</div><div class="delta up">▲ 12 % vs déc. 2025</div></div>
      <div class="card kpi" style="--kc:var(--sky-soft)"><div class="lab">Stagiaires ce mois</div><div class="val">${learnersMonth}</div><div class="delta up">▲ ${dec.length} sessions planifiées</div></div>
      <div class="card kpi" style="--kc:var(--sun-soft)"><div class="lab">Satisfaction moyenne</div><div class="val">${sat}<small style="font-size:18px">/5</small></div><div class="delta up">▲ 0,2 pt sur 12 mois</div></div>
      <a class="card kpi dark" href="#/qualiopi" style="text-decoration:none">${ring(q.pct, 76, "#f4b42a", "rgba(255,255,255,.12)")}<div><div class="lab">Préparation Qualiopi</div><div class="val" style="font-size:26px">${q.ok}/${q.app}</div><div class="small" style="color:#b9c9c1">indicateurs conformes</div></div></a>
    </div>
    <div class="spacer"></div>
    <div class="grid g-dash">
      <div class="grid">
        <div class="card"><h3>Prochaines sessions <a class="link small" href="#/sessions">Tout voir</a></h3><div class="timeline">${upcoming.slice(0, 5).map(tlRow).join("")}</div></div>
        <div class="card"><h3>Chiffre d'affaires <small>réalisé & prévisionnel</small></h3>
          <div class="chart">${months.map((m, i) => `<div class="col"><div class="bar ${i >= 5 ? "proj" : ""}" style="height:${(m[1] / max) * 100}%"><span>${Math.round(m[1] / 1000)} k</span></div><small>${m[0]}</small></div>`).join("")}</div>
          <div class="legend"><span><i style="background:var(--ink)"></i>Réalisé</span><span><i style="background:var(--accent)"></i>Prévisionnel (sessions inscrites)</span></div></div>
      </div>
      <div class="grid" style="align-content:start">
        <div class="card"><h3>À faire <small>${todos.length} actions</small></h3><div class="todo">${todos.slice(0, 6).map((t) => `
          <a class="todo-item" href="${t.go}"><span class="todo-ic chip ${t.c}" style="border-radius:10px;justify-content:center;padding:0">${t.ic}</span><div><b>${esc(t.t)}</b><small>${esc(t.s)}</small></div><span class="muted">→</span></a>`).join("") || '<div class="empty">Tout est à jour 🎉</div>'}</div></div>
        <div class="card"><h3>Meilleurs profils pour vos annonces</h3><div class="todo">${cands.map((c) => `
          <a class="todo-item" href="#/formateurs/${c.t.id}">${av(c.t)}<div><b>${esc(c.t.name)}</b><small>${esc(c.m.title)}</small></div><span class="match">${c.sc}%</span></a>`).join("")}</div></div>
      </div>
    </div>`;
  }
  function tlRow(s) {
    const p = prog(s.prog), t = trainer(s.trainer), x = d(s.start);
    const stc = { "Confirmée": "mint", "À confirmer": "sun", "Ouverte": "sky", "Terminée": "" }[s.status];
    return `<div class="tl" data-session="${s.id}"><div class="tl-date"><b>${x.getDate()}</b><small>${MONTHS[x.getMonth()]}</small></div>
      <div class="tl-main"><b>${esc(p.title)}</b><small>${esc(t.name)} · ${esc(s.place)} · ${days(s.start, s.end)} j</small></div>
      <div class="fill"><span class="chip ${stc}">${s.status}</span><div class="fill-bar"><i style="width:${(s.learners.length / s.seats) * 100}%"></i></div><small>${s.learners.length}/${s.seats} places</small></div></div>`;
  }

  /* ---------- Formations ---------- */
  let fDomain = "Tous";
  function vFormations() {
    const doms = ["Tous", ...new Set(S.programs.map((p) => p.domain))];
    const list = S.programs.filter((p) => fDomain === "Tous" || p.domain === fDomain);
    return `
    <div class="page-head"><div><span class="kick">Catalogue</span><h1>Formations</h1><p>${S.programs.length} programmes · objectifs opérationnels reliés à l'indicateur 5</p></div>
      <div class="actions"><button class="btn sm" data-act="new-program">+ Nouvelle formation</button></div></div>
    <div class="toolbar"><div class="pills" data-filter="fdomain">${doms.map((x) => `<button class="pill ${x === fDomain ? "on" : ""}" data-v="${x}">${x}</button>`).join("")}</div></div>
    <div class="grid g3">${list.map((p) => {
      const n = S.sessions.filter((s) => s.prog === p.id).length;
      return `<div class="card prog"><span class="stripe" style="background:${dc(p.domain)}"></span>
        <span class="code">${p.code}</span><h4>${esc(p.title)}</h4>
        <div class="tags"><span class="chip">${p.hours} h</span><span class="chip sky">${esc(p.mode)}</span><span class="chip" style="background:${dc(p.domain)}22;color:${dc(p.domain)}">${p.domain}</span></div>
        <ul>${p.obj.map((o) => `<li>${esc(o)}</li>`).join("")}</ul>
        <div class="foot"><span class="rate" style="font-size:19px">${money(p.price)} <small>HT / pers.</small></span><span class="muted">★ ${p.sat} · ${n} session${n > 1 ? "s" : ""}</span></div></div>`;
    }).join("")}</div>`;
  }

  /* ---------- Sessions ---------- */
  let sFilter = "Toutes";
  function vSessions(id) {
    const sts = ["Toutes", "Confirmée", "À confirmer", "Ouverte", "Terminée"];
    const list = S.sessions.filter((s) => sFilter === "Toutes" || s.status === sFilter).sort((a, b) => d(a.start) - d(b.start));
    const groups = {};
    list.forEach((s) => { const x = d(s.start); const k = MONTHS_L[x.getMonth()] + " " + x.getFullYear(); (groups[k] = groups[k] || []).push(s); });
    if (id) setTimeout(() => sessionDrawer(id), 0);
    return `
    <div class="page-head"><div><span class="kick">Planning</span><h1>Sessions</h1><p>Convocations, émargements et évaluations — chaque action devient une preuve Qualiopi.</p></div>
      <div class="actions"><button class="btn sm" data-act="new-session">+ Nouvelle session</button></div></div>
    <div class="toolbar"><div class="pills" data-filter="sfilter">${sts.map((x) => `<button class="pill ${x === sFilter ? "on" : ""}" data-v="${x}">${x}</button>`).join("")}</div></div>
    ${Object.entries(groups).map(([k, arr]) => `<h3 class="serif" style="font-size:22px;margin:24px 0 12px;text-transform:capitalize">${k}</h3><div class="timeline">${arr.map(tlRow).join("")}</div>`).join("") || '<div class="empty">Aucune session.</div>'}`;
  }
  function sessionDrawer(id) {
    const s = S.sessions.find((x) => x.id === id); if (!s) return;
    const p = prog(s.prog), t = trainer(s.trainer);
    const nd = Math.min(days(s.start, s.end), 3) * 2;
    const L = s.learners.map((lid) => S.learners.find((l) => l.id === lid));
    const sent = S.sent[s.id] || {};
    const present = L.reduce((a, l) => a + [...Array(nd)].filter((_, k) => S.att[`${s.id}:${l.id}:${k}`] === "p").length, 0);
    openDrawer(`
      <div class="drawer-head"><div><span class="code mono small muted">${p.code} · ${s.id.toUpperCase()}</span><h2>${esc(p.title)}</h2></div><button class="x" data-closeall>✕</button></div>
      <div class="drawer-body">
        <div class="kv">
          <div><small>Dates</small><b>${fdate(s.start)}${s.end !== s.start ? " → " + fdate(s.end) : ""}</b></div>
          <div><small>Lieu</small><b>${esc(s.place)}</b></div>
          <div><small>Financement</small><b>${esc(s.funder)}</b></div>
          <div><small>Inscrits</small><b>${s.learners.length} / ${s.seats}</b></div>
          <div><small>CA session</small><b>${money(p.price * s.learners.length)}</b></div>
          <div><small>Statut</small><b>${s.status}</b></div>
        </div>
        <a class="card" href="#/formateurs/${t.id}" style="display:flex;gap:12px;align-items:center;text-decoration:none;padding:14px">${av(t, "md")}<div style="flex:1"><b>${esc(t.name)}</b><div class="small muted">${esc(t.title)}</div></div>${t.verified ? '<span class="chip mint">✓ CV vérifié</span>' : '<span class="chip sun">CV à vérifier</span>'}</a>
        <div class="card"><h3>Actions qualité <small>alimentent Qualiopi</small></h3><div class="grid g3">
          <button class="btn ${sent.conv ? "ghost" : ""} sm" data-sact="conv" data-id="${s.id}">${sent.conv ? "✓ " : ""}Convocations · ind. 9</button>
          <button class="btn ${sent.eval ? "ghost" : ""} sm" data-sact="eval" data-id="${s.id}">${sent.eval ? "✓ " : ""}Évaluation · ind. 30</button>
          <button class="btn ${sent.att ? "ghost" : ""} sm" data-sact="att" data-id="${s.id}">${sent.att ? "✓ " : ""}Attestations · ind. 11</button>
        </div></div>
        <div class="card" style="padding:0;overflow:hidden"><div style="padding:18px 20px 0"><h3>Émargement <small>${present} demi-journées présentes · cliquez pour pointer</small></h3></div>
          <div class="table-wrap" style="border:0;border-radius:0"><table><thead><tr><th>Stagiaire</th><th>Positionnement</th><th>Émargement (½ j)</th></tr></thead><tbody>
          ${L.map((l) => `<tr><td><div class="who">${lav(l)}<div><b>${esc(l.name)}</b><small>${esc(l.company)}</small></div></div></td>
            <td>${l.pos != null ? `<span class="mono">${l.pos}/100</span>` : '<span class="chip sun">À faire</span>'}</td>
            <td><div class="att">${[...Array(nd)].map((_, k) => { const v = S.att[`${s.id}:${l.id}:${k}`]; return `<button class="${v || ""}" data-att="${s.id}:${l.id}:${k}" title="${k % 2 ? "Après-midi" : "Matin"} J${Math.floor(k / 2) + 1}">${v === "p" ? "P" : v === "a" ? "A" : k % 2 ? "PM" : "AM"}</button>`; }).join("")}</div></td></tr>`).join("")}
          </tbody></table></div></div>
        ${s.status === "À confirmer" ? `<button class="btn accent" data-sact="confirm" data-id="${s.id}">Confirmer la session et prévenir le formateur</button>` : ""}
      </div>`);
  }

  /* ---------- Stagiaires ---------- */
  let lq = "";
  function vStagiaires() {
    const rows = S.learners.filter((l) => !lq || norm(l.name + l.company).includes(norm(lq)));
    return `
    <div class="page-head"><div><span class="kick">Apprenants</span><h1>Stagiaires</h1><p>${S.learners.length} stagiaires · analyse du besoin (ind. 4), positionnement (ind. 8), satisfaction (ind. 30)</p></div>
      <div class="actions"><button class="btn ghost sm" data-act="export-csv">⇩ Exporter CSV</button></div></div>
    <div class="toolbar"><input class="input" id="lq" placeholder="Rechercher un stagiaire ou une entreprise…" value="${esc(lq)}"></div>
    <div class="table-wrap"><table><thead><tr><th>Stagiaire</th><th>Entreprise</th><th>Formation</th><th>Besoin analysé</th><th>Positionnement</th><th>Satisfaction</th></tr></thead><tbody>
    ${rows.map((l) => { const s = learnerSession(l.id); const p = s && prog(s.prog);
      return `<tr ${s ? `data-session="${s.id}" style="cursor:pointer"` : ""}><td><div class="who">${lav(l)}<div><b>${esc(l.name)}</b><small>${esc(l.email)}</small></div></div></td>
      <td>${esc(l.company)}</td><td>${p ? esc(p.title) + `<div class="small muted">${fdate(s.start)}</div>` : "—"}</td>
      <td>${l.need ? '<span class="chip mint">✓ Oui</span>' : '<span class="chip danger">Manquant</span>'}</td>
      <td>${l.pos != null ? `<div class="match"><span class="match-bar"><i style="width:${l.pos}%;background:var(--sky)"></i></span>${l.pos}</div>` : '<span class="chip sun">À faire</span>'}</td>
      <td>${l.sat ? `<span class="mono">★ ${l.sat.toFixed(1)}</span>` : '<span class="muted small">après session</span>'}</td></tr>`; }).join("")}
    </tbody></table></div>`;
  }

  /* ---------- Annonces ---------- */
  let aq = "", aDomain = "Toutes", aTab = "all";
  function vAnnonces(id) {
    const fm = S.role === "fm";
    const me = trainer("t1");
    const doms = ["Toutes", ...new Set(S.missions.map((m) => m.domain))];
    let list = S.missions.filter((m) => (aDomain === "Toutes" || m.domain === aDomain) && (!aq || norm(m.title + m.org + m.city + m.skills.join(" ")).includes(norm(aq))));
    if (!fm && aTab === "mine") list = list.filter((m) => m.mine);
    if (fm) list = list.filter((m) => !m.mine || true).sort((a, b) => match(me, b) - match(me, a));
    else list.sort((a, b) => a.posted - b.posted);
    const mineCount = S.missions.filter((m) => m.mine).length;
    if (id) setTimeout(() => missionDrawer(id), 0);
    return `
    <div class="page-head"><div><span class="kick">${fm ? "Espace formateur · Claire Lemoine" : "Bourse aux missions"}</span><h1>${fm ? "Missions faites pour vous" : "Annonces"}</h1>
      <p>${fm ? "Classées par compatibilité avec votre CV, vos disponibilités et votre zone." : `${S.missions.length} missions ouvertes · ${mineCount} publiées par vous (${lim().ann === Infinity ? "illimité" : mineCount + "/" + lim().ann + " incluses dans votre formule"})`}</p></div>
      <div class="actions">${fm ? '<a class="btn ghost sm" href="#/formateurs/t1">Mon CV</a>' : '<button class="btn sm" data-act="new-mission">✦ Publier une annonce</button>'}</div></div>
    ${fm ? `<div class="lock" style="margin-bottom:18px"><span class="ic">★</span><div style="flex:1"><b>Votre profil a été vu 128 fois ce mois-ci</b><small>Avec Formateur Pro (12 €/mois), recevez les alertes en temps réel et apparaissez en tête des résultats.</small></div><a class="btn sm accent" href="#/abonnement">Découvrir</a></div>` : ""}
    <div class="toolbar">
      <input class="input" id="aq" placeholder="Titre, compétence, ville…" value="${esc(aq)}">
      ${fm ? "" : `<div class="pills" data-filter="atab"><button class="pill ${aTab === "all" ? "on" : ""}" data-v="all">Toutes</button><button class="pill ${aTab === "mine" ? "on" : ""}" data-v="mine">Mes annonces</button></div>`}
      <div class="pills" data-filter="adomain">${doms.map((x) => `<button class="pill ${x === aDomain ? "on" : ""}" data-v="${x}">${x}</button>`).join("")}</div>
    </div>
    <div class="grid g3">${list.map((m) => missionCard(m, fm ? match(me, m) : null)).join("") || '<div class="empty">Aucune annonce ne correspond.</div>'}</div>`;
  }
  function missionCard(m, sc) {
    const applied = S.applied.includes(m.id);
    return `<div class="card mission" data-mission="${m.id}">
      ${m.urgent ? '<span class="chip accent ribbon">● Urgent</span>' : m.mine && S.role !== "fm" ? '<span class="chip plum ribbon">Votre annonce</span>' : ""}
      <span class="org-l">${esc(m.org)} · ${m.posted === 0 ? "aujourd'hui" : "il y a " + m.posted + " j"}</span>
      <h4>${esc(m.title)}</h4>
      <div class="facts"><span>⌖ ${esc(m.city)}</span><span>◷ ${m.days} j</span><span>▦ ${fdate(m.start)}</span><span>⇄ ${m.mode}</span></div>
      <div class="tags">${m.skills.map((s) => `<span class="chip sky">${esc(s)}</span>`).join("")}</div>
      <div class="bottom"><span class="rate">${m.rate} € <small>/ jour HT</small></span>
        ${sc != null ? (applied ? '<span class="chip mint">✓ Candidature envoyée</span>' : `<span class="match"><span class="match-bar"><i style="width:${sc}%"></i></span>${sc}%</span>`) : `<span class="muted small">${m.applicants} candidat${m.applicants > 1 ? "s" : ""}</span>`}</div>
    </div>`;
  }
  function missionDrawer(id) {
    const m = S.missions.find((x) => x.id === id); if (!m) return;
    const fm = S.role === "fm", me = trainer("t1");
    const ranked = S.trainers.map((t) => ({ t, sc: match(t, m) })).sort((a, b) => b.sc - a.sc);
    const applied = S.applied.includes(m.id);
    const sl = S.shortlist[m.id] || [];
    openDrawer(`
      <div class="drawer-head"><div><span class="small muted">${esc(m.org)}</span><h2>${esc(m.title)}</h2></div><button class="x" data-closeall>✕</button></div>
      <div class="drawer-body">
        <div class="kv"><div><small>Lieu</small><b>${esc(m.city)}</b></div><div><small>Modalité</small><b>${m.mode}</b></div><div><small>Durée</small><b>${m.days} jour${m.days > 1 ? "s" : ""}</b></div>
          <div><small>Début</small><b>${fdate(m.start)}</b></div><div><small>Tarif</small><b>${m.rate} € / j</b></div><div><small>Budget total</small><b>${money(m.rate * m.days)}</b></div></div>
        <div class="card"><h3>La mission</h3><p style="margin:0">${esc(m.desc)}</p><div class="tags" style="margin-top:14px">${m.skills.map((s) => `<span class="chip sky">${esc(s)}</span>`).join("")}<span class="chip">${m.domain}</span></div></div>
        ${fm ? `
          <div class="card" style="display:flex;gap:16px;align-items:center">${ring(match(me, m), 70)}<div style="flex:1"><b>Compatibilité avec votre profil</b><div class="small muted">Compétences, domaine, zone géographique et vérification du CV.</div></div></div>
          ${applied ? '<div class="verify-box">✓ Candidature envoyée avec votre CV Kairn. L\'organisme est notifié.</div>' : `<button class="btn accent" data-apply="${m.id}">Postuler avec mon CV Kairn</button>`}`
        : `<div class="card"><h3>Profils recommandés <small>${m.applicants} candidatures reçues</small></h3><div class="todo">
          ${ranked.slice(0, 5).map(({ t, sc }) => `<div class="todo-item" style="cursor:default">${av(t)}<div><b>${esc(t.name)} ${t.verified ? '<span class="chip mint" style="font-size:10px">✓</span>' : ""}</b><small>${esc(t.city)} · ${t.rate} €/j · ★ ${t.rating}</small></div>
            <div style="display:flex;gap:8px;align-items:center"><span class="match">${sc}%</span><a class="btn xs ghost" href="#/formateurs/${t.id}">CV</a><button class="btn xs ${sl.includes(t.id) ? "ghost" : ""}" data-short="${m.id}:${t.id}">${sl.includes(t.id) ? "✓ Retenu" : "Retenir"}</button></div></div>`).join("")}
          </div></div>
          <div class="small muted">Le score combine compétences (55 %), domaine (25 %), localisation (15 %) et CV vérifié (5 %).</div>`}
      </div>`);
  }

  /* ---------- CVthèque ---------- */
  let tq = "", tDomain = "Tous", tVerified = false, tRemote = false, tSort = "rating";
  function vFormateurs(id) {
    if (id) return vCV(id);
    const doms = ["Tous", ...new Set(S.trainers.flatMap((t) => t.domains))];
    let list = S.trainers.filter((t) => (tDomain === "Tous" || t.domains.includes(tDomain)) && (!tVerified || t.verified) && (!tRemote || t.remote)
      && (!tq || norm(t.name + t.title + t.city + t.skills.join(" ")).includes(norm(tq))));
    list.sort((a, b) => tSort === "rate" ? a.rate - b.rate : tSort === "years" ? b.years - a.years : b.rating - a.rating);
    return `
    <div class="page-head"><div><span class="kick">Talents</span><h1>CVthèque formateurs</h1><p>${S.trainers.length} formateurs · ${S.trainers.filter((t) => t.verified).length} CV vérifiés (preuves de l'indicateur 21)</p></div>
      <div class="actions"><button class="btn sm" data-act="new-trainer">+ Créer un profil formateur</button></div></div>
    <div class="toolbar">
      <input class="input" id="tq" placeholder="Nom, compétence, ville…" value="${esc(tq)}">
      <select class="select" id="tsort"><option value="rating" ${tSort === "rating" ? "selected" : ""}>Mieux notés</option><option value="years" ${tSort === "years" ? "selected" : ""}>Plus expérimentés</option><option value="rate" ${tSort === "rate" ? "selected" : ""}>Tarif croissant</option></select>
      <label class="toggle"><input type="checkbox" id="tver" ${tVerified ? "checked" : ""}> CV vérifiés</label>
      <label class="toggle"><input type="checkbox" id="trem" ${tRemote ? "checked" : ""}> Distanciel possible</label>
    </div>
    <div class="toolbar"><div class="pills" data-filter="tdomain">${doms.map((x) => `<button class="pill ${x === tDomain ? "on" : ""}" data-v="${x}">${x}</button>`).join("")}</div></div>
    <div class="grid g3">${list.map((t) => `
      <a class="card trainer" href="#/formateurs/${t.id}" style="text-decoration:none">
        <div class="trainer-top">${av(t, "md")}<div style="flex:1"><b>${esc(t.name)}</b><small>${esc(t.title)}</small></div>${t.verified ? '<span class="chip mint">✓</span>' : ""}</div>
        <p class="small" style="margin:0;color:var(--ink-2)">${esc(t.bio).slice(0, 120)}…</p>
        <div class="tags">${t.skills.slice(0, 4).map((s) => `<span class="chip sky">${esc(s)}</span>`).join("")}</div>
        <div><div class="small muted" style="margin-bottom:5px">Disponibilités · 10 prochaines semaines</div><div class="avail">${t.avail.map((a) => `<i class="${a ? "y" : ""}"></i>`).join("")}</div></div>
        <div class="tmeta"><span>⌖ ${esc(t.city)}${t.remote ? " · distanciel" : ""} · ${t.years} ans</span><span class="mono">★ ${t.rating} · ${t.rate} €/j</span></div>
      </a>`).join("") || '<div class="empty">Aucun formateur ne correspond.</div>'}</div>`;
  }
  function vCV(id) {
    const t = trainer(id); if (!t) return '<div class="empty">Profil introuvable.</div>';
    const wk = (i) => { const x = new Date(TODAY); x.setDate(x.getDate() + i * 7); const o = new Date(x.getFullYear(), 0, 1); return "S" + Math.ceil(((x - o) / 864e5 + o.getDay() + 1) / 7); };
    const sessionsT = S.sessions.filter((s) => s.trainer === t.id);
    const of = S.role === "of";
    return `
    <div class="page-head no-print"><div><a class="link small" href="#/formateurs">← CVthèque</a></div>
      <div class="actions"><button class="btn ghost sm" data-act="print">⎙ Imprimer / PDF</button>${of ? `<button class="btn ghost sm" data-propose="${t.id}">Proposer une mission</button>${t.verified ? "" : `<button class="btn accent sm" data-verify="${t.id}">✓ Vérifier ce CV</button>`}` : ""}</div></div>
    <div class="card cv-head">${av(t, "lg")}<div style="flex:1;position:relative;z-index:1"><h2>${esc(t.name)}</h2><p>${esc(t.title)}</p>
      <div class="tags">${t.verified ? '<span class="chip mint">✓ CV vérifié</span>' : '<span class="chip sun">Vérification en attente</span>'}<span class="chip">⌖ ${esc(t.city)}</span>${t.remote ? '<span class="chip sky">Distanciel</span>' : ""}<span class="chip">${t.years} ans d'expérience</span></div></div>
      <div style="text-align:right;position:relative;z-index:1"><div class="serif" style="font-size:40px;font-weight:700">${t.rate} €</div><small style="color:#b9c9c1">par jour HT</small><div class="mono" style="color:var(--sun);margin-top:6px">★ ${t.rating} · ${t.reviews} avis</div></div></div>
    <div class="spacer"></div>
    <div class="cv">
      <div class="grid" style="align-content:start">
        <div class="card cv-section"><h3>En quelques mots</h3><p style="margin:0;font-size:16px">${esc(t.bio)}</p></div>
        <div class="card cv-section"><h3>Expériences</h3>${t.exp.map((e) => `<div class="xp"><span class="mono">${esc(e[0])}</span><div><b>${esc(e[1])}</b><small>${esc(e[2])}</small></div></div>`).join("")}</div>
        <div class="card cv-section"><h3>Diplômes & formations</h3>${t.edu.map((e) => `<div class="xp"><span class="mono">${esc(e[0])}</span><div><b>${esc(e[1])}</b><small>${esc(e[2])}</small></div></div>`).join("")}</div>
        <div class="card cv-section"><h3>Certifications</h3><div class="tags">${t.certs.map((c) => `<span class="chip plum">◈ ${esc(c)}</span>`).join("") || '<span class="muted">—</span>'}</div></div>
        ${sessionsT.length ? `<div class="card cv-section"><h3>Sessions avec votre organisme</h3><div class="timeline">${sessionsT.map(tlRow).join("")}</div></div>` : ""}
      </div>
      <div class="grid cv-side" style="align-content:start">
        <div class="card"><h3>Infos</h3>
          <div class="row"><span>Domaines</span><b>${t.domains.join(", ")}</b></div>
          <div class="row"><span>N° déclaration (NDA)</span><b class="mono small">${t.nda || "—"}</b></div>
          <div class="row"><span>Langues</span><b>${t.langs.join(", ")}</b></div>
          <div class="row"><span>Note moyenne</span><b>★ ${t.rating} (${t.reviews})</b></div></div>
        <div class="card"><h3>Compétences</h3><div class="tags">${t.skills.map((s) => `<span class="chip sky">${esc(s)}</span>`).join("")}</div></div>
        <div class="card"><h3>Disponibilités</h3><div class="heat">${t.avail.map((a, i) => `<div class="${a ? "y" : ""}" title="${wk(i)}">${wk(i)}</div>`).join("")}</div><div class="small muted" style="margin-top:8px">Vert = disponible au moins 2 jours</div></div>
        <div class="verify-box"><b>Qualiopi · indicateur 21</b><br>${t.verified ? "Ce CV et ses justificatifs sont rattachés automatiquement comme preuve de compétence de l'intervenant." : "Une fois vérifié, ce CV sera rattaché comme preuve de compétence de l'intervenant."}</div>
      </div>
    </div>`;
  }

  /* ---------- Qualiopi ---------- */
  let qFilter = "all";
  const openCrit = new Set();
  function vQualiopi() {
    const q = qScore();
    const left = Math.ceil((AUDIT_DATE - TODAY) / 864e5);
    if (!openCrit.size) { const f = K.QUALIOPI.find((c) => critScore(c) !== null && critScore(c) < 100); if (f) openCrit.add(f.c); }
    const scores = K.QUALIOPI.map((c) => critScore(c) ?? 100);
    const locked = !lim().sim;
    return `
    <div class="page-head"><div><span class="kick">Référentiel National Qualité · 7 critères · 32 indicateurs</span><h1>Contrôle Qualiopi</h1><p>Statuts et preuves à jour en continu. Les indicateurs marqués <span class="auto-tag">AUTO</span> sont alimentés par la plateforme.</p></div>
      <div class="actions"><button class="btn ghost sm" data-act="print-q">⎙ Rapport pour l'auditeur</button><button class="btn ${locked ? "ghost" : "accent"} sm" data-act="sim">${locked ? "🔒 " : "▶ "}Simulateur d'audit</button></div></div>
    <div class="card q-hero">${ring(q.pct, 130, "#f4b42a", "rgba(255,255,255,.12)")}
      <div><h2>${q.pct >= 90 ? "Vous êtes prêts pour l'audit." : `Prêt à ${q.pct} % pour votre audit de surveillance.`}</h2>
        <p>${q.ko ? `${q.ko} non-conformité${q.ko > 1 ? "s" : ""} majeure${q.ko > 1 ? "s" : ""} à lever en priorité. ` : ""}${q.todo} indicateur${q.todo > 1 ? "s" : ""} à compléter. ${q.na} indicateurs non applicables à votre activité.</p>
        <div class="q-stats"><span class="chip mint">● ${q.ok} conforme${q.ok > 1 ? "s" : ""}</span><span class="chip sun">● ${q.todo} à compléter</span><span class="chip danger">● ${q.ko} non conforme${q.ko > 1 ? "s" : ""}</span><span class="chip">● ${q.na} non applicables</span></div></div>
      <div class="q-countdown"><b>J-${left}</b><small>Audit de surveillance<br>${AUDIT_DATE.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" })}</small></div></div>
    <div class="spacer"></div>
    <div class="card radar-card">${radar(scores)}
      <div class="grid" style="gap:8px">${K.QUALIOPI.map((c, i) => { const sc = critScore(c); return `
        <button class="todo-item" data-jump="${c.c}"><span class="todo-ic" style="background:${sc === null ? "var(--paper-2)" : sc >= 90 ? "var(--mint-soft)" : sc >= 60 ? "var(--sun-soft)" : "var(--danger-soft)"}">${c.c}</span>
          <div><b>${esc(c.title)}</b><small>${c.ind.length} indicateurs</small></div><span class="mono">${sc === null ? "N/A" : sc + "%"}</span></button>`; }).join("")}</div></div>
    <div class="spacer"></div>
    <div class="toolbar"><div class="pills" data-filter="qfilter">${[["all", "Tous"], ["todo", "À traiter"], ["ok", "Conformes"], ["na", "Non applicables"]].map(([v, l]) => `<button class="pill ${qFilter === v ? "on" : ""}" data-v="${v}">${l}</button>`).join("")}</div>
      <button class="link small" data-act="expand">Tout déplier</button></div>
    <div class="grid" id="crits">${K.QUALIOPI.map(critBlock).join("")}</div>`;
  }
  function radar(scores) {
    const cx = 150, cy = 150, R = 110, n = scores.length;
    const pt = (i, r) => { const a = -Math.PI / 2 + (i * 2 * Math.PI) / n; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
    const grid = [25, 50, 75, 100].map((p) => `<polygon points="${scores.map((_, i) => pt(i, (R * p) / 100).join(",")).join(" ")}" fill="none" stroke="#e2dacb" stroke-width="1"/>`).join("");
    const axes = scores.map((_, i) => `<line x1="${cx}" y1="${cy}" x2="${pt(i, R)[0]}" y2="${pt(i, R)[1]}" stroke="#e2dacb"/>`).join("");
    const poly = scores.map((s, i) => pt(i, (R * s) / 100).join(",")).join(" ");
    const labels = scores.map((s, i) => { const [x, y] = pt(i, R + 22); return `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="middle" font-family="JetBrains Mono" font-size="12" font-weight="600" fill="#10261f">C${i + 1}</text>`; }).join("");
    const dots = scores.map((s, i) => { const [x, y] = pt(i, (R * s) / 100); return `<circle cx="${x}" cy="${y}" r="4.5" fill="${s >= 90 ? "#22a77a" : s >= 60 ? "#f4b42a" : "#d6453d"}" stroke="#fff" stroke-width="2"/>`; }).join("");
    return `<svg viewBox="0 0 300 300" style="width:100%;max-width:300px">${grid}${axes}<polygon points="${poly}" fill="rgba(255,106,61,.18)" stroke="#ff6a3d" stroke-width="2.5" stroke-linejoin="round"/>${dots}${labels}</svg>`;
  }
  function critBlock(c) {
    const sc = critScore(c);
    const inds = c.ind.filter(([n]) => { const s = S.ind[n].s; return qFilter === "all" || (qFilter === "todo" ? s === "todo" || s === "ko" : s === qFilter); });
    if (!inds.length) return "";
    const open = openCrit.has(c.c) || qFilter !== "all";
    const col = sc === null ? "var(--paper-2)" : sc >= 90 ? "var(--mint-soft)" : sc >= 60 ? "var(--sun-soft)" : "var(--danger-soft)";
    return `<div class="crit-block ${open ? "open" : ""}" id="crit-${c.c}">
      <button class="crit-head" data-crit="${c.c}"><span class="crit-n" style="background:${col}">${c.c}</span><div><b>${esc(c.title)}</b><small>${esc(c.long)}</small></div>
        <div class="ring-mini"><div class="meter-bar"><i style="width:${sc ?? 0}%;background:${sc === null ? "var(--line)" : sc >= 90 ? "var(--mint)" : sc >= 60 ? "var(--sun)" : "var(--danger)"}"></i></div><small class="mono muted">${sc === null ? "non applicable" : sc + " % conforme"}</small></div><span class="chev">▶</span></button>
      <div class="crit-body">${inds.map(([n, title, hint]) => { const i = S.ind[n];
        return `<div class="ind ${i.s === "na" ? "na" : ""}"><span class="ind-n">${String(n).padStart(2, "0")}</span>
          <div><b>${esc(title)}${i.auto ? '<span class="auto-tag">AUTO</span>' : ""}</b><div class="hint">Preuves attendues : ${esc(hint)}</div>
            ${i.note && i.s !== "ok" && i.s !== "na" ? `<span class="note ${i.s === "ko" ? "ko" : ""}">${i.s === "ko" ? "⚠" : "◔"} ${esc(i.note)}</span>` : ""}
            ${i.s !== "na" ? `<div class="ev">${i.ev.map((e) => `<span class="file">${esc(e)}</span>`).join("")}<button class="add" data-addev="${n}">+ Ajouter une preuve</button></div>` : i.note ? `<div class="hint">${esc(i.note)}</div>` : ""}</div>
          <select class="st-select st-${i.s}" data-status="${n}">${Object.entries(ST).map(([k, v]) => `<option value="${k}" ${k === i.s ? "selected" : ""}>${v[1]}</option>`).join("")}</select></div>`; }).join("")}</div></div>`;
  }

  function auditSim() {
    const pool = K.QUALIOPI.flatMap((c) => c.ind.map(([n, t, h]) => ({ n, t, h, c: c.c }))).filter((x) => S.ind[x.n].s !== "na");
    const qs = pool.sort(() => Math.random() - 0.5).slice(0, 5);
    const res = [];
    const PROMPTS = ["Quelles preuves pouvez-vous me présenter ?", "Montrez-moi un exemple récent.", "Comment l'organisez-vous concrètement ?", "Qu'avez-vous mis en place depuis le dernier audit ?", "Où est-ce tracé dans vos documents ?"];
    const step = (k) => {
      if (k === qs.length) return finish();
      const q = qs[k], i = S.ind[q.n];
      openModal("Simulateur d'audit", `
        <div class="sim-progress">${qs.map((_, j) => `<i class="${j < k ? (res[j] === "good" ? "good" : res[j] === "bad" ? "bad" : "done") : ""}"></i>`).join("")}</div>
        <div class="auditor"><div class="av" style="background:var(--ink)">AU</div><span>L'auditeur · question ${k + 1}/${qs.length} · critère ${q.c}, indicateur ${q.n}</span></div>
        <div class="sim-q">« Parlons de l'indicateur ${q.n} : ${q.t.charAt(0).toLowerCase() + q.t.slice(1)}. ${PROMPTS[k % PROMPTS.length]} »</div>
        <div class="small muted">Attendu : ${esc(q.h)}</div>
        <div class="ev">${i.ev.length ? i.ev.map((e) => `<span class="file">${esc(e)}</span>`).join("") : '<span class="muted small">Aucune preuve dans votre coffre.</span>'}</div>
        <div id="sim-v"></div>
        <div class="modal-foot" id="sim-foot"><button class="btn ghost" id="sim-none">Je n'ai pas de preuve</button><button class="btn accent" id="sim-show" ${i.ev.length ? "" : "disabled style='opacity:.4'"}>Présenter les preuves</button></div>`, "Entraînement");
      const verdict = (v, msg) => { res[k] = v; $("#sim-v").innerHTML = `<div class="sim-verdict ${v}">${msg}</div>`;
        $("#sim-foot").innerHTML = `<button class="btn" id="sim-next">${k + 1 === qs.length ? "Voir le bilan" : "Question suivante →"}</button>`; $("#sim-next").onclick = () => step(k + 1); };
      $("#sim-none").onclick = () => verdict("bad", "<b>Non-conformité majeure.</b> Sans preuve, l'auditeur ne peut valider l'indicateur. Un plan d'action vous sera demandé sous 3 mois.");
      $("#sim-show").onclick = () => i.s === "ok" ? verdict("good", "<b>Conforme.</b> Les preuves sont pertinentes et datées. L'auditeur passe à la suite.")
        : verdict("mid", `<b>Non-conformité mineure probable.</b> ${esc(i.note || "Les preuves sont partielles.")}`);
    };
    const finish = () => {
      const g = res.filter((r) => r === "good").length, b = res.filter((r) => r === "bad").length;
      openModal("Bilan de l'audit blanc", `
        <div style="display:flex;gap:20px;align-items:center">${ring(Math.round((g / qs.length) * 100), 110, g === qs.length ? "#22a77a" : "#f4b42a")}<div><div class="serif" style="font-size:26px;font-weight:700">${g === qs.length ? "Sans faute !" : b ? "Des points à sécuriser" : "Presque prêt"}</div><div class="muted">${g} conformes · ${qs.length - g - b} mineures · ${b} majeures</div></div></div>
        <div class="todo">${qs.map((q, j) => `<a class="todo-item" href="#/qualiopi" data-close><span class="todo-ic chip ${res[j] === "good" ? "mint" : res[j] === "bad" ? "danger" : "sun"}" style="justify-content:center;padding:0;border-radius:10px">${q.n}</span><div><b>${esc(q.t)}</b><small>${res[j] === "good" ? "Conforme" : res[j] === "bad" ? "Non-conformité majeure" : "Non-conformité mineure"}</small></div></a>`).join("")}</div>
        <div class="modal-foot"><button class="btn ghost" data-close>Fermer</button><button class="btn accent" id="sim-again">Nouvel audit blanc</button></div>`, "Résultat");
      animateRings(); $("#sim-again").onclick = auditSim;
    };
    step(0);
  }

  /* ---------- Abonnement ---------- */
  function vAbonnement() {
    if (S.role === "fm") return vAbonnementFm();
    const p = plan(), L = lim();
    const mine = S.missions.filter((m) => m.mine).length;
    const pr = (m) => m === null ? "Sur devis" : S.period === "y" ? `${Math.round((m * 10) / 12)} € <small>/ mois, facturé ${m * 10} €/an</small>` : `${m} € <small>/ mois HT</small>`;
    const meter = (lab, v, max, unit = "") => { const pct = max === Infinity ? 8 : Math.min(100, (v / max) * 100);
      return `<div class="meter"><div class="meter-top">${lab}<span>${v}${unit} / ${max === Infinity ? "∞" : max + unit}</span></div><div class="meter-bar"><i class="${pct >= 85 ? "hot" : ""}" style="width:${pct}%"></i></div></div>`; };
    const rank = ["solo", "essentiel", "pro", "reseau"];
    return `
    <div class="page-head"><div><span class="kick">Compte</span><h1>Abonnement</h1><p>Formule actuelle : <b>${p.name}</b>${S.trial ? " (essai gratuit, 30 jours restants)" : ""} · ${S.period === "y" ? "facturation annuelle" : "facturation mensuelle"}</p></div>
      <div class="actions"><div class="pills" data-filter="period"><button class="pill ${S.period === "m" ? "on" : ""}" data-v="m">Mensuel</button><button class="pill ${S.period === "y" ? "on" : ""}" data-v="y">Annuel · 2 mois offerts</button></div></div></div>
    <div class="grid g2">
      <div class="card"><h3>Votre consommation <small>période en cours</small></h3><div class="grid" style="gap:14px">
        ${meter("Stagiaires accueillis (12 mois)", 212, L.learners)}
        ${meter("Utilisateurs", Math.min(3, L.users), L.users)}
        ${meter("Annonces actives", mine, L.ann)}
        ${meter("Contacts CVthèque ce mois", 11, L.contacts)}
        ${meter("Coffre de preuves", 1.8, L.storage, " Go")}</div></div>
      <div class="grid" style="align-content:start">
        ${S.plan === "essentiel" || S.plan === "solo" ? `<div class="lock"><span class="ic">◇</span><div style="flex:1"><b>Vous approchez des limites de ${p.name}</b><small>Annonces au maximum, 73 % du quota de contacts utilisé. Pro lève toutes les limites et ajoute le simulateur d'audit.</small></div><button class="btn accent sm" data-plan="pro">Passer à Pro</button></div>` : ""}
        <div class="card"><h3>Factures</h3><div class="table-wrap" style="border:0"><table><tbody>
          ${["déc. 2026", "nov. 2026", "oct. 2026", "sept. 2026"].map((m, i) => `<tr><td class="mono small">KRN-2026-${String(48 - i).padStart(4, "0")}</td><td>${m}</td><td><b>${S.plan === "reseau" ? "—" : money(p.m * 1.2)}</b> <small class="muted">TTC</small></td><td><span class="chip mint">Payée</span></td><td><button class="link small" data-act="invoice">PDF</button></td></tr>`).join("")}
        </tbody></table></div></div>
      </div>
    </div>
    <div class="spacer"></div>
    <h3 class="serif" style="font-size:24px;margin:10px 0 14px">Changer de formule</h3>
    <div class="plan-cards">${K.PLANS.of.map((x) => `
      <div class="plan ${x.id === S.plan ? "current" : ""}">${x.featured ? '<span class="chip accent" style="align-self:flex-start">Le plus choisi</span>' : ""}<h4>${x.name}</h4><div class="small muted">${x.for}</div>
        <div class="price-l">${pr(x.m)}</div>
        <ul>${x.feats.map((f) => `<li>${f}</li>`).join("")}${(x.off || []).map((f) => `<li class="off">${f}</li>`).join("")}</ul>
        ${x.id === S.plan ? '<button class="btn ghost sm" disabled>Formule actuelle</button>' : x.m === null ? '<button class="btn ghost sm" data-act="contact">Être rappelé</button>' : `<button class="btn ${rank.indexOf(x.id) > rank.indexOf(S.plan) ? "" : "ghost"} sm" data-plan="${x.id}">${rank.indexOf(x.id) > rank.indexOf(S.plan) ? "Passer à " : "Revenir à "}${x.name}</button>`}</div>`).join("")}</div>
    <div class="spacer"></div>
    <h3 class="serif" style="font-size:24px;margin:10px 0 14px">Options à la carte</h3>
    <div class="grid g4">${K.PLANS.addons.map((a, i) => `<div class="card"><b>${a.name}</b><div class="small muted" style="margin:4px 0 12px">${a.desc}</div><div style="display:flex;justify-content:space-between;align-items:center"><span class="rate" style="font-size:20px">${a.price} <small>${a.unit}</small></span><button class="btn xs" data-addon="${i}">Ajouter</button></div></div>`).join("")}</div>
    <div class="spacer"></div>
    <div class="card" style="display:flex;gap:16px;align-items:center;flex-wrap:wrap"><div style="flex:1"><b>Vous êtes formateur indépendant ?</b><div class="small muted">Profil gratuit, ou Formateur Pro à 12 €/mois : candidatures illimitées, alertes instantanées, badge vérifié inclus.</div></div><button class="btn ghost sm" data-role-go="fm">Voir l'espace formateur</button></div>`;
  }

  function vAbonnementFm() {
    const cur = S.fmPlan || "libre";
    return `
    <div class="page-head"><div><span class="kick">Espace formateur · Claire Lemoine</span><h1>Mon abonnement</h1><p>Formule actuelle : <b>${K.PLANS.fm.find((x) => x.id === cur).name}</b></p></div></div>
    <div class="grid g3">
      <div class="card kpi" style="--kc:var(--sky-soft)"><div class="lab">Vues du profil · 30 j</div><div class="val">128</div><div class="delta up">▲ 34 %</div></div>
      <div class="card kpi" style="--kc:var(--accent-soft)"><div class="lab">Candidatures ce mois</div><div class="val">${S.applied.length + 3}${cur === "libre" ? " / 5" : ""}</div><div class="delta ${cur === "libre" ? "down" : "up"}">${cur === "libre" ? "Quota gratuit" : "Illimitées"}</div></div>
      <div class="card kpi" style="--kc:var(--mint-soft)"><div class="lab">Missions compatibles ≥ 70 %</div><div class="val">${S.missions.filter((m) => match(trainer("t1"), m) >= 70).length}</div><div class="delta up">alertes ${cur === "libre" ? "quotidiennes" : "instantanées"}</div></div>
    </div>
    <div class="spacer"></div>
    <div class="plan-cards" style="grid-template-columns:repeat(3,1fr)">${K.PLANS.fm.map((x) => `
      <div class="plan ${x.id === cur ? "current" : ""}">${x.featured ? '<span class="chip accent" style="align-self:flex-start">Recommandé</span>' : ""}<h4>${x.name}</h4><div class="small muted">${x.for}</div>
        <div class="price-l">${x.m} € <small>/ mois HT</small></div>
        <ul>${x.feats.map((f) => `<li>${f}</li>`).join("")}${(x.off || []).map((f) => `<li class="off">${f}</li>`).join("")}</ul>
        ${x.id === cur ? '<button class="btn ghost sm" disabled>Formule actuelle</button>' : `<button class="btn sm" data-fmplan="${x.id}">Choisir ${x.name}</button>`}</div>`).join("")}</div>`;
  }

  /* =========================================================
     Modales de création
     ========================================================= */
  function formModal(title, fields, onSubmit, sub) {
    openModal(title, `<form id="mform" class="grid" style="gap:14px">${fields}<div class="modal-foot"><button type="button" class="btn ghost" data-close>Annuler</button><button class="btn accent">Enregistrer</button></div></form>`, sub);
    $("#mform").onsubmit = (e) => { e.preventDefault(); const fd = Object.fromEntries(new FormData(e.target)); if (onSubmit(fd) !== false) { closeModal(); } };
  }
  const F = (name, label, attrs = "", type = "text") => `<div class="field"><label>${label}</label><input class="input" name="${name}" type="${type}" ${attrs}></div>`;
  const SEL = (name, label, opts) => `<div class="field"><label>${label}</label><select class="select" name="${name}">${opts.map((o) => Array.isArray(o) ? `<option value="${o[0]}">${esc(o[1])}</option>` : `<option>${esc(o)}</option>`).join("")}</select></div>`;
  const DOMAINS = ["Bureautique", "Management", "Sécurité", "Numérique", "Gestion", "Langues", "Commercial", "Data", "Qualité", "Pédagogie"];

  function newMission() {
    const mine = S.missions.filter((m) => m.mine).length;
    if (mine >= lim().ann) return upsell("plus d'annonces", `Votre formule <b>${plan().name}</b> inclut ${lim().ann} annonce${lim().ann > 1 ? "s" : ""} active${lim().ann > 1 ? "s" : ""} et vous en avez ${mine}. Passez à Pro pour publier sans limite, ou achetez une annonce sponsorisée à l'unité (29 €).`);
    formModal("Publier une annonce", `
      ${F("title", "Intitulé de la mission", 'required placeholder="Ex. Formateur·rice Excel avancé"')}
      <div class="field-row">${SEL("domain", "Domaine", DOMAINS)}${SEL("mode", "Modalité", ["Présentiel", "Distanciel", "Hybride"])}</div>
      <div class="field-row">${F("city", "Ville", 'required value="Lyon"')}${F("start", "Date de début", 'required value="2027-02-01"', "date")}</div>
      <div class="field-row">${F("days", "Durée (jours)", 'required min="1" value="2"', "number")}${F("rate", "Tarif journalier HT (€)", 'required min="100" value="550"', "number")}</div>
      ${F("skills", "Compétences attendues (séparées par des virgules)", 'placeholder="Excel avancé, Power Query"')}
      <div class="field"><label>Description</label><textarea class="input" name="desc" rows="3" placeholder="Public, contexte, attentes…"></textarea></div>`,
      (f) => { const m = { id: uid("m"), title: f.title, org: "Atelier Formation", city: f.city, mode: f.mode, days: +f.days, rate: +f.rate, start: f.start, domain: f.domain,
        skills: f.skills ? f.skills.split(",").map((s) => s.trim()).filter(Boolean) : [f.domain], applicants: 0, urgent: false, posted: 0, mine: true, desc: f.desc || "—" };
        S.missions.unshift(m); save(); aTab = "mine"; location.hash = "#/annonces/" + m.id; toast(`Annonce publiée · <b>${S.trainers.filter((t) => match(t, m) >= 60).length} formateurs</b> compatibles notifiés`); }, "Bourse aux missions");
  }
  function newSession() {
    formModal("Nouvelle session", `
      ${SEL("prog", "Formation", S.programs.map((p) => [p.id, p.title]))}
      ${SEL("trainer", "Formateur", S.trainers.map((t) => [t.id, t.name + (t.verified ? " ✓" : " (CV non vérifié)")]))}
      <div class="field-row">${F("start", "Début", 'required value="2027-02-08"', "date")}${F("end", "Fin", 'required value="2027-02-09"', "date")}</div>
      <div class="field-row">${F("place", "Lieu", 'required value="Classe virtuelle"')}${F("seats", "Places", 'required min="1" value="10"', "number")}</div>
      ${SEL("funder", "Financement", ["OPCO Atlas", "OPCO EP", "CPF", "France Travail", "Intra-entreprise", "Plan de développement"])}`,
      (f) => { if (f.end < f.start) { toast("La date de fin doit suivre la date de début"); return false; }
        const s = { id: uid("s"), prog: f.prog, trainer: f.trainer, start: f.start, end: f.end, place: f.place, status: "Ouverte", seats: +f.seats, learners: [], funder: f.funder };
        S.sessions.push(s); save(); location.hash = "#/sessions/" + s.id; toast("Session créée et ouverte aux inscriptions"); }, "Planning");
  }
  function newProgram() {
    formModal("Nouvelle formation", `
      ${F("title", "Intitulé", 'required placeholder="Ex. Excel — Tableaux de bord"')}
      <div class="field-row">${SEL("domain", "Domaine", DOMAINS)}${SEL("mode", "Modalité", ["Présentiel", "Distanciel", "Hybride", "Présentiel / Distanciel"])}</div>
      <div class="field-row">${F("hours", "Durée (heures)", 'required min="1" value="14"', "number")}${F("price", "Prix HT / personne (€)", 'required min="0" value="790"', "number")}</div>
      <div class="field"><label>Objectifs opérationnels (un par ligne) — indicateur 5</label><textarea class="input" name="obj" rows="3" required placeholder="Être capable de…"></textarea></div>`,
      (f) => { const p = { id: uid("p"), code: f.domain.slice(0, 3).toUpperCase() + "-" + Math.random().toString(36).slice(2, 5).toUpperCase(), title: f.title, domain: f.domain, hours: +f.hours, price: +f.price, mode: f.mode, sat: 0, obj: f.obj.split("\n").map((x) => x.trim()).filter(Boolean) };
        S.programs.push(p); addEvidence(5, "Fiche programme " + p.code, true); fDomain = "Tous"; render(); toast(`Formation créée · fiche ajoutée aux preuves de l'<b>indicateur 5</b>`); }, "Catalogue");
  }
  function newTrainer() {
    formModal("Créer un profil formateur", `
      <div class="field-row">${F("name", "Nom complet", "required")}${F("city", "Ville", "required")}</div>
      ${F("title", "Titre du profil", 'required placeholder="Ex. Formatrice RH & droit social"')}
      <div class="field-row">${SEL("domain", "Domaine principal", DOMAINS)}${F("years", "Années d'expérience", 'required min="0" value="5"', "number")}</div>
      <div class="field-row">${F("rate", "Tarif journalier HT (€)", 'required min="100" value="500"', "number")}${F("nda", "N° de déclaration d'activité (facultatif)")}</div>
      ${F("skills", "Compétences (séparées par des virgules)", "required")}
      <div class="field"><label>Présentation</label><textarea class="input" name="bio" rows="3" required></textarea></div>
      <label class="toggle"><input type="checkbox" name="remote" checked> J'interviens aussi à distance</label>`,
      (f) => { const t = { id: uid("t"), name: f.name, title: f.title, city: f.city, remote: !!f.remote, years: +f.years, rate: +f.rate, rating: 5, reviews: 0, verified: false, nda: f.nda,
        domains: [f.domain], skills: f.skills.split(",").map((s) => s.trim()).filter(Boolean), bio: f.bio, exp: [["Aujourd'hui", f.title, "Profil créé sur Kairn"]], edu: [], certs: [], langs: ["Français"], avail: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1] };
        S.trainers.push(t); save(); location.hash = "#/formateurs/" + t.id; toast("Profil créé · visible dans la CVthèque"); }, "CVthèque");
  }
  function verifyCV(id) {
    const t = trainer(id);
    const checks = ["Diplômes et titres justifiés", "Attestations d'expérience ou références clients", "Numéro de déclaration d'activité (NDA) ou contrat de travail", "Attestation URSSAF de vigilance (sous-traitant)"];
    openModal(`Vérifier le CV de ${esc(t.name)}`, `
      <p class="muted" style="margin:0">Cochez les justificatifs contrôlés. La vérification sera horodatée et rattachée à l'indicateur 21.</p>
      <div class="grid" style="gap:10px">${checks.map((c, i) => `<label class="toggle card" style="padding:12px 14px"><input type="checkbox" class="vchk"> ${c}</label>`).join("")}</div>
      <div class="modal-foot"><button class="btn ghost" data-close>Annuler</button><button class="btn accent" id="vok" disabled style="opacity:.4">Valider la vérification</button></div>`, "Indicateur 21");
    $$(".vchk").forEach((c) => c.onchange = () => { const all = $$(".vchk").every((x) => x.checked); $("#vok").disabled = !all; $("#vok").style.opacity = all ? 1 : .4; });
    $("#vok").onclick = () => { t.verified = true; addEvidence(21, "CV vérifié — " + t.name, true); closeModal(); render(); toast(`CV de ${esc(t.name)} vérifié · preuve ajoutée à l'<b>indicateur 21</b>`); };
  }
  function proposeMission(tid) {
    const t = trainer(tid), mine = S.missions.filter((m) => m.mine);
    openModal(`Proposer une mission à ${esc(t.name)}`, `
      <div class="todo">${mine.map((m) => `<button class="todo-item" data-prop="${m.id}"><span class="match">${match(t, m)}%</span><div><b>${esc(m.title)}</b><small>${fdate(m.start)} · ${m.days} j · ${m.rate} €/j</small></div><span>→</span></button>`).join("")}</div>
      <div class="modal-foot"><button class="btn ghost" data-close>Annuler</button><button class="btn" data-act="new-mission" data-close>Nouvelle annonce</button></div>`, "Mise en relation");
    $$("[data-prop]").forEach((b) => b.onclick = () => { closeModal(); toast(`Proposition envoyée à <b>${esc(t.name)}</b>`); });
  }
  function addEvModal(n) {
    formModal(`Ajouter une preuve · indicateur ${n}`, `
      ${F("label", "Nom du document", 'required placeholder="Ex. Note de veille pédagogique 12/2026.pdf"')}
      <div class="field"><label>Fichier</label><input class="input" type="file" name="file"></div>
      <div class="small muted">Les fichiers restent sur votre appareil dans cette démo.</div>`,
      (f) => { const label = f.label || (f.file && f.file.name) || "Document"; addEvidence(n, label); render(); }, "Coffre de preuves");
  }

  /* =========================================================
     Palette de commandes (Ctrl K)
     ========================================================= */
  let cmdSel = 0, cmdItems = [];
  function cmdIndex() {
    return [
      ...[["Tableau de bord", "#/tableau"], ["Formations", "#/formations"], ["Sessions", "#/sessions"], ["Stagiaires", "#/stagiaires"], ["Annonces", "#/annonces"], ["CVthèque", "#/formateurs"], ["Contrôle Qualiopi", "#/qualiopi"], ["Abonnement", "#/abonnement"]].map(([l, h]) => ({ k: "Page", l, h })),
      { k: "Action", l: "Publier une annonce", a: newMission }, { k: "Action", l: "Nouvelle session", a: newSession }, { k: "Action", l: "Lancer un audit blanc", a: () => (lim().sim ? auditSim() : upsell("le simulateur d'audit", "Le simulateur d'audit est inclus dans la formule Pro.")) },
      ...S.trainers.map((t) => ({ k: "Formateur", l: t.name + " — " + t.title, h: "#/formateurs/" + t.id })),
      ...S.sessions.map((s) => ({ k: "Session", l: prog(s.prog).title + " · " + fdate(s.start), h: "#/sessions/" + s.id })),
      ...S.missions.map((m) => ({ k: "Annonce", l: m.title + " · " + m.city, h: "#/annonces/" + m.id })),
      ...K.QUALIOPI.flatMap((c) => c.ind.map(([n, t]) => ({ k: "Ind. " + n, l: t, h: "#/qualiopi", crit: c.c })))
    ];
  }
  function openCmd() { $("#cmd").classList.add("on"); $("#cmd-input").value = ""; cmdSel = 0; drawCmd(); setTimeout(() => $("#cmd-input").focus(), 20); }
  function closeCmd() { $("#cmd").classList.remove("on"); }
  function drawCmd() {
    const q = norm($("#cmd-input").value.trim());
    cmdItems = cmdIndex().filter((x) => !q || norm(x.k + " " + x.l).includes(q)).slice(0, 12);
    cmdSel = Math.min(cmdSel, Math.max(cmdItems.length - 1, 0));
    $("#cmd-list").innerHTML = cmdItems.map((x, i) => `<div class="cmd-item ${i === cmdSel ? "sel" : ""}" data-ci="${i}"><span class="k">${x.k}</span>${esc(x.l)}</div>`).join("") || '<div class="cmd-empty">Aucun résultat</div>';
  }
  function runCmd(i) { const x = cmdItems[i]; if (!x) return; closeCmd(); if (x.crit) openCrit.add(x.crit); if (x.a) x.a(); else location.hash = x.h; }
  $("#cmd-input").addEventListener("input", () => { cmdSel = 0; drawCmd(); });
  $("#cmd-input").addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") { cmdSel = Math.min(cmdSel + 1, cmdItems.length - 1); drawCmd(); e.preventDefault(); }
    else if (e.key === "ArrowUp") { cmdSel = Math.max(cmdSel - 1, 0); drawCmd(); e.preventDefault(); }
    else if (e.key === "Enter") runCmd(cmdSel);
  });
  $("#cmd-list").addEventListener("click", (e) => { const it = e.target.closest("[data-ci]"); if (it) runCmd(+it.dataset.ci); });
  $("#cmd").addEventListener("click", (e) => { if (e.target.id === "cmd") closeCmd(); });
  $("#open-cmd").onclick = openCmd;
  document.addEventListener("keydown", (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); openCmd(); } });

  /* =========================================================
     Routeur & événements
     ========================================================= */
  const ROUTES = { tableau: vTableau, formations: vFormations, sessions: vSessions, stagiaires: vStagiaires, annonces: vAnnonces, formateurs: vFormateurs, qualiopi: vQualiopi, abonnement: vAbonnement };
  function route() { const [, r = "tableau", p] = location.hash.split("/"); return { r: ROUTES[r] ? r : "tableau", p }; }
  function render() {
    const { r, p } = route();
    $("#view").innerHTML = ROUTES[r](p);
    $("#view").style.animation = "none"; void $("#view").offsetWidth; $("#view").style.animation = "";
    $$("#side-nav a").forEach((a) => a.classList.toggle("active", a.dataset.r === r));
    document.title = "Kairn — " + ($(`#side-nav a[data-r="${r}"]`)?.childNodes[1]?.textContent.trim() || "");
    updateBadges(); animateRings(); bindInputs();
  }
  addEventListener("hashchange", () => { $("#drawer").classList.remove("on"); $("#modal").innerHTML = ""; overlay.classList.remove("on"); $("#side").classList.remove("on"); render(); scrollTo(0, 0); });

  function bindInputs() {
    const live = (id, set) => { const el = $("#" + id); if (!el) return; el.oninput = () => { set(el.value); const pos = el.selectionStart; render(); const n = $("#" + id); n.focus(); n.setSelectionRange(pos, pos); }; };
    live("lq", (v) => (lq = v)); live("aq", (v) => (aq = v)); live("tq", (v) => (tq = v));
    const ts = $("#tsort"); if (ts) ts.onchange = () => { tSort = ts.value; render(); };
    const tv = $("#tver"); if (tv) tv.onchange = () => { tVerified = tv.checked; render(); };
    const tr = $("#trem"); if (tr) tr.onchange = () => { tRemote = tr.checked; render(); };
  }

  document.addEventListener("change", (e) => {
    const st = e.target.closest("[data-status]");
    if (st) { const n = st.dataset.status; S.ind[n].s = st.value; save(); render(); toast(`Indicateur ${n} · ${ST[st.value][1]}`); }
  });

  document.addEventListener("click", (e) => {
    const t = e.target;
    const c = (sel) => t.closest(sel);
    let el;
    if (c("[data-closeall]")) return closeAll();
    if ((el = c("[data-filter] .pill"))) {
      const f = el.parentElement.dataset.filter, v = el.dataset.v;
      ({ fdomain: () => (fDomain = v), sfilter: () => (sFilter = v), adomain: () => (aDomain = v), atab: () => (aTab = v), tdomain: () => (tDomain = v), qfilter: () => (qFilter = v), period: () => { S.period = v; save(); } })[f]();
      return render();
    }
    if ((el = c("[data-session]")) && !c("#drawer")) return sessionDrawer(el.dataset.session);
    if ((el = c("[data-mission]"))) return missionDrawer(el.dataset.mission);
    if ((el = c("[data-att]"))) { const k = el.dataset.att; S.att[k] = S.att[k] === "p" ? "a" : S.att[k] === "a" ? undefined : "p"; if (!S.att[k]) delete S.att[k]; save(); return sessionDrawer(k.split(":")[0]); }
    if ((el = c("[data-sact]"))) {
      const s = S.sessions.find((x) => x.id === el.dataset.id), a = el.dataset.sact, p = prog(s.prog);
      S.sent[s.id] = S.sent[s.id] || {};
      if (a === "confirm") { s.status = "Confirmée"; save(); render(); sessionDrawer(s.id); return toast(`Session confirmée · ${esc(trainer(s.trainer).name)} prévenu·e`); }
      if (S.sent[s.id][a]) return toast("Déjà envoyé pour cette session");
      S.sent[s.id][a] = 1;
      const map = { conv: [9, `Convocations — ${p.code} ${fdate(s.start)}`, `${s.learners.length} convocations envoyées`], eval: [30, `Questionnaires à chaud — ${p.code}`, `${s.learners.length} questionnaires de satisfaction envoyés`], att: [11, `Attestations — ${p.code} ${fdate(s.start)}`, `${s.learners.length} attestations générées`] }[a];
      addEvidence(map[0], map[1], true); sessionDrawer(s.id); return toast(`${map[2]} · preuve rattachée à l'<b>indicateur ${map[0]}</b>`);
    }
    if ((el = c("[data-apply]"))) { const m = S.missions.find((x) => x.id === el.dataset.apply); S.applied.push(m.id); m.applicants++; save(); render(); missionDrawer(m.id); return toast("Candidature envoyée avec votre CV Kairn"); }
    if ((el = c("[data-short]"))) { const [mid, tid] = el.dataset.short.split(":"); const l = (S.shortlist[mid] = S.shortlist[mid] || []); const i = l.indexOf(tid); i >= 0 ? l.splice(i, 1) : l.push(tid); save(); missionDrawer(mid); return i >= 0 ? null : toast(`${esc(trainer(tid).name)} ajouté·e à la short-list`); }
    if ((el = c("[data-verify]"))) return verifyCV(el.dataset.verify);
    if ((el = c("[data-propose]"))) return proposeMission(el.dataset.propose);
    if ((el = c("[data-crit]"))) { const n = +el.dataset.crit; openCrit.has(n) ? openCrit.delete(n) : openCrit.add(n); el.parentElement.classList.toggle("open"); return; }
    if ((el = c("[data-jump]"))) { const n = +el.dataset.jump; openCrit.add(n); qFilter = "all"; render(); return $("#crit-" + n)?.scrollIntoView({ behavior: "smooth", block: "start" }); }
    if ((el = c("[data-addev]"))) return addEvModal(+el.dataset.addev);
    if ((el = c("[data-plan]"))) {
      const np = K.PLANS.of.find((x) => x.id === el.dataset.plan);
      return openModal(`Passer à ${np.name}`, `<p>Nouvelle formule : <b>${np.name}</b> — ${np.m} € / mois HT${S.period === "y" ? ` (soit ${np.m * 10} € / an)` : ""}. Le changement est immédiat et calculé au prorata.</p><div class="modal-foot"><button class="btn ghost" data-close>Annuler</button><button class="btn accent" id="plan-ok">Confirmer</button></div>`, "Abonnement"),
        ($("#plan-ok").onclick = () => { S.plan = np.id; S.trial = false; save(); closeModal(); render(); toast(`Formule <b>${np.name}</b> activée`); });
    }
    if ((el = c("[data-fmplan]"))) { S.fmPlan = el.dataset.fmplan; save(); render(); return toast(`Formule <b>${K.PLANS.fm.find((x) => x.id === S.fmPlan).name}</b> activée · essai 30 jours`); }
    if ((el = c("[data-addon]"))) { const a = K.PLANS.addons[+el.dataset.addon]; return toast(`<b>${a.name}</b> ajouté à votre prochaine facture (${a.price})`); }
    if ((el = c("[data-role-go]"))) { S.role = el.dataset.roleGo; save(); location.hash = "#/annonces"; return render(); }
    if ((el = c("#role-switch button"))) { S.role = el.dataset.role; save(); toast(S.role === "fm" ? "Vue <b>formateur</b> · Claire Lemoine" : "Vue <b>organisme</b> · Atelier Formation"); if (S.role === "fm") location.hash = "#/annonces"; return render(); }
    if ((el = c("[data-act]"))) {
      const a = el.dataset.act;
      if (a === "new-mission") return newMission();
      if (a === "new-session") return newSession();
      if (a === "new-program") return newProgram();
      if (a === "new-trainer") return newTrainer();
      if (a === "print") return window.print();
      if (a === "print-q") { qFilter = "all"; K.QUALIOPI.forEach((x) => openCrit.add(x.c)); render(); return setTimeout(() => window.print(), 200); }
      if (a === "expand") { K.QUALIOPI.forEach((x) => openCrit.add(x.c)); return render(); }
      if (a === "sim") return lim().sim ? auditSim() : upsell("le simulateur d'audit", `Entraînez-vous face à un auditeur virtuel qui pioche au hasard dans vos indicateurs applicables et évalue vos preuves. Inclus dans la formule <b>Pro</b> — ou en audit blanc avec un ex-auditeur (390 €).`);
      if (a === "export-csv") { const rows = [["Nom", "Email", "Entreprise", "Positionnement", "Satisfaction"], ...S.learners.map((l) => [l.name, l.email, l.company, l.pos ?? "", l.sat ?? ""])];
        const blob = new Blob(["﻿" + rows.map((r) => r.map((x) => `"${String(x).replace(/"/g, '""')}"`).join(";")).join("\n")], { type: "text/csv" });
        const u = URL.createObjectURL(blob); const link = Object.assign(document.createElement("a"), { href: u, download: "stagiaires-kairn.csv" }); link.click(); URL.revokeObjectURL(u); return toast("Export CSV généré"); }
      if (a === "invoice") return toast("Facture PDF générée");
      if (a === "contact") return toast("Un conseiller vous rappelle sous 24 h");
    }
  });

  $("#burger").onclick = () => { $("#side").classList.toggle("on"); overlay.classList.toggle("on"); };
  $("#reset").onclick = () => { if (confirm("Réinitialiser toutes les données de démonstration ?")) { S = fresh(); save(); location.hash = "#/tableau"; render(); toast("Démo réinitialisée"); } };
  $("#today").textContent = "Démo · " + TODAY.toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });

  render();
})();
