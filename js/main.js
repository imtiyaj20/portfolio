// ====== Main Scripts ======

document.addEventListener('DOMContentLoaded', () => {
    // 1. Initialize AOS
    AOS.init({
        duration: 800,
        easing: 'ease-in-out',
        once: true,
        mirror: false,
        offset: 50
    });

    // 2. Preloader
    const preloader = document.getElementById('preloader');
    if (preloader) {
        setTimeout(() => {
            preloader.style.opacity = '0';
            setTimeout(() => {
                preloader.style.display = 'none';
            }, 500);
        }, 1500); // Artificial delay to show AI initializing effect
    }

    // 3. Custom Cursor
    const cursor = document.querySelector('.custom-cursor');
    const cursorFollower = document.querySelector('.custom-cursor-follower');

    if (cursor && cursorFollower && window.matchMedia("(pointer: fine)").matches) {
        document.addEventListener('mousemove', (e) => {
            cursor.style.left = e.clientX + 'px';
            cursor.style.top = e.clientY + 'px';

            // Add slight delay for follower
            setTimeout(() => {
                cursorFollower.style.left = e.clientX + 'px';
                cursorFollower.style.top = e.clientY + 'px';
            }, 50);
        });

        // Hover effects on clickable elements
        const clickables = document.querySelectorAll('a, button, input, textarea, .glass-panel');

        clickables.forEach(el => {
            el.addEventListener('mouseenter', () => {
                cursor.classList.add('hover');
                cursorFollower.classList.add('hover');
            });
            el.addEventListener('mouseleave', () => {
                cursor.classList.remove('hover');
                cursorFollower.classList.remove('hover');
            });
        });
    }

    // 4. Scroll Progress & Sticky Navbar
    const scrollBar = document.getElementById('scrollBar');
    const navbar = document.getElementById('navbar');

    window.addEventListener('scroll', () => {
        // Scroll Progress
        const winScroll = document.body.scrollTop || document.documentElement.scrollTop;
        const height = document.documentElement.scrollHeight - document.documentElement.clientHeight;
        const scrolled = (winScroll / height) * 100;
        if (scrollBar) {
            scrollBar.style.width = scrolled + '%';
        }

        // Sticky Navbar
        if (navbar) {
            if (window.scrollY > 50) {
                navbar.classList.add('scrolled');
            } else {
                navbar.classList.remove('scrolled');
            }
        }
    });

    // 5. Mobile Menu Toggle
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');
    const navItems = document.querySelectorAll('.nav-link');

    if (hamburger && navLinks) {
        hamburger.addEventListener('click', () => {
            navLinks.classList.toggle('nav-active');
            hamburger.classList.toggle('toggle');
        });

        // Close menu when a link is clicked
        navItems.forEach(item => {
            item.addEventListener('click', () => {
                if (navLinks.classList.contains('nav-active')) {
                    navLinks.classList.remove('nav-active');
                    hamburger.classList.remove('toggle');
                }
            });
        });
    }

    // 6. Set Current Year in Footer
    const yearSpan = document.getElementById('currentYear');
    if (yearSpan) {
        yearSpan.textContent = new Date().getFullYear();
    }

    // 7. Dynamic Data Loading (Mocked if Firebase is not connected)
    loadDynamicData();
});

import { db } from './firebase-config.js';
import { collection, getDocs, query, orderBy, limit } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

async function loadDynamicData() {
    await loadProjects();
    await loadTestimonials();
}

async function loadProjects() {
    const container = document.getElementById('projects-container');
    if (!container) return;

    try {
        const q = query(collection(db, "projects"), orderBy("createdAt", "desc"));
        const snapshot = await getDocs(q);

        container.innerHTML = '';

        if (snapshot.empty) {
            container.innerHTML = `
                <div class="glass-panel" style="text-align: center; grid-column: 1/-1; padding: 4rem;">
                    <h3>No Projects Found</h3>
                    <p class="text-muted">Check back later for updates.</p>
                </div>
            `;
            return;
        }

        snapshot.forEach(docSnap => {
            const project = docSnap.data();
            const projectHTML = `
                <div class="project-card glass-panel" data-category="${project.category || 'web'}">
                    <div class="project-img-wrapper">
                        <img src="${project.imageUrl || 'https://via.placeholder.com/400x300?text=Project'}" alt="${project.title}">
                        <div class="project-overlay">
                            <div class="project-links">
                                ${project.liveLink ? `<a href="${project.liveLink}" target="_blank" class="project-link"><i class="fas fa-external-link-alt"></i></a>` : ''}
                                ${project.githubLink ? `<a href="${project.githubLink}" target="_blank" class="project-link"><i class="fab fa-github"></i></a>` : ''}
                            </div>
                        </div>
                    </div>
                    <div class="project-info">
                        <div class="project-category">${project.category || 'Web App'}</div>
                        <h3 class="project-title">${project.title || 'Untitled'}</h3>
                        <p class="text-muted" style="font-size:0.9rem; margin-bottom:1rem;">${project.description || ''}</p>
                        <div class="project-tech">
                            ${(project.techStack || []).map(tech => `<span class="tech-tag">${tech}</span>`).join('')}
                        </div>
                    </div>
                </div>
            `;
            container.innerHTML += projectHTML;
        });

    } catch (error) {
        console.error("Error loading projects:", error);
        // Fallback demo data
        container.innerHTML = `
            <div class="project-card glass-panel" data-category="ai">
                <div class="project-img-wrapper">
                    <div style="width:100%; height:100%; background: linear-gradient(45deg, #050505, #1a1a2e); display:flex; align-items:center; justify-content:center;">
                        <i class="fas fa-brain fa-4x" style="color:var(--neon-blue)"></i>
                    </div>
                    <div class="project-overlay">
                        <div class="project-links">
                            <a href="#" class="project-link"><i class="fas fa-external-link-alt"></i></a>
                        </div>
                    </div>
                </div>
                <div class="project-info">
                    <div class="project-category">AI Integration</div>
                    <h3 class="project-title">AI Automation Engine</h3>
                    <p class="text-muted" style="font-size:0.9rem; margin-bottom:1rem;">A fully autonomous workflow generator using LLMs.</p>
                    <div class="project-tech">
                        <span class="tech-tag">React</span>
                        <span class="tech-tag">OpenAI</span>
                        <span class="tech-tag">Node.js</span>
                    </div>
                </div>
            </div>
        `;
    }
}

async function loadTestimonials() {
    const container = document.getElementById('testimonials-container');
    if (!container) return;

    try {
        const q = query(collection(db, "testimonials"), orderBy("createdAt", "desc"));
        const snapshot = await getDocs(q);

        container.innerHTML = '';

        if (snapshot.empty) {
            container.innerHTML = `
                <div class="glass-panel" style="padding: 2rem; width: 100%; text-align: center;">
                    <p class="text-muted">No testimonials available yet.</p>
                </div>
            `;
            return;
        }

        snapshot.forEach(docSnap => {
            const t = docSnap.data();
            const tHTML = `
                <div class="testimonial-card glass-panel">
                    <div class="quote-icon"><i class="fas fa-quote-left"></i></div>
                    <p class="testimonial-text">"${t.message}"</p>
                    <div class="client-info">
                        <div class="client-avatar"><i class="fas fa-user"></i></div>
                        <div class="client-details">
                            <h4>${t.clientName}</h4>
                            <p>${t.designation || 'Client'}</p>
                        </div>
                    </div>
                </div>
            `;
            container.innerHTML += tHTML;
        });

    } catch (error) {
        console.error("Error loading testimonials:", error);
        container.innerHTML = `
            <div class="testimonial-card glass-panel">
                <div class="quote-icon"><i class="fas fa-quote-left"></i></div>
                <p class="testimonial-text">"Md Imtiyaj completely transformed our web presence. The speed and AI aesthetics of the new platform are incredible."</p>
                <div class="client-info">
                    <div class="client-avatar"><i class="fas fa-user-tie"></i></div>
                    <div class="client-details">
                        <h4>Demo Client</h4>
                        <p>CEO, TechCorp</p>
                    </div>
                </div>
            </div>
        `;
    }
}
