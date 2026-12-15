(() => {
  const html = document.documentElement;
  const email = "Challacharith.o@gmail.com";

  // Restore saved preferences
  const savedTheme = localStorage.getItem("portfolio-theme");
  if (savedTheme === "light" || savedTheme === "dark") {
    html.setAttribute("data-theme", savedTheme);
  }
  const savedParticles = localStorage.getItem("portfolio-particles");
  if (savedParticles === "on" || savedParticles === "off") {
    html.setAttribute("data-particles", savedParticles);
  }

  const themeBtn = document.getElementById("toggle-theme");
  const themeLabel = document.getElementById("theme-label");
  const particlesBtn = document.getElementById("toggle-particles");
  const particlesLabel = document.getElementById("particles-label");

  function syncLabels() {
    themeLabel.textContent = html.getAttribute("data-theme") === "dark" ? "LIGHT" : "DARK";
    particlesLabel.textContent = html.getAttribute("data-particles") === "on" ? "FX ON" : "FX OFF";
  }
  syncLabels();

  themeBtn.addEventListener("click", () => {
    const next = html.getAttribute("data-theme") === "dark" ? "light" : "dark";
    html.setAttribute("data-theme", next);
    localStorage.setItem("portfolio-theme", next);
    syncLabels();
  });

  particlesBtn.addEventListener("click", () => {
    const next = html.getAttribute("data-particles") === "on" ? "off" : "on";
    html.setAttribute("data-particles", next);
    localStorage.setItem("portfolio-particles", next);
    syncLabels();
  });

  // Copy email toast
  const toast = document.getElementById("toast");
  let toastTimer = null;
  function copyEmail() {
    navigator.clipboard.writeText(email).then(() => {
      toast.classList.add("show");
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toast.classList.remove("show"), 1900);
    }).catch(() => {
      window.location.href = `mailto:${email}`;
    });
  }
  document.getElementById("copy-email-hero").addEventListener("click", copyEmail);
  document.getElementById("copy-email-footer").addEventListener("click", copyEmail);

  // Live IST clock
  const clockEl = document.getElementById("ist-clock");
  function updateClock() {
    const now = new Date();
    const formatted = new Intl.DateTimeFormat("en-IN", {
      timeZone: "Asia/Kolkata",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    }).format(now);
    clockEl.textContent = `IST ${formatted}`;
  }
  updateClock();
  setInterval(updateClock, 1000);

  // Section reveal
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1 }
  );
  document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));

  // Minimal interactive particle field
  const canvas = document.getElementById("particle-canvas");
  const ctx = canvas.getContext("2d");
  let width = 0;
  let height = 0;
  const pointer = { x: -9999, y: -9999 };
  const particles = [];
  const COUNT = window.innerWidth < 700 ? 42 : 76;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener("resize", resize);

  for (let i = 0; i < COUNT; i++) {
    particles.push({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.28,
      vy: (Math.random() - 0.5) * 0.28,
      r: Math.random() * 1.4 + 0.6,
    });
  }

  window.addEventListener("mousemove", (e) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
  });
  window.addEventListener("mouseleave", () => {
    pointer.x = -9999;
    pointer.y = -9999;
  });

  function frame() {
    if (html.getAttribute("data-particles") === "on") {
      const styles = getComputedStyle(html);
      const pColor = styles.getPropertyValue("--particle").trim();
      const lColor = styles.getPropertyValue("--link-line").trim();

      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        // Subtle pointer repulsion
        const dxm = p.x - pointer.x;
        const dym = p.y - pointer.y;
        const distM = Math.hypot(dxm, dym);
        if (distM < 120 && distM > 0) {
          const push = (120 - distM) / 120 * 0.35;
          p.x += (dxm / distM) * push;
          p.y += (dym / distM) * push;
        }

        ctx.fillStyle = pColor;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const d = Math.hypot(p.x - q.x, p.y - q.y);
          if (d < 120) {
            ctx.strokeStyle = lColor;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.stroke();
          }
        }
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();
