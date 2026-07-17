(function () {
  const STORAGE_KEY = "hult-momentum-demo-v1";
  const STAGES = [
    {
      name: "Idea",
      detail: "Shaping the brief",
      weight: 1,
      color: "#7aa7ff",
    },
    {
      name: "Plan",
      detail: "Scope and milestones",
      weight: 2,
      color: "#6ee7c8",
    },
    {
      name: "Building",
      detail: "Work in progress",
      weight: 3,
      color: "#f5dc78",
    },
    {
      name: "PR Submitted",
      detail: "Waiting on review",
      weight: 4,
      color: "#ffad70",
    },
    {
      name: "Completed",
      detail: "Ready for showcase",
      weight: 5,
      color: "#77f2a6",
    },
  ];

  const FEATURED = [
    {
      id: "maya",
      name: "Maya Rivera",
      track: "Product Strategy",
      stage: 2,
      points: 146,
      pr: null,
      badge: false,
      blocker: "Needs a final pass on scope",
      support: 2,
      activity: "Updated roadmap and clarified milestones",
    },
    {
      id: "aarav",
      name: "Aarav Shah",
      track: "Data + AI",
      stage: 3,
      points: 171,
      pr: 138,
      badge: true,
      blocker: null,
      support: 1,
      activity: "PR linked and review requested",
    },
    {
      id: "lina",
      name: "Lina Chen",
      track: "UX Design",
      stage: 4,
      points: 196,
      pr: 126,
      badge: true,
      blocker: null,
      support: 3,
      activity: "Completed and mentoring two peers",
    },
    {
      id: "theo",
      name: "Theo Johnson",
      track: "Operations",
      stage: 1,
      points: 98,
      pr: null,
      badge: false,
      blocker: "Waiting on a research interview",
      support: 0,
      activity: "Defined the next milestone",
    },
  ];

  const FIRST = [
    "Maya",
    "Aarav",
    "Lina",
    "Theo",
    "Sofia",
    "Omar",
    "Priya",
    "Ben",
    "Fatima",
    "Lucas",
    "Nia",
    "Diego",
    "Zara",
    "Noah",
    "Ava",
    "Hassan",
    "Leah",
    "Ethan",
    "Mina",
    "Jonah",
  ];

  const LAST = [
    "Rivera",
    "Shah",
    "Chen",
    "Johnson",
    "Patel",
    "Ali",
    "Khan",
    "Nguyen",
    "Santos",
    "Brown",
    "Lopez",
    "Kim",
    "Garcia",
    "Wright",
    "Taylor",
    "Meyer",
    "Clark",
    "Walker",
    "Hall",
    "Young",
  ];

  const now = new Date();
  const showcase = new Date(now);
  showcase.setDate(showcase.getDate() + 11);

  const dom = {
    statusMessage: document.getElementById("status-message"),
    completionRing: document.getElementById("completion-ring"),
    completionValue: document.getElementById("completion-value"),
    activeValue: document.getElementById("active-value"),
    prsValue: document.getElementById("prs-value"),
    helpsValue: document.getElementById("helps-value"),
    daysValue: document.getElementById("days-value"),
    stagePills: document.getElementById("stage-pills"),
    filterPills: document.getElementById("filter-pills"),
    stageFunnel: document.getElementById("stage-funnel"),
    peopleGrid: document.getElementById("people-grid"),
    prFeed: document.getElementById("pr-feed"),
    supportFeed: document.getElementById("support-feed"),
    selectedName: document.getElementById("selected-name"),
    selectedStage: document.getElementById("selected-stage"),
    selectedMeta: document.getElementById("selected-meta"),
    leaderboard: document.getElementById("leaderboard"),
  };

  const defaultState = createSeededState();
  let state = loadState() ?? defaultState;

  render();

  document.addEventListener("click", (event) => {
    const target = event.target.closest("[data-action]");
    if (!target) return;

    const action = target.dataset.action;
    if (action === "reset-demo") {
      state = createSeededState();
      saveState();
      render("Demo reset to the full classroom seed data.");
      return;
    }

    if (action === "run-demo") {
      runDemoMoment();
      return;
    }

    if (action === "advance-stage") {
      mutateSelected((person) => {
        if (person.stage < STAGES.length - 1) {
          person.stage += 1;
          person.points += 14 + person.stage * 4;
          if (person.stage >= 3 && !person.pr) {
            person.pr = 140 + person.id.length;
          }
          if (person.stage === 4) {
            person.badge = true;
          }
          person.activity = `Advanced to ${STAGES[person.stage].name.toLowerCase()}`;
          person.lastUpdate = "Updated just now";
          state.lastAction = `${person.name} moved into ${STAGES[person.stage].name}.`;
        }
      });
      return;
    }

    if (action === "link-pr") {
      mutateSelected((person) => {
        person.stage = Math.max(person.stage, 3);
        person.pr = 142;
        person.points += 18;
        person.activity = "PR #142 linked to the program repo";
        person.lastUpdate = "Linked PR #142";
        state.lastAction = `${person.name} linked PR #142 and is now review-ready.`;
      });
      return;
    }

    if (action === "award-badge") {
      mutateSelected((person) => {
        person.badge = true;
        person.points += 12;
        person.activity = "Momentum badge awarded for consistency";
        state.lastAction = `${person.name} earned a momentum badge.`;
      });
      return;
    }

    if (action === "offer-help") {
      mutateSelected((person) => {
        person.blocker = null;
        person.support += 1;
        person.points += 9;
        person.activity = "Peer blocker cleared with cohort help";
        state.lastAction = `${person.name} got support from a peer and cleared a blocker.`;
      });
      return;
    }

    const personButton = target.closest("[data-person-id]");
    if (personButton) {
      state.selectedId = personButton.dataset.personId;
      saveState();
      render(`Focused on ${getSelectedPerson().name}.`);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    state.filter = "All";
    saveState();
    render("Filter cleared.");
  });

  function createSeededState() {
    const participants = FEATURED.map((person) => ({
      ...person,
      stageLabel: STAGES[person.stage].name,
      stageDetail: STAGES[person.stage].detail,
      lastUpdate: "Recently synced",
      color: STAGES[person.stage].color,
    }));

    for (let i = FEATURED.length; i < 60; i += 1) {
      const first = FIRST[i % FIRST.length];
      const last = LAST[(i * 3) % LAST.length];
      const stage = i % STAGES.length;
      const points = 82 + stage * 22 + (i % 7) * 5;
      participants.push({
        id: `${first.toLowerCase()}-${last.toLowerCase()}-${i}`,
        name: `${first} ${last}`,
        track: ["Product", "Data", "Design", "Strategy", "Operations"][i % 5],
        stage,
        points,
        pr: stage >= 3 ? 100 + i : null,
        badge: stage >= 4 || i % 4 === 0,
        blocker: stage <= 1 && i % 3 === 0 ? "Needs a review buddy" : null,
        support: i % 4,
        activity: stage >= 3 ? "Review requested in the program repo" : "Working on milestones",
        stageLabel: STAGES[stage].name,
        stageDetail: STAGES[stage].detail,
        lastUpdate: "Synced today",
        color: STAGES[stage].color,
      });
    }

    return {
      selectedId: "maya",
      filter: "All",
      lastAction: "Ready for the classroom demo.",
      participants,
      updatedAt: Date.now(),
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function saveState() {
    state.updatedAt = Date.now();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }

  function mutateSelected(mutator) {
    const person = getSelectedPerson();
    if (!person) return;
    mutator(person);
    syncPerson(person);
    saveState();
    render(state.lastAction);
  }

  function syncPerson(person) {
    person.stage = clamp(person.stage, 0, STAGES.length - 1);
    person.stageLabel = STAGES[person.stage].name;
    person.stageDetail = STAGES[person.stage].detail;
    person.color = STAGES[person.stage].color;
    if (person.stage === 4 && !person.pr) {
      person.pr = 150;
    }
  }

  function getSelectedPerson() {
    return state.participants.find((person) => person.id === state.selectedId) ?? state.participants[0];
  }

  function runDemoMoment() {
    const person = getSelectedPerson();
    if (!person) return;
    person.stage = Math.max(person.stage, 2);
    person.pr = 142;
    person.badge = true;
    person.points += 34;
    person.support += 1;
    person.blocker = null;
    person.activity = "Demo moment: PR linked, badge earned, blocker cleared";
    person.lastUpdate = "Updated during the demo";
    state.selectedId = person.id;
    state.lastAction = `${person.name} moved into the spotlight demo moment.`;
    syncPerson(person);
    saveState();
    render(state.lastAction);
  }

  function render(message) {
    if (message) {
      dom.statusMessage.textContent = message;
    } else {
      dom.statusMessage.textContent = state.lastAction;
    }

    const selected = getSelectedPerson();
    const counts = STAGES.map((stage, index) => ({
      ...stage,
      count: state.participants.filter((person) => person.stage === index).length,
    }));
    const completed = counts[4].count;
    const active = state.participants.filter((person) => person.stage >= 1 && person.stage <= 3).length;
    const prs = state.participants.filter((person) => Boolean(person.pr)).length;
    const helps = state.participants.reduce((sum, person) => sum + person.support, 0);
    const completion = Math.round((completed / state.participants.length) * 100);
    const daysRemaining = Math.max(0, Math.ceil((showcase - Date.now()) / 86400000));

    dom.completionValue.textContent = `${completion}%`;
    dom.activeValue.textContent = String(active);
    dom.prsValue.textContent = String(prs);
    dom.helpsValue.textContent = String(helps);
    dom.daysValue.textContent = String(daysRemaining);
    dom.completionRing.style.background = `radial-gradient(circle at center, rgba(7, 17, 31, 0.95) 0 58%, transparent 59%), conic-gradient(var(--accent) 0 ${completion}%, rgba(255, 255, 255, 0.06) ${completion}% 100%)`;

    renderStagePills();
    renderFilters();
    renderFunnel(counts);
    renderPeople();
    renderSelected(selected);
    renderPrFeed();
    renderSupportFeed();
    renderLeaderboard();
    saveState();
  }

  function renderStagePills() {
    dom.stagePills.innerHTML = STAGES.map(
      (stage) => `<span class="pill">${stage.name}</span>`,
    ).join("");
  }

  function renderFilters() {
    const options = ["All", ...STAGES.map((stage) => stage.name)];
    dom.filterPills.innerHTML = options
      .map(
        (option) =>
          `<button class="pill ${state.filter === option ? "active" : ""}" data-filter="${option}" type="button">${option}</button>`,
      )
      .join("");

    dom.filterPills.querySelectorAll("[data-filter]").forEach((button) => {
      button.addEventListener("click", () => {
        state.filter = button.dataset.filter;
        saveState();
        render(`Filter set to ${state.filter}.`);
      });
    });
  }

  function renderFunnel(counts) {
    dom.stageFunnel.innerHTML = counts
      .map((stage) => {
        const width = Math.max(12, Math.round((stage.count / state.participants.length) * 100));
        return `
          <div class="stage-row">
            <div>
              <div class="stage-name">${stage.name}</div>
              <div class="subtle">${stage.detail}</div>
            </div>
            <div class="stage-track">
              <div class="stage-fill" style="width:${width}%; background: linear-gradient(90deg, ${stage.color}, rgba(255,255,255,0.9));"></div>
            </div>
            <div class="stage-count">${stage.count}</div>
          </div>
        `;
      })
      .join("");
  }

  function renderPeople() {
    const filtered = state.participants.filter((person) => {
      if (state.filter === "All") return true;
      return person.stageLabel === state.filter;
    });

    dom.peopleGrid.innerHTML = filtered
      .slice(0, 12)
      .map((person) => {
        const initials = person.name
          .split(" ")
          .map((part) => part[0])
          .join("")
          .slice(0, 2);
        return `
          <button class="people-card ${person.id === state.selectedId ? "active" : ""}" data-person-id="${person.id}" type="button">
            <div class="people-head">
              <div class="avatar" style="--hue: ${avatarHue(person.id)}">${initials}</div>
              <div>
                <strong>${person.name}</strong>
                <div class="meta">${person.track}</div>
              </div>
            </div>
            <div class="meta">${person.stageLabel} - ${person.activity}</div>
            <div class="pill-row">
              ${person.pr ? `<span class="pill">PR #${person.pr}</span>` : `<span class="pill">No PR yet</span>`}
              ${person.badge ? `<span class="pill">Badge</span>` : ""}
            </div>
          </button>
        `;
      })
      .join("");
  }

  function renderSelected(person) {
    const prLabel = person.pr ? `PR #${person.pr}` : "Waiting on a PR";
    const blocker = person.blocker ?? "No blocker right now";
    dom.selectedName.textContent = person.name;
    dom.selectedStage.textContent = person.stageLabel;
    dom.selectedMeta.innerHTML = `
      <h3>${person.track}</h3>
      <p>${person.activity}</p>
      <div class="selected-stats">
        <div class="stat-box"><span>Points</span><strong>${person.points}</strong></div>
        <div class="stat-box"><span>GitHub</span><strong>${prLabel}</strong></div>
        <div class="stat-box"><span>Help status</span><strong>${person.support} helps</strong></div>
        <div class="stat-box"><span>Blocker</span><strong>${blocker}</strong></div>
      </div>
    `;
  }

  function renderPrFeed() {
    const prs = state.participants
      .filter((person) => person.pr)
      .sort((a, b) => b.pr - a.pr)
      .slice(0, 4);

    dom.prFeed.innerHTML = prs
      .map(
        (person) => `
          <div class="feed-item">
            <div>
              <strong>${person.name} linked PR #${person.pr}</strong>
              <span>${person.stageLabel} - ${person.track}</span>
            </div>
            <div class="subtle">${person.badge ? "Badge earned" : "In review"}</div>
          </div>
        `,
      )
      .join("");
  }

  function renderSupportFeed() {
    const needsHelp = state.participants
      .filter((person) => person.blocker)
      .slice(0, 4);

    dom.supportFeed.innerHTML = needsHelp
      .map(
        (person) => `
          <div class="support-item">
            <strong>${person.name} needs a hand</strong>
            <p>${person.blocker}</p>
            <span>${person.support} peer helps so far</span>
          </div>
        `,
      )
      .join("");
  }

  function renderLeaderboard() {
    const leaders = [...state.participants]
      .sort((a, b) => b.points - a.points)
      .slice(0, 8);

    dom.leaderboard.innerHTML = leaders
      .map(
        (person, index) => `
          <div class="leader-item">
            <div class="rank">${index + 1}</div>
            <div>
              <strong>${person.name}</strong>
              <div class="meta">${person.stageLabel} - ${person.track}</div>
            </div>
            <div class="score">${person.points}</div>
          </div>
        `,
      )
      .join("");
  }

  function avatarHue(seed) {
    let hash = 0;
    for (let i = 0; i < seed.length; i += 1) {
      hash = (hash * 31 + seed.charCodeAt(i)) % 360;
    }
    return hash;
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }
})();
