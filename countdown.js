(() => {
  const clock = document.querySelector("[data-countdown]");
  if (!clock) return;

  const target = Date.parse(clock.dataset.target);
  const fields = {
    days: clock.querySelector("[data-countdown-days]"),
    hours: clock.querySelector("[data-countdown-hours]"),
    minutes: clock.querySelector("[data-countdown-minutes]"),
    seconds: clock.querySelector("[data-countdown-seconds]")
  };
  const status = document.querySelector(".launch-countdown__label");
  const update = () => {
    let remaining = Math.max(0, target - Date.now());
    const days = Math.floor(remaining / 86_400_000);
    remaining -= days * 86_400_000;
    const hours = Math.floor(remaining / 3_600_000);
    remaining -= hours * 3_600_000;
    const minutes = Math.floor(remaining / 60_000);
    remaining -= minutes * 60_000;
    const seconds = Math.floor(remaining / 1000);
    const values = { days: String(days), hours: String(hours).padStart(2, "0"), minutes: String(minutes).padStart(2, "0"), seconds: String(seconds).padStart(2, "0") };

    Object.entries(values).forEach(([key, value]) => {
      const field = fields[key];
      if (field.textContent === value) return;
      field.textContent = value;
      field.classList.remove("is-changing");
      requestAnimationFrame(() => field.classList.add("is-changing"));
    });
    if (target <= Date.now()) {
      if (status) status.textContent = "The collection is here";
      window.clearInterval(timer);
    }
  };
  let timer;

  update();
  if (target > Date.now()) timer = window.setInterval(update, 1000);
})();
