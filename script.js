document.addEventListener("DOMContentLoaded", () => {
    const hamburger = document.querySelector(".hamburger");
    const navLinks = document.querySelector(".nav-links");
    const backToTopBtn = document.getElementById("backToTop");

    const closeMenu = () => {
        navLinks?.classList.remove("active");
        hamburger?.classList.remove("toggle");
        hamburger?.setAttribute("aria-expanded", "false");
        hamburger?.setAttribute("aria-label", "Open navigation menu");
    };

    hamburger?.addEventListener("click", () => {
        const isOpen = navLinks?.classList.toggle("active") ?? false;
        hamburger.classList.toggle("toggle", isOpen);
        hamburger.setAttribute("aria-expanded", String(isOpen));
        hamburger.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
    });

    document.querySelectorAll(".nav-links a").forEach((link) => {
        link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") closeMenu();
    });

    const revealElements = document.querySelectorAll(".reveal, .project-card, .timeline-item");

    if ("IntersectionObserver" in window) {
        const revealObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("active");
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12 });

        revealElements.forEach((element) => revealObserver.observe(element));
    } else {
        revealElements.forEach((element) => element.classList.add("active"));
    }

    const sections = [...document.querySelectorAll("section[id]")];
    const navItems = [...document.querySelectorAll(".nav-links a")];

    const updateActiveLink = () => {
        const currentSection = sections.reduce((current, section) => {
            return section.getBoundingClientRect().top <= 130 ? section : current;
        }, sections[0]);

        navItems.forEach((item) => {
            const isActive = item.getAttribute("href") === "#" + currentSection?.id;
            item.classList.toggle("active", isActive);
            if (isActive) item.setAttribute("aria-current", "location");
            else item.removeAttribute("aria-current");
        });

        if (backToTopBtn) {
            backToTopBtn.style.display = window.scrollY > 300 ? "grid" : "none";
        }
    };

    window.addEventListener("scroll", updateActiveLink, { passive: true });
    window.addEventListener("resize", updateActiveLink);
    updateActiveLink();

    backToTopBtn?.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    });
});