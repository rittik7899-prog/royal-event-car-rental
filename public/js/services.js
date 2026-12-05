/**
 * public/js/services.js
 * Renders Services cards, Car Rental fleet cards, and dynamic Service Details page.
 */

(function () {
  function createServiceCard(service) {
    const tagsHtml = (service.features || [])
      .slice(0, 3)
      .map((f) => `<span class="card-tag">${f}</span>`)
      .join('');

    return `
      <article class="glass-card reveal">
        <div class="card-media">
          <img src="${service.image}" alt="${service.title}" loading="lazy" />
          <span class="card-badge">${service.category}</span>
        </div>
        <div class="card-body">
          <h3 class="card-title">${service.title}</h3>
          <p class="card-desc">${service.shortDesc}</p>
          <div class="card-tags">${tagsHtml}</div>
          <div class="card-footer">
            <span class="price-label">${service.priceRange}</span>
            <div style="display: flex; gap: 8px;">
              <a href="service-details.html?id=${encodeURIComponent(service.id)}" class="btn btn-outline btn-sm">Details</a>
              <button type="button" class="btn btn-gold btn-sm" data-open-enquiry="${service.category}">Book</button>
            </div>
          </div>
        </div>
      </article>
    `;
  }

  function createCarCard(car) {
    return `
      <article class="glass-card reveal">
        <div class="card-media">
          <img src="${car.image}" alt="${car.name} - ${car.category}" loading="lazy" />
          <span class="card-badge">${car.tag}</span>
        </div>
        <div class="card-body">
          <h3 class="card-title">${car.name}</h3>
          <p class="card-desc">${car.description}</p>
          <div class="card-tags">
            <span class="card-tag">${car.category}</span>
            <span class="card-tag">${car.seats}</span>
            <span class="card-tag">${car.transmission}</span>
          </div>
          <div class="card-footer">
            <span class="price-label">${car.rate}</span>
            <button type="button" class="btn btn-gold btn-sm" data-open-enquiry="Luxury Car Rental (${car.name})">
              Book Now
            </button>
          </div>
        </div>
      </article>
    `;
  }

  async function initServicesContainers() {
    const previewMount = document.getElementById('servicesPreviewGrid');
    const fullMount = document.getElementById('allServicesGrid');
    const filterBar = document.getElementById('serviceFilters');

    if (!previewMount && !fullMount) return;
    const services = await window.ROYAL_DATA.getServices();

    if (previewMount) {
      previewMount.innerHTML = services.slice(0, 3).map(createServiceCard).join('');
      window.ROYAL_UI && window.ROYAL_UI.refreshReveal();
    }

    if (fullMount) {
      const renderList = (category) => {
        const list =
          category === 'All'
            ? services
            : services.filter((s) => s.category.toLowerCase() === category.toLowerCase());
        fullMount.innerHTML = list.map(createServiceCard).join('');
        window.ROYAL_UI && window.ROYAL_UI.refreshReveal();
      };

      renderList('All');

      if (filterBar) {
        filterBar.addEventListener('click', (e) => {
          const btn = e.target.closest('.filter-btn');
          if (!btn) return;
          filterBar.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          renderList(btn.getAttribute('data-filter'));
        });
      }
    }
  }

  async function initCarsContainers() {
    const featuredMount = document.getElementById('featuredCarsGrid');
    const fullMount = document.getElementById('allCarsGrid');
    const filterBar = document.getElementById('carFilters');

    if (!featuredMount && !fullMount) return;
    const cars = await window.ROYAL_DATA.getCars();

    if (featuredMount) {
      featuredMount.innerHTML = cars.slice(0, 3).map(createCarCard).join('');
      window.ROYAL_UI && window.ROYAL_UI.refreshReveal();
    }

    if (fullMount) {
      const renderList = (category) => {
        const list =
          category === 'All'
            ? cars
            : cars.filter((c) => c.category.toLowerCase().includes(category.toLowerCase()));
        fullMount.innerHTML = list.map(createCarCard).join('');
        window.ROYAL_UI && window.ROYAL_UI.refreshReveal();
      };

      renderList('All');

      if (filterBar) {
        filterBar.addEventListener('click', (e) => {
          const btn = e.target.closest('.filter-btn');
          if (!btn) return;
          filterBar.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          renderList(btn.getAttribute('data-filter'));
        });
      }
    }
  }

  async function initServiceDetailsPage() {
    const mount = document.getElementById('serviceDetailsMount');
    if (!mount) return;

    const params = new URLSearchParams(window.location.search);
    const id = params.get('id') || 'wedding-decoration';
    const services = await window.ROYAL_DATA.getServices();
    const service = services.find((s) => s.id === id) || services[0];

    if (!service) {
      mount.innerHTML = '<p style="text-align:center;">Service not found. <a href="services.html" class="gold-text">View all services</a></p>';
      return;
    }

    document.title = `${service.title} | ${window.ROYAL_CONFIG.businessName}`;
    const bannerTitle = document.getElementById('detailBannerTitle');
    const breadcrumbCurrent = document.getElementById('detailBreadcrumbCurrent');
    if (bannerTitle) bannerTitle.textContent = service.title;
    if (breadcrumbCurrent) breadcrumbCurrent.textContent = service.category;

    mount.innerHTML = `
      <div class="details-layout">
        <div>
          <img src="${service.image}" alt="${service.title}" class="details-hero-img" />
          <h2 style="font-size: 2rem; margin-bottom: 14px;">About ${service.title}</h2>
          <p style="color: var(--text-secondary); margin-bottom: 24px;">${service.fullDesc}</p>

          <h3 style="font-size: 1.35rem; margin-bottom: 12px; color: var(--gold-light);">What Is Included</h3>
          <ul class="check-list" style="margin-bottom: 28px;">
            ${(service.features || []).map((f) => `<li>${f}</li>`).join('')}
          </ul>

          <h3 style="font-size: 1.35rem; margin-bottom: 12px; color: var(--gold-light);">Royal Service Highlights</h3>
          <ul class="check-list">
            ${(service.highlights || []).map((h) => `<li>${h}</li>`).join('')}
          </ul>
        </div>

        <aside class="glass-card" style="padding: 28px; position: sticky; top: 100px;">
          <span class="section-eyebrow">Package Summary</span>
          <h3 style="font-size: 1.6rem; margin-bottom: 10px;">${service.category}</h3>
          <p style="color: var(--gold-light); font-size: 1.25rem; font-weight: 600; margin-bottom: 6px;">${service.priceRange}</p>
          <p style="color: var(--text-muted); font-size: 0.88rem; margin-bottom: 22px;">Duration: ${service.duration}</p>

          <div style="display: flex; flex-direction: column; gap: 12px;">
            <button type="button" class="btn btn-gold" data-open-enquiry="${service.category}">
              Get a Custom Quote
            </button>
            <a href="${window.getTelUrl()}" class="btn btn-outline">
              &#9742; Call ${window.ROYAL_CONFIG.phoneDisplay}
            </a>
            <a href="${window.getWhatsAppUrl(`Hello! I am interested in ${service.title}. Please share package details.`)}" target="_blank" rel="noopener noreferrer" class="btn btn-whatsapp">
              &#128172; Enquire on WhatsApp
            </a>
          </div>
        </aside>
      </div>
    `;
  }

  document.addEventListener('DOMContentLoaded', () => {
    initServicesContainers();
    initCarsContainers();
    initServiceDetailsPage();
  });
})();
