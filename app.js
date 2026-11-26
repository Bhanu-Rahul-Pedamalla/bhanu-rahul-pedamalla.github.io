// The deployed page is pre-rendered by build.js. When the repo copy is opened
// directly (not built), render it here from resume.json and the GitHub API instead.
(function () {
  "use strict";
  var R = window.SiteRender;
  var app = document.getElementById("app");

  // Print the full project details even if collapsed.
  window.addEventListener("beforeprint", function () {
    document.querySelectorAll("details").forEach(function (d) { d.open = true; });
  });

  // Resume button: toggles a small Open / Download menu. Without JS it stays a link to the PDF.
  function setupResumeMenus() {
    document.querySelectorAll(".resume-toggle:not([role])").forEach(function (t) {
      t.setAttribute("role", "button");
      t.setAttribute("aria-expanded", "false");
    });
  }
  function closeResumeMenu(focusToggle) {
    var open = document.querySelector('.resume-toggle[aria-expanded="true"]');
    if (!open) return;
    var list = document.getElementById(open.getAttribute("aria-controls"));
    open.setAttribute("aria-expanded", "false");
    list.hidden = true;
    list.classList.remove("align-right", "open-up");
    if (focusToggle) open.focus();
  }
  function openResumeMenu(t) {
    var list = document.getElementById(t.getAttribute("aria-controls"));
    t.setAttribute("aria-expanded", "true");
    list.hidden = false;
    // Keep the menu on screen: flip to the right edge or above the button when it would overflow.
    var box = list.getBoundingClientRect();
    if (box.right > document.documentElement.clientWidth - 8) list.classList.add("align-right");
    if (box.bottom > window.innerHeight - 8 && t.getBoundingClientRect().top > box.height + 16) list.classList.add("open-up");
  }
  document.addEventListener("click", function (e) {
    var t = e.target.closest(".resume-toggle");
    if (t) {
      e.preventDefault();
      var wasOpen = t.getAttribute("aria-expanded") === "true";
      closeResumeMenu(false);
      if (!wasOpen) openResumeMenu(t);
      return;
    }
    if (e.target.closest(".resume-item")) { closeResumeMenu(false); return; }
    if (!e.target.closest(".resume-list")) closeResumeMenu(false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") closeResumeMenu(true);
    else if (e.key === " " && e.target.classList && e.target.classList.contains("resume-toggle")) {
      e.preventDefault();
      e.target.click();
    }
  });
  // Tabbing out of an open menu closes it.
  document.addEventListener("focusin", function (e) {
    if (!e.target.closest(".resume-menu")) closeResumeMenu(false);
  });
  setupResumeMenus();

  if (app.hasAttribute("data-prerendered")) return;

  fetch("resume.json", { cache: "no-cache" })
    .then(function (res) {
      if (!res.ok) throw new Error("HTTP " + res.status);
      return res.json();
    })
    .then(function (r) {
      return fetch("https://api.github.com/users/" + r.site.github + "/repos?per_page=100&type=owner")
        .then(function (res) { return res.ok ? res.json() : null; })
        .catch(function () { return null; })
        .then(function (list) {
          app.innerHTML = R.page(r, list ? R.indexRepos(list) : null, new Date().getFullYear());
          document.title = R.meta(r).title;
          setupResumeMenus();
          if (location.hash) {
            var t = document.querySelector(location.hash);
            if (t) t.scrollIntoView();
          }
        });
    })
    .catch(function (err) {
      app.innerHTML = '<p class="loading">Could not load resume.json (' + R.esc(err.message) +
        '). <a href="Bhanu_Pedamalla_Resume.pdf">Download the resume PDF</a>.</p>';
    });
})();
