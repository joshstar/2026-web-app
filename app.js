(function () {
  "use strict";

  const rooms = [
    { id: "room-1", name: "一室" },
    { id: "room-2", name: "二室" },
    { id: "room-3", name: "三室" },
    { id: "room-4", name: "四室" },
    { id: "room-5", name: "五室" },
  ];

  const systems = [
    {
      name: "ERP 示意入口",
      description: "企業資源規劃系統的虛構展示項目。",
    },
    {
      name: "MES 示意入口",
      description: "製造執行系統的虛構展示項目。",
    },
    {
      name: "人資系統示意入口",
      description: "人力資源系統的虛構展示項目。",
    },
  ];

  const departments = [
    {
      name: "示意部門 A",
      entries: [
        { name: "王小明（虛構）", extension: "1201" },
        { name: "陳小姐（虛構）", extension: "1202" },
      ],
    },
    {
      name: "示意部門 B",
      entries: [
        { name: "林小華（虛構）", extension: "2301" },
        { name: "示意使用者 A", extension: "2302" },
      ],
    },
    {
      name: "示意部門 C",
      entries: [{ name: "示意使用者 B", extension: "3401" }],
    },
  ];

  const app = document.getElementById("app");
  const mobileNavigation = document.getElementById("mobile-navigation");
  const menuToggle = document.querySelector(".menu-toggle");
  const bookings = createDemoBookings();
  let selectedDate = getBusinessDate();
  let visibleMonthOffset = 0;
  let extensionQuery = "";
  let selectedDepartment = "";

  function getBusinessDate(date) {
    const parts = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Asia/Taipei",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    }).formatToParts(date || new Date());
    const value = (type) => parts.find((part) => part.type === type).value;
    return `${value("year")}-${value("month")}-${value("day")}`;
  }

  function dateFromParts(year, month, day) {
    return [
      String(year).padStart(4, "0"),
      String(month).padStart(2, "0"),
      String(day).padStart(2, "0"),
    ].join("-");
  }

  function addDays(date, amount) {
    const value = new Date(`${date}T00:00:00Z`);
    value.setUTCDate(value.getUTCDate() + amount);
    return dateFromParts(value.getUTCFullYear(), value.getUTCMonth() + 1, value.getUTCDate());
  }

  function createDemoBookings() {
    const tomorrow = addDays(getBusinessDate(), 1);
    const laterThisWeek = addDays(getBusinessDate(), 3);
    const nextWeek = addDays(getBusinessDate(), 8);
    return [
      {
        id: "demo-booking-1",
        date: tomorrow,
        roomId: "room-2",
        startTime: "09:00",
        endTime: "10:00",
        booker: "王小明（虛構）",
      },
      {
        id: "demo-booking-2",
        date: tomorrow,
        roomId: "room-4",
        startTime: "13:30",
        endTime: "14:00",
        booker: "陳小姐（虛構）",
      },
      {
        id: "demo-booking-3",
        date: laterThisWeek,
        roomId: "room-1",
        startTime: "10:00",
        endTime: "11:30",
        booker: "林小華（虛構）",
      },
      {
        id: "demo-booking-4",
        date: nextWeek,
        roomId: "room-3",
        startTime: "15:00",
        endTime: "16:00",
        booker: "示意使用者 A",
      },
    ];
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (character) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    })[character]);
  }

  function routePath() {
    const route = window.location.hash.slice(1);
    return route.split("?")[0] || "/";
  }

  function isValidDate(date) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
    const parsed = new Date(`${date}T00:00:00Z`);
    return !Number.isNaN(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === date;
  }

  function formatDate(date) {
    return new Intl.DateTimeFormat("zh-TW", {
      timeZone: "Asia/Taipei",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      weekday: "short",
    }).format(new Date(`${date}T00:00:00+08:00`));
  }

  function formatMonth(date) {
    return new Intl.DateTimeFormat("zh-TW", {
      timeZone: "Asia/Taipei",
      year: "numeric",
      month: "long",
    }).format(date);
  }

  function monthStart(offset) {
    const [year, month] = getBusinessDate().split("-").map(Number);
    return new Date(Date.UTC(year, month - 1 + offset, 1));
  }

  function monthDate(offset, day) {
    const start = monthStart(offset);
    return dateFromParts(start.getUTCFullYear(), start.getUTCMonth() + 1, day);
  }

  function bookedSlotCount(date) {
    return bookings
      .filter((booking) => booking.date === date)
      .reduce((sum, booking) => {
        const [startHour, startMinute] = booking.startTime.split(":").map(Number);
        const [endHour, endMinute] = booking.endTime.split(":").map(Number);
        return sum + (endHour * 60 + endMinute - startHour * 60 - startMinute) / 30;
      }, 0);
  }

  function renderHome() {
    return `
      <section aria-labelledby="page-title">
        <h1 id="page-title">資訊平台</h1>
        <p class="lede">會議室預約、常用系統與電話分機。</p>
        <p class="demo-intro">以下內容僅用於介面展示，不代表真實預約、組織、員工或服務連結。</p>
        <div class="feature-grid">
          <article class="feature-card">
            <h2>會議室預約</h2>
            <p>瀏覽三個月的示意月曆與已預約項目。</p>
            <a href="#/bookings">查看月曆</a>
          </article>
          <article class="feature-card">
            <h2>常用系統</h2>
            <p>查看虛構的系統連結展示項目。</p>
            <a href="#/systems">查看示意系統</a>
          </article>
          <article class="feature-card">
            <h2>電話分機</h2>
            <p>依示意部門瀏覽或搜尋虛構分機資料。</p>
            <a href="#/extensions">查看示意分機</a>
          </article>
        </div>
      </section>
    `;
  }

  function renderCalendar() {
    const month = monthStart(visibleMonthOffset);
    const year = month.getUTCFullYear();
    const monthIndex = month.getUTCMonth();
    const firstWeekday = new Date(Date.UTC(year, monthIndex, 1)).getUTCDay();
    const daysInMonth = new Date(Date.UTC(year, monthIndex + 1, 0)).getUTCDate();
    const today = getBusinessDate();
    const cells = [];

    for (let index = 0; index < firstWeekday; index += 1) {
      cells.push('<span class="calendar-blank" aria-hidden="true"></span>');
    }

    for (let day = 1; day <= daysInMonth; day += 1) {
      const date = monthDate(visibleMonthOffset, day);
      const count = bookedSlotCount(date);
      const classes = [
        "calendar-day",
        selectedDate === date ? "calendar-day-selected" : "",
      ].filter(Boolean).join(" ");
      const current = date === today ? 'aria-current="date"' : "";
      cells.push(`
        <button class="${classes}" type="button" data-date="${date}"
          aria-label="${formatDate(date)}，${count ? `已預約 ${count} 段` : "尚無示意預約"}"
          ${current}>
          <span class="day-number">${day}</span>
          ${count ? `<small>${count} 段</small>` : ""}
        </button>
      `);
    }

    return `
      <section aria-labelledby="page-title">
        <h1 id="page-title">會議室預約</h1>
        <p class="lede">月曆與預約人均為虛構展示資料；本預覽僅供瀏覽。</p>
        <div class="calendar-shell">
          <div class="month-tabs" role="group" aria-label="選擇月份">
            ${[0, 1, 2].map((offset) => `
              <button class="month-tab ${visibleMonthOffset === offset ? "month-tab-selected" : ""}"
                type="button" aria-pressed="${visibleMonthOffset === offset}"
                data-month="${offset}">${formatMonth(monthStart(offset))}</button>
            `).join("")}
          </div>
          <div class="calendar-weekdays" aria-hidden="true">
            ${["日", "一", "二", "三", "四", "五", "六"].map((day) => `<span>${day}</span>`).join("")}
          </div>
          <div class="calendar-grid" role="group" aria-label="${formatMonth(month)}月曆">
            ${cells.join("")}
          </div>
          <p class="calendar-legend">日期下方的段數代表示意預約的半小時時段。</p>
          <div class="selected-date-summary">
            <div>
              <strong>已選日期：${formatDate(selectedDate)}</strong>
              <span>${bookedSlotCount(selectedDate) ? `示意預約 ${bookedSlotCount(selectedDate)} 段` : "目前沒有示意預約"}</span>
            </div>
            <a class="button button-primary" href="#/bookings/${selectedDate}">查看當日預約</a>
          </div>
        </div>
      </section>
    `;
  }

  function renderBookingDay(date) {
    if (!isValidDate(date)) {
      return `
        <section aria-labelledby="page-title">
          <h1 id="page-title">指定日期預約</h1>
          <p class="status status-warning">日期格式無效，請回到月曆重新選擇。</p>
          <a href="#/bookings">返回月曆</a>
        </section>
      `;
    }

    const dayBookings = bookings.filter((booking) => booking.date === date);
    const groups = rooms.map((room) => ({
      room,
      bookings: dayBookings.filter((booking) => booking.roomId === room.id),
    })).filter((group) => group.bookings.length > 0);

    return `
      <section aria-labelledby="page-title">
        <div class="page-heading-row">
          <a href="#/bookings">返回月曆</a>
          <span class="demo-label">示意資料</span>
        </div>
        <h1 id="page-title" class="date-heading">${formatDate(date)}</h1>
        <p class="lede">只列出有示意預約的會議室；此頁不提供新增或刪除。</p>
        ${groups.length ? `
          <div class="booking-layout">
            <section class="panel" aria-labelledby="bookings-heading">
              <h2 id="bookings-heading">已預約項目</h2>
              <div class="room-list">
                ${groups.map(({ room, bookings: roomBookings }) => `
                  <section class="room-section" aria-label="${room.name}">
                    <h3>${room.name}</h3>
                    <ul class="booking-list">
                      ${roomBookings.map((booking) => `
                        <li class="booking-row">
                          <span class="booking-time">${booking.startTime}–${booking.endTime}</span>
                          <span class="booking-person">${booking.booker}</span>
                          <span class="static-badge">示意預約</span>
                        </li>
                      `).join("")}
                    </ul>
                  </section>
                `).join("")}
              </div>
            </section>
            <aside class="panel preview-readonly">
              <h2>預覽說明</h2>
              <p>所有預約人及時段皆為虛構資料，並不代表實際會議室狀態。</p>
              <p>正式預約功能需登入並連接受保護的後端服務。</p>
            </aside>
          </div>
        ` : '<p class="status">此日沒有示意預約資料。</p>'}
      </section>
    `;
  }

  function renderSystems() {
    return `
      <section aria-labelledby="page-title">
        <h1 id="page-title">常用系統</h1>
        <p class="lede">下列名稱與描述均為虛構；不會連往任何實際內部系統。</p>
        <div class="system-grid">
          ${systems.map((system) => `
            <article class="feature-card system-card">
              <div class="card-title-row">
                <h2>${system.name}</h2>
                <span class="demo-label">示意資料</span>
              </div>
              <p>${system.description}</p>
              <span class="text-secondary">預覽模式不提供服務連結</span>
            </article>
          `).join("")}
        </div>
      </section>
    `;
  }

  function matchingDirectoryEntries() {
    const query = extensionQuery.trim().toLocaleLowerCase();
    return departments
      .filter((department) => !selectedDepartment || department.name === selectedDepartment)
      .map((department) => ({
        ...department,
        entries: department.entries.filter((entry) => (
          !query ||
          entry.name.toLocaleLowerCase().includes(query) ||
          entry.extension.includes(query)
        )),
      }))
      .filter((department) => department.entries.length > 0);
  }

  function renderDirectoryResults() {
    const groups = matchingDirectoryEntries();
    if (!groups.length) {
      const label = extensionQuery.trim() || selectedDepartment;
      return `<p class="status">${label ? `找不到「${escapeHtml(label)}」。` : "目前沒有示意分機資料。"}</p>`;
    }
    return groups.map((department) => `
      <section class="panel directory-group" aria-label="${department.name}">
        <h2>${department.name}</h2>
        <ul class="directory-list">
          ${department.entries.map((entry) => `
            <li>
              <span>${entry.name}</span>
              <span class="extension-number">${entry.extension}</span>
            </li>
          `).join("")}
        </ul>
      </section>
    `).join("");
  }

  function renderExtensions() {
    return `
      <section aria-labelledby="page-title">
        <h1 id="page-title">電話分機</h1>
        <p class="lede">以下姓名、部門與分機均為虛構示意資料。</p>
        <div class="directory-tools">
          <label class="search-field">
            搜尋姓名或分機
            <input type="search" data-extension-search value="${escapeHtml(extensionQuery)}"
              placeholder="輸入示意姓名或分機" autocomplete="off" />
          </label>
          <div class="department-filter" aria-label="部門篩選">
            <button type="button" class="filter-chip ${selectedDepartment ? "" : "selected"}"
              aria-pressed="${!selectedDepartment}"
              data-department="">全部</button>
            ${departments.map((department) => `
              <button type="button" class="filter-chip ${selectedDepartment === department.name ? "selected" : ""}"
                aria-pressed="${selectedDepartment === department.name}"
                data-department="${department.name}">${department.name}</button>
            `).join("")}
          </div>
        </div>
        <div class="directory-groups" id="directory-results" aria-live="polite">
          ${renderDirectoryResults()}
        </div>
      </section>
    `;
  }

  function renderHelp() {
    return `
      <section class="narrow-page" aria-labelledby="page-title">
        <h1 id="page-title">協助與聯絡</h1>
        <div class="panel content-panel">
          <h2>預覽範圍</h2>
          <p>此 GitHub Pages 示意站僅供介面瀏覽，所有資料皆為虛構，且不連接正式服務。</p>
          <h2>會議室預約</h2>
          <p>月曆與預約清單為靜態示意資料，無法新增、刪除或確認即時空檔。</p>
          <h2>需要正式功能</h2>
          <p>正式登入、權限檢查及資料操作必須由受保護的後端服務提供。</p>
        </div>
      </section>
    `;
  }

  function renderAbout() {
    return `
      <section class="narrow-page" aria-labelledby="page-title">
        <h1 id="page-title">關於／隱私</h1>
        <div class="panel content-panel">
          <h2>此預覽的資料</h2>
          <p>所有姓名、部門、分機、預約時段及系統項目均為虛構展示內容，不對應真實員工或服務。</p>
          <h2>存取範圍</h2>
          <p>GitHub Pages 上的頁面可由任何訪客瀏覽。請勿在本資料夾加入真實員工資料、內部網址或憑證。</p>
          <h2>功能限制</h2>
          <p>此網站是純靜態唯讀預覽，不會連接 API、資料庫或登入服務，也不會保存使用者輸入。</p>
        </div>
      </section>
    `;
  }

  function renderNotFound() {
    return `
      <section aria-labelledby="page-title">
        <h1 id="page-title">找不到頁面</h1>
        <p class="lede">此頁面不存在或已移動。</p>
        <a href="#/">返回首頁</a>
      </section>
    `;
  }

  function updateActiveNavigation(path) {
    const current = path.startsWith("/bookings")
      ? "bookings"
      : path.slice(1);
    document.querySelectorAll("[data-nav]").forEach((link) => {
      if (link.dataset.nav === current) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
  }

  function render() {
    const path = routePath();
    updateActiveNavigation(path);
    if (path === "/") app.innerHTML = renderHome();
    else if (path === "/bookings") app.innerHTML = renderCalendar();
    else if (path.startsWith("/bookings/")) app.innerHTML = renderBookingDay(path.slice("/bookings/".length));
    else if (path === "/systems") app.innerHTML = renderSystems();
    else if (path === "/extensions") app.innerHTML = renderExtensions();
    else if (path === "/help") app.innerHTML = renderHelp();
    else if (path === "/about") app.innerHTML = renderAbout();
    else app.innerHTML = renderNotFound();
    document.title = `${app.querySelector("h1")?.textContent || "資訊平台"}｜示意預覽`;
  }

  menuToggle.addEventListener("click", () => {
    const expanded = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!expanded));
    menuToggle.textContent = expanded ? "選單" : "關閉選單";
    mobileNavigation.hidden = expanded;
  });

  mobileNavigation.addEventListener("click", (event) => {
    if (!event.target.closest("a")) return;
    mobileNavigation.hidden = true;
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.textContent = "選單";
  });

  app.addEventListener("click", (event) => {
    const dateButton = event.target.closest("[data-date]");
    if (dateButton) {
      selectedDate = dateButton.dataset.date;
      window.location.hash = `#/bookings/${selectedDate}`;
      return;
    }

    const monthButton = event.target.closest("[data-month]");
    if (monthButton) {
      visibleMonthOffset = Number(monthButton.dataset.month);
      selectedDate = monthDate(visibleMonthOffset, 1);
      if (routePath() !== "/bookings") window.location.hash = "#/bookings";
      else render();
      return;
    }

    const departmentButton = event.target.closest("[data-department]");
    if (departmentButton) {
      selectedDepartment = departmentButton.dataset.department;
      app.querySelectorAll("[data-department]").forEach((button) => {
        button.classList.toggle("selected", button.dataset.department === selectedDepartment);
        button.setAttribute("aria-pressed", String(button.dataset.department === selectedDepartment));
      });
      app.querySelector("#directory-results").innerHTML = renderDirectoryResults();
    }
  });

  app.addEventListener("input", (event) => {
    if (!event.target.matches("[data-extension-search]")) return;
    extensionQuery = event.target.value;
    app.querySelector("#directory-results").innerHTML = renderDirectoryResults();
  });

  window.addEventListener("hashchange", render);
  render();
})();
