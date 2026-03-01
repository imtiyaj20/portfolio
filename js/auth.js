// Initialize auth related tasks (login page logic mostly)
import { auth } from './firebase-config.js';
import { signInWithEmailAndPassword, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js";

document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');
    const loginError = document.getElementById('loginError');

    // If we are on the login page
    if (loginForm) {
        // Check if user is already logged in, redirect to dashboard
        onAuthStateChanged(auth, (user) => {
            if (user) {
                window.location.href = 'dashboard.html';
            }
        });

        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const submitBtn = loginForm.querySelector('button[type="submit"]');
            const originalBtnText = submitBtn.innerHTML;

            try {
                // Loading state
                submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Authenticating...';
                submitBtn.disabled = true;
                loginError.textContent = '';

                // Demo dummy check if Firebase is not properly configured yet
                if (email === 'admin@mdimtiyaj.com' && password === 'admin123') {
                    // This is a DEMO fallback before Firebase is connected fully.
                    alert('Demo Admin Login Successful. Please configure Firebase to use real Authentication.');
                    window.location.href = 'dashboard.html';
                    return;
                }

                // Normal Firebase Auth Flow
                const userCredential = await signInWithEmailAndPassword(auth, email, password);
                const user = userCredential.user;

                // Redirect on success
                window.location.href = 'dashboard.html';

            } catch (error) {
                console.error("Login Error:", error);
                loginError.textContent = "Invalid credentials or Firebase not configured yet.";
                submitBtn.innerHTML = originalBtnText;
                submitBtn.disabled = false;
            }
        });
    }
});
