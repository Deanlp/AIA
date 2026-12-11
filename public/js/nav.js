// Static pages: show "Account" instead of "Log in" in the menu when the learner
// is signed in. The Worker sets the readable "aia_in" cookie next to the real
// (HttpOnly) session cookie; it holds no secret.
(function () {
  if (!/(?:^|;\s*)aia_in=1(?:;|$)/.test(document.cookie)) return;
  var links = document.querySelectorAll("a.nav-auth");
  for (var i = 0; i < links.length; i++) {
    links[i].href = "/account";
    links[i].textContent = "Account";
  }
})();
