// 1. State
let allSessions = [];
let activeDay = "friday";
let activeFilter = "all";
let searchQuery = "";
let savedTitles = JSON.parse(localStorage.getItem("savedSessions")) || [];

// 2. Grab DOM elements
const scheduleGrid = document.getElementById("schedule-grid");
const dayButtons = document.querySelectorAll(".tab-btn");
const filterButtons = document.querySelectorAll(".filter-btn");
const searchInput = document.getElementById("search-input");
const savedSummary = document.getElementById("saved-summary");

// 3. Helper: extract dollar amount from fee string (e.g. "+$25 Materials Fee" -> 25)
function getFeeAmount(feeText) {
  const match = feeText.match(/\$(\d+)/);
  return match ? Number(match[1]) : 0;
}

// 4. Update the Saved Sessions & Total Fees summary bar
function updateSavedSummary() {
  const savedItems = allSessions.filter((s) => savedTitles.includes(s.title));
  const totalFees = savedItems.reduce((sum, s) => sum + getFeeAmount(s.fee), 0);
  const label = savedItems.length === 1 ? "session" : "sessions";

  const clearBtnHtml =
    savedItems.length > 0
      ? `<button type="button" id="clear-saved-btn" class="clear-btn">Clear All</button>`
      : "";

  savedSummary.innerHTML = `Saved: <strong>${savedItems.length}</strong> ${label} &bull; Extra fees: <strong>$${totalFees}</strong>${clearBtnHtml}`;

  const clearBtn = document.getElementById("clear-saved-btn");
  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      savedTitles = [];
      localStorage.setItem("savedSessions", JSON.stringify(savedTitles));
      updateSavedSummary();
      renderSchedule();
    });
  }
}

// 5. Helper: build a single session card's HTML (for Friday/Saturday/Sunday tabs)
function buildCardHtml(session) {
  const isIncluded = session.fee.toLowerCase() === "included";
  const badgeClass = isIncluded ? "badge included" : "badge fee";
  const isSaved = savedTitles.includes(session.title);

  return `
    <article class="session-card">
      <div class="card-meta">
        <span class="time">${session.time}</span>
        <span class="${badgeClass}">${session.fee}</span>
      </div>
      <h3>${session.title}</h3>
      <p class="details"><strong>Room:</strong> ${session.room} &bull; <strong>Host:</strong> ${session.host}</p>
      <p>${session.description}</p>
      <div class="card-footer">
        <button
          class="save-btn ${isSaved ? "saved" : ""}"
          data-title="${session.title.replace(/"/g, "&quot;")}"
        >
          ${isSaved ? "Saved ✓" : "+ Save to My Schedule"}
        </button>
      </div>
    </article>
  `;
}

// 6. Filter & render matching session cards (or compact 3-column planner on "saved" tab)
function renderSchedule() {
  const q = searchQuery.trim().toLowerCase();

  // Day-Planner Calendar View for "My Schedule ★"
  if (activeDay === "saved") {
    const savedItems = allSessions.filter((session) => {
      const isSaved = savedTitles.includes(session.title);
      const matchesCategory = activeFilter === "all" || session.category === activeFilter;
      const matchesSearch =
        !q ||
        session.title.toLowerCase().includes(q) ||
        session.room.toLowerCase().includes(q) ||
        session.host.toLowerCase().includes(q) ||
        session.description.toLowerCase().includes(q);
      return isSaved && matchesCategory && matchesSearch;
    });

    if (savedItems.length === 0) {
      scheduleGrid.innerHTML = `<p class="details">No saved sessions yet. Click "+ Save to My Schedule" on any day to fill your planner.</p>`;
      return;
    }

    const days = [
      { key: "friday", label: "Friday", date: "Oct 16" },
      { key: "saturday", label: "Saturday", date: "Oct 17" },
      { key: "sunday", label: "Sunday", date: "Oct 18" }
    ];

    const columnsHtml = days
      .map(({ key, label, date }) => {
        const dayItems = savedItems.filter((s) => s.day === key);

        const slotsHtml =
          dayItems.length > 0
            ? dayItems
                .map((session) => {
                  const isIncluded = session.fee.toLowerCase() === "included";
                  const slotClass = isIncluded ? "planner-slot" : "planner-slot has-fee";
                  const badgeClass = isIncluded ? "badge included" : "badge fee";
                  const safeTitle = session.title.replace(/"/g, "&quot;");

                  return `
                    <div class="${slotClass}" tabindex="0">
                      <div class="planner-slot-top">
                        <span class="planner-time">${session.time}</span>
                        <button
                          type="button"
                          class="save-btn planner-remove"
                          data-title="${safeTitle}"
                          title="Remove from My Schedule"
                          aria-label="Remove ${safeTitle}"
                        >&times;</button>
                      </div>
                      <h4>${session.title}</h4>

                      <!-- Hover / focus detail popover -->
                      <div class="planner-popover" role="tooltip">
                        <p class="popover-meta"><strong>Room:</strong> ${session.room}</p>
                        <p class="popover-meta"><strong>Host:</strong> ${session.host}</p>
                        <p class="popover-desc">${session.description}</p>
                        <span class="${badgeClass}">${session.fee}</span>
                      </div>
                    </div>
                  `;
                })
                .join("")
            : `<p class="planner-empty">No sessions saved</p>`;

        return `
          <div class="planner-column">
            <div class="planner-day-header">
              <h3>${label}</h3>
              <span class="planner-date">${date}</span>
            </div>
            <div class="planner-slots">
              ${slotsHtml}
            </div>
          </div>
        `;
      })
      .join("");

    scheduleGrid.innerHTML = `<div class="planner-board">${columnsHtml}</div>`;
    return;
  }

  // Standard day view
  const filtered = allSessions.filter((session) => {
    const matchesDay = session.day === activeDay;
    const matchesCategory = activeFilter === "all" || session.category === activeFilter;
    const matchesSearch =
      !q ||
      session.title.toLowerCase().includes(q) ||
      session.room.toLowerCase().includes(q) ||
      session.host.toLowerCase().includes(q) ||
      session.description.toLowerCase().includes(q);
    return matchesDay && matchesCategory && matchesSearch;
  });

  if (filtered.length === 0) {
    scheduleGrid.innerHTML = `<p class="details">No sessions match your current filter or search.</p>`;
    return;
  }

  scheduleGrid.innerHTML = filtered.map(buildCardHtml).join("");
}

// 7. Load schedule data from JSON
async function loadSchedule() {
  try {
    const response = await fetch("schedule.json");
    if (!response.ok) {
      throw new Error("Could not load schedule.json");
    }
    allSessions = await response.json();
    updateSavedSummary();
    renderSchedule();
  } catch (error) {
    scheduleGrid.innerHTML = `<p class="details">Unable to load the schedule right now.</p>`;
    console.error(error);
  }
}

// 8. Handle Save / Remove button clicks via event delegation
scheduleGrid.addEventListener("click", (event) => {
  const btn = event.target.closest(".save-btn");
  if (!btn) return;

  const title = btn.dataset.title;
  if (savedTitles.includes(title)) {
    savedTitles = savedTitles.filter((t) => t !== title);
  } else {
    savedTitles.push(title);
  }

  localStorage.setItem("savedSessions", JSON.stringify(savedTitles));
  updateSavedSummary();
  renderSchedule();
});

// 9. Wire up Day tabs, Filter pills, & Search input
dayButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    dayButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    activeDay = btn.dataset.day;
    renderSchedule();
  });
});

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    activeFilter = btn.dataset.filter;
    renderSchedule();
  });
});

searchInput.addEventListener("input", (event) => {
  searchQuery = event.target.value;
  renderSchedule();
});

// 10. Kick it off
loadSchedule();
