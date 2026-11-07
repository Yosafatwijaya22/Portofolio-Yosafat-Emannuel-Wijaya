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

    /* ==========================================================================
       Persona 5 Audio & BGM Player
       ========================================================================== */
    const bgmAudio = document.getElementById("p5BgmAudio");
    const sfxAudio = document.getElementById("p5SfxAudio");
    const playBtn = document.getElementById("p5PlayBtn");
    const btnIcon = document.getElementById("p5BtnIcon");
    const btnText = document.getElementById("p5BtnText");
    const equalizer = document.getElementById("p5Equalizer");
    const volumeSlider = document.getElementById("p5Volume");
    const volLabel = document.getElementById("p5VolLabel");

    if (bgmAudio) {
        bgmAudio.volume = volumeSlider ? Number(volumeSlider.value) : 0.35;
    }
    if (sfxAudio) {
        sfxAudio.volume = 0.25;
    }

    const playSfx = () => {
        if (!sfxAudio) return;
        try {
            sfxAudio.currentTime = 0;
            sfxAudio.play().catch(() => {});
        } catch (_) {}
    };

    // Play P5 UI click sound on interactive elements
    document.querySelectorAll(".btn, .nav-links a, .hamburger, #backToTop, .p5-play-btn, .project-card a").forEach((el) => {
        el.addEventListener("click", () => {
            playSfx();
        });
    });

    const setPlayingState = (isPlaying) => {
        if (!playBtn) return;
        if (isPlaying) {
            btnIcon.textContent = "❚❚";
            btnText.textContent = "PAUSE";
            equalizer?.classList.add("playing");
            playBtn.setAttribute("aria-label", "Pause Persona 5 Background Music");
        } else {
            btnIcon.textContent = "▶";
            btnText.textContent = "PLAY BGM";
            equalizer?.classList.remove("playing");
            playBtn.setAttribute("aria-label", "Play Persona 5 Background Music");
        }
    };

    playBtn?.addEventListener("click", () => {
        if (!bgmAudio) return;
        if (bgmAudio.paused) {
            bgmAudio.play().then(() => {
                setPlayingState(true);
            }).catch((err) => {
                console.warn("Audio playback blocked or unavailable:", err);
            });
        } else {
            bgmAudio.pause();
            setPlayingState(false);
        }
    });

    bgmAudio?.addEventListener("play", () => setPlayingState(true));
    bgmAudio?.addEventListener("pause", () => setPlayingState(false));

    volumeSlider?.addEventListener("input", (e) => {
        const val = Number(e.target.value);
        if (bgmAudio) bgmAudio.volume = val;
        if (volLabel) volLabel.textContent = `${Math.round(val * 100)}%`;
    });
});