/* ICONIC AWARDS front-end demo.
   Data is stored in localStorage for this browser only.
   This is not a secure multi-user voting backend. */
(() => {
  "use strict";
  const KEY_USERS = "iconic_demo_users";
  const KEY_SESSION = "iconic_demo_session";
  const KEY_VOTES = "iconic_demo_votes";
  const categories = [
    {id:"artist",name:"Top Artist",icon:"♫",desc:"Music and performance"},
    {id:"photographer",name:"Top Photographer",icon:"◎",desc:"Visual storytelling"},
    {id:"creator",name:"Top Content Creator",icon:"▶",desc:"Digital creativity"},
    {id:"designer",name:"Best Designer",icon:"✎",desc:"Design and visual arts"},
    {id:"influencer",name:"Best Influencer",icon:"✦",desc:"Positive influence"},
    {id:"filmmaker",name:"Best Film Maker",icon:"▣",desc:"Film and video"},
    {id:"comedian",name:"Best Comedian",icon:"☻",desc:"Comedy and entertainment"},
    {id:"rising",name:"Rising Star",icon:"★",desc:"Emerging talent"}
  ];
  const nominees = [
    {id:"n1",name:"Khalif Kairos",category:"artist",tag:"Artist",votes:245,initials:"KK",tone:"linear-gradient(135deg,#c99c71,#544052)"},
    {id:"n2",name:"Amina Lens",category:"photographer",tag:"Photographer",votes:188,initials:"AL",tone:"linear-gradient(135deg,#b8c6c9,#65506d)"},
    {id:"n3",name:"Jay Vibes",category:"creator",tag:"Content Creator",votes:162,initials:"JV",tone:"linear-gradient(135deg,#e5b77a,#4e6679)"},
    {id:"n4",name:"Diana Arts",category:"designer",tag:"Designer",votes:129,initials:"DA",tone:"linear-gradient(135deg,#c77d91,#4a3d63)"},
    {id:"n5",name:"Brian Cee",category:"influencer",tag:"Influencer",votes:97,initials:"BC",tone:"linear-gradient(135deg,#d5a87b,#3e4d61)"},
    {id:"n6",name:"Maya Frames",category:"photographer",tag:"Photographer",votes:86,initials:"MF",tone:"linear-gradient(135deg,#9caeb3,#56455c)"},
    {id:"n7",name:"Timo Films",category:"filmmaker",tag:"Film Maker",votes:74,initials:"TF",tone:"linear-gradient(135deg,#b37d56,#343c56)"},
    {id:"n8",name:"Nia Laughs",category:"comedian",tag:"Comedian",votes:65,initials:"NL",tone:"linear-gradient(135deg,#d9a77b,#7b5360)"},
    {id:"n9",name:"Eli Nova",category:"rising",tag:"Rising Star",votes:52,initials:"EN",tone:"linear-gradient(135deg,#b4a0d4,#43536a)"}
  ];
  const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
  const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));
  const currentUser = () => read(KEY_SESSION, null);
  const categoryById = id => categories.find(c => c.id === id);
  const nomineeById = id => nominees.find(n => n.id === id);
  const votes = () => read(KEY_VOTES, []);
  const escapeHtml = value => String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const toast = message => {
    const old = document.querySelector(".toast"); if (old) old.remove();
    const el = document.createElement("div"); el.className = "toast"; el.textContent = message;
    document.body.appendChild(el); setTimeout(() => el.remove(), 3000);
  };
  const openAuth = mode => {
    const modal = document.getElementById("authModal"); if (!modal) return;
    modal.hidden = false; setAuthMode(mode || "login");
    const first = modal.querySelector('input[name="email"]'); if (first) first.focus();
  };
  let authMode = "login";
  function setAuthMode(mode) {
    authMode = mode;
    const title = document.getElementById("authTitle"), subtitle = document.getElementById("authSubtitle");
    const nameField = document.getElementById("nameField"), submit = document.getElementById("authSubmit");
    if (!title) return;
    title.textContent = mode === "register" ? "Create your account" : "Welcome back";
    subtitle.textContent = mode === "register" ? "Join the community and make your voice count." : "Log in to continue celebrating talent.";
    nameField.hidden = mode !== "register";
    nameField.querySelector("input").required = mode === "register";
    submit.textContent = mode === "register" ? "Create account" : "Login";
    document.querySelectorAll(".auth-tab").forEach(tab => tab.classList.toggle("active", tab.dataset.tab === mode));
    const message = document.getElementById("authMessage"); if (message) message.textContent = "";
  }
  function bindAuth() {
    document.querySelectorAll("[data-auth]").forEach(btn => btn.addEventListener("click", () => openAuth(btn.dataset.auth)));
    document.querySelectorAll("[data-tab]").forEach(btn => btn.addEventListener("click", () => setAuthMode(btn.dataset.tab)));
    const modal = document.getElementById("authModal");
    document.getElementById("closeAuth")?.addEventListener("click", () => modal.hidden = true);
    modal?.addEventListener("click", e => { if (e.target === modal) modal.hidden = true; });
    document.addEventListener("keydown", e => { if (e.key === "Escape" && modal) modal.hidden = true; });
    document.getElementById("authForm")?.addEventListener("submit", e => {
      e.preventDefault();
      const form = new FormData(e.currentTarget), email = String(form.get("email")).trim().toLowerCase();
      const password = String(form.get("password")), message = document.getElementById("authMessage");
      const users = read(KEY_USERS, []);
      if (authMode === "register") {
        const name = String(form.get("name")).trim();
        if (!name) { message.textContent = "Please enter your name."; return; }
        if (users.some(u => u.email === email)) { message.textContent = "An account with this email already exists in this browser."; return; }
        // Demo only: do not store real credentials in localStorage.
        const user = {id: "u" + Date.now(), name, email};
        users.push({...user, passwordDemo: password}); write(KEY_USERS, users); write(KEY_SESSION, user);
        modal.hidden = true; toast("Account created. Welcome to Iconic Awards!"); refreshAccountUI();
      } else {
        const user = users.find(u => u.email === email && u.passwordDemo === password);
        if (!user) { message.textContent = "Email or password is incorrect."; return; }
        write(KEY_SESSION, {id:user.id,name:user.name,email:user.email});
        modal.hidden = true; toast("You are now logged in."); refreshAccountUI();
      }
    });
  }
  function refreshAccountUI() {
    const user = currentUser();
    const link = document.getElementById("headerAccount"); if (link) { link.hidden = !user; if (user) link.textContent = user.name.split(" ")[0] + "'s account"; }
    const name = document.getElementById("welcomeName"); if (name) name.textContent = user ? user.name.split(" ")[0] : "Guest";
  }
  function renderCategoryCards() {
    const target = document.getElementById("homeCategories"); if (!target) return;
    target.innerHTML = categories.slice(0,8).map(c => `<a class="category-card" href="categories.html?category=${encodeURIComponent(c.id)}"><div class="category-icon">${c.icon}</div><h3>${c.name}</h3><p>${c.desc}</p></a>`).join("");
  }
  function nomineeCard(n, showVote = false) {
    const cat = categoryById(n.category);
    const existing = votes().some(v => v.category === n.category && v.userId === currentUser()?.id);
    return `<article class="nominee-card"><div class="nominee-photo" style="background:${n.tone}"><span>${n.initials}</span></div><div class="nominee-info"><small>${cat?.name || n.tag}</small><h3>${n.name}</h3><p>${n.tag}</p><div class="nominee-footer"><span class="vote-count">★ ${n.votes} demo votes</span>${showVote ? `<button class="vote-btn" data-vote="${n.id}" ${existing ? "disabled" : ""}>${existing ? "Voted" : "Vote now"}</button>` : `<button class="vote-mini" data-open-category="${n.category}">View category →</button>`}</div></div></article>`;
  }
  function renderFeatured() {
    const target = document.getElementById("featuredNominees"); if (!target) return;
    target.innerHTML = nominees.slice(0,4).map(n => nomineeCard(n)).join("");
    target.querySelectorAll("[data-open-category]").forEach(b => b.addEventListener("click", () => location.href = `categories.html?category=${b.dataset.openCategory}`));
  }
  function renderVotingPage() {
    const host = document.getElementById("categoryGroups"); if (!host) return;
    const filter = document.getElementById("categoryFilter"), search = document.getElementById("nomineeSearch");
    categories.forEach(c => { const opt = document.createElement("option"); opt.value = c.id; opt.textContent = c.name; filter.appendChild(opt); });
    const params = new URLSearchParams(location.search); if (params.has("category")) filter.value = params.get("category");
    const draw = () => {
      const q = search.value.trim().toLowerCase(), chosen = filter.value;
      const filtered = categories.filter(c => chosen === "all" || c.id === chosen).map(c => ({...c, people:nominees.filter(n => n.category === c.id && (n.name.toLowerCase().includes(q) || c.name.toLowerCase().includes(q)))})).filter(c => c.people.length);
      const count = filtered.reduce((sum,c)=>sum+c.people.length,0);
      document.getElementById("resultsCount").textContent = `${count} nominee${count===1?"":"s"}`;
      host.innerHTML = filtered.length ? filtered.map(c => `<section class="category-group"><div class="category-group-heading"><h2>${c.icon} ${c.name}</h2><span>${c.people.length} nominee${c.people.length===1?"":"s"}</span></div><div class="nominee-grid">${c.people.map(n=>nomineeCard(n,true)).join("")}</div></section>`).join("") : `<div class="empty-state">No nominees match your search. Try another name or category.</div>`;
      host.querySelectorAll("[data-vote]").forEach(btn => btn.addEventListener("click", () => castVote(btn.dataset.vote)));
    };
    search.addEventListener("input", draw); filter.addEventListener("change", draw); draw();
  }
  function castVote(id) {
    const user = currentUser();
    if (!user) { openAuth("login"); toast("Please log in before voting."); return; }
    const nominee = nomineeById(id); if (!nominee) return;
    const all = votes();
    if (all.some(v => v.userId === user.id && v.category === nominee.category)) { toast("You have already voted in this category."); renderVotingPage(); return; }
    all.push({userId:user.id,nomineeId:id,category:nominee.category,createdAt:new Date().toISOString()});
    write(KEY_VOTES, all); nominee.votes += 1;
    // Keep local demo totals consistent between page refreshes.
    const localTotals = read("iconic_demo_totals", {});
    localTotals[id] = (localTotals[id] || 0) + 1; write("iconic_demo_totals", localTotals);
    toast(`Your vote for ${nominee.name} has been recorded in this browser.`);
    renderVotingPage(); renderDashboard();
  }
  function applyLocalTotals() {
    const totals = read("iconic_demo_totals", {});
    nominees.forEach(n => { n.votes += Number(totals[n.id] || 0); });
  }
  function renderDashboard() {
    const history = document.getElementById("voteHistory"); if (!history) return;
    const user = currentUser(), mine = user ? votes().filter(v => v.userId === user.id).sort((a,b)=>b.createdAt.localeCompare(a.createdAt)) : [];
    document.getElementById("myVoteCount").textContent = mine.length;
    document.getElementById("myCategoryCount").textContent = new Set(mine.map(v=>v.category)).size;
    document.getElementById("memberStatus").textContent = user ? "Active" : "Guest";
    history.innerHTML = mine.length ? mine.map(v => { const n=nomineeById(v.nomineeId), c=categoryById(v.category); return `<div class="history-item"><div><strong>${escapeHtml(n?.name || "Nominee")}</strong><small>${escapeHtml(c?.name || "Category")} · ${new Date(v.createdAt).toLocaleString()}</small></div><span class="history-check">✓</span></div>`; }).join("") : `<div class="empty-state">${user ? "You haven't voted yet. Explore the nominees and cast your first vote." : "Log in or create an account to see your voting history."}<br><br><a class="text-link" href="categories.html">Browse nominees →</a></div>`;
  }
  function setupDashboard() {
    document.getElementById("logoutButton")?.addEventListener("click", () => { localStorage.removeItem(KEY_SESSION); refreshAccountUI(); renderDashboard(); toast("You have been logged out."); });
  }
  function setupMenu() {
    document.getElementById("menuToggle")?.addEventListener("click", () => document.getElementById("mainNav")?.classList.toggle("open"));
  }
  function init() {
    applyLocalTotals(); bindAuth(); setupMenu(); setupDashboard(); refreshAccountUI();
    renderCategoryCards(); renderFeatured(); renderVotingPage(); renderDashboard();
    document.getElementById("year") && (document.getElementById("year").textContent = new Date().getFullYear());
  }
  document.addEventListener("DOMContentLoaded", init);
})();