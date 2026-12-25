(function () {
  "use strict";

  const fields = document.querySelectorAll("[data-field]");
  const eventList = document.querySelector("[data-events]");
  const countdown = document.querySelector("[data-countdown]");
  let activeWedding;

  function safeLink(value) {
    try {
      const url = new URL(value);
      return ["http:", "https:"].includes(url.protocol) ? url.href : "";
    } catch {
      return "";
    }
  }

  function element(tag, className, text) {
    const node = document.createElement(tag);
    node.className = className;
    node.textContent = text;
    return node;
  }

  function calendarText(wedding, event, index) {
    const date = value => new Date(value).toISOString().replace(/[-:]|\.\d{3}/g, "");
    const value = text => String(text || "").replace(/\\/g, "\\\\").replace(/\r?\n/g, "\\n").replace(/([,;])/g, "\\$1");
    const start = Date.parse(event.start);
    const end = Date.parse(event.end);
    return [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Wedding Template Collection//Wedding Invite//EN",
      "BEGIN:VEVENT", `UID:${start}-${index}-${wedding.partnerOne}-${wedding.partnerTwo}@wedding-template.local`.replace(/\s/g, "-"),
      `DTSTAMP:${date(Date.now())}`, `DTSTART:${date(start)}`,
      ...(end > start ? [`DTEND:${date(end)}`] : []),
      `SUMMARY:${value(event.name)}`, `LOCATION:${value(event.venue)}`,
      `DESCRIPTION:${value(event.description)}`, "END:VEVENT", "END:VCALENDAR", ""
    ].join("\r\n");
  }

  function downloadCalendar(wedding, event, index) {
    const url = URL.createObjectURL(new Blob([calendarText(wedding, event, index)], { type: "text/calendar;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `wedding-event-${index + 1}.ics`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }

  function createEvent(wedding, event, index) {
    const card = element("article", "event", "");
    card.append(element("h3", "event-title", event.name || "Wedding event"));
    if (event.display) card.append(element("p", "event-details", event.display));
    if (event.venue) card.append(element("p", "event-venue", event.venue));
    if (event.description) card.append(element("p", "event-description", event.description));

    const links = element("div", "event-links", "");
    const mapUrl = safeLink(event.mapUrl);
    if (mapUrl) {
      const map = element("a", "event-map", "Directions");
      map.href = mapUrl;
      map.target = "_blank";
      map.rel = "noopener noreferrer";
      links.append(map);
    }
    if (Number.isFinite(Date.parse(event.start))) {
      const calendar = element("button", "event-calendar", "Add to calendar");
      calendar.type = "button";
      calendar.setAttribute("aria-label", `Add ${event.name || "wedding event"} to calendar`);
      calendar.addEventListener("click", () => downloadCalendar(wedding, event, index));
      links.append(calendar);
    }
    if (links.children.length) card.append(links);
    return card;
  }

  function updateCountdown() {
    if (!countdown || !activeWedding) return;
    const seconds = Math.floor((Date.parse(activeWedding.dateISO) - Date.now()) / 1000);
    countdown.hidden = !Number.isFinite(seconds) || seconds < 0;
    if (countdown.hidden) return;

    const values = { days: Math.floor(seconds / 86400), hours: Math.floor(seconds / 3600) % 24, minutes: Math.floor(seconds / 60) % 60 };
    for (const number of countdown.querySelectorAll("[data-count]")) {
      number.textContent = String(values[number.dataset.count]).padStart(2, "0");
    }
  }

  function render(wedding) {
    activeWedding = { ...wedding, initials: [wedding.partnerOne, wedding.partnerTwo].map(name => Array.from(String(name || "").trim())[0] || "").join(" & ") };
    fields.forEach(node => {
      const value = activeWedding[node.dataset.field];
      if (typeof value === "string") node.textContent = value;
    });
    if (wedding.partnerOne && wedding.partnerTwo) document.title = `${wedding.partnerOne} & ${wedding.partnerTwo} | Wedding Invitation`;
    if (eventList) eventList.replaceChildren(...(wedding.events || []).map((event, index) => createEvent(wedding, event, index)));

    const rsvpUrl = safeLink(wedding.rsvpUrl);
    document.querySelectorAll("[data-rsvp]").forEach(link => {
      link.hidden = !rsvpUrl;
      if (rsvpUrl) link.href = rsvpUrl;
      else link.removeAttribute("href");
    });
    document.querySelectorAll("[data-rsvp-note]").forEach(note => { note.hidden = Boolean(rsvpUrl); });
    updateCountdown();
  }

  if (window.wedding) render(window.wedding);
  if (countdown) setInterval(updateCountdown, 1000 * 15);

  if (new URLSearchParams(location.search).has("editor-preview") && window.parent !== window) {
    window.addEventListener("message", event => {
      if (event.source !== window.parent || event.data?.type !== "wedding-template-preview") return;
      if (Array.isArray(event.data.wedding?.events)) render(event.data.wedding);
    });
  }
})();
