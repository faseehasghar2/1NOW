/* Data layer. Everything is kept in localStorage so the prototype runs with no server.
   The shapes mirror what a real backend would hold: campaigns, pledges (donations), updates.
   A pledge only counts toward "raised" once the treasurer confirms the transfer receipt. */
(function () {
  const KEY = "rfwo.fundraising.v1";
  const day = 86400000;
  const now = () => Date.now();

  function seed() {
    const t = now();
    const campaigns = [
      {
        id: "meals-care-homes", status: "active", sample: true, category: "Food Drives",
        title: "Sponsor meal boxes for Lahore care homes",
        place: "Orphanages and care homes, Lahore", organizer: "RFWO Program Team",
        goal: 40000, deadline: t + 21 * day, created: t - 9 * day,
        story: "RFWO has already delivered meal boxes, juice and treats to Waduha Care Home and ESRAH Orphanage. This fundraiser funds the next round of drives, so more children and elderly residents get a proper meal.\n\nEvery contribution goes toward boxes packed and handed out by RFWO volunteers. After the drive we publish the location, date and the number of people reached.",
        sampleNote: "Target and amounts are sample figures. RFWO has not yet published a per-box cost."
      },
      {
        id: "summer-water", status: "active", sample: true, category: "Water Distribution",
        title: "Clean drinking water for the summer heat",
        place: "Public spots and neighbourhoods, Lahore", organizer: "RFWO Program Team",
        goal: 25000, deadline: t + 35 * day, created: t - 4 * day,
        story: "Our Community Water Drive at Dubai Chowk handed out 96 bottles in peak summer. Help us repeat it at more locations, so people working and travelling in the heat have safe water.",
        sampleNote: "Sample target for demonstration."
      },
      {
        id: "hygiene-kits", status: "active", sample: true, category: "Educational Sessions",
        title: "Hygiene kits and health sessions for girls",
        place: "Orphan centres, Lahore", organizer: "RFWO Program Team",
        goal: 30000, deadline: t + 28 * day, created: t - 14 * day,
        story: "More than 80 girls have joined our menstrual health and hygiene sessions. Each kit holds a pouch, sample sanitary pads and travel soap. This fundraiser covers kits and materials for the next sessions.",
        sampleNote: "Sample target for demonstration."
      },
      {
        id: "elder-visits", status: "active", sample: true, category: "Support Visits",
        title: "Care packages for elderly residents",
        place: "Old age homes, Lahore", organizer: "RFWO Program Team",
        goal: 20000, deadline: t + 14 * day, created: t - 2 * day,
        story: "Our visit to Khursheed Old Age Home reached 35 residents. We want to keep visiting, with essentials and company. Your gift funds the supplies for the next visits.",
        sampleNote: "Sample target for demonstration."
      }
    ];
    const names = ["Ayesha K.", "Bilal R.", "Sana M.", "Usman A.", "Hira S.", "Zain U.", "Maryam F.", "Ali H."];
    const pledges = [];
    const plan = { "meals-care-homes": [5000, 2500, 1000, 3000, 500, 2000], "summer-water": [2000, 1500, 5000, 1000], "hygiene-kits": [3000, 1000, 2500, 500, 4000], "elder-visits": [1000, 500, 2000] };
    let n = 0;
    Object.keys(plan).forEach(cid => plan[cid].forEach((amt, i) => {
      pledges.push({
        id: "p" + (++n), ref: "RFWO-S" + String(1000 + n), campaignId: cid, amount: amt,
        name: names[(n + i) % names.length], anonymous: i % 4 === 3, message: i % 3 === 0 ? "Jazakallah khair, keep going." : "",
        status: "confirmed", created: t - (n % 8 + 1) * day, sample: true
      });
    }));
    const updates = [
      { id: "u1", campaignId: "meals-care-homes", created: t - 3 * day, text: "Volunteers confirmed for the next drive. We are shortlisting care homes and will publish the location and date." }
    ];
    return { campaigns, pledges, updates, admin: false };
  }

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) { /* storage blocked: fall through to in-memory seed */ }
    return seed();
  }

  let state = load();

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* ignore: still works in memory */ }
  }

  const uid = (p) => p + Math.random().toString(36).slice(2, 8);
  const refCode = () => "RFWO-" + Math.random().toString(36).slice(2, 6).toUpperCase() + Math.floor(10 + Math.random() * 89);

  const Store = {
    get state() { return state; },
    reset() { state = seed(); save(); },
    campaigns(filter) { return state.campaigns.filter(filter || (() => true)); },
    campaign(id) { return state.campaigns.find(c => c.id === id); },
    pledges(cid) { return state.pledges.filter(p => !cid || p.campaignId === cid); },
    pledge(ref) { return state.pledges.find(p => p.ref === ref); },
    updates(cid) { return state.updates.filter(u => u.campaignId === cid).sort((a, b) => b.created - a.created); },
    raised(cid) { return state.pledges.filter(p => p.campaignId === cid && p.status === "confirmed").reduce((s, p) => s + p.amount, 0); },
    donors(cid) { return state.pledges.filter(p => p.campaignId === cid && p.status === "confirmed").length; },
    daysLeft(c) { return Math.max(0, Math.ceil((c.deadline - now()) / day)); },

    addPledge(data) {
      const p = { id: uid("p"), ref: refCode(), status: "awaiting", created: now(), sample: false, ...data };
      state.pledges.push(p); save(); return p;
    },
    setPledge(ref, patch) { const p = Store.pledge(ref); if (p) { Object.assign(p, patch); save(); } return p; },

    addCampaign(data) {
      const base = (data.title || "fundraiser").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "fundraiser";
      let id = base, i = 2;
      while (Store.campaign(id)) id = base + "-" + i++;
      const c = { id, status: "pending", sample: false, created: now(), ...data };
      state.campaigns.push(c); save(); return c;
    },
    setCampaign(id, patch) { const c = Store.campaign(id); if (c) { Object.assign(c, patch); save(); } return c; },

    addUpdate(cid, text) { state.updates.push({ id: uid("u"), campaignId: cid, created: now(), text }); save(); },
    setAdmin(v) { state.admin = !!v; save(); }
  };

  window.Store = Store;
})();
