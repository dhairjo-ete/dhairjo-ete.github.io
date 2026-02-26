document.addEventListener("DOMContentLoaded", async function () {

    const app = document.getElementById("app");
    const navLinks = document.querySelectorAll(".nav-links a");
    const header = document.getElementById("header");
    const hamburger = document.getElementById("hamburger");
    const navLinksContainer = document.getElementById("navLinks");

    // ================= SECTION CONFIG =================
    const sections = [
        { id: "home", html: "sections/home.html", css: "css/home.css", hasAnimation: false },
        { id: "about", html: "sections/about.html", css: "css/about.css", hasAnimation: true },
        { id: "education", html: "sections/education.html", css: "css/education.css", hasAnimation: true },
        { id: "skills", html: "sections/skills.html", css: "css/skills.css", hasAnimation: true },
        { id: "projects", html: "sections/projects.html", css: "css/projects.css", hasAnimation: true },
    ];

    const animatedSections = new Set();

    // ================= HAMBURGER MENU TOGGLE =================
    hamburger.addEventListener("click", () => {
        hamburger.classList.toggle("active");
        navLinksContainer.classList.toggle("active");
    });

    // Close menu when a link is clicked
    navLinks.forEach(link => {
        link.addEventListener("click", () => {
            hamburger.classList.remove("active");
            navLinksContainer.classList.remove("active");
        });
    });

    // ================= LOAD ALL SECTIONS =================
    async function loadAllSections() {
        try {
            app.innerHTML = `
                <div class="loader">
                    <div class="loader-spinner"></div>
                    <p>Loading portfolio...</p>
                </div>
            `;

            const htmlPromises = sections.map(sec => 
                fetch(sec.html).then(res => {
                    if (!res.ok) throw new Error(`Failed to load ${sec.html}`);
                    return res.text();
                })
            );

            const cssPromises = sections.map(sec => 
                fetch(sec.css).then(res => {
                    if (!res.ok) throw new Error(`Failed to load ${sec.css}`);
                    return res.text();
                })
            );

            const [htmlContents, cssContents] = await Promise.all([
                Promise.all(htmlPromises),
                Promise.all(cssPromises)
            ]);

            cssContents.forEach((css, index) => {
                const style = document.createElement("style");
                style.setAttribute("data-section-css", sections[index].id);
                style.textContent = css;
                document.head.appendChild(style);
            });

            app.innerHTML = htmlContents.join("");

            initFeatures();
            handleDeepLink();

        } catch (error) {
            console.error("Error loading sections:", error);
            app.innerHTML = `
                <div class="error-container">
                    <h2>⚠️ Failed to load portfolio</h2>
                    <p>${error.message}</p>
                    <button class="btn" onclick="location.reload()">Retry</button>
                </div>
            `;
        }
    }

    // ================= INITIALIZE FEATURES =================
    function initFeatures() {
        initNavScroll();
        initNavbarScrollEffect();
        initTypingAnimation();
        initWelcomeButton();
        initSectionAnimations();
        initScrollAnimations();
        initFooterForm();
    }

    // ================= NAVIGATION: SMOOTH SCROLL =================
    function initNavScroll() {
        navLinks.forEach(link => {
            link.addEventListener("click", function (e) {
                e.preventDefault();

                const targetHash = this.getAttribute("href");
                const targetSection = document.querySelector(targetHash);

                if (targetSection) {
                    navLinks.forEach(l => l.classList.remove("active"));
                    this.classList.add("active");
                    targetSection.scrollIntoView({ behavior: "smooth" });
                    history.pushState(null, null, targetHash);
                    
                    // Close hamburger menu on mobile
                    hamburger.classList.remove("active");
                    navLinksContainer.classList.remove("active");
                }
            });
        });
    }

    // ================= UPDATE ACTIVE NAV ON SCROLL =================
    function initActiveNavOnScroll() {
        const sectionElements = document.querySelectorAll("section");

        function updateActive() {
            let current = "home";
            const scrollPos = window.scrollY + 150;

            sectionElements.forEach(section => {
                const top = section.offsetTop;
                const height = section.offsetHeight;
                const id = section.getAttribute("id");

                if (scrollPos >= top && scrollPos < top + height) {
                    current = id;
                }
            });

            navLinks.forEach(link => {
                link.classList.toggle("active", link.getAttribute("data-section") === current);
            });
        }

        let ticking = false;
        window.addEventListener("scroll", () => {
            if (!ticking) {
                requestAnimationFrame(() => {
                    updateActive();
                    ticking = false;
                });
                ticking = true;
            }
        }, { passive: true });

        updateActive();
    }

    // ================= NAVBAR SCROLL EFFECT =================
    function initNavbarScrollEffect() {
        window.addEventListener("scroll", () => {
            if (window.scrollY > 50) {
                header.classList.add("scrolled");
            } else {
                header.classList.remove("scrolled");
            }
        }, { passive: true });
    }

    // ================= TYPING ANIMATION =================
    function initTypingAnimation() {
        const typingElement = document.getElementById("typing");
        if (!typingElement) return;

        const phrases = [
            "Digital IC Design Learner",
            "Backend VLSI Enthusiast",
            "Power Electronics Enthusiast"
        ];

        const typingSpeed = 90;
        const pauseAfterPhrase = 1200;

        let phraseIndex = 0;
        let charIndex = 0;

        function typeEffect() {
            const currentPhrase = phrases[phraseIndex];
            
            typingElement.textContent = currentPhrase.substring(0, charIndex + 1);
            charIndex++;
            
            if (charIndex === currentPhrase.length) {
                if (phraseIndex === phrases.length - 1) {
                    setTimeout(() => {
                        phraseIndex = 0;
                        charIndex = 0;
                        typingElement.textContent = "";
                        typeEffect();
                    }, pauseAfterPhrase);
                } else {
                    phraseIndex++;
                    charIndex = 0;
                    setTimeout(typeEffect, pauseAfterPhrase);
                }
            } else {
                setTimeout(typeEffect, typingSpeed);
            }
        }

        setTimeout(typeEffect, 500);
    }

    // ================= WELCOME BUTTON =================
    function initWelcomeButton() {
        const btn = document.getElementById("welcomeBtn");
        if (btn) {
            const newBtn = btn.cloneNode(true);
            btn.parentNode.replaceChild(newBtn, btn);

            newBtn.addEventListener("click", () => {
                alert("CV is not linked yet...Please Wait!");
            });
        }
    }

    // ================= SECTION FADE-IN ANIMATIONS =================
    function initSectionAnimations() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add("visible");
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1, rootMargin: "-80px 0px 0px 0px" });

        document.querySelectorAll("section").forEach(section => {
            section.classList.add("fade-in");
            observer.observe(section);
        });

        initActiveNavOnScroll();
    }

    // ================= KEYFRAME ANIMATIONS ON SCROLL =================
    function initScrollAnimations() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                const sectionId = entry.target.getAttribute("id");
                const sectionConfig = sections.find(s => s.id === sectionId);

                if (sectionConfig?.hasAnimation && entry.isIntersecting && !animatedSections.has(sectionId)) {
                    triggerSectionAnimation(sectionId);
                    animatedSections.add(sectionId);
                }
            });
        }, { threshold: 0.2, rootMargin: "-100px 0px 0px 0px" });

        sections.filter(sec => sec.hasAnimation).forEach(sec => {
            const section = document.getElementById(sec.id);
            if (section) observer.observe(section);
        });
    }
    
    // ================= TRIGGER ANIMATIONS BY SECTION =================
    function triggerSectionAnimation(sectionId) {
        switch(sectionId) {
            case "about":
                animateAboutSection();
                break;
            case "education":
                animateEducationSection();
                break;
            case "skills":
                animateSkillsOnScroll();
                break;
            case "projects":
                animateProjectsOnScroll();
                break;      
        }
    }

    // ================= FOOTER FORMSPREE AJAX SUBMISSION =================
    function initFooterForm() {
        const contactForm = document.getElementById("contact-form");
        if (!contactForm) return;

        contactForm.addEventListener("submit", async function(e) {
            e.preventDefault();
            const formData = new FormData(contactForm);

            try {
                const response = await fetch(contactForm.action, {
                    method: "POST",
                    body: formData,
                    headers: { 'Accept': 'application/json' }
                });

                if (response.ok) {
                    alert("✅ Message sent successfully!");
                    contactForm.reset();
                } else {
                    alert("⚠️ Oops! There was a problem sending your message.");
                }
            } catch (error) {
                console.error("Form submission error:", error);
                alert("⚠️ Could not send the message. Please try again later.");
            }
        });
    }

    // ---------- ABOUT SECTION ANIMATION ----------
    function animateAboutSection() {
        const title = document.querySelector("#about .section-title");
        const line = document.querySelector("#about .line-decoration");
        const content = document.querySelector("#about .about-content");

        [title, line, content].forEach(el => {
            if (el) {
                el.style.animation = "none";
                el.offsetHeight;
                el.style.animation = "";
            }
        });

        if (title) {
            title.style.opacity = "0";
            title.style.transform = "translate(50px, 50px)";
            setTimeout(() => {
                title.style.transition = "opacity 0.8s ease-out, transform 0.8s ease-out";
                title.style.opacity = "1";
                title.style.transform = "translate(0, 0)";
            }, 200);
        }

        if (line) {
            line.style.opacity = "0";
            line.style.transform = "translateX(50px)";
            setTimeout(() => {
                line.style.transition = "opacity 0.8s ease-out, transform 0.8s ease-out";
                line.style.opacity = "1";
                line.style.transform = "translateX(0)";
            }, 200);
        }

        if (content) {
            content.style.opacity = "0";
            content.style.transform = "translateX(-50px)";
            setTimeout(() => {
                content.style.transition = "opacity 1s ease-out, transform 1s ease-out";
                content.style.opacity = "1";
                content.style.transform = "translateX(0)";
            }, 500);
        }
    }

    // ---------- EDUCATION SECTION ANIMATION ----------
    function animateEducationSection() {
        const items = document.querySelectorAll("#education .timeline-item");
        items.forEach((item, index) => {
            setTimeout(() => {
                item.classList.add("show");
            }, index * 200);
        });
    }

    // ---------- SKILLS SECTION ANIMATION ----------
    function animateSkillsOnScroll() {
        const skillCards = document.querySelectorAll("#skills .skill-card");
        
        if (skillCards.length === 0) return;
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    skillCards.forEach(card => card.classList.add("show"));
                    observer.disconnect();
                }
            });
        }, { threshold: 0.1, rootMargin: "0px 0px -50px 0px" });

        if (skillCards[0]) observer.observe(skillCards[0]);
    }

    // ---------- PROJECTS SECTION ANIMATION ----------
    function animateProjectsOnScroll() {
        const projectCards = document.querySelectorAll("#projects .project-card");
        
        if (projectCards.length === 0) return;
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    projectCards.forEach(card => card.classList.add("show"));
                    observer.disconnect();
                }
            });
        }, { threshold: 0.1, rootMargin: "0px 0px -50px 0px" });

        if (projectCards[0]) observer.observe(projectCards[0]);
    }

    // ================= DEEP LINKING SUPPORT =================
    function handleDeepLink() {
        if (window.location.hash) {
            const target = document.querySelector(window.location.hash);
            if (target) {
                setTimeout(() => {
                    target.scrollIntoView({ behavior: "smooth" });
                    navLinks.forEach(link => {
                        link.classList.toggle("active", link.getAttribute("href") === window.location.hash);
                    });
                }, 300);
            }
        }
    }

    // ================= HANDLE BROWSER BACK/FORWARD =================
    window.addEventListener("popstate", () => {
        if (window.location.hash) {
            const target = document.querySelector(window.location.hash);
            if (target) {
                target.scrollIntoView({ behavior: "smooth" });
                navLinks.forEach(link => {
                    link.classList.toggle("active", link.getAttribute("href") === window.location.hash);
                });
            }
        }
    });

    // ================= START =================
    loadAllSections();

});