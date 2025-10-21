// Smooth section navigation and active link highlighting
(function () {
  // Auth guard: redirect to login if not authenticated
  try {
    if (!localStorage.getItem('authUser')) {
      window.location.replace('login.html');
      return;
    }
  } catch (e) {
    window.location.replace('login.html');
    return;
  }
  // Mark JS-enabled to apply CSS that hides non-active sections initially
  document.documentElement.classList.add('js');

  const navLinks = Array.from(document.querySelectorAll('a.nav-link'));
  const sections = Array.from(document.querySelectorAll('main section[id]'));
  const backToTop = document.getElementById('backToTop');
  const contactForm = document.getElementById('contactForm');
  const logoutBtn = document.getElementById('logoutBtn');
  // Toggle removed; always-on video mode

  // Show only the About section on load
  function showOnly(sectionId) {
    sections.forEach((sec) => {
      if (sec.id === sectionId) {
        sec.classList.remove('hidden');
      } else {
        sec.classList.add('hidden');
      }
    });
    setActiveById(sectionId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Helper to activate a nav button by section id
  function setActiveById(id) {
    navLinks.forEach((link) => {
      const btn = link.querySelector('.button');
      if (!btn) return;
      if (link.getAttribute('href') === `#${id}`) {
        btn.classList.add('active');
      } else {
        btn.classList.remove('active');
      }
    });
  }

  // Initialize visible section
  showOnly('about');

  // Click handlers for nav links (tab-like)
  navLinks.forEach((link) => {
    link.addEventListener('click', (e) => {
      const targetId = link.getAttribute('href')?.slice(1);
      if (!targetId) return;
      const target = document.getElementById(targetId);
      if (!target) return;
      e.preventDefault();
      showOnly(targetId);
    });
  });

  // Back to top button
  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // Logout
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      try { localStorage.removeItem('authUser'); } catch {}
      window.location.replace('login.html');
    });
  }

  // Force video mode always on
  document.body.classList.add('video-mode');

  // Simple contact form handler (demo)
  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const formData = new FormData(contactForm);
      const name = (formData.get('name') || '').toString().trim();
      const email = (formData.get('email') || '').toString().trim();
      const gender = (formData.get('gender') || '').toString();
      const interests = [];
      // Collect all checked interests
      (Array.from(document.querySelectorAll("input[name='interests']")) || []).forEach((el) => {
        if (el.checked) interests.push(el.value);
      });
      const bio = (formData.get('bio') || '').toString();

      try {
        const res = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, email, gender, interests, bio })
        });
        const data = await res.json();
        if (!res.ok) {
          alert(data?.error || 'Failed to send message');
          return;
        }
        alert(`Thank you, ${name}! Your message has been saved.`);
        contactForm.reset();
      } catch (err) {
        alert('Network error. Is the server running?');
      }
    });
  }
})();
