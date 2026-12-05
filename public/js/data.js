/**
 * public/js/data.js
 * Fetches catalogue data from the Express API with safe client-side caching.
 */

window.ROYAL_DATA = {
  cache: {},

  async fetchEndpoint(endpoint) {
    if (this.cache[endpoint]) return this.cache[endpoint];
    try {
      const res = await fetch(`/api/${endpoint}`);
      if (!res.ok) throw new Error(`Failed to fetch ${endpoint}`);
      const json = await res.json();
      if (json && json.success && Array.isArray(json.data)) {
        this.cache[endpoint] = json.data;
        return json.data;
      }
      return [];
    } catch (err) {
      console.error(`[Data] Error loading ${endpoint}:`, err);
      return [];
    }
  },

  getServices() {
    return this.fetchEndpoint('services');
  },

  getCars() {
    return this.fetchEndpoint('cars');
  },

  getGallery() {
    return this.fetchEndpoint('gallery');
  },

  getTestimonials() {
    return this.fetchEndpoint('testimonials');
  }
};
