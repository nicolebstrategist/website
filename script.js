document.addEventListener("DOMContentLoaded", () => {
    "use strict";

    const CONSENT_KEY = "consentMode";
    const GA_ID = "G-9GS43Z8V3T";
    const consentDenied = {
        ad_storage: "denied",
        analytics_storage: "denied",
        ad_user_data: "denied",
        ad_personalization: "denied",
        personalization_storage: "denied",
        functionality_storage: "denied",
        security_storage: "granted"
    };
    const consentAccepted = {
        ad_storage: "granted",
        analytics_storage: "granted",
        ad_user_data: "granted",
        ad_personalization: "granted",
        personalization_storage: "granted",
        functionality_storage: "granted",
        security_storage: "granted"
    };

    function readConsent() {
        try {
            const value = localStorage.getItem(CONSENT_KEY);
            if (!value) return null;
            const parsed = JSON.parse(value);
            if (!parsed || !["denied", "granted"].includes(parsed.analytics_storage)) return null;
            const consent = { ...consentDenied };
            for (const key of Object.keys(consent)) {
                if (parsed[key] === "granted") consent[key] = "granted";
            }
            return consent;
        } catch (_) {
            return null;
        }
    }

    window.dataLayer = window.dataLayer || [];
    function gtag() {
        window.dataLayer.push(arguments);
    }

    let consent = readConsent();
    let analyticsLoaded = false;

    function applyConsent(command, preferences) {
        const analyticsAllowed = preferences.analytics_storage === "granted";
        window[`ga-disable-${GA_ID}`] = !analyticsAllowed;
        gtag("consent", command, preferences);
        if (!analyticsAllowed || analyticsLoaded) return;

        analyticsLoaded = true;
        gtag("js", new Date());
        gtag("config", GA_ID);
        const script = document.createElement("script");
        script.async = true;
        script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`;
        document.head.appendChild(script);
    }

    function saveConsent(preferences) {
        consent = preferences;
        try { localStorage.setItem(CONSENT_KEY, JSON.stringify(preferences)); }
        catch (_) { /* Consent still applies for this page session when storage is unavailable. */ }
        applyConsent("update", preferences);
        if (cookieBanner) cookieBanner.hidden = true;
        closePreferences(false, false);
    }

    // Mobile navigation: native button semantics plus Escape and outside-click support.
    const mobileMenu = document.getElementById("mobile-menu");
    const menuButton = document.querySelector(".burger-menu");
    function setMenuOpen(open) {
        if (!mobileMenu || !menuButton) return;
        mobileMenu.hidden = !open;
        menuButton.setAttribute("aria-expanded", String(open));
        menuButton.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    }
    if (mobileMenu && menuButton) {
        setMenuOpen(false);
        menuButton.addEventListener("click", () => setMenuOpen(mobileMenu.hidden));
        mobileMenu.querySelectorAll("a").forEach(link => link.addEventListener("click", () => setMenuOpen(false)));
        document.addEventListener("click", event => {
            if (!mobileMenu.hidden && !mobileMenu.contains(event.target) && !menuButton.contains(event.target)) setMenuOpen(false);
        });
        document.addEventListener("keydown", event => {
            if (event.key === "Escape" && !mobileMenu.hidden) {
                setMenuOpen(false);
                menuButton.focus();
            }
        });
    }

    // Cookie preferences and Google Analytics consent.
    const cookieBanner = document.getElementById("cookie-banner");
    const preferenceModal = document.getElementById("preference-modal");
    const acceptButton = document.getElementById("accept-all");
    const declineButton = document.getElementById("decline-all");
    const customiseButton = document.getElementById("customise");
    const performance = document.getElementById("performance");
    const functional = document.getElementById("functional");
    const targeting = document.getElementById("targeting");
    let preferenceOpener = null;

    function closePreferences(restoreFocus = true, showBannerWithoutConsent = true) {
        if (!preferenceModal) return;
        preferenceModal.hidden = true;
        preferenceModal.setAttribute("aria-hidden", "true");
        if (showBannerWithoutConsent && !consent && cookieBanner) cookieBanner.hidden = false;
        if (restoreFocus && preferenceOpener) preferenceOpener.focus();
    }
    function openPreferences() {
        if (!preferenceModal) return;
        preferenceOpener = document.activeElement;
        const preferences = consent || consentDenied;
        if (performance) performance.checked = preferences.analytics_storage === "granted";
        if (functional) functional.checked = preferences.functionality_storage === "granted";
        if (targeting) targeting.checked = preferences.ad_storage === "granted" && preferences.personalization_storage === "granted";
        preferenceModal.hidden = false;
        preferenceModal.setAttribute("aria-hidden", "false");
        if (cookieBanner) cookieBanner.hidden = true;
        const firstControl = preferenceModal.querySelector("button, input, a[href]");
        if (firstControl) firstControl.focus();
    }
    if (preferenceModal) {
        preferenceModal.hidden = true;
        preferenceModal.setAttribute("aria-hidden", "true");
        const close = preferenceModal.querySelector(".preference-modal-close");
        if (close) close.addEventListener("click", () => closePreferences());
        preferenceModal.addEventListener("click", event => {
            if (event.target === preferenceModal) closePreferences();
        });
    }
    document.addEventListener("keydown", event => {
        if (!preferenceModal || preferenceModal.hidden) return;
        if (event.key === "Escape") {
            closePreferences();
            return;
        }
        if (event.key === "Tab") {
            const controls = Array.from(preferenceModal.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'))
                .filter(control => control.getClientRects().length > 0);
            if (!controls.length) return;
            const first = controls[0];
            const last = controls[controls.length - 1];
            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        }
    });
    if (acceptButton) acceptButton.addEventListener("click", () => saveConsent(consentAccepted));
    if (declineButton) declineButton.addEventListener("click", () => saveConsent(consentDenied));
    document.getElementById("cookie-settings")?.addEventListener("click", openPreferences);
    if (location.hash === "#cookie-settings") openPreferences();
    if (customiseButton) customiseButton.addEventListener("click", openPreferences);
    const saveButton = document.getElementById("save-preferences");
    const acceptFromModal = document.getElementById("preference-accept-all");
    if (saveButton) saveButton.addEventListener("click", () => {
        const advertising = targeting?.checked ? "granted" : "denied";
        saveConsent({
            ...consentDenied,
            analytics_storage: performance?.checked ? "granted" : "denied",
            functionality_storage: functional?.checked ? "granted" : "denied",
            ad_storage: advertising,
            ad_user_data: advertising,
            ad_personalization: advertising,
            personalization_storage: advertising
        });
    });
    if (acceptFromModal) acceptFromModal.addEventListener("click", () => saveConsent(consentAccepted));
    if (cookieBanner) cookieBanner.hidden = Boolean(consent);
    applyConsent("default", consent || consentDenied);

    // Testimonial carousel: pause while interacted with, hidden, or reduced motion is requested.
    const track = document.querySelector(".testimonial-track");
    const slides = Array.from(document.querySelectorAll(".testimonial-slide"));
    const carousel = document.querySelector(".testimonial-carousel");
    const previous = document.querySelector(".testimonial-arrow-prev");
    const next = document.querySelector(".testimonial-arrow-next");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (track && slides.length && previous && next) {
        let index = 0;
        let interval;
        function update() {
            track.style.transform = `translateX(-${index * 100}%)`;
            slides.forEach((slide, i) => {
                slide.setAttribute("aria-hidden", String(i !== index));
                slide.inert = i !== index;
            });
        }
        function move(delta) { index = (index + delta + slides.length) % slides.length; update(); }
        function start() {
            clearInterval(interval);
            if (!reducedMotion.matches && !document.hidden) interval = window.setInterval(() => move(1), 16000);
        }
        previous.addEventListener("click", () => { move(-1); start(); });
        next.addEventListener("click", () => { move(1); start(); });
        if (carousel) {
            ["mouseenter", "focusin", "touchstart"].forEach(type => carousel.addEventListener(type, () => clearInterval(interval), { passive: true }));
            carousel.addEventListener("mouseleave", start, { passive: true });
            ["touchend", "touchcancel"].forEach(type => carousel.addEventListener(type, start, { passive: true }));
            carousel.addEventListener("focusout", event => {
                if (!carousel.contains(event.relatedTarget)) start();
            });
        }
        document.addEventListener("visibilitychange", start);
        if (reducedMotion.addEventListener) reducedMotion.addEventListener("change", start);
        update();
        start();
    }

    // Reveal content only when motion is allowed and the observer is available.
    if ("IntersectionObserver" in window && !reducedMotion.matches) {
        const selectors = [
            ".hero-text", ".hero-image", ".hero-badges", ".about-highlight", "#contact .contact-inner",
            ".legal-hero", "#beyond-your-skin .container", "#coaching-approach",
            "#coaching-focus-areas", "#programme-journey", "#investment-and-inclusions", "#programme-testimonials", "#call"
        ];
        document.querySelectorAll(selectors.join(",")).forEach(element => element.classList.add("fade-in"));
        document.querySelectorAll(".legal-section").forEach((element, index) => {
            element.classList.add("fade-in");
            element.style.transitionDelay = `${index * 0.07}s`;
        });
        const observer = new IntersectionObserver(entries => entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
                observer.unobserve(entry.target);
            }
        }), { threshold: 0.08 });
        document.querySelectorAll(".fade-in").forEach(element => observer.observe(element));
    }

});
