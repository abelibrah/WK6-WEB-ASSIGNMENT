/* script.js
   Author: ChatGPT (assignment helper)
   Purpose: Interactive features + custom form validation.
   Each major block has comments explaining what it does.
*/

document.addEventListener('DOMContentLoaded', () => {
  // ---------- Query selectors & initial data ----------
  const form = document.getElementById('signupForm');
  const nameInput = document.getElementById('name');
  const emailInput = document.getElementById('email');
  const ageInput = document.getElementById('age');
  const passwordInput = document.getElementById('password');
  const confirmInput = document.getElementById('confirmPassword');
  const bioInput = document.getElementById('bio');
  const termsCheckbox = document.getElementById('terms');

  const greetingPreview = document.getElementById('greetingPreview');
  const bioCounter = document.getElementById('bioCounter');
  const formMessage = document.getElementById('formMessage');
  const submissionsList = document.getElementById('submissionsList');
  const resetFormBtn = document.getElementById('resetForm');

  // To-do selectors
  const newTaskInput = document.getElementById('newTaskInput');
  const addTaskBtn = document.getElementById('addTaskBtn');
  const tasksList = document.getElementById('tasksList');
  const clearCompletedBtn = document.getElementById('clearCompleted');
  const clearAllBtn = document.getElementById('clearAll');

  // Theme toggle
  const themeToggle = document.getElementById('themeToggle');

  // Local data
  let tasks = [];

  // ---------- Utility helpers for showing/clearing errors ----------
  function showError(element, message) {
    const id = element.id ? `err-${element.id}` : null;
    if (id) {
      const small = document.getElementById(id);
      if (small) small.textContent = message;
      element.classList.add('invalid');
    }
  }

  function clearError(element) {
    const id = element.id ? `err-${element.id}` : null;
    if (id) {
      const small = document.getElementById(id);
      if (small) small.textContent = '';
      element.classList.remove('invalid');
    }
  }

  // ---------- Feature 1: Live greeting preview (interactive) ----------
  // Updates the greeting as the user types their name.
  nameInput.addEventListener('input', (e) => {
    const name = e.target.value.trim();
    greetingPreview.innerHTML = `Hello, <strong>${name || 'friend'}</strong>!`;
    clearError(nameInput);
  });

  // ---------- Feature 2: Bio character counter (interactive) ----------
  bioInput.addEventListener('input', (e) => {
    const len = e.target.value.length;
    const max = e.target.getAttribute('maxlength') || 200;
    bioCounter.textContent = `${len} / ${max}`;
    clearError(bioInput);
  });

  // ---------- Form validation logic (custom JS validation) ----------
  function validateEmail(email) {
    // simple, practical email regex
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function validatePassword(pw) {
    // password must be 8+ chars and contain a number and a letter
    return /[A-Za-z]/.test(pw) && /\d/.test(pw) && pw.length >= 8;
  }

  function validateForm() {
    // clear previous messages
    formMessage.textContent = '';
    formMessage.className = 'form-message';

    let valid = true;
    // clear all previous field errors
    [nameInput, emailInput, ageInput, passwordInput, confirmInput, bioInput, termsCheckbox].forEach(clearError);

    // name
    if (!nameInput.value.trim()) {
      showError(nameInput, 'Please enter your full name.');
      valid = false;
    }

    // email
    if (!emailInput.value.trim()) {
      showError(emailInput, 'Please enter your email address.');
      valid = false;
    } else if (!validateEmail(emailInput.value.trim())) {
      showError(emailInput, 'Please enter a valid email (example: you@example.com).');
      valid = false;
    }

    // age
    const ageVal = parseInt(ageInput.value, 10);
    if (Number.isNaN(ageVal)) {
      showError(ageInput, 'Please enter your age.');
      valid = false;
    } else if (ageVal < 16 || ageVal > 120) {
      showError(ageInput, 'Age must be between 16 and 120.');
      valid = false;
    }

    // password
    const pw = passwordInput.value;
    if (!pw) {
      showError(passwordInput, 'Please enter a password.');
      valid = false;
    } else if (!validatePassword(pw)) {
      showError(passwordInput, 'Password must be 8+ characters and include letters and numbers.');
      valid = false;
    }

    // confirm password
    if (confirmInput.value !== pw) {
      showError(confirmInput, 'Passwords do not match.');
      valid = false;
    }

    // bio (optional but limited length — enforced by maxlength, check if empty)
    if (!bioInput.value.trim()) {
      showError(bioInput, 'Please add a short bio.');
      valid = false;
    }

    // terms
    if (!termsCheckbox.checked) {
      showError(termsCheckbox, 'You must accept the terms.');
      valid = false;
    }

    return valid;
  }

  // ---------- Handle form submission ----------
  form.addEventListener('submit', (e) => {
    e.preventDefault(); // stop default HTML submission
    const ok = validateForm();

    if (!ok) {
      formMessage.textContent = 'Please correct the errors above and try again.';
      formMessage.style.borderColor = 'var(--danger)';
      return;
    }

    // Build a small submission summary and render it
    const submission = {
      name: nameInput.value.trim(),
      email: emailInput.value.trim(),
      age: ageInput.value.trim(),
      bio: bioInput.value.trim(),
      when: new Date().toLocaleString()
    };

    // render to the "Previous submissions" list
    const li = document.createElement('li');
    li.textContent = `${submission.name} (${submission.email}) — ${submission.when}`;
    submissionsList.prepend(li);

    // show success message and reset form but keep greeting and counters updated
    formMessage.textContent = 'Submission successful! Thanks.';
    formMessage.style.borderColor = 'var(--success)';
    form.reset();
    greetingPreview.innerHTML = `Hello, <strong>friend</strong>!`;
    bioCounter.textContent = `0 / ${bioInput.getAttribute('maxlength') || 200}`;
  });

  // Reset button clears errors and data
  resetFormBtn.addEventListener('click', () => {
    form.reset();
    formMessage.textContent = '';
    [nameInput, emailInput, ageInput, passwordInput, confirmInput, bioInput, termsCheckbox].forEach(clearError);
    greetingPreview.innerHTML = `Hello, <strong>friend</strong>!`;
    bioCounter.textContent = `0 / ${bioInput.getAttribute('maxlength') || 200}`;
  });

  // ---------- To-Do List: store & display tasks (interactive feature #2) ----------
  // Task structure: { id: timestamp, text: "...", completed: false }
  const TASK_KEY = 'demo_tasks_v1';

  function loadTasks() {
    try {
      const raw = localStorage.getItem(TASK_KEY);
      tasks = raw ? JSON.parse(raw) : [];
    } catch (err) {
      console.warn('Failed to load tasks from localStorage', err);
      tasks = [];
    }
  }

  function saveTasks() {
    localStorage.setItem(TASK_KEY, JSON.stringify(tasks));
  }

  function renderTasks() {
    tasksList.innerHTML = '';
    if (tasks.length === 0) {
      const li = document.createElement('li');
      li.textContent = 'No tasks yet — add one above.';
      li.style.opacity = '0.7';
      tasksList.appendChild(li);
      return;
    }

    tasks.forEach(task => {
      const li = document.createElement('li');
      li.dataset.id = task.id;
      li.className = task.completed ? 'completed' : '';

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.checked = !!task.completed;
      checkbox.addEventListener('change', () => {
        task.completed = checkbox.checked;
        saveTasks();
        renderTasks();
      });

      const span = document.createElement('span');
      span.textContent = task.text;

      const removeBtn = document.createElement('button');
      removeBtn.className = 'btn ghost small';
      removeBtn.textContent = 'Delete';
      removeBtn.addEventListener('click', () => {
        tasks = tasks.filter(t => t.id !== task.id);
        saveTasks();
        renderTasks();
      });

      li.appendChild(checkbox);
      li.appendChild(span);
      li.appendChild(removeBtn);
      tasksList.appendChild(li);
    });
  }

  function addTask(text) {
    const trimmed = text.trim();
    if (!trimmed) return;
    tasks.unshift({ id: Date.now(), text: trimmed, completed: false });
    saveTasks();
    renderTasks();
  }

  addTaskBtn.addEventListener('click', () => {
    addTask(newTaskInput.value);
    newTaskInput.value = '';
    newTaskInput.focus();
  });

  newTaskInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      addTask(newTaskInput.value);
      newTaskInput.value = '';
    }
  });

  clearCompletedBtn.addEventListener('click', () => {
    tasks = tasks.filter(t => !t.completed);
    saveTasks();
    renderTasks();
  });

  clearAllBtn.addEventListener('click', () => {
    if (!confirm('Clear all tasks?')) return;
    tasks = [];
    saveTasks();
    renderTasks();
  });

  // Load tasks on start
  loadTasks();
  renderTasks();

  // ---------- Simple accordion behavior ----------
  document.querySelectorAll('.accordion .accordion-item').forEach(item => {
    item.addEventListener('click', () => {
      // toggle open/close
      item.classList.toggle('open');
      // update toggle icon
      const toggle = item.querySelector('.toggle');
      toggle.textContent = item.classList.contains('open') ? '−' : '+';
    });
  });

  // ---------- Theme toggle (light/dark) ----------
  function setTheme(theme) {
    if (theme === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
      localStorage.setItem('demo_theme', 'dark');
    } else {
      document.documentElement.removeAttribute('data-theme');
      localStorage.setItem('demo_theme', 'light');
    }
  }

  themeToggle.addEventListener('click', () => {
    const current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    setTheme(current === 'dark' ? 'light' : 'dark');
  });

  // initialize theme from localStorage
  const savedTheme = localStorage.getItem('demo_theme') || 'light';
  setTheme(savedTheme);

  // ---------- Small UX improvements ----------
  // clear field-specific error once user starts typing
  [emailInput, ageInput, passwordInput, confirmInput, bioInput].forEach(el => {
    el.addEventListener('input', () => clearError(el));
  });

});
