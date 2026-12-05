/**
 * public/js/forms.js
 * Handles Enquiry Modal triggers, client-side validation (Indian 10-digit phone,
 * no past dates), API submission, loading state, success animation, and WhatsApp handoff.
 */

(function () {
  const PHONE_REGEX = /^[6-9]\d{9}$/;
  const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function normalizePhone(raw) {
    let digits = String(raw || '').replace(/\D/g, '');
    if (digits.length === 12 && digits.startsWith('91')) digits = digits.slice(2);
    if (digits.length === 11 && digits.startsWith('0')) digits = digits.slice(1);
    return digits;
  }

  function clearErrors(form) {
    form.querySelectorAll('.error-text').forEach((el) => {
      el.textContent = '';
    });
  }

  function showErrors(form, errors) {
    Object.entries(errors).forEach(([field, message]) => {
      const target = form.querySelector(`[data-error-for="${field}"]`);
      if (target) target.textContent = message;
    });
  }

  function validateForm(form) {
    const data = new FormData(form);
    const errors = {};

    const name = String(data.get('name') || '').trim();
    const phone = normalizePhone(data.get('phone'));
    const email = String(data.get('email') || '').trim();
    const service = String(data.get('service') || '').trim();
    const eventDate = String(data.get('eventDate') || '').trim();
    const location = String(data.get('location') || '').trim();
    const message = String(data.get('message') || '').trim();

    if (name.length < 2) errors.name = 'Please enter your full name (min 2 characters).';
    if (!PHONE_REGEX.test(phone)) errors.phone = 'Enter a valid 10-digit Indian mobile number.';
    if (email && !EMAIL_REGEX.test(email)) errors.email = 'Enter a valid email address.';
    if (!service) errors.service = 'Please select a service or event type.';

    const today = new Date().toISOString().split('T')[0];
    if (!eventDate) {
      errors.eventDate = 'Please select an event or travel date.';
    } else if (eventDate < today) {
      errors.eventDate = 'Past dates are not allowed.';
    }

    if (location.length < 2) errors.location = 'Please enter your city or venue location.';

    return {
      valid: Object.keys(errors).length === 0,
      errors,
      payload: { name, phone, email, service, eventDate, location, message }
    };
  }

  function buildWhatsAppSummary(payload) {
    return [
      `Hello Royal Event & Car Rental!`,
      `Name: ${payload.name}`,
      `Phone: +91 ${payload.phone}`,
      `Service: ${payload.service}`,
      `Date: ${payload.eventDate}`,
      `Location: ${payload.location}`,
      payload.message ? `Notes: ${payload.message}` : ''
    ]
      .filter(Boolean)
      .join('\n');
  }

  function attachFormHandler(formId, successId, headerId, whatsappBtnId, resetBtnId) {
    const form = document.getElementById(formId);
    const successBox = document.getElementById(successId);
    const headerBox = headerId ? document.getElementById(headerId) : null;
    const waBtn = document.getElementById(whatsappBtnId);
    const resetBtn = document.getElementById(resetBtnId);

    if (!form) return;

    // Enforce min date dynamically on any date input
    const dateInput = form.querySelector('input[type="date"]');
    if (dateInput) {
      dateInput.min = new Date().toISOString().split('T')[0];
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearErrors(form);

      const { valid, errors, payload } = validateForm(form);
      if (!valid) {
        showErrors(form, errors);
        return;
      }

      const submitBtn = form.querySelector('button[type="submit"]');
      const originalText = submitBtn.textContent;
      submitBtn.disabled = true;
      submitBtn.textContent = 'Submitting...';

      try {
        const res = await fetch('/api/enquiry', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const json = await res.json();

        if (!res.ok || !json.success) {
          if (json && json.errors) {
            showErrors(form, json.errors);
          } else {
            showErrors(form, { message: json.message || 'Unable to submit enquiry. Please call us.' });
          }
          return;
        }

        form.style.display = 'none';
        if (headerBox) headerBox.style.display = 'none';
        if (successBox) successBox.classList.add('visible');
        if (waBtn) {
          waBtn.href = window.getWhatsAppUrl(buildWhatsAppSummary(payload));
        }
        form.reset();
      } catch (err) {
        console.error('[Enquiry Submit]', err);
        showErrors(form, { message: 'Network error. Please call or WhatsApp us directly.' });
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
      }
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        if (successBox) successBox.classList.remove('visible');
        form.style.display = 'block';
        if (headerBox) headerBox.style.display = 'block';
      });
    }
  }

  function initModalControls() {
    const modal = document.getElementById('enquiryModal');
    const closeBtn = document.getElementById('closeEnquiryModal');
    if (!modal) return;

    function openModal(preselectedService) {
      const form = document.getElementById('modalEnquiryForm');
      const successBox = document.getElementById('modalFormSuccess');
      const headerBox = document.getElementById('modalFormHeader');

      if (form) {
        form.style.display = 'block';
        clearErrors(form);
        const select = form.querySelector('select[name="service"]');
        if (select && preselectedService) {
          const match = Array.from(select.options).find((opt) =>
            preselectedService.toLowerCase().includes(opt.value.toLowerCase())
          );
          if (match) {
            select.value = match.value;
          } else if (preselectedService.toLowerCase().includes('car')) {
            select.value = 'Luxury Car Rental';
          }
          const msgBox = form.querySelector('textarea[name="message"]');
          if (msgBox && preselectedService !== 'General Enquiry' && !msgBox.value) {
            msgBox.value = `Interested in: ${preselectedService}`;
          }
        }
      }
      if (headerBox) headerBox.style.display = 'block';
      if (successBox) successBox.classList.remove('visible');

      modal.classList.add('open');
      document.body.style.overflow = 'hidden';
    }

    function closeModal() {
      modal.classList.remove('open');
      document.body.style.overflow = '';
    }

    document.addEventListener('click', (e) => {
      const trigger = e.target.closest('[data-open-enquiry]');
      if (trigger) {
        e.preventDefault();
        openModal(trigger.getAttribute('data-open-enquiry'));
      }
    });

    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
    });
  }

  document.addEventListener('DOMContentLoaded', () => {
    initModalControls();
    attachFormHandler(
      'modalEnquiryForm',
      'modalFormSuccess',
      'modalFormHeader',
      'modalWhatsappHandoff',
      'resetModalFormBtn'
    );
    attachFormHandler(
      'contactEnquiryForm',
      'contactFormSuccess',
      null,
      'contactWhatsappHandoff',
      'resetContactFormBtn'
    );
  });
})();
