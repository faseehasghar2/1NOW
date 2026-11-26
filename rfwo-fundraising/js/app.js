/* RFWO fundraising prototype: hash-routed single page app, no build step. */
(function () {
  const C = window.RFWO_CONFIG, S = window.Store;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const main = $("#main");

  // Everything user-typed passes through esc() before it reaches innerHTML.
  const esc = (v) => String(v == null ? "" : v).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
  const pkr = (n) => "PKR " + Math.round(n).toLocaleString("en-PK");
  const dateFmt = (t) => new Date(t).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  const initials = (n) => (n || "?").trim().split(/\s+/).slice(0, 2).map(w => w[0]).join("").toUpperCase();
  const artClass = (cat) => ({ "Water Distribution": "art-water", "Educational Sessions": "art-edu", "Support Visits": "art-visit", "Community Welfare": "art-welfare", "Awareness Programs": "art-aware", "Disaster Relief": "art-relief" }[cat] || "");
  const pct = (c) => Math.min(100, Math.round((S.raised(c.id) / c.goal) * 100));
  const paraHtml = (t) => String(t || "").split(/\n{2,}/).map(p => "<p>" + esc(p).replace(/\n/g, "<br>") + "</p>").join("");

  let toastTimer;
  function toast(msg) {
    const t = $("#toast"); t.textContent = msg; t.classList.add("show");
    clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("show"), 2400);
  }
  function copy(text) {
    const done = () => toast("Copied");
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done, () => toast("Copy failed, select the text instead"));
    else toast("Copy not available, select the text instead");
  }
  const wa = (msg) => "https://wa.me/" + C.whatsappNumber + "?text=" + encodeURIComponent(msg);
  const waShare = (msg) => "https://wa.me/?text=" + encodeURIComponent(msg);

  /* ---------- shared pieces ---------- */
  function campaignCard(c) {
    const raised = S.raised(c.id), left = S.daysLeft(c);
    return `<a class="card" href="#campaign-${esc(c.id)}">
      <div class="card-art ${artClass(c.category)}"><span>${esc(c.category)}</span></div>
      <div class="card-body">
        <div>${c.sample ? '<span class="tag tag-sample">Sample</span> ' : ""}${c.status === "pending" ? '<span class="tag tag-pending">In review</span>' : ""}</div>
        <h3>${esc(c.title)}</h3>
        <div class="card-meta">${esc(c.place)}</div>
        <div style="margin-top:auto">
          <div class="progress" role="progressbar" aria-valuenow="${pct(c)}" aria-valuemin="0" aria-valuemax="100" aria-label="Funded"><i style="width:${pct(c)}%"></i></div>
          <div class="progress-meta"><span><b>${pkr(raised)}</b> of ${pkr(c.goal)}</span><span>${pct(c)}%${c.status === "active" ? " &middot; " + left + "d left" : ""}</span></div>
        </div>
      </div></a>`;
  }
  function initiativeCard(i) {
    return `<article class="card">
      <div class="card-body">
        <div><span class="tag">${esc(i.type)}</span> <span class="card-meta">${esc(i.when)}</span></div>
        <h3>${esc(i.title)}</h3>
        <div class="card-meta">${esc(i.place)}</div>
        <ul class="list" style="gap:6px;margin-top:6px">${i.stats.map(s => `<li style="border:0;padding:0;justify-content:space-between"><span class="muted">${esc(s[0])}</span><b>${esc(s[1])}</b></li>`).join("")}</ul>
        ${i.sponsor ? `<div class="card-meta">Sponsored by ${esc(i.sponsor)}</div>` : ""}
      </div></article>`;
  }
  const statsHtml = (rows) => `<div class="stats">${rows.map(r => `<div class="stat"><b>${esc(r[0])}</b><span>${esc(r[1])}</span></div>`).join("")}</div>`;

  /* ---------- views ---------- */
  function viewHome() {
    const active = S.campaigns(c => c.status === "active");
    const feat = active[0];
    return `
    <section class="hero"><div class="wrap hero-grid">
      <div>
        <p class="eyebrow" style="color:var(--gold)">Fundraisers by RFWO &middot; Lahore</p>
        <h1>Turn compassion into <em>a meal, a kit, a bottle of water.</em></h1>
        <p class="lead">Back an RFWO drive, or start a fundraiser for a cause in your community. Every drive is reported afterwards with its real location and numbers.</p>
        <div class="hero-actions">
          <a class="btn btn-gold" href="#campaigns">Browse fundraisers</a>
          <a class="btn btn-ghost-light" href="#start">Start a fundraiser</a>
        </div>
      </div>
      ${feat ? `<div class="hero-card"><p class="eyebrow">Featured</p>${campaignCard(feat).replace('class="card"', 'class="card" style="box-shadow:none"')}</div>` : ""}
    </div></section>

    <section class="block"><div class="wrap">
      <div class="section-head"><div><p class="eyebrow">Our impact so far</p><h2>Real numbers from seven completed initiatives</h2></div><a href="#impact">See every initiative</a></div>
      ${statsHtml(C.impact.slice(0, 4))}
    </div></section>

    <section class="block alt"><div class="wrap">
      <div class="section-head"><div><p class="eyebrow">Open now</p><h2>Fundraisers you can back</h2></div><a href="#campaigns">View all</a></div>
      <div class="grid">${active.slice(0, 4).map(campaignCard).join("") || '<p class="empty">No open fundraisers yet.</p>'}</div>
    </div></section>

    <section class="block"><div class="wrap">
      <div class="section-head"><div><p class="eyebrow">How it works</p><h2>Simple, direct and accountable</h2></div></div>
      <div class="grid">
        <div class="panel"><h3>1. Pick a cause</h3><p class="muted">Choose an RFWO fundraiser, or start your own for a need you know about.</p></div>
        <div class="panel"><h3>2. Send by Easypaisa</h3><p class="muted">Donations are direct Easypaisa transfers. You get a reference code to include.</p></div>
        <div class="panel"><h3>3. Share the receipt</h3><p class="muted">Send the receipt on WhatsApp. The treasurer confirms it and the total updates.</p></div>
        <div class="panel"><h3>4. See the result</h3><p class="muted">After each drive RFWO posts what it did, where, and how many people it reached.</p></div>
      </div>
    </div></section>`;
  }

  const filter = { q: "", cat: "" };
  function viewCampaigns() {
    const q = filter.q.toLowerCase(), cat = filter.cat;
    const list = S.campaigns(c => (c.status === "active" || c.status === "completed") && (!cat || c.category === cat) && (!q || (c.title + " " + c.place + " " + c.story).toLowerCase().includes(q)));
    return `<section class="block"><div class="wrap">
      <p class="eyebrow">Fundraisers</p><h1 style="font-size:2.2rem">Back a cause in Lahore</h1>
      <form class="filters" data-form="filter" role="search">
        <input type="search" name="q" placeholder="Search fundraisers" value="${esc(filter.q)}" aria-label="Search fundraisers">
        <select name="cat" aria-label="Category" style="width:auto;border-radius:999px">
          <option value="">All categories</option>
          ${C.categories.map(x => `<option ${x === cat ? "selected" : ""}>${esc(x)}</option>`).join("")}
        </select>
        <button class="btn btn-green btn-sm" type="submit">Filter</button>
      </form>
      <div class="grid">${list.map(campaignCard).join("") || '<p class="empty">Nothing matches. Try another search, or <a href="#start">start a fundraiser</a>.</p>'}</div>
    </div></section>`;
  }

  function viewCampaign(id) {
    const c = S.campaign(id);
    if (!c) return notFound();
    const raised = S.raised(c.id), donors = S.donors(c.id), ups = S.updates(c.id);
    const recent = S.pledges(c.id).filter(p => p.status === "confirmed").sort((a, b) => b.created - a.created).slice(0, 8);
    const open = c.status === "active" && S.daysLeft(c) >= 0;
    const url = location.href.split("#")[0] + "#campaign-" + c.id;
    return `<div class="wrap">
      <div class="crumbs"><a href="#campaigns">&larr; All fundraisers</a></div>
      <div class="campaign-grid">
        <div>
          <div class="campaign-hero ${artClass(c.category)}"><span>${esc(c.category)}</span></div>
          <p>${c.sample ? '<span class="tag tag-sample">Sample</span> ' : ""}${c.status === "pending" ? '<span class="tag tag-pending">In review</span> ' : ""}${c.status === "completed" ? '<span class="tag tag-ok">Completed</span> ' : ""}</p>
          <h1 style="font-size:2.2rem">${esc(c.title)}</h1>
          <p class="muted">${esc(c.place)} &middot; Organised by ${esc(c.organizer)} &middot; Started ${dateFmt(c.created)}</p>
          ${c.status === "pending" ? '<div class="sample-note">This fundraiser is waiting for RFWO review. It will open for donations once the treasurer approves it.</div>' : ""}
          ${c.sample && c.sampleNote ? `<div class="sample-note">${esc(c.sampleNote)}</div>` : ""}
          <div class="story panel"><h2 style="font-size:1.4rem">The story</h2>${paraHtml(c.story)}</div>
          <div class="panel" style="margin-top:20px"><h2 style="font-size:1.4rem">Updates</h2>
            ${ups.length ? `<div class="timeline">${ups.map(u => `<div><time>${dateFmt(u.created)}</time><p style="margin:.2rem 0 0">${esc(u.text)}</p></div>`).join("")}</div>` : '<p class="muted">No updates yet. The organiser posts progress here.</p>'}
          </div>
        </div>
        <aside class="sticky">
          <div class="panel">
            <div class="big-raised">${pkr(raised)}</div>
            <div class="muted small">raised of ${pkr(c.goal)} goal &middot; ${donors} confirmed donation${donors === 1 ? "" : "s"}</div>
            <div class="progress" style="margin:12px 0" role="progressbar" aria-valuenow="${pct(c)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct(c)}%"></i></div>
            <div class="progress-meta"><span>${pct(c)}% funded</span><span>${open ? S.daysLeft(c) + " days left" : "Closed"}</span></div>
            ${open ? donateForm(c) : '<p class="muted" style="margin-top:14px">This fundraiser is not accepting donations right now.</p>'}
            <div class="share-row">
              <button class="btn btn-ghost btn-sm" data-action="copy" data-text="${esc(url)}">Copy link</button>
              <a class="btn btn-ghost btn-sm" target="_blank" rel="noopener" href="${esc(waShare("Please support: " + c.title + " " + url))}">Share on WhatsApp</a>
            </div>
          </div>
          <div class="panel" style="margin-top:16px"><h3>Recent donors</h3>
            ${recent.length ? `<ul class="list">${recent.map(p => `<li><span class="avatar">${p.anonymous ? "?" : esc(initials(p.name))}</span><div><b>${p.anonymous ? "Anonymous" : esc(p.name)}</b> &middot; ${pkr(p.amount)}<div class="muted small">${dateFmt(p.created)}${p.message ? " &middot; &ldquo;" + esc(p.message) + "&rdquo;" : ""}</div></div></li>`).join("")}</ul>` : '<p class="muted">Be the first to donate.</p>'}
          </div>
        </aside>
      </div></div>`;
  }

  function donateForm(c) {
    const amts = [500, 1000, 2500, 5000];
    return `<form data-form="donate" data-id="${esc(c.id)}" style="margin-top:14px" novalidate>
      <div><div class="small" style="font-weight:600;margin-bottom:6px">Amount (PKR)</div>
        <div class="chips" role="group" aria-label="Quick amounts">${amts.map(a => `<button type="button" class="chip" aria-pressed="false" data-action="amt" data-amt="${a}">${a.toLocaleString("en-PK")}</button>`).join("")}</div></div>
      <label>Or enter an amount<input type="number" name="amount" min="100" step="50" inputmode="numeric" placeholder="e.g. 1500"></label>
      <label>Your name<input type="text" name="name" autocomplete="name" maxlength="60" required></label>
      <label>Message (optional)<input type="text" name="message" maxlength="140"></label>
      <label class="check"><input type="checkbox" name="anonymous"> Hide my name from the public list</label>
      <div class="err" data-err></div>
      <button class="btn btn-gold btn-block" type="submit">Donate by Easypaisa</button>
      <p class="hint" style="margin:0">You will get a reference code and transfer details. No card details are collected here.</p>
    </form>`;
  }

  function viewPledge(ref) {
    const p = S.pledge(ref); if (!p) return notFound();
    const c = S.campaign(p.campaignId); const P = C.payment;
    const msg = `Assalam o Alaikum. I sent ${pkr(p.amount)} to RFWO via ${P.method} for "${c ? c.title : "a fundraiser"}". Reference: ${p.ref}. Name: ${p.name}. Receipt attached.`;
    const statusTag = { awaiting: '<span class="tag tag-pending">Awaiting your transfer</span>', receipt: '<span class="tag tag-pending">Receipt sent, awaiting confirmation</span>', confirmed: '<span class="tag tag-ok">Confirmed. Thank you!</span>', rejected: '<span class="tag tag-bad">Not matched</span>' }[p.status];
    return `<section class="block"><div class="wrap" style="max-width:760px">
      <p class="eyebrow">Your donation</p><h1 style="font-size:2.1rem">Complete your ${pkr(p.amount)} donation</h1>
      <p>${statusTag} &nbsp; <span class="muted">Reference <b>${esc(p.ref)}</b> &middot; ${c ? esc(c.title) : ""}</span></p>
      <div class="panel">
        <ol class="steps">
          <li><div><b>Copy the ${esc(P.method)} number</b>
            <div class="pay-box" style="margin-top:8px">
              <div class="kv"><span class="muted">${esc(P.method)} number</span><span><b>${esc(P.number)}</b> <button class="copy" data-action="copy" data-text="${esc(P.number)}">Copy</button></span></div>
              <div class="kv"><span class="muted">Account holder</span><span><b style="font-family:inherit">${esc(P.holder)}</b></span></div>
              <div class="kv"><span class="muted">Amount</span><span><b>${pkr(p.amount)}</b> <button class="copy" data-action="copy" data-text="${p.amount}">Copy</button></span></div>
            </div>
            <p class="small muted" style="margin:8px 0 0">${C.demo ? esc(P.note) : esc(P.holder) + " is RFWO's " + esc(P.holderRole) + ". " + esc(P.note)}</p></div></li>
          <li><div><b>Send from your ${esc(P.method)} or bank app</b><p class="muted" style="margin:.2rem 0 0">Add the reference <b>${esc(p.ref)}</b> in the note if the app lets you.</p></div></li>
          <li><div><b>Share the receipt</b><p class="muted" style="margin:.2rem 0 .6rem">RFWO confirms it, then your gift appears on the fundraiser.</p>
            ${C.demo ? '<div class="sample-note" style="margin:0">Demo only: no real transfer or receipt is needed. Press the button below to see what happens next.</div>' : `<div class="share-row" style="margin:0"><a class="btn btn-green btn-sm" target="_blank" rel="noopener" href="${esc(wa(msg))}">Send receipt on WhatsApp</a></div><p class="small muted" style="margin:.6rem 0 0">Or email it to <b>${esc(C.email)}</b> with the reference in the subject.</p>`}</div></li>
        </ol>
        ${p.status === "awaiting" ? `<hr style="border:0;border-top:1px solid var(--line);margin:18px 0"><button class="btn btn-gold" data-action="receipt-sent" data-ref="${esc(p.ref)}">I have sent the receipt</button>` : ""}
      </div>
      <p style="margin-top:18px"><a href="#campaign-${esc(p.campaignId)}">&larr; Back to the fundraiser</a></p>
    </div></section>`;
  }

  function viewStart() {
    return `<section class="block"><div class="wrap" style="max-width:760px">
      <p class="eyebrow">Start a fundraiser</p><h1 style="font-size:2.2rem">Raise funds for a need in your community</h1>
      <p class="muted">Submit your fundraiser for review. RFWO's treasurer checks it, then it opens for donations. Donations are sent to RFWO and spent on the stated need, and the result is reported back.</p>
      <div class="panel"><form data-form="start" novalidate>
        <label>Fundraiser title<input type="text" name="title" maxlength="90" required placeholder="e.g. Winter blankets for elderly residents"></label>
        <label>Category<select name="category">${C.categories.map(x => `<option>${esc(x)}</option>`).join("")}</select></label>
        <label>Where will it happen?<input type="text" name="place" maxlength="90" required placeholder="Place and area in Lahore"></label>
        <label>Goal (PKR)<input type="number" name="goal" min="1000" step="500" inputmode="numeric" required placeholder="e.g. 25000"></label>
        <label>End date<input type="date" name="deadline" required></label>
        <label>The story<textarea name="story" required maxlength="2000" placeholder="Who needs help, what will the money buy, and how will you report back?"></textarea></label>
        <label>Your name<input type="text" name="organizer" maxlength="60" required></label>
        <label>Phone or email for follow-up<input type="text" name="contact" maxlength="80" required><span class="hint">Only RFWO's team sees this. It is not shown on the page.</span></label>
        <div class="err" data-err></div>
        <button class="btn btn-gold" type="submit">Submit for review</button>
      </form></div>
    </div></section>`;
  }

  function viewImpact() {
    return `<section class="block"><div class="wrap">
      <p class="eyebrow">Impact</p><h1 style="font-size:2.2rem">Seven completed initiatives, reported plainly</h1>
      <p class="muted" style="max-width:62ch">These figures come from RFWO's activity records as published on rfwo.org. Each initiative below names its location and numbers.</p>
      ${statsHtml(C.impact)}
      <h2 style="margin-top:40px">The path so far</h2>
      <div class="grid">${C.completed.map(initiativeCard).join("")}</div>
    </div></section>`;
  }

  function viewHow() {
    return `<section class="block"><div class="wrap" style="max-width:820px">
      <p class="eyebrow">How it works</p><h1 style="font-size:2.2rem">From your donation to the people who need it</h1>
      <div class="panel"><h3>Donating</h3><p>RFWO accepts donations by direct ${esc(C.payment.method)} transfer. You choose a fundraiser, get a reference code, send the transfer, and share the receipt on WhatsApp or email.</p>
        <h3>Confirmation</h3><p>The treasurer matches each receipt to its reference. Only confirmed donations count toward a fundraiser's total, so the numbers on the page are the numbers received.</p>
        <h3>Reporting</h3><p>When a drive happens, RFWO publishes the location, date and figures: meal boxes, bottles, kits, people reached. The same standard applies to every fundraiser.</p>
        <h3>Starting a fundraiser</h3><p>Anyone can propose one. RFWO reviews it before it opens, and the organiser posts updates as the work gets done.</p>
        <h3>Prototype limits</h3><p class="muted">This build has no server. Data lives in your browser, there is no login, and no money moves online. A production version needs a backend, treasurer login, and receipt storage.</p></div>
    </div></section>`;
  }

  function viewAdmin(tab) {
    const st = S.state;
    if (!st.admin) {
      return `<section class="block"><div class="wrap" style="max-width:560px"><div class="panel">
        <p class="eyebrow">Treasurer</p><h1 style="font-size:1.8rem">Treasurer view</h1>
        <p class="muted">Confirm donation receipts, approve fundraisers and post updates. This prototype has no login, so anyone who opens this page can use it. A real deployment must put it behind authentication.</p>
        <button class="btn btn-green" data-action="admin-on">Open treasurer view</button></div></div></section>`;
    }
    tab = tab || "pledges";
    const pend = st.pledges.filter(p => p.status === "awaiting" || p.status === "receipt");
    const pendingC = st.campaigns.filter(c => c.status === "pending");
    const tabBtn = (id, label) => `<button class="tab" role="tab" aria-selected="${tab === id}" data-action="tab" data-tab="${id}">${label}</button>`;
    let body = "";
    if (tab === "pledges") {
      const rows = st.pledges.slice().sort((a, b) => b.created - a.created);
      body = rows.length ? `<div class="table-wrap"><table><thead><tr><th>Ref</th><th>Donor</th><th>Fundraiser</th><th>Amount</th><th>Status</th><th></th></tr></thead><tbody>
        ${rows.map(p => { const c = S.campaign(p.campaignId); const tag = { awaiting: '<span class="tag tag-pending">Awaiting transfer</span>', receipt: '<span class="tag tag-pending">Receipt sent</span>', confirmed: '<span class="tag tag-ok">Confirmed</span>', rejected: '<span class="tag tag-bad">Rejected</span>' }[p.status];
          return `<tr><td><b>${esc(p.ref)}</b><div class="muted small">${dateFmt(p.created)}</div></td><td>${esc(p.name)}${p.sample ? ' <span class="tag tag-sample">Sample</span>' : ""}</td><td>${c ? esc(c.title) : ""}</td><td>${pkr(p.amount)}</td><td>${tag}</td>
          <td><div class="row-actions">${p.status === "awaiting" || p.status === "receipt" ? `<button class="btn btn-green btn-sm" data-action="confirm" data-ref="${esc(p.ref)}">Confirm</button><button class="btn btn-ghost btn-sm" data-action="reject" data-ref="${esc(p.ref)}">Reject</button>` : ""}</div></td></tr>`; }).join("")}
        </tbody></table></div>` : '<p class="empty">No donations yet.</p>';
    } else if (tab === "campaigns") {
      body = `<div class="table-wrap"><table><thead><tr><th>Fundraiser</th><th>Organiser</th><th>Goal</th><th>Raised</th><th>Status</th><th></th></tr></thead><tbody>
        ${st.campaigns.map(c => `<tr><td><b>${esc(c.title)}</b><div class="muted small">${esc(c.category)} &middot; ${esc(c.place)}</div>${c.contact ? `<div class="muted small">Contact: ${esc(c.contact)}</div>` : ""}</td><td>${esc(c.organizer)}</td><td>${pkr(c.goal)}</td><td>${pkr(S.raised(c.id))}</td>
        <td><span class="tag ${c.status === "active" ? "tag-ok" : c.status === "pending" ? "tag-pending" : ""}">${esc(c.status)}</span></td>
        <td><div class="row-actions">
          ${c.status === "pending" ? `<button class="btn btn-green btn-sm" data-action="approve" data-id="${esc(c.id)}">Approve</button><button class="btn btn-ghost btn-sm" data-action="decline" data-id="${esc(c.id)}">Decline</button>` : ""}
          ${c.status === "active" ? `<button class="btn btn-ghost btn-sm" data-action="complete" data-id="${esc(c.id)}">Mark completed</button>` : ""}
          ${c.status === "completed" ? `<button class="btn btn-ghost btn-sm" data-action="reopen" data-id="${esc(c.id)}">Reopen</button>` : ""}
        </div></td></tr>`).join("")}</tbody></table></div>`;
    } else {
      body = `<form data-form="update" style="max-width:620px" novalidate>
        <label>Fundraiser<select name="cid">${st.campaigns.map(c => `<option value="${esc(c.id)}">${esc(c.title)}</option>`).join("")}</select></label>
        <label>Update<textarea name="text" required maxlength="600" placeholder="What happened? Where, when, how many people reached?"></textarea></label>
        <div class="err" data-err></div><button class="btn btn-green" type="submit">Post update</button></form>`;
    }
    return `<section class="block"><div class="wrap">
      <div class="section-head"><div><p class="eyebrow">Treasurer</p><h1 style="font-size:2rem;margin:0">Donations and fundraisers</h1></div>
        <div class="row-actions">${resetArmed ? '<button class="btn btn-danger btn-sm" data-action="reset-yes">Yes, reset everything</button><button class="btn btn-ghost btn-sm" data-action="reset-no">Cancel</button>' : '<button class="btn btn-ghost btn-sm" data-action="reset">Reset demo data</button>'}<button class="btn btn-ghost btn-sm" data-action="admin-off">Close treasurer view</button></div></div>
      <div class="stats" style="margin-bottom:22px">
        <div class="stat"><b>${pend.length}</b><span>Donations to confirm</span></div>
        <div class="stat"><b>${pendingC.length}</b><span>Fundraisers in review</span></div>
        <div class="stat"><b>${pkr(st.pledges.filter(p => p.status === "confirmed").reduce((s, p) => s + p.amount, 0))}</b><span>Confirmed in this browser</span></div></div>
      <div class="tabs" role="tablist">${tabBtn("pledges", "Donations")}${tabBtn("campaigns", "Fundraisers")}${tabBtn("updates", "Post an update")}</div>
      <div class="panel">${body}</div></div></section>`;
  }

  const notFound = () => `<section class="block"><div class="wrap empty"><h1>We could not find that page</h1><p><a href="#home">Go home</a> or <a href="#campaigns">browse fundraisers</a>.</p></div></section>`;

  /* ---------- router ----------
     Hash names are plain words so a link like #campaign-summer-water survives sharing:
     home, campaigns, campaign-<id>, pledge-<ref>, start, impact, how, treasurer. */
  let adminTab = "pledges";
  let resetArmed = false;
  function route() {
    const raw = decodeURIComponent(location.hash.replace(/^#/, "")) || "home";
    const dash = raw.indexOf("-");
    const name = dash === -1 ? raw : raw.slice(0, dash), arg = dash === -1 ? "" : raw.slice(dash + 1);
    let html, nav = "", title = "RFWO Fundraisers";
    switch (name) {
      case "home": html = viewHome(); break;
      case "campaigns": html = viewCampaigns(); nav = "campaigns"; title = "Fundraisers"; break;
      case "campaign": { html = viewCampaign(arg); const c = S.campaign(arg); if (c) title = c.title; nav = "campaigns"; break; }
      case "pledge": html = viewPledge(arg); title = "Your donation"; break;
      case "start": html = viewStart(); title = "Start a fundraiser"; break;
      case "impact": html = viewImpact(); nav = "impact"; title = "Impact"; break;
      case "how": html = viewHow(); nav = "how"; title = "How it works"; break;
      case "treasurer": html = viewAdmin(adminTab); nav = "admin"; title = "Treasurer"; break;
      default: html = notFound();
    }
    main.innerHTML = html;
    document.title = title + " | RFWO Fundraisers";
    $$("[data-nav]").forEach(a => a.classList.toggle("active", a.dataset.nav === nav));
    $("#nav").classList.remove("open"); $("#navToggle").setAttribute("aria-expanded", "false");
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", route);

  /* ---------- events ---------- */
  document.addEventListener("click", (e) => {
    const t = e.target.closest("[data-action]"); if (!t) return;
    const a = t.dataset.action;
    if (a === "copy") return copy(t.dataset.text);
    if (a === "amt") {
      const form = t.closest("form"); form.elements.amount.value = t.dataset.amt;
      $$("[data-action=amt]", form).forEach(b => b.setAttribute("aria-pressed", String(b === t))); return;
    }
    if (a === "receipt-sent") { S.setPledge(t.dataset.ref, { status: "receipt" }); toast("Thanks. RFWO will confirm your receipt."); return route(); }
    if (a === "admin-on") { S.setAdmin(true); return route(); }
    if (a === "admin-off") { S.setAdmin(false); return route(); }
    if (a === "tab") { adminTab = t.dataset.tab; return route(); }
    if (a === "confirm") { S.setPledge(t.dataset.ref, { status: "confirmed" }); toast("Donation confirmed"); return route(); }
    if (a === "reject") { S.setPledge(t.dataset.ref, { status: "rejected" }); toast("Donation marked as not matched"); return route(); }
    if (a === "approve") { S.setCampaign(t.dataset.id, { status: "active" }); toast("Fundraiser approved"); return route(); }
    if (a === "decline") { S.setCampaign(t.dataset.id, { status: "declined" }); toast("Fundraiser declined"); return route(); }
    if (a === "complete") { S.setCampaign(t.dataset.id, { status: "completed" }); toast("Marked completed"); return route(); }
    if (a === "reopen") { S.setCampaign(t.dataset.id, { status: "active" }); toast("Reopened"); return route(); }
    if (a === "reset") { resetArmed = true; return route(); }
    if (a === "reset-no") { resetArmed = false; return route(); }
    if (a === "reset-yes") { resetArmed = false; S.reset(); toast("Demo data reset"); return route(); }
  });

  document.addEventListener("submit", (e) => {
    const f = e.target.closest("form[data-form]"); if (!f) return;
    e.preventDefault();
    const kind = f.dataset.form, v = (n) => (f.elements[n] ? f.elements[n].value.trim() : ""), err = $("[data-err]", f);
    const fail = (m) => { if (err) err.textContent = m; };

    if (kind === "filter") { filter.q = v("q"); filter.cat = v("cat"); route(); return; }

    if (kind === "donate") {
      const amount = Math.round(Number(v("amount")));
      if (!amount || amount < 100) return fail("Please enter an amount of PKR 100 or more.");
      if (!v("name")) return fail("Please enter your name.");
      const p = S.addPledge({ campaignId: f.dataset.id, amount, name: v("name"), message: v("message"), anonymous: f.elements.anonymous.checked });
      location.hash = "#pledge-" + p.ref; return;
    }

    if (kind === "start") {
      const goal = Math.round(Number(v("goal"))), end = new Date(v("deadline")).getTime();
      for (const n of ["title", "place", "story", "organizer", "contact"]) if (!v(n)) return fail("Please fill in every field.");
      if (!goal || goal < 1000) return fail("Goal must be at least PKR 1,000.");
      if (!end || end < Date.now()) return fail("Choose an end date in the future.");
      const c = S.addCampaign({ title: v("title"), category: v("category"), place: v("place"), goal, deadline: end + 86399000, story: v("story"), organizer: v("organizer"), contact: v("contact") });
      toast("Submitted for RFWO review"); location.hash = "#campaign-" + c.id; return;
    }

    if (kind === "update") {
      if (!v("text")) return fail("Write an update first.");
      S.addUpdate(v("cid"), v("text")); toast("Update posted"); route(); return;
    }
  });

  $("#navToggle").addEventListener("click", () => {
    const open = $("#nav").classList.toggle("open"); $("#navToggle").setAttribute("aria-expanded", String(open));
  });

  route();
})();
