(function () {
  "use strict";

  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var reveals = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduce) {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add("in");
          ro.unobserve(en.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
    reveals.forEach(function (el) { ro.observe(el); });
    setTimeout(function () {
      reveals.forEach(function (el) { el.classList.add("in"); });
    }, 1200);
  } else {
    reveals.forEach(function (el) { el.classList.add("in"); });
  }

  var stage = document.getElementById("stage");
  var phone = document.getElementById("heroPhone");
  if (stage && phone && !reduce && window.matchMedia("(hover: hover)").matches) {
    stage.addEventListener("pointermove", function (e) {
      var r = stage.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5;
      var y = (e.clientY - r.top) / r.height - 0.5;
      phone.style.setProperty("--rx", (x * 14).toFixed(2));
      phone.style.setProperty("--ry", (y * 10).toFixed(2));
    });
    stage.addEventListener("pointerleave", function () {
      phone.style.setProperty("--rx", "0");
      phone.style.setProperty("--ry", "0");
    });
  }

  var shots = Array.prototype.slice.call(document.querySelectorAll("#looksScreen .shot"));
  var buttons = Array.prototype.slice.call(document.querySelectorAll(".switch button"));
  buttons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      var key = btn.getAttribute("data-key");
      buttons.forEach(function (b) {
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });
      shots.forEach(function (img) {
        img.classList.toggle("is-on", img.getAttribute("data-key") === key);
      });
    });
  });
})();
