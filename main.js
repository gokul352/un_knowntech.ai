/**
 * un_knowntech.ai Website Interactive Controller
 * Handles theme toggling, mobile navigation, share button, PDF preview modal,
 * library/tag view switching, prompt copying, and info/contact modals.
 */
(function () {
  "use strict";

  const htmlEl = document.documentElement;
  const themeToggleBtn = document.getElementById("theme-toggle");
  const iconMoon = document.getElementById("icon-moon");
  const iconSun = document.getElementById("icon-sun");

  const mobileMenuBtn = document.getElementById("mobile-menu-toggle");
  const mobileDrawer = document.getElementById("mobile-drawer");
  const iconMenu = document.getElementById("icon-menu");
  const iconClose = document.getElementById("icon-close");

  const shareBtn = document.getElementById("share-btn");
  const shareLabel = document.getElementById("share-label");

  const articleView = document.getElementById("article-view");
  const libraryView = document.getElementById("library-view");
  const libraryFilterStatus = document.getElementById("library-filter-status");
  const filterPills = document.querySelectorAll(".filter-pill");

  const pdfModal = document.getElementById("pdf-modal");
  const pdfTabButtons = document.querySelectorAll("[data-pdf-tab]");
  const pdfReaderTab = document.getElementById("pdf-tab-reader");
  const pdfEmbedTab = document.getElementById("pdf-tab-embed");

  const infoModal = document.getElementById("info-modal");
  const infoModalTitle = document.getElementById("info-modal-title");
  const infoModalBody = document.getElementById("info-modal-body");

  /* ------------------------------------------------------------------------
     1. Theme Toggle (Light Pearl <-> Dark Mode)
     ------------------------------------------------------------------------ */
  function applyTheme(theme) {
    const isDark = theme === "dark";
    htmlEl.classList.toggle("dark", isDark);
    htmlEl.classList.toggle("light", !isDark);

    if (iconMoon && iconSun) {
      iconMoon.classList.toggle("hidden", isDark);
      iconSun.classList.toggle("hidden", !isDark);
    }

    if (themeToggleBtn) {
      const label = isDark ? "Switch to Pearl light mode" : "Switch to Dark mode";
      themeToggleBtn.setAttribute("aria-label", label);
      themeToggleBtn.setAttribute("title", label);
    }

    try {
      localStorage.setItem("unknowntech-theme", theme);
    } catch (e) {}
  }

  // Sync icons on initial load
  applyTheme(htmlEl.classList.contains("dark") ? "dark" : "light");

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", function () {
      const nextTheme = htmlEl.classList.contains("dark") ? "light" : "dark";
      applyTheme(nextTheme);
    });
  }

  /* ------------------------------------------------------------------------
     2. Mobile Navigation Drawer
     ------------------------------------------------------------------------ */
  function setMobileMenu(open) {
    if (!mobileDrawer || !mobileMenuBtn) return;
    mobileDrawer.classList.toggle("hidden", !open);
    mobileMenuBtn.setAttribute("aria-expanded", String(open));
    if (iconMenu && iconClose) {
      iconMenu.classList.toggle("hidden", open);
      iconClose.classList.toggle("hidden", !open);
    }
  }

  if (mobileMenuBtn) {
    mobileMenuBtn.addEventListener("click", function () {
      const isOpen = !mobileDrawer.classList.contains("hidden");
      setMobileMenu(!isOpen);
    });
  }

  /* ------------------------------------------------------------------------
     3. Share Button (Web Share API + Clipboard Fallback)
     ------------------------------------------------------------------------ */
  let shareTimer = null;
  if (shareBtn && shareLabel) {
    shareBtn.addEventListener("click", async function () {
      const shareData = {
        title: document.title,
        text: "സ്റ്റുഡന്റ്സിനുള്ള ഫ്രീ AI ഫുൾ-മാർക്ക്സ് ടൂൾകിറ്റ് PDF | un_knowntech.ai",
        url: window.location.href
      };

      let copied = false;
      if (navigator.share && window.isSecureContext) {
        try {
          await navigator.share(shareData);
          copied = true;
        } catch (err) {
          if (err && err.name === "AbortError") return;
        }
      }

      if (!copied) {
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(window.location.href);
            copied = true;
          }
        } catch (e) {}
      }

      if (!copied) {
        const temp = document.createElement("input");
        temp.value = window.location.href;
        document.body.appendChild(temp);
        temp.select();
        try {
          document.execCommand("copy");
          copied = true;
        } catch (e) {}
        document.body.removeChild(temp);
      }

      shareLabel.textContent = "Link Copied";
      shareBtn.classList.add("is-copied");
      clearTimeout(shareTimer);
      shareTimer = setTimeout(function () {
        shareLabel.textContent = "Share";
        shareBtn.classList.remove("is-copied");
      }, 2500);
    });
  }

  /* ------------------------------------------------------------------------
     4. View Switching (Article <-> Library + Tag Filtering)
     ------------------------------------------------------------------------ */
  function setView(viewName, activeTag) {
    const showLibrary = viewName === "library";
    if (articleView) articleView.classList.toggle("hidden", showLibrary);
    if (libraryView) libraryView.classList.toggle("hidden", !showLibrary);

    document.querySelectorAll("[data-nav-key]").forEach(function (el) {
      const key = el.getAttribute("data-nav-key");
      el.classList.toggle("is-active", showLibrary ? key === "library" : key === "library");
    });

    if (showLibrary) {
      const tag = activeTag || "ALL";
      filterPills.forEach(function (pill) {
        pill.classList.toggle("is-active", pill.getAttribute("data-tag-filter") === tag);
      });
      if (libraryFilterStatus) {
        libraryFilterStatus.textContent =
          tag === "ALL"
            ? "Showing featured resource from the un_knowntech.ai library."
            : "Filtered by tag: #" + tag + " — 1 matching resource found.";
      }
    }

    setMobileMenu(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  document.querySelectorAll("[data-view-target]").forEach(function (trigger) {
    trigger.addEventListener("click", function (e) {
      e.preventDefault();
      const target = trigger.getAttribute("data-view-target");
      setView(target, "ALL");
    });
    if (trigger.tagName === "ARTICLE") {
      trigger.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          setView(trigger.getAttribute("data-view-target"), "ALL");
        }
      });
    }
  });

  document.querySelectorAll("[data-tag-filter]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const tag = btn.getAttribute("data-tag-filter");
      setView("library", tag);
    });
  });

  /* ------------------------------------------------------------------------
     5. PDF Preview & Download Modal
     ------------------------------------------------------------------------ */
  function openModal(modalEl) {
    if (!modalEl) return;
    modalEl.classList.remove("hidden");
    document.body.style.overflow = "hidden";
  }

  function closeModal(modalEl) {
    if (!modalEl) return;
    modalEl.classList.add("hidden");
    document.body.style.overflow = "";
  }

  document.querySelectorAll("[data-pdf-trigger]").forEach(function (link) {
    link.addEventListener("click", function (e) {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      openModal(pdfModal);
    });
  });

  pdfTabButtons.forEach(function (tabBtn) {
    tabBtn.addEventListener("click", function () {
      const tab = tabBtn.getAttribute("data-pdf-tab");
      pdfTabButtons.forEach(function (b) {
        const active = b === tabBtn;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", String(active));
      });
      if (pdfReaderTab && pdfEmbedTab) {
        pdfReaderTab.classList.toggle("hidden", tab !== "reader");
        pdfEmbedTab.classList.toggle("hidden", tab !== "embed");
      }
    });
  });

  document.querySelectorAll("[data-copy-prompt]").forEach(function (copyBtn) {
    copyBtn.addEventListener("click", function () {
      const card = copyBtn.closest(".prompt-copy-card");
      const textEl = card ? card.querySelector(".prompt-body-text") : null;
      if (!textEl) return;
      const promptText = textEl.textContent.trim();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(promptText).catch(function () {});
      }
      copyBtn.textContent = "Copied!";
      setTimeout(function () {
        copyBtn.textContent = "Copy Prompt";
      }, 2000);
    });
  });

  /* ------------------------------------------------------------------------
     6. Info / Contact / Policy Modals
     ------------------------------------------------------------------------ */
  const modalContentMap = {
    courses: {
      title: "un_knowntech.ai Courses & Masterclasses",
      html:
        "<p class=\"text-secondary\" style=\"margin-bottom:0.75rem;\">Structured AI foundations, workflow skills, prompt systems, and local model guides curated on <strong>un_knowntech.ai</strong>.</p>" +
        "<p class=\"text-secondary\">Explore the free <strong>Student AI Full-Marks Toolkit PDF</strong> currently featured in the un_knowntech.ai Library.</p>"
    },
    about: {
      title: "About un_knowntech.ai & FAQ",
      html:
        "<p class=\"text-secondary\" style=\"margin-bottom:0.75rem;\"><strong>un_knowntech.ai — Beyond the Screen</strong></p>" +
        "<p class=\"text-secondary\" style=\"margin-bottom:0.75rem;\">Exploring AI, emerging tech, and smart tools through simple, engaging videos for curious minds.</p>" +
        "<p class=\"text-secondary\">All guides and toolkits published on un_knowntech.ai are curated for educational and learning purposes.</p>"
    },
    contact: {
      title: "Contact un_knowntech.ai",
      html:
        "<p class=\"text-secondary\" style=\"margin-bottom:1rem;\">Have questions about our AI toolkits or student study guides? Call, message us on WhatsApp, or reach out via email and Instagram.</p>" +
        "<p style=\"margin-bottom:1rem;font-weight:700;font-size:1.05rem;\">&#128222; <a href=\"tel:+918075226921\" class=\"contact-phone-link\">+91 8075 226 921</a></p>" +
        "<div style=\"display:flex;flex-wrap:wrap;gap:0.75rem;\">" +
        "<a href=\"tel:+918075226921\" class=\"liquid-btn-primary\">Call +91 8075 226 921</a>" +
        "<a href=\"https://wa.me/918075226921\" target=\"_blank\" rel=\"noopener noreferrer\" class=\"neo-btn-outline\">WhatsApp</a>" +
        "<a href=\"mailto:contact@unknowntech.ai\" class=\"neo-btn-outline\">Email</a>" +
        "<a href=\"https://www.instagram.com/un_knowntech.ai\" target=\"_blank\" rel=\"noopener noreferrer\" class=\"neo-btn-outline\">Instagram</a>" +
        "</div>"
    },
    terms: {
      title: "Terms & Conditions",
      html:
        "<p class=\"text-secondary\">AI tutorials, guides, prompts, and downloadable PDFs on un_knowntech.ai are provided for educational and personal learning purposes.</p>"
    },
    privacy: {
      title: "Privacy Policy",
      html:
        "<p class=\"text-secondary\">un_knowntech.ai respects visitor privacy. Theme preferences are stored locally in your browser via <code>localStorage</code> with no invasive tracking.</p>"
    },
    refunds: {
      title: "Refund Policy",
      html:
        "<p class=\"text-secondary\">The Student AI Full-Marks Toolkit PDF and featured un_knowntech.ai Library guides are 100% free educational resources.</p>"
    },
    cancellation: {
      title: "Cancellation Policy",
      html:
        "<p class=\"text-secondary\">Free un_knowntech.ai library resources require no subscription or recurring billing.</p>"
    },
    shipping: {
      title: "Digital Delivery Policy",
      html:
        "<p class=\"text-secondary\">All un_knowntech.ai PDF guides and toolkits are delivered digitally and available for instant preview and download directly from the resource page.</p>"
    }
  };

  document.querySelectorAll("[data-modal-target]").forEach(function (trigger) {
    trigger.addEventListener("click", function () {
      const key = trigger.getAttribute("data-modal-target");
      const entry = modalContentMap[key];
      if (!entry || !infoModal || !infoModalTitle || !infoModalBody) return;
      infoModalTitle.textContent = entry.title;
      infoModalBody.innerHTML = entry.html;
      setMobileMenu(false);
      openModal(infoModal);
    });
  });

  /* ------------------------------------------------------------------------
     7. Modal Dismiss Handlers (Close Button, Backdrop Click, Escape Key)
     ------------------------------------------------------------------------ */
  document.querySelectorAll("[data-close-modal]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      const id = btn.getAttribute("data-close-modal");
      closeModal(document.getElementById(id));
    });
  });

  [pdfModal, infoModal].forEach(function (backdrop) {
    if (!backdrop) return;
    backdrop.addEventListener("click", function (e) {
      if (e.target === backdrop) {
        closeModal(backdrop);
      }
    });
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      closeModal(pdfModal);
      closeModal(infoModal);
      setMobileMenu(false);
    }
  });
})();
