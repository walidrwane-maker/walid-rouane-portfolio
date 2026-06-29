const navToggle = document.querySelector("[data-nav-toggle]");
const navMenu = document.querySelector("[data-nav-menu]");

if (navToggle && navMenu) {
  navToggle.addEventListener("click", () => {
    const isOpen = navMenu.classList.toggle("is-open");
    document.body.classList.toggle("menu-open", isOpen);
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });

  navMenu.addEventListener("click", (event) => {
    const target = event.target;
    if (target instanceof HTMLAnchorElement) {
      navMenu.classList.remove("is-open");
      document.body.classList.remove("menu-open");
      navToggle.setAttribute("aria-expanded", "false");
    }
  });
}

const sectionNavLinks = [...document.querySelectorAll('.nav-links a[href^="#"]')];
const trackedSections = ["intro-video", "methodology", "experience", "certifications", "contact"]
  .map((id) => document.getElementById(id))
  .filter(Boolean);

if (sectionNavLinks.length && trackedSections.length) {
  let navTicking = false;

  const setActiveNav = (id) => {
    sectionNavLinks.forEach((link) => {
      const isActive = link.getAttribute("href") === `#${id}`;
      link.classList.toggle("is-active", isActive);

      if (isActive) {
        link.setAttribute("aria-current", "true");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  };

  const updateActiveNav = () => {
    const headerHeight = document.querySelector(".site-header")?.offsetHeight || 0;
    const readingLine = headerHeight + Math.min(window.innerHeight * 0.35, 260);
    let activeSection = null;

    trackedSections.forEach((section) => {
      const rect = section.getBoundingClientRect();
      if (rect.top <= readingLine && rect.bottom > readingLine) {
        activeSection = section;
      }
    });

    const nearPageBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 8;
    if (nearPageBottom) {
      activeSection = document.getElementById("contact");
    }

    if (activeSection) {
      setActiveNav(activeSection.id);
    } else {
      setActiveNav("");
    }

    navTicking = false;
  };

  const requestActiveNavUpdate = () => {
    if (navTicking) return;
    navTicking = true;
    window.requestAnimationFrame(updateActiveNav);
  };

  sectionNavLinks.forEach((link) => {
    link.addEventListener("click", () => {
      const id = link.getAttribute("href")?.slice(1);
      if (id) setActiveNav(id === "cv" ? "experience" : id);
    });
  });

  window.addEventListener("scroll", requestActiveNavUpdate, { passive: true });
  window.addEventListener("resize", requestActiveNavUpdate);
  window.addEventListener("hashchange", requestActiveNavUpdate);
  updateActiveNav();
}

document.querySelectorAll("[data-profile-image]").forEach((image) => {
  image.addEventListener("error", () => {
    image.classList.add("is-missing");
  });
});

const introVideo = document.querySelector("[data-intro-video]");
const videoPlaceholder = document.querySelector("[data-video-placeholder]");

if (introVideo instanceof HTMLVideoElement && videoPlaceholder) {
  introVideo.addEventListener("loadedmetadata", () => {
    introVideo.classList.remove("is-unavailable");
    introVideo.hidden = false;
    videoPlaceholder.hidden = true;
  });

  introVideo.addEventListener("error", () => {
    introVideo.classList.add("is-unavailable");
    introVideo.hidden = true;
    videoPlaceholder.hidden = false;
  });

  introVideo.load();
}

const year = document.querySelector("[data-year]");
if (year) {
  year.textContent = String(new Date().getFullYear());
}

const certificateCarousel = document.querySelector("[data-certificate-carousel]");

if (certificateCarousel) {
  const track = certificateCarousel.querySelector("[data-certificate-track]");
  const slides = [...certificateCarousel.querySelectorAll("[data-certificate-slide]")];
  const dots = [...certificateCarousel.querySelectorAll("[data-certificate-dot]")];
  const prevButton = certificateCarousel.querySelector("[data-certificate-prev]");
  const nextButton = certificateCarousel.querySelector("[data-certificate-next]");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let activeIndex = 0;
  let autoplayId = null;

  const showCertificate = (index) => {
    if (!track || slides.length === 0) return;
    activeIndex = (index + slides.length) % slides.length;
    track.style.transform = `translateX(-${activeIndex * 100}%)`;

    slides.forEach((slide, slideIndex) => {
      slide.setAttribute("aria-hidden", String(slideIndex !== activeIndex));
    });

    dots.forEach((dot, dotIndex) => {
      dot.classList.toggle("is-active", dotIndex === activeIndex);
      dot.setAttribute("aria-selected", String(dotIndex === activeIndex));
    });
  };

  const stopAutoplay = () => {
    if (autoplayId) {
      window.clearInterval(autoplayId);
      autoplayId = null;
    }
  };

  const startAutoplay = () => {
    if (reduceMotion || slides.length < 2 || autoplayId) return;
    autoplayId = window.setInterval(() => {
      showCertificate(activeIndex + 1);
    }, 4200);
  };

  prevButton?.addEventListener("click", () => {
    showCertificate(activeIndex - 1);
    stopAutoplay();
    startAutoplay();
  });

  nextButton?.addEventListener("click", () => {
    showCertificate(activeIndex + 1);
    stopAutoplay();
    startAutoplay();
  });

  dots.forEach((dot, dotIndex) => {
    dot.addEventListener("click", () => {
      showCertificate(dotIndex);
      stopAutoplay();
      startAutoplay();
    });
  });

  certificateCarousel.addEventListener("mouseenter", stopAutoplay);
  certificateCarousel.addEventListener("mouseleave", startAutoplay);
  certificateCarousel.addEventListener("focusin", stopAutoplay);
  certificateCarousel.addEventListener("focusout", startAutoplay);

  showCertificate(0);
  startAutoplay();
}
