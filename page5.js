document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('login-form');
    const signupForm = document.getElementById('signup-form');
    const formTitle = document.getElementById('form-title');
    const toggleFormLink = document.getElementById('toggle-form-link');
    const formToggleText = document.getElementById('form-toggle-text');

    // --- Form Toggling Logic ---
    toggleFormLink.addEventListener('click', (e) => {
        e.preventDefault();

        const isLoginView = loginForm.style.display !== 'none';

        if (isLoginView) {
            // Switch to Sign Up view
            loginForm.style.display = 'none';
            signupForm.style.display = 'block';
            formTitle.textContent = 'Sign Up';
            formToggleText.innerHTML = 'Already have an account? <a href="#" id="toggle-form-link">Login</a>';
            // Re-attach event listener for the new toggle link
            document.getElementById('toggle-form-link').addEventListener('click', toggleFormLink.listener);
        } else {
            // Switch to Login view
            signupForm.style.display = 'none';
            loginForm.style.display = 'block';
            formTitle.textContent = 'Login';
            formToggleText.innerHTML = 'Don\'t have an account? <a href="#" id="toggle-form-link">Sign Up</a>';
            // Re-attach event listener for the new toggle link
            document.getElementById('toggle-form-link').addEventListener('click', toggleFormLink.listener);
        }
    });
    // Store the original listener to re-attach it
    toggleFormLink.listener = toggleFormLink.onclick;

    // --- Form Validation Functions ---

    function validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(String(email).toLowerCase());
    }

    function validatePassword(password) {
        // Basic password validation: at least 8 characters
        return password.length >= 8;
    }

    function validateName(name) {
        return name.trim().length > 0;
    }

    function clearErrors() {
        document.querySelectorAll('.error-message').forEach(span => span.textContent = '');
    }

    function displayError(elementId, message) {
        const errorSpan = document.getElementById(elementId);
        if (errorSpan) {
            errorSpan.textContent = message;
        }
    }

    // --- Login Form Submission Handler ---
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        clearErrors();

        const email = document.getElementById('login-email').value;
        const password = document.getElementById('login-password').value;
        let isValid = true;

        if (!validateEmail(email)) {
            displayError('login-email-error', 'Please enter a valid email address.');
            isValid = false;
        }
        if (!validatePassword(password)) {
            displayError('login-password-error', 'Password must be at least 8 characters long.');
            isValid = false;
        }

        if (isValid) {
            window.FashionHubUI?.showToast?.('Login successful', {
                sub: 'Taking you to the home page...',
                durationMs: 1400,
            });
            window.setTimeout(() => {
                window.location.href = 'index.html';
            }, 1500);
        }
    });

    // --- Signup Form Submission Handler ---
    signupForm.addEventListener('submit', (e) => {
        e.preventDefault();
        clearErrors();

        const name = document.getElementById('signup-name').value;
        const email = document.getElementById('signup-email').value;
        const password = document.getElementById('signup-password').value;
        const confirmPassword = document.getElementById('signup-confirm-password').value;
        let isValid = true;

        if (!validateName(name)) {
            displayError('signup-name-error', 'Name cannot be empty.');
            isValid = false;
        }
        if (!validateEmail(email)) {
            displayError('signup-email-error', 'Please enter a valid email address.');
            isValid = false;
        }
        if (!validatePassword(password)) {
            displayError('signup-password-error', 'Password must be at least 8 characters long.');
            isValid = false;
        }
        if (password !== confirmPassword) {
            displayError('signup-confirm-password-error', 'Passwords do not match.');
            isValid = false;
        }

        if (isValid) {
            // In a real application, you would send this data to the server to create an account
            alert('Sign up successful! (Simulated)');
            // You might want to automatically log the user in or redirect them to the login page
            // window.location.href = 'login-signup.html'; // Redirect to login
        }
    });

    // --- Forgot Password Link (UI only) ---
    const forgotPasswordLink = document.getElementById('forgot-password-link');
    forgotPasswordLink.addEventListener('click', (e) => {
        e.preventDefault();
        alert('Password reset functionality is not implemented in this demo.');
        // In a real app, this would navigate to a password reset page or modal.
    });

    // --- Social Login Buttons (UI only) ---
    const socialButtons = document.querySelectorAll('.social-btn');
    socialButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            e.preventDefault();
            alert(`Logging in with ${button.classList.contains('google-btn') ? 'Google' : 'Facebook'}... (Simulated)`);
            // In a real app, this would initiate the OAuth flow.
        });
    });
});
