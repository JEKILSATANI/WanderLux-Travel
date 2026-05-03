// WanderLux — Navigation, loader, hero slider, AOS, appointment validation, and contact EmailJS wiring (reads window.WanderLuxEmailJS when set).

(function () {
  "use strict";

  function hideLoader() {
    var loader = document.getElementById("page-loader");
    if (!loader) return;
    loader.classList.add("done");
  }

  function validateEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function validateAuPhone(raw) {
    var d = raw.replace(/\D/g, "");
    return d.length >= 8 && d.length <= 15;
  }

  /** ----- Navigation ----- */

  function initNavToggle() {
    var header = document.querySelector(".site-header");
    var toggle = document.querySelector(".nav-toggle");
    if (!header || !toggle) return;

    toggle.addEventListener("click", function () {
      var open = header.getAttribute("data-open") === "true";
      header.setAttribute("data-open", open ? "false" : "true");
      toggle.setAttribute("aria-expanded", open ? "false" : "true");
    });

    header.querySelectorAll(".nav-links a").forEach(function (link) {
      link.addEventListener("click", function () {
        header.setAttribute("data-open", "false");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  function currentPageFile() {
    var p = window.location.pathname || "";
    var parts = p.split("/").filter(Boolean);
    var last = parts.length ? parts[parts.length - 1] : "";
    /** Root or trailing slash → Home */
    if (!last || last === "") return "index.html";
    /** Some hosts serve folders without exposing index.html in URL */
    if (!/\./.test(last)) return "index.html";
    return last.split("?")[0];
  }

  function setActiveNav() {
    var activeFile = currentPageFile();

    document.querySelectorAll(".nav-links a[data-nav]").forEach(function (link) {
      link.classList.remove("active");
      var href = link.getAttribute("href") || "";
      var fname = href.replace(/^\.\//, "").split("#")[0];
      if (fname === activeFile) {
        link.classList.add("active");
      }
    });
  }

  /** ----- Hero slider ----- */

  function initHeroSlider() {
    var slider = document.querySelector("[data-hero-slider]");
    if (!slider) return;

    var slides = slider.querySelectorAll(".hero-slide");
    var section = slider.closest(".hero");
    var dots = section ? section.querySelectorAll(".hero-dot") : [];
    var index = 0;
    var intervalMs = Number(slider.getAttribute("data-interval")) || 6000;

    function showSlide(i) {
      index = (i + slides.length) % slides.length;
      slides.forEach(function (s, idx) {
        s.classList.toggle("active", idx === index);
      });
      dots.forEach(function (d, idx) {
        d.classList.toggle("active", idx === index);
        d.setAttribute("aria-current", idx === index ? "true" : "false");
      });
    }

    dots.forEach(function (dot, idx) {
      dot.addEventListener("click", function () {
        showSlide(idx);
        restart();
      });
    });

    var timerId;
    function restart() {
      clearInterval(timerId);
      timerId = setInterval(function () {
        showSlide(index + 1);
      }, intervalMs);
    }

    showSlide(0);
    restart();
  }

  /** ----- AOS ----- */

  function initAOS() {
    if (!window.AOS) return;
    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    AOS.init({
      duration: reduce ? 1 : 650,
      once: true,
      offset: 40,
      easing: reduce ? "linear" : "ease-out-cubic"
    });
  }

  /** ----- Appointment form ----- */

  function showFieldError(input, message) {
    var row = input.closest(".form-row");
    if (!row) return;
    var err = row.querySelector(".field-error");
    input.classList.add("invalid");
    if (err) {
      err.textContent = message;
      err.classList.add("visible");
      err.setAttribute("role", "alert");
    }
  }

  function clearFieldError(input) {
    var row = input.closest(".form-row");
    if (!row) return;
    var err = row.querySelector(".field-error");
    input.classList.remove("invalid");
    if (err) {
      err.classList.remove("visible");
      err.textContent = "";
      err.removeAttribute("role");
    }
  }

  function initAppointmentForm() {
    var form = document.getElementById("appointment-form-emailjs");
    if (!form) return;

    var name = document.getElementById("appt-name");
    var email = document.getElementById("appt-email");
    var phone = document.getElementById("appt-phone");
    var date = document.getElementById("appt-date");
    var messageEl = document.getElementById("appt-message");
    var status = document.getElementById("appointment-status");

    var cfg =
      typeof window !== "undefined" && window.WanderLuxEmailJS
        ? window.WanderLuxEmailJS
        : { publicKey: "", serviceId: "", templateId: "" };

    if (date) {
      var today = new Date();
      date.min = today.toISOString().split("T")[0];
    }

    [name, email, phone, date, messageEl].forEach(function (el) {
      if (!el) return;
      el.addEventListener("input", function () {
        clearFieldError(el);
        if (status) status.classList.remove("visible", "success", "error");
      });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var valid = true;
      [name, email, phone, date, messageEl].forEach(function (el) {
        clearFieldError(el);
      });

      if (!name || name.value.trim().length < 2) {
        showFieldError(name, "Enter your full name (at least 2 characters).");
        valid = false;
      }
      if (!email || !validateEmail(email.value.trim())) {
        showFieldError(email, "Enter a valid email address.");
        valid = false;
      }
      if (!phone || !validateAuPhone(phone.value.trim())) {
        showFieldError(phone, "Enter a valid phone number (e.g. +61 450 290 914).");
        valid = false;
      }
      if (!date || !date.value) {
        showFieldError(date, "Please choose a preferred date.");
        valid = false;
      } else {
        var selected = new Date(date.value + "T12:00:00");
        var today = new Date();
        today.setHours(0, 0, 0, 0);
        if (selected < today) {
          showFieldError(date, "Preferred date must be today or in the future.");
          valid = false;
        }
      }
      if (!messageEl || messageEl.value.trim().length < 10) {
        showFieldError(messageEl, "Tell us briefly what you need (10+ characters).");
        valid = false;
      }

      if (!valid) {
        return;
      }

      var pk = cfg.publicKey || "";
      var sid = cfg.serviceId || "";
      var tid = cfg.templateId || "";

      if (!pk || !sid || !tid || typeof emailjs === "undefined") {
        setContactStatus(
          status,
          "success",
          "Your details look valid — add EmailJS public key, service ID, and template ID in appointment.html to send for real. " +
            "Never put your Gmail password in this site; connect Gmail only inside the EmailJS dashboard."
        );
        return;
      }

      var submitBtn = document.getElementById("appointment-submit-btn");

      function setAppointmentSending(busy) {
        if (!submitBtn) return;
        submitBtn.disabled = !!busy;
        submitBtn.classList.toggle("appointment-sending", !!busy);
        submitBtn.setAttribute("aria-busy", busy ? "true" : "false");
        var lab = submitBtn.querySelector(".appointment-btn-label");
        if (lab) lab.textContent = busy ? "Submitting…" : "Submit appointment request";
      }

      function stopSendingThen(fn) {
        setAppointmentSending(false);
        if (typeof fn === "function") fn();
      }

      setAppointmentSending(true);

      emailjs.sendForm(sid, tid, "#appointment-form-emailjs").then(
        function () {
          stopSendingThen(function () {
            setContactStatus(
              status,
              "success",
              "Thank you — your appointment request was sent. We typically follow up Mon–Fri during AEST business hours."
            );
            form.reset();
            if (name) name.focus();
          });
        },
        function () {
          stopSendingThen(function () {
            setContactStatus(
              status,
              "error",
              "We could not send your request just now. Please email satanijekil2002@gmail.com directly."
            );
          });
        }
      );
    });
  }

  /** ----- Contact / EmailJS ----- */

  function setContactStatus(el, cls, msg) {
    if (!el) return;
    el.className = "form-status visible " + cls;
    el.textContent = msg;
    el.setAttribute("tabindex", "-1");
    el.focus();
  }

  function initContactEmailForm() {
    var form = document.getElementById("contact-form-emailjs");
    if (!form) return;

    var name = document.getElementById("contact-name");
    var email = document.getElementById("contact-email");
    var phone = document.getElementById("contact-phone");
    var msg = document.getElementById("contact-message");
    var status = document.getElementById("contact-status");

    var cfg =
      typeof window !== "undefined" && window.WanderLuxEmailJS
        ? window.WanderLuxEmailJS
        : { publicKey: "", serviceId: "", templateId: "" };

    [name, email, phone, msg].forEach(function (el) {
      if (!el) return;
      el.addEventListener("input", function () {
        clearFieldError(el);
        if (status) status.classList.remove("visible", "success", "error");
      });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();

      [name, email, phone, msg].forEach(function (el) {
        if (el) clearFieldError(el);
      });
      if (status) status.classList.remove("visible", "success", "error");

      var valid = true;
      if (!name || name.value.trim().length < 2) {
        showFieldError(name, "Enter your full name.");
        valid = false;
      }
      if (!email || !validateEmail(email.value.trim())) {
        showFieldError(email, "Enter a valid email address.");
        valid = false;
      }
      if (!phone || !validateAuPhone(phone.value.trim())) {
        showFieldError(phone, "Enter a valid phone number.");
        valid = false;
      }
      if (!msg || msg.value.trim().length < 10) {
        showFieldError(msg, "Your message needs at least 10 characters.");
        valid = false;
      }

      if (!valid) {
        // setContactStatus(status, "error", "Fill all the required fields, then send again.");
        return;
      }

      var pk = cfg.publicKey || "";
      var sid = cfg.serviceId || "";
      var tid = cfg.templateId || "";

      if (!pk || !sid || !tid || typeof emailjs === "undefined") {
        setContactStatus(
          status,
          "success",
          "Your details look valid — add EmailJS public key, service ID, and template ID in contact.html to send for real. " +
            "Never put your Gmail password in this site; connect Gmail only inside the EmailJS dashboard."
        );
        return;
      }

      var submitBtn = document.getElementById("contact-submit-btn");

      function setContactSending(busy) {
        if (!submitBtn) return;
        submitBtn.disabled = !!busy;
        submitBtn.classList.toggle("contact-sending", !!busy);
        submitBtn.setAttribute("aria-busy", busy ? "true" : "false");
        var lab = submitBtn.querySelector(".contact-btn-label");
        if (lab) lab.textContent = busy ? "Sending…" : "Send message";
      }

      function stopSendingThen(fn) {
        setContactSending(false);
        if (typeof fn === "function") fn();
      }

      setContactSending(true);

      emailjs.sendForm(sid, tid, "#contact-form-emailjs").then(
        function () {
          stopSendingThen(function () {
            setContactStatus(
              status,
              "success",
              "Thank you — your message was sent. We typically reply Mon–Fri during AEST business hours."
            );
            form.reset();
          });
        },
        function () {
          stopSendingThen(function () {
            setContactStatus(
              status,
              "error",
              "We could not send via EmailJS just now. Please email satanijekil2002@gmail.com directly."
            );
          });
        }
      );
    });
  }

  /** ---------- Boot ---------- */

  window.WanderLux = window.WanderLux || {
    currency: function (n) {
      return new Intl.NumberFormat("en-AU", {
        style: "currency",
        currency: "AUD",
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
      }).format(n);
    }
  };

  document.addEventListener("DOMContentLoaded", function () {
    setTimeout(hideLoader, 3200);

    initNavToggle();
    setActiveNav();
    initHeroSlider();
    initAOS();

    initAppointmentForm();
    initContactEmailForm();

    var fy = document.getElementById("footer-year");
    if (fy) fy.textContent = String(new Date().getFullYear());
  });

  window.addEventListener("load", function () {
    hideLoader();
    if (typeof AOS !== "undefined") {
      try {
        AOS.refresh();
      } catch (_) {
        /** ignore */
      }
    }
  });
})();
