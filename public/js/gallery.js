/**
 * public/js/gallery.js
 * Renders filterable gallery grid and interactive lightbox modal.
 */

(function () {
  function createGalleryItem(item) {
    return `
      <figure class="gallery-item reveal" tabindex="0" data-lightbox-img="${item.image}" data-lightbox-title="${item.title}" data-lightbox-cat="${item.category}">
        <img src="${item.image}" alt="${item.title} - ${item.category}" loading="lazy" />
        <figcaption class="gallery-caption">
          <span>${item.category}</span>
          <h4>${item.title}</h4>
        </figcaption>
      </figure>
    `;
  }

  function initLightbox() {
    if (document.getElementById('galleryLightbox')) return;
    const lb = document.createElement('div');
    lb.id = 'galleryLightbox';
    lb.className = 'lightbox';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.setAttribute('aria-label', 'Image Preview');
    lb.innerHTML = `
      <div class="lightbox-inner">
        <button type="button" class="lightbox-close" id="lightboxClose" aria-label="Close preview">&times;</button>
        <img src="" alt="" id="lightboxImg" />
        <h3 id="lightboxTitle" style="color: var(--gold-light); font-size: 1.3rem;"></h3>
        <p id="lightboxCat" style="color: var(--text-secondary); font-size: 0.88rem;"></p>
      </div>
    `;
    document.body.appendChild(lb);

    const imgEl = document.getElementById('lightboxImg');
    const titleEl = document.getElementById('lightboxTitle');
    const catEl = document.getElementById('lightboxCat');
    const closeBtn = document.getElementById('lightboxClose');

    function closeLb() {
      lb.classList.remove('open');
      document.body.style.overflow = '';
    }

    function openLb(src, title, cat) {
      imgEl.src = src;
      imgEl.alt = title;
      titleEl.textContent = title;
      catEl.textContent = cat;
      lb.classList.add('open');
      document.body.style.overflow = 'hidden';
    }

    document.addEventListener('click', (e) => {
      const card = e.target.closest('[data-lightbox-img]');
      if (card) {
        openLb(
          card.getAttribute('data-lightbox-img'),
          card.getAttribute('data-lightbox-title'),
          card.getAttribute('data-lightbox-cat')
        );
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && lb.classList.contains('open')) closeLb();
      if (e.key === 'Enter' && document.activeElement && document.activeElement.hasAttribute('data-lightbox-img')) {
        const card = document.activeElement;
        openLb(
          card.getAttribute('data-lightbox-img'),
          card.getAttribute('data-lightbox-title'),
          card.getAttribute('data-lightbox-cat')
        );
      }
    });

    closeBtn.addEventListener('click', closeLb);
    lb.addEventListener('click', (e) => {
      if (e.target === lb) closeLb();
    });
  }

  async function initGallery() {
    const previewMount = document.getElementById('galleryPreviewGrid');
    const fullMount = document.getElementById('fullGalleryGrid');
    const filterBar = document.getElementById('galleryFilters');

    if (!previewMount && !fullMount) return;
    initLightbox();

    const items = await window.ROYAL_DATA.getGallery();

    if (previewMount) {
      previewMount.innerHTML = items.slice(0, 6).map(createGalleryItem).join('');
      window.ROYAL_UI && window.ROYAL_UI.refreshReveal();
    }

    if (fullMount) {
      const render = (cat) => {
        const filtered = cat === 'All' ? items : items.filter((i) => i.category === cat);
        fullMount.innerHTML = filtered.map(createGalleryItem).join('');
        window.ROYAL_UI && window.ROYAL_UI.refreshReveal();
      };

      render('All');

      if (filterBar) {
        filterBar.addEventListener('click', (e) => {
          const btn = e.target.closest('.filter-btn');
          if (!btn) return;
          filterBar.querySelectorAll('.filter-btn').forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          render(btn.getAttribute('data-filter'));
        });
      }
    }
  }

  document.addEventListener('DOMContentLoaded', initGallery);
})();
