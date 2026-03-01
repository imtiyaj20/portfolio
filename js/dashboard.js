import { auth, db } from './firebase-config.js';
import { onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";
import { collection, addDoc, getDocs, doc, deleteDoc, updateDoc, query, orderBy } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";

document.addEventListener('DOMContentLoaded', () => {
    const dashboardBody = document.querySelector('.dashboard-body');
    const adminEmailDisplay = document.getElementById('adminEmail');
    const logoutBtn = document.getElementById('logoutBtn');

    // Protected Route Logic
    if (dashboardBody) {
        onAuthStateChanged(auth, (user) => {
            if (user) {
                // User is signed in
                dashboardBody.style.display = 'block';
                if (adminEmailDisplay) adminEmailDisplay.textContent = user.email;
                initDashboard();
            } else {
                const isDemoMode = localStorage.getItem('demo_admin') === 'true';
                if (isDemoMode) {
                    dashboardBody.style.display = 'block';
                    if (adminEmailDisplay) adminEmailDisplay.textContent = 'admin@demo.com';
                    initDashboard();
                } else {
                    console.log("No valid session, redirecting to login...");
                    window.location.href = 'login.html';
                }
            }
        });

        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => {
                signOut(auth).then(() => {
                    localStorage.removeItem('demo_admin');
                    window.location.href = 'index.html';
                }).catch((error) => {
                    console.error('Sign Out Error', error);
                });
            });
        }
    }

    function initDashboard() {
        const links = document.querySelectorAll('.sidebar-link[data-target]');
        const sections = document.querySelectorAll('.dash-section');
        const titleTarget = document.getElementById('currentSectionTitle');

        links.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                links.forEach(l => l.classList.remove('active'));
                sections.forEach(s => s.classList.remove('active'));

                link.classList.add('active');
                const targetId = link.getAttribute('data-target');
                document.getElementById(targetId).classList.add('active');

                if (titleTarget) titleTarget.textContent = link.textContent.trim();

                const sidebar = document.querySelector('.sidebar');
                if (window.innerWidth <= 992 && sidebar.classList.contains('active')) {
                    sidebar.classList.remove('active');
                }
            });
        });

        const mobileToggle = document.getElementById('mobileMenuToggle');
        if (mobileToggle) {
            mobileToggle.addEventListener('click', () => {
                document.querySelector('.sidebar').classList.toggle('active');
            });
        }

        initChart();
        initProjectManagement();
    }

    // Modal & CRUD Operations
    const modal = document.getElementById('projectModal');
    const addBtn = document.getElementById('addProjectBtn');
    const closeBtn = document.getElementById('closeProjectModal');
    const form = document.getElementById('projectForm');

    function initProjectManagement() {
        if (!modal) return;

        loadAdminProjects();

        addBtn.addEventListener('click', () => {
            form.reset();
            document.getElementById('projectId').value = '';
            document.getElementById('modalTitle').textContent = 'Add Project';
            modal.style.display = 'flex';
        });

        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                modal.style.display = 'none';
            });
        }

        window.addEventListener('click', (e) => {
            if (e.target === modal) modal.style.display = 'none';
        });

        // Submit Form
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const submitBtn = form.querySelector('button[type="submit"]');
            submitBtn.textContent = 'Saving...';
            submitBtn.disabled = true;

            const id = document.getElementById('projectId').value;
            const projectData = {
                title: document.getElementById('projectTitle').value,
                category: document.getElementById('projectCategory').value,
                description: document.getElementById('projectDesc').value,
                imageUrl: document.getElementById('projectImage').value,
                techStack: document.getElementById('projectTech').value.split(',').map(s => s.trim()),
                liveLink: document.getElementById('projectLive').value,
                githubLink: document.getElementById('projectGithub').value,
                updatedAt: new Date().toISOString()
            };

            try {
                if (id) {
                    await updateDoc(doc(db, "projects", id), projectData);
                } else {
                    projectData.createdAt = new Date().toISOString();
                    await addDoc(collection(db, "projects"), projectData);
                }
                modal.style.display = 'none';
                form.reset();
                loadAdminProjects(); // reload table
            } catch (error) {
                console.error("Error saving project: ", error);
                alert("Database not connected or error saving. Open console for details.");
            } finally {
                submitBtn.textContent = 'Save Project';
                submitBtn.disabled = false;
            }
        });
    }

    async function loadAdminProjects() {
        const tbody = document.getElementById('projectsTableBody');
        const countDisplay = document.getElementById('totalProjectsCount');
        if (!tbody) return;

        try {
            const q = query(collection(db, "projects"), orderBy("createdAt", "desc"));
            const snapshot = await getDocs(q);

            if (countDisplay) countDisplay.textContent = snapshot.size;
            tbody.innerHTML = '';

            if (snapshot.empty) {
                tbody.innerHTML = '<tr><td colspan="5" class="text-center">No projects found.</td></tr>';
                return;
            }

            snapshot.forEach(docSnap => {
                const p = docSnap.data();
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td><img src="${p.imageUrl}" alt="Img" style="width:40px; height:40px; border-radius:4px; object-fit:cover;"></td>
                    <td>${p.title}</td>
                    <td><span class="tech-tag">${p.category}</span></td>
                    <td>${(p.techStack || []).slice(0, 2).join(', ')}${(p.techStack || []).length > 2 ? '...' : ''}</td>
                    <td>
                        <button class="btn btn-outline delete-btn" data-id="${docSnap.id}" style="padding: 0.3rem 0.5rem; font-size:0.8rem; border-color: #ff0055; color:#ff0055;"><i class="fas fa-trash"></i></button>
                    </td>
                `;
                tbody.appendChild(tr);
            });

            document.querySelectorAll('.delete-btn').forEach(btn => {
                btn.addEventListener('click', () => deleteProject(btn.getAttribute('data-id')));
            });

        } catch (error) {
            console.error("Error loading projects table", error);
            tbody.innerHTML = '<tr><td colspan="5" class="text-center text-muted">Awaiting Database Connection...</td></tr>';
        }
    }

    window.deleteProject = async function (id) {
        if (confirm('Are you sure you want to delete this project?')) {
            try {
                await deleteDoc(doc(db, "projects", id));
                loadAdminProjects();
            } catch (error) {
                console.error("Error deleting", error);
                alert("Error deleting project. Is Firebase connected?");
            }
        }
    }

    function initChart() {
        const ctx = document.getElementById('analyticsChart');
        if (ctx) {
            new Chart(ctx, {
                type: 'line',
                data: {
                    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
                    datasets: [{
                        label: 'Profile Views',
                        data: [12, 19, 3, 5, 2, 3],
                        borderColor: '#00f0ff',
                        backgroundColor: 'rgba(0, 240, 255, 0.1)',
                        borderWidth: 2,
                        tension: 0.4,
                        fill: true
                    }]
                },
                options: {
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                        legend: { labels: { color: '#ffffff' } }
                    },
                    scales: {
                        y: { ticks: { color: '#a0a0ab' }, grid: { color: 'rgba(255, 255, 255, 0.1)' } },
                        x: { ticks: { color: '#a0a0ab' }, grid: { color: 'rgba(255, 255, 255, 0.1)' } }
                    }
                }
            });
        }
    }
});
