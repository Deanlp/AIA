// Life AI Academy — learning area. Small progressive enhancements:
// copy buttons, saved checklists, self-check quizzes, Brain tracker, print.
(function () {
  "use strict";

  function post(url, data) {
    return fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(data),
      credentials: "same-origin",
    }).then(function (r) {
      if (r.status === 401) { window.location.href = "/account/login?next=" + encodeURIComponent(location.pathname); }
      if (!r.ok) throw new Error("save failed");
      return r.json();
    });
  }

  function status(root, text) {
    var el = root.querySelector(".save-status") || document.querySelector(".save-status");
    if (el) el.textContent = text;
  }

  // Prompt controls are added only when JavaScript is available; the code
  // remains readable and selectable without it.
  document.querySelectorAll("pre[data-copy][data-prompt]").forEach(function (pre) {
    var head = pre.parentNode.querySelector(".prompt-head");
    var code = pre.querySelector("code");
    if (!head || !code) return;
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "copy-btn prompt-copy-btn";
    btn.textContent = "Copy prompt";
    var message = document.createElement("p");
    message.className = "prompt-copy-status";
    message.setAttribute("role", "status");
    message.setAttribute("aria-live", "polite");
    head.appendChild(btn);
    pre.parentNode.insertBefore(message, pre);

    btn.addEventListener("click", function () {
      var manual = " Select the prompt text below and copy it manually.";
      if (window.isSecureContext === false) {
        message.textContent = "Copying requires a secure connection (HTTPS)." + manual;
        return;
      }
      try {
        if (!navigator.clipboard || typeof navigator.clipboard.writeText !== "function") {
          message.textContent = "Clipboard copying is unavailable in this browser." + manual;
          return;
        }
        message.textContent = "Copying prompt…";
        btn.disabled = true;
        navigator.clipboard.writeText(code.textContent).then(function () {
          message.textContent = "Prompt copied.";
          btn.disabled = false;
        }, function () {
          message.textContent = "The browser couldn't copy the prompt; clipboard access may have been denied." + manual;
          btn.disabled = false;
        });
      } catch (err) {
        message.textContent = "The browser couldn't start copying the prompt." + manual;
        btn.disabled = false;
      }
    });
  });

  // Existing generic copy buttons on ordinary code blocks.
  document.querySelectorAll("pre[data-copy]:not([data-prompt])").forEach(function (pre) {
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "copy-btn";
    btn.textContent = "Copy";
    btn.addEventListener("click", function () {
      var text = pre.innerText;
      var done = function () { btn.textContent = "Copied ✔"; setTimeout(function () { btn.textContent = "Copy"; }, 1800); };
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, function () { btn.textContent = "Select and copy"; });
      else btn.textContent = "Select and copy";
    });
    pre.parentNode.insertBefore(btn, pre);
  });

  var lesson = document.querySelector("article.lesson");
  if (lesson) {
    var course = lesson.getAttribute("data-course");
    var slug = lesson.getAttribute("data-lesson");
    var boxes = lesson.querySelectorAll("input[data-task]");
    var counter = document.querySelector("[data-task-count]");
    var timer;

    function ticked() {
      var out = [];
      boxes.forEach(function (b) { if (b.checked) out.push(parseInt(b.getAttribute("data-task"), 10)); });
      return out;
    }
    function updateCount() {
      if (counter) counter.textContent = ticked().length + " of " + boxes.length + " checks ticked";
    }
    var preview = lesson.hasAttribute("data-preview");
    boxes.forEach(function (b) {
      b.addEventListener("change", function () {
        updateCount();
        if (preview) { status(lesson, "Not saved: log in or create a free account to save your ticks."); return; }
        status(lesson, "Saving…");
        clearTimeout(timer);
        timer = setTimeout(function () {
          post("/api/progress", { course: course, lesson: slug, checks: ticked() })
            .then(function () { status(lesson, "Checklist saved."); })
            .catch(function () { status(lesson, "Couldn't save just now. Your ticks will save next time you tick a box."); });
        }, 1200);
      });
    });

    lesson.querySelectorAll("form.quiz").forEach(function (form) {
      var btn = form.querySelector("[data-check]");
      btn.addEventListener("click", function () {
        var qs = form.querySelectorAll("fieldset.q");
        var score = 0, answered = 0;
        qs.forEach(function (q) {
          var answer = q.getAttribute("data-answer");
          var picked = q.querySelector("input:checked");
          q.classList.remove("right", "wrong");
          q.querySelectorAll(".opt").forEach(function (o) { o.classList.remove("is-answer"); });
          if (picked) {
            answered++;
            if (picked.value === answer) { score++; q.classList.add("right"); } else { q.classList.add("wrong"); }
            var correct = q.querySelector('input[value="' + answer + '"]');
            if (correct) correct.closest(".opt").classList.add("is-answer");
            var ex = q.querySelector(".q-explain");
            if (ex && ex.textContent.trim()) ex.hidden = false;
          }
        });
        var result = form.querySelector(".quiz-result");
        if (answered < qs.length) {
          result.textContent = "Answer all " + qs.length + " questions, then check again.";
          return;
        }
        result.textContent = "You scored " + score + " out of " + qs.length + "." +
          (score === qs.length ? " Excellent." : " Read the explanations, then try again if you like.");
        if (!preview) post("/api/progress", { course: course, lesson: slug, quiz: { score: score, total: qs.length } })
          .catch(function () {});
      });
    });
  }

  // Business Brain tracker on the dashboard
  var brain = document.querySelector("[data-brain-form]");
  if (brain) {
    brain.querySelectorAll(".js-hide").forEach(function (el) { el.hidden = true; });
    brain.querySelectorAll("input[data-brain]").forEach(function (b) {
      b.addEventListener("change", function () {
        status(brain, "Saving…");
        post("/api/brain", { page: b.getAttribute("data-brain"), done: b.checked })
          .then(function (r) {
            status(brain, "Saved.");
            var c = brain.querySelector("[data-brain-count]");
            if (c) c.textContent = r.done + " of " + r.total + " " + r.noun + " done.";
          })
          .catch(function () { status(brain, "Couldn't save just now. Please try again."); });
      });
    });
  }

  // Share box on the completion record: name tick box, copy link, phone share sheet
  var share = document.querySelector("[data-share]");
  if (share) {
    var nameBox = share.querySelector("[data-share-name]");
    var linkText = share.querySelector("[data-share-link]");
    var shareStatus = share.querySelector(".share-status");
    var currentUrl = function () {
      return share.getAttribute(nameBox && nameBox.checked ? "data-url-named" : "data-url-plain");
    };
    share.querySelectorAll(".js-hide").forEach(function (el) { el.hidden = true; });
    if (nameBox) {
      nameBox.addEventListener("change", function () {
        var key = nameBox.checked ? "data-named" : "data-plain";
        share.querySelectorAll("a.share-btn").forEach(function (a) { a.href = a.getAttribute(key); });
        if (linkText) linkText.textContent = currentUrl();
        if (shareStatus) shareStatus.textContent = nameBox.checked ? "Your first name will show on the shared page." : "The shared page won't show your name.";
      });
    }
    var copyBtn = share.querySelector("[data-share-copy]");
    if (copyBtn && navigator.clipboard) {
      copyBtn.hidden = false;
      copyBtn.addEventListener("click", function () {
        navigator.clipboard.writeText(currentUrl()).then(function () {
          copyBtn.textContent = "Link copied ✔";
          setTimeout(function () { copyBtn.textContent = "Copy link"; }, 1800);
        }, function () { copyBtn.textContent = "Select the link below to copy it"; });
      });
    }
    var nativeBtn = share.querySelector("[data-share-native]");
    if (nativeBtn && navigator.share) {
      nativeBtn.hidden = false;
      nativeBtn.addEventListener("click", function () {
        navigator.share({
          title: share.getAttribute("data-title"),
          text: share.getAttribute("data-text"),
          url: currentUrl(),
        }).catch(function () {});
      });
    }
  }

  document.querySelectorAll("[data-print]").forEach(function (b) {
    b.addEventListener("click", function () { window.print(); });
  });
})();

// Lesson contents list: open beside the lesson on wide screens, folded on phones.
(function () {
  var toc = document.querySelector("details[data-toc]");
  if (toc && window.matchMedia && window.matchMedia("(min-width: 980px)").matches) toc.open = true;
})();
