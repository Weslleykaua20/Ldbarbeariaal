/* LD Barbearia: lógica do site (protótipo).
   Dados: objeto S, salvo no localStorage (chave "ld-barbearia-v3"). Estado de tela: objeto U.
   Telas do cliente: home(), bkv() agendamento, conta(), rv() reels. Painel do barbeiro: adm().
   Eventos: um listener de clique (atributo data-a) e um de change (atributo data-c). */
const IM = {
  word: "imagens/logo-titulo.webp",
  hero: "imagens/foto-topo.webp",
  pole: "imagens/poste.webp",
  rib: "imagens/logo-menu.webp",
  hz: "imagens/logo-horizontal.webp",
};
[
  ["--hero", IM.hero],
  ["--pole", IM.pole],
].forEach(([k, v]) =>
  document.documentElement.style.setProperty(k, "url(" + v + ")"),
);
const $ = (s) => document.querySelector(s),
  esc = (s) =>
    String(s ?? "").replace(
      /[&<>"']/g,
      (c) =>
        ({
          "&": "&amp;",
          "<": "&lt;",
          ">": "&gt;",
          '"': "&quot;",
          "'": "&#39;",
        })[c],
    );
const R = (n) =>
    n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }),
  pad = (n) => String(n).padStart(2, "0"),
  KEY = "ld-barbearia-v3";
const iso = (d) =>
    d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()),
  DS = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"],
  WD = ["D", "S", "T", "Q", "Q", "S", "S"];
const fd = (d) =>
    DS[new Date(d + "T12:00").getDay()] +
    ", " +
    d.slice(8) +
    "/" +
    d.slice(5, 7),
  dg = (s) => String(s || "").replace(/\D/g, "");
const S0 = [
  { id: "c", name: "Degradê navalhado", min: 40, price: 40 },
  { id: "so", name: "Corte social", min: 35, price: 35 },
  { id: "b", name: "Barba desenhada", min: 30, price: 30 },
  { id: "cb", name: "Corte + barba", min: 70, price: 65 },
  { id: "sb", name: "Sobrancelha", min: 15, price: 15 },
].map((s) => ({ ...s, img: "", hide: false }));
let S,
  U = {
    m: "c",
    v: "home",
    h: [],
    top: 1,
    at: "ag",
    ok: 0,
    cm: [new Date().getFullYear(), new Date().getMonth()],
    ad: iso(new Date()),
    rm: [new Date().getFullYear(), new Date().getMonth()],
  };
function seed() {
  const T = new Date(),
    n = ["Rafael", "Davi", "Matheus", "João", "Caio", "Lucas", "Pedro", "Igor"],
    cm = [
      "Ficou perfeito, saí satisfeito.",
      "Acabamento impecável.",
      "",
      "Pontual e caprichado.",
      "Voltarei com certeza.",
      "",
      "Muito bem atendido.",
      "Barba alinhada demais.",
    ],
    bk = [];
  [1, 2, 3, 5, 6, 8, 9, 12].forEach((k, i) => {
    const d = new Date(T);
    d.setDate(T.getDate() - k);
    const s = S0[i % 5];
    bk.push({
      id: "s" + i,
      date: iso(d),
      time: ["09:00", "10:30", "14:00", "16:30"][i % 4],
      sv: s.id,
      name: n[i],
      phone: "8299" + (1000000 + i * 1111111),
      price: s.price,
      st: "atendido",
      rt: i % 3 ? 5 : 4,
      cm: cm[i],
    });
  });
  return {
    sv: S0,
    work: { days: [1, 2, 3, 4, 5, 6], start: "09:00", end: "19:00", step: 30 },
    pm: { cb: { pct: 10, on: false } },
    pz: [{ id: "p1", d: "", a: "12:00", b: "13:00", n: "Almoço" }],
    bk: [],
    feed: [
      {
        id: "f1",
        sv: "c",
        d: "Lateral baixa e acabamento na navalha.",
        img: "",
      },
      { id: "f2", sv: "so", d: "Tesoura no topo e risco discreto.", img: "" },
      { id: "f3", sv: "b", d: "Contorno marcado e toalha quente.", img: "" },
    ],
    info: { addr: "", wa: "82999875260" },
    me: { name: "", phone: "", freq: "Mensal", fav: [] },
  };
}
try {
  S = JSON.parse(localStorage.getItem(KEY));
} catch (e) {}
if (!S) {
  try {
    S = JSON.parse(localStorage.getItem("ld-barbearia-v2"));
    if (S) S.bk = [];
  } catch (e) {}
}
if (!S) S = seed();
if (!S.off) S.off = [];
if (!S.cat) {
  S.cat = [
    { id: "cab", name: "Cabelo" },
    { id: "bar", name: "Barba" },
    { id: "sob", name: "Sobrancelha" },
    { id: "cmb", name: "Combos" },
  ];
  const M = { c: "cab", so: "cab", b: "bar", cb: "cmb", sb: "sob" };
  S.sv.forEach((s) => {
    s.cat = M[s.id] || "cab";
  });
}
if (S.feed) {
  S.feed.forEach((f) => {
    const s = S.sv.find((x) => x.id == f.sv);
    if (s) {
      if (f.d && !s.d) s.d = f.d;
      if (f.img) s.img = f.img;
    }
  });
  delete S.feed;
}
if (!S.tb) {
  S.tb = 1;
  if (!S.cat.some((c) => c.id == "acb"))
    S.cat.push({ id: "acb", name: "Acabamentos" });
  const T = [
      ["so", "Corte social", 16, 30, "cab"],
      ["cd", "Cortes com disfarce", 18, 30, "cab"],
      ["ct", "Cortes na tesoura", 20, 40, "cab"],
      ["ci", "Cortes infantis", 20, 30, "cab"],
      ["cz", "Cortes com disfarce na zero, shaver ou navalha", 20, 40, "cab"],
      ["b", "Barba", 15, 20, "bar"],
      ["pz", "Pezinho", 7, 10, "acb"],
      ["sb", "Sobrancelha", 5, 10, "sob"],
      ["fs", "Freestyle (a partir de)", 4, 15, "acb"],
      ["pg", "Pigmentação", 10, 20, "acb"],
    ],
    old = S.sv;
  S.sv = T.map(([id, name, price, min, cat]) => ({
    img: "",
    d: "",
    hide: false,
    ...(old.find((s) => s.id == id) || {}),
    id,
    name,
    price,
    min,
    cat,
  }));
  old.forEach((o) => {
    if (!["c", "cb"].includes(o.id) && !T.some((x) => x[0] == o.id))
      S.sv.push(o);
  });
  delete S.pm.c;
  delete S.pm.cb;
  S.me.fav = (S.me.fav || []).filter((id) => S.sv.some((s) => s.id == id));
}
const save = () => {
  try {
    localStorage.setItem(KEY, JSON.stringify(S));
  } catch (e) {}
};
const sv = (id) =>
    S.sv.find((s) => s.id == id) || {
      name: "(corte removido)",
      price: 0,
      min: 0,
    },
  pr = (s) => {
    const p = S.pm[s.id];
    return p && p.on ? s.price * (1 - p.pct / 100) : s.price;
  },
  tm = (s) => {
    const [h, m] = s.split(":");
    return h * 60 + +m;
  },
  hm = (a) => pad((a / 60) | 0) + ":" + pad(a % 60);
function slots(d) {
  const w = S.work;
  if (!w.days.includes(new Date(d + "T12:00").getDay()) || S.off.includes(d))
    return [];
  const tk = S.bk
      .filter((b) => b.date == d && b.st != "cancelado")
      .map((b) => b.time),
    N = new Date(),
    nm = N.getHours() * 60 + N.getMinutes(),
    o = [];
  for (let a = tm(w.start); a + w.step <= tm(w.end); a += w.step) {
    const t = hm(a);
    if (
      !tk.includes(t) &&
      !(d == iso(N) && a <= nm) &&
      !S.pz.some(
        (p) => (!p.d || p.d == d) && a < tm(p.b) && a + w.step > tm(p.a),
      )
    )
      o.push(t);
  }
  return o;
}
function shrink(f, cb) {
  const r = new FileReader();
  r.onload = () => {
    const i = new Image();
    i.onload = () => {
      const k = Math.min(1, 640 / Math.max(i.width, i.height)),
        c = document.createElement("canvas");
      c.width = i.width * k;
      c.height = i.height * k;
      c.getContext("2d").drawImage(i, 0, 0, c.width, c.height);
      cb(c.toDataURL("image/jpeg", 0.72));
    };
    i.onerror = () => cb("");
    i.src = r.result;
  };
  r.readAsDataURL(f);
}
const seg = (a, cur, k) =>
  '<nav class="seg">' +
  a
    .map(
      ([v, l]) =>
        `<button data-a="${k}" data-v="${v}" class="${cur == v ? "on" : ""}">${l}</button>`,
    )
    .join("") +
  "</nav>";
const stars = (n) => "★".repeat(n) + "☆".repeat(5 - n);
const wa = (p) => {
    let n = dg(p);
    if (n.length < 12) n = "55" + n;
    return "https://wa.me/" + n;
  },
  pic = (s) => s.img || "",
  FD = () =>
    S.sv
      .filter((s) => !s.hide && !s.nf)
      .sort(
        (a, b) =>
          S.cat.findIndex((c) => c.id == a.cat) -
          S.cat.findIndex((c) => c.id == b.cat),
      ),
  rts = (id) => S.bk.filter((b) => b.sv == id && b.rt),
  th = (s) =>
    s.img
      ? `<img class="th" src="${s.img}" alt="">`
      : `<span class="th" style="background:linear-gradient(135deg,#1a1405,#7a5f1a)">✂</span>`,
  mine = () => {
    const p = dg(S.me.phone);
    return p.length > 9 ? S.bk.filter((b) => dg(b.phone) == p) : [];
  };
const catn = (id) => (S.cat.find((c) => c.id == id) || { name: "Outros" }).name,
  catopt = (sel) =>
    S.cat
      .map(
        (c) =>
          `<option value="${c.id}" ${c.id == sel ? "selected" : ""}>${esc(c.name)}</option>`,
      )
      .join(""),
  grp = (items, key, fn) =>
    S.cat
      .map((c) => {
        const l = items.filter((x) => key(x) == c.id);
        return l.length ? `<h3 class="cg">${esc(c.name)}</h3>${fn(l)}` : "";
      })
      .join("");
function cutcard(s) {
  const p = S.pm[s.id] || { pct: 0, on: false },
    h = s.hide,
    x = h ? "disabled" : "";
  return `<div class="card ${h ? "hid" : ""}"><div class="row">${th(s)}<b style="flex:1;margin-left:10px">${esc(s.name)}${h ? " (oculto)" : ""}${s.nf ? " (fora do feed)" : ""}</b><button class="bt sm gh" data-a="del" data-id="${s.id}">${U.del == s.id ? "Confirmar exclusão" : "Excluir"}</button></div><div class="${h ? "dim" : ""}"><label>Nome</label><input value="${esc(s.name)}" data-c="cname" data-id="${s.id}" ${x}><label>Descrição (aparece no feed)</label><input value="${esc(s.d || "")}" data-c="cdesc" data-id="${s.id}" ${x}><label>Seção</label><select data-c="cat" data-id="${s.id}" ${x}>${catopt(s.cat)}</select><div class="row"><div><label>Preço (R$)</label><input type="number" min="0" value="${s.price}" data-c="price" data-id="${s.id}" ${x}></div><div><label>Duração (min)</label><input type="number" min="5" value="${s.min}" data-c="min" data-id="${s.id}" ${x}></div></div><label>Trocar foto</label><input type="file" accept="image/*" data-c="img" data-id="${s.id}" ${x}><div class="row"><div><label>Desconto (%)</label><input type="number" min="0" max="90" value="${p.pct}" data-c="pct" data-id="${s.id}" ${x}></div><div><label>Texto da promoção</label><input value="${esc(p.tx ?? "Promoção da Semana")}" data-c="ptx" data-id="${s.id}" ${x}></div></div></div><div class="row" style="justify-content:flex-start;flex-wrap:wrap;margin-top:6px"><button class="bt sm gh" data-a="hide" data-id="${s.id}">${h ? "Mostrar corte" : "Ocultar corte"}</button><button class="bt sm ${p.on ? "" : "gh"}" data-a="promo" data-id="${s.id}" ${x}>${p.on ? "Promoção ativa" : "Promoção inativa"}</button><button class="bt sm gh" data-a="nof" data-id="${s.id}" ${x}>${s.nf ? "Mostrar no feed" : "Tirar do feed"}</button></div></div>`;
}
function hd() {
  if (U.m == "a")
    return `<header class="band"><div class="w"><h1>Painel do barbeiro</h1></div></header>`;
  return `<header class="band"><div class="w" style="text-align:center"><h1>LD Barbearia</h1><p>Estilo, confiança e atitude.</p>${U.v == "book" ? "" : `<button class="bt big" data-a="go" data-v="book">Agendar horário</button>`}${seg(
    [
      ["home", "Início"],
      ["conta", "Conta"],
    ],
    U.v == "conta" ? "conta" : "home",
    "go",
  )}</div></header>`;
}
function bc(b) {
  return `<div class="card"><div class="row"><span>${fd(b.date)}, ${b.time}: ${esc(sv(b.sv).name)}</span><span class="mu">${b.st}</span></div>${b.st == "agendado" ? `<button class="bt sm gh" data-a="cc" data-id="${b.id}">Cancelar</button>` : ""}${b.st == "atendido" ? (b.rt ? `<div class="star">${stars(b.rt)}</div>` : `<label>Avalie este corte</label><input id="cm${b.id}" placeholder="Comentário (opcional)"><div class="star">${[1, 2, 3, 4, 5].map((n) => `<button data-a="rate" data-id="${b.id}" data-v="${n}" aria-label="${n} estrelas">☆</button>`).join("")}</div>`) : ""}</div>`;
}
function home() {
  const my = mine()
      .filter((b) => b.st == "agendado" || (b.st == "atendido" && !b.rt))
      .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)),
    rt = S.bk.filter((b) => b.rt),
    av = rt.length ? rt.reduce((a, b) => a + b.rt, 0) / rt.length : 0,
    cc = (s) => {
      const r = rts(s.id),
        m = r.length ? r.reduce((x, b) => x + b.rt, 0) / r.length : 0,
        p = pr(s),
        pm = S.pm[s.id] || {},
        pro = p < s.price;
      return `<div class="cc ${pro ? "promo" : ""}"><button class="ph2" data-a="reel" data-v="${s.id}" aria-label="Ver ${esc(s.name)} no reels">${pic(s) ? `<img src="${pic(s)}" alt="">` : `<i style="background:linear-gradient(135deg,#1a1405,#7a5f1a)"></i>`}</button>${pro ? `<span class="bdg">⚡ ${esc(pm.tx ?? "Promoção da Semana")}</span>` : ""}<div class="ct3"><div><button class="nmb" data-a="pick" data-v="${s.id}">${esc(s.name)}</button><div><span class="star">${stars(Math.round(m))}</span> <span class="mu">${r.length}</span></div></div><div class="pz">${pro ? `<s>${R(s.price)}</s>` : ""}<b>${R(p)}</b></div><button class="ag" data-a="pick" data-v="${s.id}">Agendar →</button></div></div>`;
    };
  return `${U.flash ? `<div class="card ok"><b>${esc(U.flash)}</b></div>` : ""}${my.length ? `<h2>Meus agendamentos</h2>${my.map(bc).join("")}` : ""}
<div id="s-cortes">${
    S.cat
      .map((c) => {
        const l = FD().filter((s) => s.cat == c.id),
          ex = U.ex && U.ex[c.id];
        return l.length
          ? `<section class="sec"><div class="sh"><div><h2>${esc(c.name)}</h2><p>Escolha o corte ideal para você.</p></div><button class="va" data-a="vall" data-v="${c.id}">${ex ? "Ver menos" : "Ver todos"} →</button></div><div class="row2 ${ex ? "gr2" : ""}">${l.map(cc).join("")}</div></section>`
          : "";
      })
      .join("") ||
    '<p class="mu" style="margin-top:24px">Nenhum corte publicado ainda.</p>'
  }</div>
<section class="sec" id="s-aval"><div class="sh"><div><h2>Avaliações</h2><p>Veja o que nossos clientes dizem sobre nós.</p></div>${rt.length > 5 ? `<button class="va" data-a="allrv">${U.allrv ? "Ver menos" : "Ver todas"} →</button>` : ""}</div><div class="sum"><button class="avb" data-a="allrv"><span class="star">${stars(Math.round(av))}</span> ${av ? av.toFixed(1).replace(".", ",") : "–"} <span class="mu" style="font:400 13px Montserrat,sans-serif">(${rt.length} avaliações)</span></button><button class="pill" data-a="nv" data-v="conta">Avaliar serviço</button></div>${
    rt.length
      ? `<div class="rvg">${(U.allrv ? rt : rt.slice(-5))
          .slice()
          .reverse()
          .map(
            (b) =>
              `<div class="rvc"><h4>${esc(b.name)}</h4><span class="tg">${esc(sv(b.sv).name)}</span><div class="star">${stars(b.rt)}</div>${b.cm ? `<p class="q">“${esc(b.cm)}”</p>` : ""}</div>`,
          )
          .join("")}</div>`
      : '<p class="mu">Ainda não há avaliações. Seja o primeiro a avaliar!</p>'
  }</section>`;
}
function bkv() {
  const last = (
      mine()
        .filter((b) => b.st == "atendido")
        .sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time))[0] ||
      {}
    ).sv,
    vis = S.sv.filter((s) => !s.hide),
    fav = (S.me.fav || []).filter((id) => vis.some((s) => s.id == id)),
    tag = (id) =>
      id == last ? "Seu último corte" : fav.includes(id) ? "Você curtiu" : "",
    L = vis.slice().sort((a, b) => (tag(a.id) ? 0 : 1) - (tag(b.id) ? 0 : 1)),
    days = [],
    ed = U.ed || !S.me.name || dg(S.me.phone).length < 10,
    d = U.dr || { n: S.me.name, p: S.me.phone };
  for (let i = 0; i < 30 && days.length < 7; i++) {
    const x = new Date();
    x.setDate(x.getDate() + i);
    const k = iso(x);
    if (slots(k).length) days.push(k);
  }
  const sl = U.date ? slots(U.date) : [],
    cur = vis.find((s) => s.id == U.sv);
  if (!cur) U.sv = null;
  const item = (s, c) => {
    const p = pr(s),
      g = c ? "" : tag(s.id),
      pc =
        p < s.price
          ? `<span class="old">${R(s.price)}</span><span class="pro">${R(p)}</span>`
          : R(s.price);
    return `<div class="opt ${c ? "on" : ""}"${c ? "" : ` data-a="svc" data-v="${s.id}" role="button" tabindex="0"`}><button class="pk" data-a="peek" data-v="${s.id}" aria-label="Ver ${esc(s.name)} no feed">${th(s)}</button><span class="gr"><button class="nmb" data-a="peek" data-v="${s.id}">${esc(s.name)}</button><span class="mu">${s.min} min${g ? `, <b class="pro">${g}</b>` : ""}</span></span><span class="pc">${c ? '<b class="pro">✓</b> ' : ""}${pc}</span></div>`;
  };
  return `<button class="lnk" data-a="back">‹ Voltar</button>${!cur && ((last && vis.some((s) => s.id == last)) || fav.length) ? `<div class="card"><b>Recomendados para você</b><p class="mu">${last ? `Seu último corte: ${esc(sv(last).name)}. ` : ""}${fav.length ? `Você curtiu: ${fav.map((id) => esc(sv(id).name)).join(", ")}.` : ""}</p></div>` : ""}
<h2>${cur ? "1. Seu corte" : "1. Escolha o corte"}</h2>${
    cur
      ? `<p class="mu">Toque na foto ou no nome para ver o corte no feed.</p>${item(cur, 1)}<button class="bt sm gh" style="margin-top:6px" data-a="tsv">Trocar corte</button>`
      : `<p class="mu">Toque no card para escolher. Toque na foto ou no nome para ver o corte no feed.</p>${grp(
          vis,
          (s) => s.cat,
          (l) =>
            l
              .slice()
              .sort((a, b) => (tag(a.id) ? 0 : 1) - (tag(b.id) ? 0 : 1))
              .map((s) => item(s))
              .join(""),
        )}`
  }${U.pe ? `<p class="err">${U.pe}</p>` : ""}
<h2>2. Escolha o dia</h2>${days.length ? `<div class="chips">${days.map((x) => `<button class="chip ${U.date == x ? "on" : ""}" data-a="date" data-v="${x}">${fd(x)}</button>`).join("")}</div>` : '<p class="mu">Sem horários livres nos próximos dias.</p>'}
${U.date ? `<h2>3. Horário livre</h2><div class="chips">${sl.map((h) => `<button class="chip ${U.time == h ? "on" : ""}" data-a="time" data-v="${h}">${h}</button>`).join("") || '<p class="mu">Dia lotado.</p>'}</div>` : ""}
<h2>4. Seus dados</h2><div class="card"><div class="row"><b>Nome e WhatsApp</b><button class="bt sm ${ed ? "" : "gh"}" data-a="${ed ? "savep" : "edit"}">${ed ? "Salvar dados" : "Editar"}</button></div><div class="${ed ? "" : "dim"}"><label>Nome</label><input id="nm" value="${esc(d.n)}" ${ed ? "" : "disabled"} autocomplete="name"><label>WhatsApp com DDD</label><input id="ph" inputmode="tel" value="${esc(d.p)}" ${ed ? "" : "disabled"} autocomplete="tel"></div><p class="mu">Nome e WhatsApp precisam estar corretos: é por eles que avisamos sobre qualquer mudança no seu agendamento.</p>${U.ve ? `<p class="err">${U.ve}</p>` : ""}</div>
${U.err ? `<p class="err">${esc(U.err)}</p>` : ""}<button class="bt" data-a="book">Confirmar agendamento</button>`;
}
function conta() {
  const m = S.me,
    d = U.dr || { n: m.name, p: m.phone, f: m.freq };
  return `<h2>Minha conta</h2><div class="card"><label>Nome</label><input id="nm" value="${esc(d.n)}"><label>WhatsApp com DDD</label><input id="ph" inputmode="tel" value="${esc(d.p)}"><label>Frequência de corte</label><select id="fq">${["Semanal", "Quinzenal", "Mensal", "De vez em quando"].map((o) => `<option ${d.f == o ? "selected" : ""}>${o}</option>`).join("")}</select><p class="mu">Mantenha nome e WhatsApp corretos: é por eles que avisamos sobre qualquer mudança no seu agendamento.</p>${U.ve ? `<p class="err">${U.ve}</p>` : ""}${U.saved ? `<p class="pro">${U.saved}</p>` : ""}<button class="bt" data-a="savep">Salvar alterações</button></div><h2>Histórico</h2>${
    mine()
      .sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time))
      .map(bc)
      .join("") ||
    '<p class="mu">Informe nome e WhatsApp acima. Seus agendamentos aparecem aqui.</p>'
  }`;
}
function rv() {
  return `<div class="rl"><button class="bt sm x" data-a="back">Fechar</button>${FD()
    .map((s) => {
      const r = rts(s.id),
        av = r.length ? r.reduce((a, b) => a + b.rt, 0) / r.length : 0,
        lk = (S.me.fav || []).includes(s.id),
        im = pic(s),
        p = pr(s);
      return `<article id="p-${s.id}"><div class="ps" style="${im ? `background-image:url(${im})` : "background:linear-gradient(135deg,#000,#2a2007 60%,#E3B341)"}"><div class="ov"><small class="ct">${esc(catn(s.cat))}</small><h2><button data-a="pick" data-v="${s.id}" data-p="${s.id}">${esc(s.name)}</button></h2><p>${esc(s.d || "")}</p><b>${p < s.price ? `<s>${R(s.price)}</s> ` : ""}${R(p)}</b><div class="rr" style="margin-top:10px"><button class="bt sm" data-a="pick" data-v="${s.id}" data-p="${s.id}">Escolher este corte</button><span class="star">${r.length ? `${stars(Math.round(av))} ${av.toFixed(1).replace(".", ",")} (${r.length})` : "Sem avaliações"}</span></div></div></div><div class="side"><div><button class="hb ${lk ? "on" : ""}" data-a="like" data-v="${s.id}" aria-label="Curtir">${lk ? "♥" : "♡"}</button></div><div><button class="hb" data-a="cmts" data-v="${s.id}" aria-label="Ver avaliações">💬</button><small>${r.length}</small></div></div><div class="sheet" id="sh-${s.id}"><div class="row"><b>Avaliações deste corte (${r.length})</b><button class="bt sm gh" data-a="cclose" data-v="${s.id}">Fechar</button></div>${
        r
          .slice()
          .reverse()
          .map(
            (b) =>
              `<div class="cm"><b>${esc(b.name)}</b> <span class="star">${stars(b.rt)}</span>${b.cm ? `<p>${esc(b.cm)}</p>` : ""}</div>`,
          )
          .join("") || '<p class="mu">Ninguém avaliou este corte ainda.</p>'
      }</div></article>`;
    })
    .join("")}</div>`;
}
function cli() {
  return U.v == "reels"
    ? rv()
    : `<div class="w ${U.v == "home" ? "" : "nrw"}">${U.v == "book" ? bkv() : U.v == "conta" ? conta() : home()}</div>`;
}
function rp() {
  const [y, m] = U.rm,
    pf = y + "-" + pad(m + 1),
    all = S.bk.filter((b) => b.date.startsWith(pf)),
    dn = all.filter((b) => b.st == "atendido"),
    rv = dn.reduce((s, b) => s + b.price, 0),
    ph = {};
  dn.forEach((b) => (ph[b.phone] = (ph[b.phone] || 0) + 1));
  const by = S.sv.map((s) => ({
      n: s.name,
      q: dn.filter((b) => b.sv == s.id).length,
      v: dn.filter((b) => b.sv == s.id).reduce((a, b) => a + b.price, 0),
    })),
    mx = Math.max(1, ...by.map((x) => x.v));
  return `<div class="row"><button class="bt sm gh" data-a="rm" data-v="-1">‹</button><b>${new Date(y, m, 1).toLocaleDateString("pt-BR", { month: "long", year: "numeric" })}</b><button class="bt sm gh" data-a="rm" data-v="1">›</button></div>
<div class="kp" style="margin-top:10px"><div class="card"><b>${dn.length}</b>atendimentos</div><div class="card"><b>${R(rv)}</b>faturamento</div><div class="card"><b>${R(dn.length ? rv / dn.length : 0)}</b>ticket médio</div><div class="card"><b>${Object.keys(ph).length}</b>clientes (${Object.values(ph).filter((q) => q > 1).length} recorrentes)</div><div class="card"><b>${all.filter((b) => b.st == "cancelado").length}</b>cancelados</div><div class="card"><b>${all.filter((b) => b.st == "agendado").length}</b>ainda agendados</div></div>
<h3 style="margin:16px 0 4px">Receita por serviço</h3>${by.map((x) => `<div class="card"><div class="row"><span>${esc(x.n)} <span class="mu">${x.q}x</span></span><b>${R(x.v)}</b></div><div class="bar" style="width:${(x.v / mx) * 100}%"></div></div>`).join("")}`;
}
const today = () => iso(new Date()),
  act = (f) =>
    S.bk.filter((b) => b.st == "agendado" && b.date >= today() && f(b)),
  blk = (c, m) => {
    U.cf = { m, ids: c.map((b) => b.id) };
    U.gt = "cfw";
  };
function cfw() {
  if (!U.cf) return "";
  const l = U.cf.ids
    .map((id) => S.bk.find((b) => b.id == id))
    .filter((b) => b && b.st == "agendado");
  return `<div class="card warn" id="cfw"><b>Ação bloqueada</b><p>${esc(U.cf.m)}. Há clientes agendados:</p>${l.map((b) => `<div class="card"><b>${fd(b.date)}, ${b.time}</b> ${esc(b.name)}<br><span class="mu">${esc(sv(b.sv).name)}</span><div class="row" style="justify-content:flex-start;flex-wrap:wrap;margin-top:8px">${dg(b.phone) ? `<a href="${wa(b.phone)}?text=${encodeURIComponent("Olá, " + b.name + "! Aqui é da LD Barbearia. Precisamos remarcar seu horário de " + fd(b.date) + " às " + b.time + ". Podemos combinar outro horário?")}" target="_blank" rel="noopener"><button class="bt sm">Avisar no WhatsApp</button></a>` : ""}<button class="bt sm gh" data-a="cx" data-id="${b.id}">Cancelar agendamento</button></div></div>`).join("") || '<p class="pro">Sem conflitos agora. Você já pode repetir a ação.</p>'}<button class="bt sm gh" style="margin-top:8px" data-a="cfx">Fechar aviso</button></div>`;
}
function calv() {
  const [y, m] = U.cm,
    first = new Date(y, m, 1).getDay(),
    n = new Date(y, m + 1, 0).getDate(),
    w = S.work,
    c = [];
  for (let i = 0; i < first; i++) c.push("<span></span>");
  for (let d = 1; d <= n; d++) {
    const k = y + "-" + pad(m + 1) + "-" + pad(d),
      wk = w.days.includes(new Date(y, m, d).getDay()),
      off = S.off.includes(k);
    c.push(
      `<button class="cd ${off ? "off" : wk ? "" : "cl"}" data-a="foff" data-v="${k}" ${wk ? "" : "disabled"} aria-pressed="${off}"><b>${d}</b><small>${off ? "folga" : wk ? "trabalha" : "fechado"}</small></button>`,
    );
  }
  const lst = S.off.filter((k) => k >= iso(new Date())).sort(),
    cf = lst.filter((k) => S.bk.some((b) => b.date == k && b.st == "agendado"));
  return `<h3 style="margin:16px 0 6px">Folgas e feriados</h3><p class="mu">Toque em um dia para marcar folga. Toque de novo para voltar a trabalhar.</p><div class="row"><button class="bt sm gh" data-a="cmn" data-v="-1">‹</button><b>${new Date(y, m, 1).toLocaleDateString("pt-BR", { month: "long", year: "numeric" })}</b><button class="bt sm gh" data-a="cmn" data-v="1">›</button></div><div class="cal">${WD.map((d) => `<small>${d}</small>`).join("")}${c.join("")}</div>${lst.length ? `<p class="mu">Folgas programadas: ${lst.map((k) => k.slice(8) + "/" + k.slice(5, 7)).join(", ")}</p>` : ""}${cf.length ? `<p class="err">Há agendamentos em dia de folga (${cf.map((k) => k.slice(8) + "/" + k.slice(5, 7)).join(", ")}). Cancele ou avise os clientes.</p>` : ""}`;
}
function adm() {
  if (!U.ok)
    return `<div class="w"><h2>Acesso do barbeiro</h2><div class="card"><label>PIN (protótipo: 1234)</label><input id="pin" type="password" inputmode="numeric">${U.perr ? `<p class="err">${U.perr}</p>` : ""}<button class="bt" data-a="pin">Entrar</button></div><button class="bt gh" data-a="out">Voltar ao site</button></div>`;
  const bs = S.bk
      .filter((b) => b.date == U.ad)
      .sort((a, b) => a.time.localeCompare(b.time)),
    w = S.work;
  let b;
  if (U.at == "ag")
    b = `<div class="row"><button class="bt sm gh" data-a="dd" data-v="-1">‹</button><b>${fd(U.ad)}</b><button class="bt sm gh" data-a="dd" data-v="1">›</button></div><button class="bt sm" style="margin:10px 0" data-a="mf">${U.mf ? "Fechar formulário" : "+ Agendamento manual"}</button>
${
  U.mf
    ? `<div class="card"><label>Corte</label><select id="ms">${S.sv.map((s) => `<option value="${s.id}">${esc(s.name)} (${R(pr(s))})</option>`).join("")}</select><label>Horário livre</label><select id="mt">${
        slots(U.ad)
          .map((t) => `<option>${t}</option>`)
          .join("") || '<option value="">Sem horários neste dia</option>'
      }</select><label>Nome do cliente</label><input id="mn"><label>WhatsApp</label><input id="mp" inputmode="tel"><button class="bt" data-a="madd">Salvar agendamento</button></div>`
    : ""
}
${bs.map((x) => `<div class="card"><div class="row"><span><b>${x.time}</b> ${esc(x.name)}<br><span class="mu">${esc(sv(x.sv).name)}, ${R(x.price)}, ${esc(x.phone)}</span></span><span class="mu">${x.st}</span></div>${x.st == "agendado" ? `<div class="row" style="justify-content:flex-start;flex-wrap:wrap;margin-top:8px"><button class="bt sm" data-a="ok" data-id="${x.id}">Atendido</button><button class="bt sm gh" data-a="cx" data-id="${x.id}">Cancelar</button>${dg(x.phone) ? `<a href="${wa(x.phone)}" target="_blank" rel="noopener"><button class="bt sm gh">WhatsApp</button></a>` : ""}</div>` : ""}</div>`).join("") || '<p class="mu">Nenhum agendamento neste dia.</p>'}`;
  else if (U.at == "hr")
    b = `${cfw()}<h3 style="margin-top:14px">Dias de trabalho</h3><div class="chips" style="margin:8px 0">${DS.map((d, i) => `<button class="chip ${w.days.includes(i) ? "on" : ""}" data-a="wd" data-v="${i}">${d}</button>`).join("")}</div>${calv()}<label>Abre às</label><input type="time" value="${w.start}" data-c="start"><label>Fecha às</label><input type="time" value="${w.end}" data-c="end"><label>Duração de cada horário</label><select data-c="step">${[20, 30, 40, 45, 60].map((n) => `<option ${w.step == n ? "selected" : ""} value="${n}">${n} min</option>`).join("")}</select>
<h3 style="margin:16px 0 6px">Pausas e almoço</h3>${S.pz.map((p) => `<div class="card row"><span>${esc(p.n)}: ${p.a} às ${p.b}<br><span class="mu">${p.d ? fd(p.d) : "Todos os dias de trabalho"}</span></span><button class="bt sm gh" data-a="pdel" data-id="${p.id}">Remover</button></div>`).join("")}<div class="card"><label>Motivo</label><input id="pn" value="Almoço"><label>Dia (vazio = todos os dias)</label><input id="pd" type="date"><label>Início</label><input id="pa" type="time" value="12:00"><label>Fim</label><input id="pb" type="time" value="13:00"><button class="bt" data-a="padd">Adicionar pausa</button></div>`;
  else if (U.at == "fe")
    b = `<h3 style="margin:14px 0 6px">Seções</h3><div class="card"><p class="mu">As seções organizam os cortes na home, no agendamento e no feed. Ao excluir uma seção, seus cortes passam para a primeira da lista.</p>${S.cat.map((k) => `<div class="row"><input value="${esc(k.name)}" data-c="catn" data-id="${k.id}" aria-label="Nome da seção">${S.cat.length > 1 ? `<button class="bt sm gh" data-a="delcat" data-id="${k.id}">${U.del == k.id ? "Confirmar" : "Excluir"}</button>` : ""}</div>`).join("")}<div class="row"><input id="kn" placeholder="Nova seção (ex.: Pacotes)"><button class="bt sm" data-a="addcat">Adicionar</button></div></div>
<h3 style="margin:14px 0 6px">Novo corte</h3><div class="card"><label>Nome</label><input id="cn"><label>Descrição (aparece no feed)</label><input id="cx"><label>Seção</label><select id="cs">${catopt("")}</select><div class="row"><div><label>Preço (R$)</label><input id="cp" type="number" min="0"></div><div><label>Duração (min)</label><input id="cd" type="number" value="30"></div></div><label>Foto do corte</label><input id="ci" type="file" accept="image/*"><p class="mu">Vídeos entram na versão com servidor.</p><button class="bt" data-a="addcut">Cadastrar corte</button></div>
<h3 style="margin:14px 0 6px">Cortes e feed</h3><p class="mu">Cada card é o corte e a publicação do feed. Edite tudo aqui, sem apagar nada.</p>${grp(
      S.sv,
      (s) => s.cat,
      (l) => l.map(cutcard).join(""),
    )}`;
  else if (U.at == "rl") b = rp();
  else
    b = `<h3 style="margin:14px 0 6px">Dados do site</h3><div class="card"><label>Endereço</label><input value="${esc(S.info.addr)}" data-c="addr" placeholder="Rua, número, bairro"><label>WhatsApp</label><input value="${esc(S.info.wa)}" data-c="wa"><label>Instagram (o @ da barbearia)</label><input value="${esc(S.info.ig)}" data-c="ig" placeholder="@ldbarbearia"></div>`;
  return `<div class="w">${seg(
    [
      ["ag", "Agenda"],
      ["hr", "Horários"],
      ["fe", "Cortes e feed"],
      ["rl", "Relatório"],
      ["st", "Site"],
    ],
    U.at,
    "at",
  )}${b}<button class="bt gh" style="margin-top:24px" data-a="out">Sair do painel</button></div>`;
}
const P = {
    home: '<path d="M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10"/>',
    cut: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M8.5 8l12 10M8.5 16L20 6"/>',
    cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    star: '<path d="M12 3l2.7 5.8 6.3.8-4.6 4.3 1.2 6.3L12 17l-5.6 3.2 1.2-6.3L3 9.6l6.3-.8z"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
    pin: '<path d="M12 21s7-6.2 7-11a7 7 0 10-14 0c0 4.8 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/>',
    wa: '<path d="M4 20l1.3-4.2A8 8 0 1112 20a8 8 0 01-3.8-1z"/><path d="M9 9c0 3 3 6 6 6"/>',
    phone:
      '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    ig: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r=".9" fill="currentColor" stroke="none"/>',
  },
  ic = (n, s = 20) =>
    `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n]}</svg>`,
  NV = [
    ["s-top", "home", "Início"],
    ["s-cortes", "cut", "Serviços"],
    ["book", "cal", "Agendar"],
    ["s-aval", "star", "Avaliações"],
    ["conta", "user", "Perfil"],
  ],
  LB = {
    "s-top": "Início",
    "s-cortes": "Serviços",
    "s-aval": "Avaliações",
    "s-rod": "Contato",
    book: "Agendar",
    conta: "Perfil",
  },
  cur0 = () => (U.v == "book" ? "book" : U.v == "conta" ? "conta" : "s-top"),
  navb = (c) =>
    NV.map(
      (n) =>
        `<button class="${c} ${n[0] == cur0() ? "on" : ""}" data-a="nv" data-v="${n[0]}" data-sec="${n[0]}">${ic(n[1], c == "ni" ? 22 : 20)}<span>${n[2]}</span></button>`,
    ).join(""),
  ph = () => {
    let n = dg(S.info.wa);
    if (n.length < 12) n = "55" + n;
    return n;
  },
  igh = () =>
    String(S.info.ig || "")
      .trim()
      .replace(/^https?:\/\/(www\.)?instagram\.com\//i, "")
      .replace(/^@/, "")
      .split(/[\/?#]/)[0],
  cts = () => {
    const ad = S.info.addr,
      ig = igh();
    return `<div class="ctw"><div class="dv"></div><div class="cts">${ad ? `<a class="ci" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(ad)}" target="_blank" rel="noopener" aria-label="Local">${ic("pin")}</a>` : `<button class="ci" data-a="nv" data-v="s-rod" aria-label="Local">${ic("pin")}</button>`}${dg(S.info.wa) ? `<a class="ci" href="https://wa.me/${ph()}" target="_blank" rel="noopener" aria-label="WhatsApp">${ic("wa")}</a>` : ""}${ig ? `<a class="ci" href="https://www.instagram.com/${encodeURIComponent(ig)}/" target="_blank" rel="noopener" aria-label="Instagram">${ic("ig")}</a>` : `<button class="ci" data-a="nv" data-v="s-rod" aria-label="Instagram">${ic("ig")}</button>`}</div></div>`;
  },
  side = () =>
    `<aside class="side2"><button class="lg" data-a="nv" data-v="s-top" aria-label="Início"><img src="${IM.rib}" alt="LD Barbearia"></button><nav class="sn2">${navb("sn")}</nav>${cts()}<div class="pl"></div></aside>`,
  mnav = () => `<nav class="mnav">${navb("ni")}</nav>`,
  fab = () =>
    `<button class="fab" data-a="fab" aria-label="Abrir menu">${ic("menu", 18)}<span id="fl">${LB[cur0()]}</span></button><div class="nsheet" id="ns" data-a="fab"><div class="nsc" data-a="nop"><div class="pl"></div><nav class="sn2" style="position:relative;z-index:1">${navb("sn")}</nav>${cts()}</div></div>`,
  hero = () =>
    U.v != "home"
      ? ""
      : `<section class="hero" id="s-top"><div class="hc"><h1 class="wm"><img src="${IM.word}" alt="LD Barbearia. Estilo, confiança e atitude."></h1><hr><p>Mais que um corte,<b>um estilo de vida.</b></p><button class="hbt" data-a="nv" data-v="book">${ic("cal")} Agendar horário ›</button></div></section>`,
  foot = () => {
    const i = S.info,
      w = S.work;
    return `<footer class="foot" id="s-rod"><div class="fg"><div><h5>Marca e propósito</h5><p>Estilo, confiança e atitude</p><p class="mu" style="margin-top:8px">Mais que um corte, um estilo de vida. Atendimento de primeira, precisão nos detalhes e o ambiente certo para você renovar o visual.</p></div><div><h5>Navegação rápida</h5><p>${NV.map((n) => `<button class="lnk fl2" data-a="nv" data-v="${n[0]}">${n[2]}</button>`).join(" | ")}</p></div><div><h5>Funcionamento e contato</h5><p><b>Horário:</b> ${w.days.map((d) => DS[d]).join(", ")}, das ${w.start} às ${w.end}</p><p><b>Endereço:</b> ${i.addr ? esc(i.addr) : "a definir"}</p><p><b>WhatsApp:</b> ${dg(i.wa) ? `<a href="https://wa.me/${ph()}" target="_blank" rel="noopener">${esc(i.wa)}</a>` : "a definir"}</p><p><b>Instagram:</b> ${igh() ? `<a href="https://www.instagram.com/${encodeURIComponent(igh())}/" target="_blank" rel="noopener">@${esc(igh())}</a>` : "a definir"}</p></div></div><p class="cp2">© 2026 LD Barbearia. Todos os direitos reservados.</p><button class="lnk" data-a="adm">Acesso do barbeiro</button></footer>`;
  };
function sync() {
  document.body.classList.toggle("sc", scrollY > 140);
  if (U.m != "c" || U.v != "home") return;
  let c = "s-top";
  ["s-top", "s-cortes", "s-aval", "s-rod"].forEach((i) => {
    const e = document.getElementById(i);
    if (e && e.getBoundingClientRect().top <= 160) c = i;
  });
  document
    .querySelectorAll("[data-sec]")
    .forEach((b) => b.classList.toggle("on", b.dataset.sec == c));
  const f = document.getElementById("fl");
  if (f) f.textContent = LB[c];
}
addEventListener("scroll", sync, { passive: true });
function render() {
  const c = U.m == "c",
    a = $("#app");
  a.className = U.top ? "in" : "";
  a.innerHTML = !c
    ? `<header class="ahd"><h1>Painel do barbeiro</h1></header>` + adm()
    : U.v == "reels"
      ? rv()
      : `<div class="shell">${side()}<main class="main"><header class="mtop"><img src="${IM.hz}" alt="LD Barbearia">${mnav()}</header>${hero()}${cli()}${foot()}</main></div>${fab()}`;
  if (U.scr) {
    const e = document.getElementById("p-" + U.scr);
    U.scr = null;
    e && e.scrollIntoView();
  } else if (U.gt) {
    const e = document.getElementById(U.gt);
    U.gt = null;
    e && e.scrollIntoView({ behavior: "smooth" });
  } else if (U.top) window.scrollTo(0, 0);
  U.top = 0;
  sync();
}
function book() {
  if (U.dr) {
    S.me.name = U.dr.n;
    S.me.phone = U.dr.p;
    U.dr = null;
    U.ed = 0;
  }
  const n = S.me.name.trim(),
    p = dg(S.me.phone),
    s = sv(U.sv);
  U.err = "";
  if (!U.sv) U.err = "Escolha o corte.";
  else if (!U.date || !U.time) U.err = "Escolha o dia e o horário.";
  else if (!n) U.err = "Informe seu nome.";
  else if (p.length < 10) U.err = "Informe o WhatsApp com DDD.";
  if (U.err) return;
  S.bk.push({
    id: "b" + Date.now(),
    date: U.date,
    time: U.time,
    sv: U.sv,
    name: n,
    phone: S.me.phone,
    price: pr(s),
    st: "agendado",
  });
  U.flash =
    "Agendado para " +
    fd(U.date) +
    " às " +
    U.time +
    ": " +
    s.name +
    ". Seu horário aparece abaixo.";
  U.sv = U.date = U.time = null;
  U.v = "home";
  U.h = [];
  U.top = 1;
}
document.addEventListener("click", (e) => {
  const t = e.target.closest("[data-a]");
  if (!t) return;
  const n = $("#nm");
  if (n && !n.disabled && $("#ph"))
    U.dr = {
      n: n.value,
      p: $("#ph").value,
      f: ($("#fq") || {}).value || S.me.freq,
    };
  const a = t.dataset.a,
    v = t.dataset.v,
    id = t.dataset.id,
    B = () => S.bk.find((x) => x.id == id);
  U.pe = "";
  U.ve = "";
  U.saved = "";
  if (!["del", "delfeed", "delcat"].includes(a)) U.del = "";
  if (a == "nop") return;
  if (a == "fab") {
    document.getElementById("ns").classList.toggle("open");
    return;
  }
  if (a == "go") {
    if (v == "book") U.h.push(U.v);
    else U.h = [];
    U.v = v;
    U.m = "c";
    U.flash = "";
    U.err = "";
    U.dr = null;
    U.ed = 0;
    U.top = 1;
  } else if (a == "svc") {
    U.sv = v;
    U.err = "";
  } else if (a == "peek") {
    const s = FD().find((x) => x.id == v);
    if (s) {
      U.h.push(U.v);
      U.v = "reels";
      U.scr = v;
      U.rs = v;
    } else U.pe = "Este corte não está no feed.";
  } else if (a == "reel") {
    U.h.push(U.v);
    U.v = "reels";
    U.scr = v;
    U.rs = v;
  } else if (a == "back") {
    U.v = U.h.pop() || "home";
    if (U.v == "reels" && U.rs) U.scr = U.rs;
    U.top = 1;
  } else if (a == "pick") {
    if (t.dataset.p) U.rs = t.dataset.p;
    U.h.push(U.v);
    U.sv = v;
    U.v = "book";
    U.top = 1;
  } else if (a == "allrv") U.allrv = !U.allrv;
  else if (a == "vall") {
    U.ex = U.ex || {};
    U.ex[v] = !U.ex[v];
  } else if (a == "nv") {
    if (v == "book") {
      if (U.v != "book") {
        U.h.push(U.v);
        U.v = "book";
        U.flash = "";
        U.top = 1;
      }
    } else if (v == "conta") {
      U.h = [];
      U.v = "conta";
      U.flash = "";
      U.dr = null;
      U.ed = 0;
      U.top = 1;
    } else {
      if (v != "s-rod" && U.v != "home") {
        U.h = [];
        U.v = "home";
        U.dr = null;
        U.ed = 0;
      }
      U.gt = v;
    }
  } else if (a == "nof") {
    const s = sv(id);
    s.nf = !s.nf;
  } else if (a == "like") {
    const f = (S.me.fav = S.me.fav || []),
      i = f.indexOf(v);
    i < 0 ? f.push(v) : f.splice(i, 1);
    save();
    document
      .querySelectorAll('[data-a=like][data-v="' + v + '"]')
      .forEach((x) => {
        x.classList.toggle("on", i < 0);
        x.textContent = i < 0 ? "♥" : "♡";
      });
    return;
  } else if (a == "tsv") U.sv = null;
  else if (a == "addcat") {
    const nv = $("#kn").value.trim();
    if (nv) S.cat.push({ id: "k" + Date.now(), name: nv });
  } else if (a == "delcat") {
    if (U.del == id) {
      S.cat = S.cat.filter((k) => k.id != id);
      S.sv.forEach((s) => {
        if (s.cat == id) s.cat = S.cat[0].id;
      });
      U.del = "";
    } else U.del = id;
  } else if (a == "cmts") {
    document.getElementById("sh-" + v).classList.toggle("open");
    return;
  } else if (a == "cclose") {
    document.getElementById("sh-" + v).classList.remove("open");
    return;
  } else if (a == "edit") U.ed = 1;
  else if (a == "savep") {
    const d = U.dr || { n: S.me.name, p: S.me.phone, f: S.me.freq };
    if (!d.n.trim()) U.ve = "Informe seu nome.";
    else if (dg(d.p).length < 10) U.ve = "Informe o WhatsApp com DDD.";
    else {
      S.me.name = d.n.trim();
      S.me.phone = d.p;
      if (d.f) S.me.freq = d.f;
      U.dr = null;
      U.ed = 0;
      U.saved = "Alterações salvas.";
    }
  } else if (a == "foff") {
    U.cf = null;
    const o = S.off,
      i = o.indexOf(v);
    if (i < 0) {
      const c = act((b) => b.date == v);
      if (c.length) blk(c, "Não dá para marcar folga em " + fd(v));
      else o.push(v);
    } else o.splice(i, 1);
  } else if (a == "cmn") {
    const d = new Date(U.cm[0], U.cm[1] + +v, 1);
    U.cm = [d.getFullYear(), d.getMonth()];
  } else if (a == "date") {
    U.date = v;
    U.time = null;
  } else if (a == "time") U.time = v;
  else if (a == "book") book();
  else if (a == "cc") B().st = "cancelado";
  else if (a == "rate") {
    const b = B();
    b.rt = +v;
    b.cm = ($("#cm" + id) || {}).value || "";
  } else if (a == "adm") {
    U.m = "a";
    U.top = 1;
  } else if (a == "out") {
    U.ok = 0;
    U.m = "c";
    U.v = "home";
    U.top = 1;
  } else if (a == "pin") {
    if ($("#pin").value == "1234") {
      U.ok = 1;
      U.perr = "";
    } else U.perr = "PIN incorreto.";
  } else if (a == "at") {
    U.at = v;
    U.cf = null;
  } else if (a == "cfx") U.cf = null;
  else if (a == "ok") B().st = "atendido";
  else if (a == "cx") B().st = "cancelado";
  else if (a == "dd") {
    const d = new Date(U.ad + "T12:00");
    d.setDate(d.getDate() + +v);
    U.ad = iso(d);
  } else if (a == "rm") {
    const d = new Date(U.rm[0], U.rm[1] + +v, 1);
    U.rm = [d.getFullYear(), d.getMonth()];
  } else if (a == "wd") {
    U.cf = null;
    const d = S.work.days,
      i = d.indexOf(+v);
    if (i < 0) d.push(+v);
    else {
      const c = act((b) => new Date(b.date + "T12:00").getDay() == +v);
      if (c.length)
        blk(c, "Não dá para tirar " + DS[+v] + " dos dias de trabalho");
      else d.splice(i, 1);
    }
  } else if (a == "mf") U.mf = !U.mf;
  else if (a == "madd") {
    const h = $("#mt").value,
      nv = $("#mn").value.trim(),
      s = sv($("#ms").value);
    if (h && nv) {
      S.bk.push({
        id: "m" + Date.now(),
        date: U.ad,
        time: h,
        sv: s.id,
        name: nv,
        phone: $("#mp").value,
        price: pr(s),
        st: "agendado",
      });
      U.mf = 0;
    }
  } else if (a == "padd") {
    const p = {
      id: "z" + Date.now(),
      d: $("#pd").value,
      a: $("#pa").value,
      b: $("#pb").value,
      n: $("#pn").value.trim() || "Pausa",
    };
    if (p.a && p.b && tm(p.b) > tm(p.a)) {
      U.cf = null;
      const c = act(
        (b) =>
          (!p.d || b.date == p.d) &&
          tm(b.time) < tm(p.b) &&
          tm(b.time) + S.work.step > tm(p.a),
      );
      if (c.length)
        blk(
          c,
          'Não dá para criar a pausa "' + p.n + '" das ' + p.a + " às " + p.b,
        );
      else S.pz.push(p);
    }
  } else if (a == "pdel") S.pz = S.pz.filter((p) => p.id != id);
  else if (a == "hide") {
    const s = sv(id);
    s.hide = !s.hide;
  } else if (a == "promo") {
    const p = (S.pm[id] = S.pm[id] || { pct: 10, on: false });
    p.on = !p.on;
  } else if (a == "del") {
    if (U.del == id) {
      S.sv = S.sv.filter((s) => s.id != id);
      delete S.pm[id];
      U.del = "";
    } else U.del = id;
  } else if (a == "addcut") {
    const nv = $("#cn").value.trim();
    if (!nv) return;
    const c = {
        id: "c" + Date.now(),
        name: nv,
        price: Math.max(0, +$("#cp").value || 0),
        min: +$("#cd").value || 30,
        cat: $("#cs").value,
        d: $("#cx").value.trim(),
        img: "",
        hide: false,
      },
      fl = $("#ci").files[0],
      ok = () => {
        S.sv.push(c);
        save();
        render();
      };
    fl
      ? shrink(fl, (d) => {
          c.img = d;
          ok();
        })
      : ok();
    return;
  }
  save();
  render();
});
document.addEventListener("keydown", (e) => {
  if (
    (e.key == "Enter" || e.key == " ") &&
    e.target.classList &&
    e.target.classList.contains("opt")
  ) {
    e.preventDefault();
    e.target.click();
  }
});
document.addEventListener("change", (e) => {
  const t = e.target,
    c = t.dataset.c,
    s = S.sv.find((x) => x.id == t.dataset.id);
  if (!c) return;
  if (c == "cat") {
    s.cat = t.value;
    save();
    render();
    return;
  } else if (c == "catn") {
    const k = S.cat.find((x) => x.id == t.dataset.id);
    if (k && t.value.trim()) k.name = t.value.trim();
  } else if (c == "start" || c == "end") {
    const o = S.work[c];
    S.work[c] = t.value;
    const k = act(
      (b) =>
        tm(b.time) < tm(S.work.start) ||
        tm(b.time) + S.work.step > tm(S.work.end),
    );
    if (k.length) {
      S.work[c] = o;
      blk(k, "Não dá para mudar o horário de funcionamento");
      save();
      render();
      return;
    }
  } else if (c == "step") S.work.step = +t.value;
  else if (c == "cname") {
    if (t.value.trim()) s.name = t.value.trim();
  } else if (c == "cdesc") s.d = t.value;
  else if (c == "min") s.min = Math.max(5, +t.value || 30);
  else if (c == "ptx") {
    const p = (S.pm[s.id] = S.pm[s.id] || { pct: 10, on: false });
    p.tx = t.value;
  } else if (c == "price") s.price = Math.max(0, +t.value || 0);
  else if (c == "pct") {
    const p = (S.pm[s.id] = S.pm[s.id] || { pct: 0, on: false });
    p.pct = Math.min(90, Math.max(0, +t.value || 0));
  } else if (c == "addr") S.info.addr = t.value;
  else if (c == "wa") S.info.wa = t.value;
  else if (c == "ig") S.info.ig = t.value;
  else if (c == "img" && t.files[0]) {
    shrink(t.files[0], (d) => {
      if (d) {
        s.img = d;
        save();
        render();
      }
    });
    return;
  }
  save();
});
render();
