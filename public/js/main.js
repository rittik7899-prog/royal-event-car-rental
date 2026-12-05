/**
 * public/js/main.js
 * Reusable Header, Footer, Enquiry Modal, WhatsApp Floating Button,
 * Preloader, Scroll Reveal, Counters, Hero Slider, and Testimonials Slider.
 */

(function () {
  const cfg = window.ROYAL_CONFIG;

  function getCurrentPage() {
    const file = window.location.pathname.split('/').pop() || 'index.html';
    return file;
  }

  function injectPreloader() {
    if (document.getElementById('preloader')) return;
    const preloader = document.createElement('div');
    preloader.id = 'preloader';
    preloader.setAttribute('aria-hidden', 'true');
    preloader.innerHTML = `
      <div class="loader-ring"></div>
      <div class="loader-brand">${cfg.businessName}</div>
    `;
    document.body.prepend(preloader);

    window.addEventListener('load', () => {
      setTimeout(() => preloader.classList.add('hidden'), 250);
    });
    // Fallback in case load takes too long
    setTimeout(() => preloader.classList.add('hidden'), 2200);
  }

  function injectHeader() {
    const mount = document.getElementById('site-header-mount');
    if (!mount) return;
    const current = getCurrentPage();
    const isActive = (page) => (current === page ? 'active' : '');

    mount.innerHTML = `
      <a href="#main-content" class="skip-link">Skip to main content</a>
      <header class="site-header" id="siteHeader">
        <div class="container header-inner">
          <a href="index.html" class="brand-logo" aria-label="${cfg.businessName} Home">
            <span class="brand-main">Royal</span>
            <span class="brand-sub">Event &amp; Car Rental</span>
          </a>

          <nav class="nav-links" id="navLinks" aria-label="Primary Navigation">
            <a href="index.html" class="${isActive('index.html')}">Home</a>
            <a href="services.html" class="${isActive('services.html') || isActive('service-details.html') ? 'active' : ''}">Services</a>
            <a href="cars.html" class="${isActive('cars.html')}">Car Rental</a>
            <a href="gallery.html" class="${isActive('gallery.html')}">Gallery</a>
            <a href="about.html" class="${isActive('about.html')}">About</a>
            <a href="contact.html" class="${isActive('contact.html')}">Contact</a>
          </nav>

          <div class="header-actions">
            <a href="${window.getTelUrl()}" class="btn btn-outline btn-sm" aria-label="Call ${cfg.phoneDisplay}">
              &#9742; Call Now
            </a>
            <button type="button" class="btn btn-gold btn-sm" data-open-enquiry="General Enquiry">
              Get a Quote
            </button>
            <button type="button" class="hamburger" id="hamburgerBtn" aria-label="Toggle Menu" aria-expanded="false" aria-controls="navLinks">
              <span></span>
              <span></span>
              <span></span>
            </button>
          </div>
        </div>
      </header>
    `;

    const header = document.getElementById('siteHeader');
    const hamburger = document.getElementById('hamburgerBtn');
    const navLinks = document.getElementById('navLinks');

    window.addEventListener('scroll', () => {
      header.classList.toggle('scrolled', window.scrollY > 30);
    });

    hamburger.addEventListener('click', () => {
      const open = navLinks.classList.toggle('open');
      hamburger.classList.toggle('active', open);
      hamburger.setAttribute('aria-expanded', String(open));
    });

    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        hamburger.classList.remove('active');
        hamburger.setAttribute('aria-expanded', 'false');
      });
    });
  }

  function injectFooter() {
    const mount = document.getElementById('site-footer-mount');
    if (!mount) return;
    const year = new Date().getFullYear();

    mount.innerHTML = `
      <footer class="site-footer">
        <div class="container">
          <div class="footer-grid">
            <div>
              <div class="brand-logo" style="margin-bottom: 14px;">
                <span class="brand-main">Royal</span>
                <span class="brand-sub">Event &amp; Car Rental</span>
              </div>
              <p style="color: var(--text-secondary); font-size: 0.9rem; margin-bottom: 16px;">
                Crafting unforgettable weddings, milestone celebrations, corporate galas, and luxury chauffeur-driven travel across India.
              </p>
              <div style="display: flex; gap: 10px; flex-wrap: wrap;">
                <a href="${cfg.social.instagram}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">Instagram</a>
                <a href="${cfg.social.facebook}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">Facebook</a>
                <a href="${cfg.social.youtube}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">YouTube</a>
              </div>
            </div>

            <div>
              <h3 class="footer-title">Quick Links</h3>
              <ul class="footer-links">
                <li><a href="index.html">Home</a></li>
                <li><a href="services.html">All Services</a></li>
                <li><a href="cars.html">Luxury Car Rental</a></li>
                <li><a href="gallery.html">Event Gallery</a></li>
                <li><a href="about.html">About Us</a></li>
                <li><a href="contact.html">Contact Us</a></li>
              </ul>
            </div>

            <div>
              <h3 class="footer-title">Our Services</h3>
              <ul class="footer-links">
                <li><a href="service-details.html?id=wedding-decoration">Wedding Decoration</a></li>
                <li><a href="service-details.html?id=birthday-party">Birthday Party Setup</a></li>
                <li><a href="service-details.html?id=anniversary-engagement">Anniversary &amp; Engagement</a></li>
                <li><a href="service-details.html?id=other-events">Corporate &amp; Cultural Events</a></li>
                <li><a href="service-details.html?id=car-rental">Chauffeur Car Rental</a></li>
              </ul>
            </div>

            <div>
              <h3 class="footer-title">Contact &amp; Booking</h3>
              <ul class="footer-links">
                <li><a href="${window.getTelUrl()}">&#9742; ${cfg.phoneDisplay}</a></li>
                <li><a href="${window.getWhatsAppUrl()}" target="_blank" rel="noopener noreferrer">&#128172; WhatsApp Us</a></li>
                <li><a href="mailto:${cfg.email}">&#9993; ${cfg.email}</a></li>
                <li style="color: var(--text-secondary); font-size: 0.88rem; line-height: 1.5;">&#128205; ${cfg.address}</li>
                <li style="color: var(--text-muted); font-size: 0.82rem;">${cfg.workingHours}</li>
              </ul>
            </div>
          </div>

          <div class="footer-bottom">
            <span>&copy; ${year} ${cfg.businessName}. All rights reserved.</span>
            <span><a href="admin.html" style="color: var(--text-muted);">Admin Portal</a></span>
          </div>
        </div>
      </footer>
    `;
  }

  function injectFloatingActions() {
    if (!document.querySelector('.floating-whatsapp')) {
      const wa = document.createElement('a');
      wa.href = window.getWhatsAppUrl();
      wa.target = '_blank';
      wa.rel = 'noopener noreferrer';
      wa.className = 'floating-whatsapp';
      wa.setAttribute('aria-label', 'Chat on WhatsApp');
      wa.innerHTML = `
        <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.766.469 3.484 1.344 5l-1.406 5.156 5.281-1.375c1.469.797 3.109 1.219 4.75 1.219 5.516 0 9.969-4.453 9.969-9.969S17.547 2 12.031 2zm5.813 14.125c-.25.703-1.438 1.344-2 1.422-.531.078-1.203.109-1.938-.125-.453-.141-1.031-.328-1.781-.656-3.141-1.359-5.188-4.531-5.344-4.734-.156-.203-1.281-1.703-1.281-3.25s.813-2.313 1.094-2.625c.281-.313.625-.391.828-.391.203 0 .422.016.609.016.188 0 .453-.078.703.531.266.625.891 2.172.969 2.328.078.156.125.344.016.547-.109.203-.156.344-.313.531-.156.188-.328.422-.469.563-.156.156-.328.328-.141.656.188.328.844 1.391 1.813 2.25 1.25 1.109 2.297 1.453 2.625 1.609.328.156.516.125.703-.094.188-.219.813-.953 1.031-1.281.219-.328.438-.266.734-.156.297.109 1.891.891 2.219 1.047.328.156.547.234.625.375.078.141.078.813-.172 1.516z"/>
        </svg>
      `;
      document.body.appendChild(wa);
    }

    if (!document.querySelector('.back-to-top')) {
      const topBtn = document.createElement('button');
      topBtn.type = 'button';
      topBtn.className = 'back-to-top';
      topBtn.setAttribute('aria-label', 'Back to top');
      topBtn.innerHTML = '&#8593;';
      topBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
      document.body.appendChild(topBtn);

      window.addEventListener('scroll', () => {
        topBtn.classList.toggle('visible', window.scrollY > 400);
      });
    }
  }

  function injectEnquiryModal() {
    if (document.getElementById('enquiryModal')) return;
    const today = new Date().toISOString().split('T')[0];
    const modal = document.createElement('div');
    modal.id = 'enquiryModal';
    modal.className = 'modal-backdrop';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute('aria-labelledby', 'modalTitle');

    modal.innerHTML = `
      <div class="modal-box">
        <button type="button" class="modal-close" id="closeEnquiryModal" aria-label="Close modal">&times;</button>
        <div id="modalFormHeader">
          <span class="section-eyebrow" style="margin-bottom: 6px;">Instant Consultation</span>
          <h2 id="modalTitle" style="font-size: 1.8rem; margin-bottom: 6px;">Request a Royal Quote</h2>
          <p style="color: var(--text-secondary); font-size: 0.9rem; margin-bottom: 20px;">
            Share your event or travel details and our coordinator will reach out promptly.
          </p>
        </div>

        <form id="modalEnquiryForm" class="enquiry-form" novalidate>
          <div class="form-grid">
            <div class="form-group">
              <label for="mName">Full Name *</label>
              <input type="text" id="mName" name="name" class="form-control" placeholder="e.g., Aarav Sen" required />
              <span class="error-text" data-error-for="name"></span>
            </div>

            <div class="form-group">
              <label for="mPhone">10-Digit Mobile Number *</label>
              <input type="tel" id="mPhone" name="phone" class="form-control" placeholder="e.g., 9830012345" maxlength="13" required />
              <span class="error-text" data-error-for="phone"></span>
            </div>

            <div class="form-group">
              <label for="mEmail">Email (Optional)</label>
              <input type="email" id="mEmail" name="email" class="form-control" placeholder="you@example.com" />
              <span class="error-text" data-error-for="email"></span>
            </div>

            <div class="form-group">
              <label for="mService">Service / Event Type *</label>
              <select id="mService" name="service" class="form-control" required>
                <option value="">Select a service...</option>
                <option value="Wedding Decoration">Wedding Decoration</option>
                <option value="Birthday Party">Birthday Party</option>
                <option value="Anniversary & Engagement">Anniversary &amp; Engagement</option>
                <option value="Corporate & Other Events">Corporate &amp; Other Events</option>
                <option value="Luxury Car Rental">Luxury Car Rental</option>
                <option value="Wedding Car Rental">Wedding Car Rental</option>
                <option value="Airport Pickup & Drop">Airport Pickup &amp; Drop</option>
                <option value="Outstation / Local Car Rental">Outstation / Local Car Rental</option>
              </select>
              <span class="error-text" data-error-for="service"></span>
            </div>

            <div class="form-group">
              <label for="mDate">Event / Travel Date *</label>
              <input type="date" id="mDate" name="eventDate" class="form-control" min="${today}" required />
              <span class="error-text" data-error-for="eventDate"></span>
            </div>

            <div class="form-group">
              <label for="mLocation">Location / City *</label>
              <input type="text" id="mLocation" name="location" class="form-control" placeholder="e.g., Kolkata" required />
              <span class="error-text" data-error-for="location"></span>
            </div>

            <div class="form-group full">
              <label for="mMessage">Requirements / Message</label>
              <textarea id="mMessage" name="message" class="form-control" rows="3" placeholder="Tell us about your venue, theme, or preferred car..."></textarea>
              <span class="error-text" data-error-for="message"></span>
            </div>
          </div>

          <button type="submit" class="btn btn-gold" style="width: 100%; margin-top: 8px;">
            Submit Enquiry
          </button>
        </form>

        <div class="form-success" id="modalFormSuccess">
          <div class="success-check">&#10003;</div>
          <h3 style="font-size: 1.5rem; margin-bottom: 8px;">Thank you! We will contact you shortly.</h3>
          <p style="color: var(--text-secondary); font-size: 0.92rem; margin-bottom: 22px;">
            Your enquiry has been received. Want an even faster response? Send your details directly on WhatsApp.
          </p>
          <div style="display: flex; gap: 12px; justify-content: center; flex-wrap: wrap;">
            <a href="#" id="modalWhatsappHandoff" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp">
              Send enquiry on WhatsApp
            </a>
            <button type="button" class="btn btn-outline" id="resetModalFormBtn">Submit Another</button>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(modal);
  }

  function initScrollReveal() {
    const targets = document.querySelectorAll('.reveal');
    if (!targets.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    targets.forEach((el) => observer.observe(el));
  }

  function initCounters() {
    const counters = document.querySelectorAll('[data-counter]');
    if (!counters.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target;
          const target = Number(el.getAttribute('data-counter')) || 0;
          const suffix = el.getAttribute('data-suffix') || '';
          const duration = 1500;
          const start = performance.now();

          function step(now) {
            const progress = Math.min((now - start) / duration, 1);
            const value = Math.floor(progress * target);
            el.textContent = `${value.toLocaleString('en-IN')}${suffix}`;
            if (progress < 1) requestAnimationFrame(step);
          }

          requestAnimationFrame(step);
          observer.unobserve(el);
        });
      },
      { threshold: 0.3 }
    );

    counters.forEach((c) => observer.observe(c));
  }

  function initHeroSlider() {
    const slides = document.querySelectorAll('.hero-slide');
    const dotsContainer = document.getElementById('heroDots');
    if (!slides.length || !dotsContainer) return;

    let current = 0;
    let timer;

    slides.forEach((_, idx) => {
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = `hero-dot ${idx === 0 ? 'active' : ''}`;
      dot.setAttribute('aria-label', `Slide ${idx + 1}`);
      dot.addEventListener('click', () => {
        goTo(idx);
        restart();
      });
      dotsContainer.appendChild(dot);
    });

    const dots = dotsContainer.querySelectorAll('.hero-dot');

    function goTo(index) {
      slides[current].classList.remove('active');
      dots[current].classList.remove('active');
      current = (index + slides.length) % slides.length;
      slides[current].classList.add('active');
      dots[current].classList.add('active');
    }

    function restart() {
      clearInterval(timer);
      timer = setInterval(() => goTo(current + 1), 5000);
    }

    restart();
  }

  async function initTestimonialsSlider() {
    const mount = document.getElementById('testimonialsMount');
    if (!mount || !window.ROYAL_DATA) return;

    const testimonials = await window.ROYAL_DATA.getTestimonials();
    if (!testimonials.length) return;

    mount.innerHTML = `
      <div class="testimonial-wrapper">
        ${testimonials
          .map(
            (t, idx) => `
          <article class="glass-card testimonial-card ${idx === 0 ? 'active' : ''}">
            <div class="testimonial-stars" aria-label="${t.rating} out of 5 stars">${'&#9733;'.repeat(t.rating)}</div>
            <p class="testimonial-quote">&ldquo;${t.quote}&rdquo;</p>
            <div class="testimonial-author">${t.name}</div>
            <div class="testimonial-meta">${t.event} &bull; ${t.city}</div>
          </article>
        `
          )
          .join('')}
        <div class="testimonial-controls">
          <button type="button" class="btn btn-outline btn-sm" id="prevTestimonial" aria-label="Previous review">&larr; Prev</button>
          <button type="button" class="btn btn-outline btn-sm" id="nextTestimonial" aria-label="Next review">Next &rarr;</button>
        </div>
      </div>
    `;

    const cards = mount.querySelectorAll('.testimonial-card');
    let activeIdx = 0;

    function show(idx) {
      cards[activeIdx].classList.remove('active');
      activeIdx = (idx + cards.length) % cards.length;
      cards[activeIdx].classList.add('active');
    }

    document.getElementById('prevTestimonial').addEventListener('click', () => show(activeIdx - 1));
    document.getElementById('nextTestimonial').addEventListener('click', () => show(activeIdx + 1));
    setInterval(() => show(activeIdx + 1), 6500);
  }

  document.addEventListener('DOMContentLoaded', () => {
    injectPreloader();
    injectHeader();
    injectFooter();
    injectFloatingActions();
    injectEnquiryModal();
    initScrollReveal();
    initCounters();
    initHeroSlider();
    initTestimonialsSlider();

    // Update any static tel: or WhatsApp links in HTML using config
    document.querySelectorAll('[data-config-tel]').forEach((el) => {
      el.href = window.getTelUrl();
    });
    document.querySelectorAll('[data-config-wa]').forEach((el) => {
      el.href = window.getWhatsAppUrl();
    });
    document.querySelectorAll('[data-config-phone-text]').forEach((el) => {
      el.textContent = cfg.phoneDisplay;
    });
    document.querySelectorAll('[data-config-email-text]').forEach((el) => {
      el.textContent = cfg.email;
      if (el.tagName === 'A') el.href = `mailto:${cfg.email}`;
    });
    document.querySelectorAll('[data-config-address-text]').forEach((el) => {
      el.textContent = cfg.address;
    });
  });

  window.ROYAL_UI = {
    refreshReveal: initScrollReveal
  };
})();
