// XYZ Pvt. Ltd. — shared frontend behaviour (vanilla JS, no framework)

document.addEventListener('DOMContentLoaded', () => {
  // mobile nav toggle
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('.main-nav');
  if (toggle && nav) {
    toggle.addEventListener('click', () => nav.classList.toggle('open'));
  }

  // ---- contact form ----
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const msgEl = document.getElementById('contact-msg');
      const payload = {
        name: contactForm.name.value.trim(),
        email: contactForm.email.value.trim(),
        service: contactForm.service.value,
        message: contactForm.message.value.trim(),
      };
      setMsg(msgEl, 'Submitting enquiry...', null);
      try {
        const res = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (res.ok && data.success) {
          setMsg(msgEl, data.message || 'Enquiry received and logged successfully.', 'ok');
          contactForm.reset();
        } else {
          setMsg(msgEl, data.message || 'Could not submit enquiry. Please try again.', 'err');
        }
      } catch (err) {
        setMsg(msgEl, 'Network error — please try again in a moment.', 'err');
      }
    });
  }

  // ---- careers / apply form ----
  const applyForm = document.getElementById('apply-form');
  if (applyForm) {
    applyForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const msgEl = document.getElementById('apply-msg');
      const formData = new FormData(applyForm);
      setMsg(msgEl, 'Uploading application...', null);
      try {
        const res = await fetch('/api/apply', { method: 'POST', body: formData });
        const data = await res.json();
        if (res.ok && data.success) {
          setMsg(msgEl, data.message || 'Application submitted.', 'ok');
          applyForm.reset();
        } else {
          setMsg(msgEl, data.message || 'Could not submit application. Please try again.', 'err');
        }
      } catch (err) {
        setMsg(msgEl, 'Network error — please try again in a moment.', 'err');
      }
    });
  }
});

function setMsg(el, text, kind) {
  if (!el) return;
  el.textContent = text;
  el.classList.remove('ok', 'err', 'show');
  if (kind) el.classList.add(kind);
  el.classList.add('show');
}
