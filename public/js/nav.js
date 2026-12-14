// Static pages: show "Account" instead of "Log in" in the menu when the learner
// is signed in. The Worker sets the readable "aia_in" cookie next to the real
// (HttpOnly) session cookie; it holds no secret.
(function () {
  if (/(?:^|;\s*)aia_in=1(?:;|$)/.test(document.cookie)) {
    var links = document.querySelectorAll("a.nav-auth");
    for (var i = 0; i < links.length; i++) {
      links[i].href = "/account";
      links[i].textContent = "Account";
    }
  }

  var menus = document.querySelectorAll("details.menu");
  for (var j = 0; j < menus.length; j++) {
    var menu = menus[j];

    menu.addEventListener("click", function (event) {
      var link = event.target.closest("a[href]");
      if (!link || !this.contains(link) || event.defaultPrevented || event.button !== 0 ||
          event.metaKey || event.ctrlKey || event.shiftKey || event.altKey ||
          (link.target && link.target !== "_self") || link.hasAttribute("download")) return;

      var destination = new URL(link.href, location.href);
      if (destination.hash && destination.origin === location.origin &&
          destination.pathname === location.pathname && destination.search === location.search) {
        // Close before the browser navigates, then move keyboard focus to the
        // destination heading after the native anchor jump has completed.
        this.open = false;
        var id;
        try { id = decodeURIComponent(destination.hash.slice(1)); } catch (_) { id = destination.hash.slice(1); }
        var section = document.getElementById(id);
        var focusTarget = section && (section.querySelector("h1, h2, h3, h4, h5, h6") || section);
        if (focusTarget) {
          setTimeout(function () {
            if (!focusTarget.hasAttribute("tabindex")) focusTarget.setAttribute("tabindex", "-1");
            focusTarget.focus({ preventScroll: true });
          }, 0);
        }
      }
    });

    menu.addEventListener("keydown", function (event) {
      if (event.key !== "Escape" || !this.open) return;
      this.open = false;
      var summary = this.querySelector("summary");
      if (summary) summary.focus();
      event.preventDefault();
    });
  }
})();
