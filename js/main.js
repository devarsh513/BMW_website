/**
 * BMW Redesign – Main JavaScript
 * Handles: header scroll state, global image fallback, shared UX behavior.
 * Data is loaded from data/models.json only – no live scraping.
 */

(function () {
  "use strict";

  // ---------- Header: add .scrolled for background on scroll (UX: visible nav on long pages)
  var header = document.querySelector(".site-header");
  if (header) {
    function updateHeader() {
      if (window.scrollY > 60) {
        header.classList.add("scrolled");
      } else {
        header.classList.remove("scrolled");
      }
    }
    window.addEventListener(
      "scroll",
      function () {
        requestAnimationFrame(updateHeader);
      },
      { passive: true },
    );
    updateHeader();
  }

  // ---------- Global image fallback for model images (if path fails, use placeholder)
  function handleImageError(img) {
    var placeholder = "assets/images/placeholder.svg";
    if (img && img.getAttribute("src") !== placeholder) {
      img.onerror = null;
      img.src = placeholder;
    }
  }

  // Apply to existing imgs with data-model-img (optional) or use onerror in HTML
  document
    .querySelectorAll('img[data-fallback="placeholder"]')
    .forEach(function (img) {
      img.addEventListener("error", function () {
        handleImageError(img);
      });
    });

  // ---------- Smooth scroll for anchor links (accessibility)
  document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
    var id = anchor.getAttribute("href");
    if (id === "#") return;
    var target = document.querySelector(id);
    if (target) {
      anchor.addEventListener("click", function (e) {
        e.preventDefault();
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  });

  // ---------- Scroll to #test-drive when page loads with that hash (e.g. from Book Test Drive link)
  function scrollToTestDriveIfPresent() {
    if (window.location.hash === "#test-drive") {
      var target = document.getElementById("test-drive");
      if (target) {
        setTimeout(function () {
          target.scrollIntoView({ behavior: "smooth", block: "start" });
        }, 100);
      }
    }
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", scrollToTestDriveIfPresent);
  } else {
    scrollToTestDriveIfPresent();
  }

  // ---------- Book Test Drive CTA (placeholder – would open form or dealer locator)
  var testDriveBtn = document.getElementById("cta-test-drive-btn");
  if (testDriveBtn) {
    testDriveBtn.addEventListener("click", function (e) {
      e.preventDefault();
      window.alert(
        "Test drive booking would open here. In production, link to your dealer or booking system.",
      );
    });
  }

  // ---------- Contact page: Find dealer / Get in touch (placeholder)
  document
    .querySelectorAll('.contact-card a[href="#"]')
    .forEach(function (link) {
      link.addEventListener("click", function (e) {
        e.preventDefault();
        if (this.textContent.toLowerCase().indexOf("dealer") !== -1) {
          window.alert(
            "Dealer locator would open here. Enter your city or PIN to find the nearest BMW showroom.",
          );
        } else {
          window.alert(
            "Customer care would open here. Call 1800-XXX-XXXX or submit an enquiry form.",
          );
        }
      });
    });
})();
