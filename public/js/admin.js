/**
 * public/js/admin.js
 * Admin dashboard logic: password login, search/filter enquiries,
 * mark as Contacted, delete, and CSV export.
 */

(function () {
  const TOKEN_KEY = 'royal_admin_token';

  function getToken() {
    return sessionStorage.getItem(TOKEN_KEY) || '';
  }

  function setToken(token) {
    sessionStorage.setItem(TOKEN_KEY, token);
  }

  function clearToken() {
    sessionStorage.removeItem(TOKEN_KEY);
  }

  async function apiFetch(url, options = {}) {
    const token = getToken();
    const headers = Object.assign({}, options.headers || {}, {
      Authorization: `Bearer ${token}`
    });
    const res = await fetch(url, { ...options, headers });
    if (res.status === 401) {
      clearToken();
      showLogin();
      throw new Error('Session expired. Please log in again.');
    }
    return res;
  }

  function showLogin() {
    document.getElementById('adminLoginView').style.display = 'block';
    document.getElementById('adminDashboardView').style.display = 'none';
  }

  function showDashboard() {
    document.getElementById('adminLoginView').style.display = 'none';
    document.getElementById('adminDashboardView').style.display = 'block';
    loadEnquiries();
  }

  async function loadEnquiries() {
    const search = document.getElementById('adminSearchInput').value.trim();
    const status = document.getElementById('adminStatusFilter').value;
    const tbody = document.getElementById('adminTableBody');
    const countBadge = document.getElementById('adminCountBadge');

    try {
      const qs = new URLSearchParams({ search, status }).toString();
      const res = await apiFetch(`/api/enquiries?${qs}`);
      const json = await res.json();
      const list = json.data || [];

      countBadge.textContent = `${list.length} Enquiry${list.length === 1 ? '' : 'ies'}`;

      if (!list.length) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align:center; color: var(--text-muted); padding: 32px;">No enquiries found.</td></tr>';
        return;
      }

      tbody.innerHTML = list
        .map(
          (item) => `
        <tr>
          <td>
            <strong>${item.name}</strong><br />
            <small style="color: var(--text-muted);">${item.id}</small>
          </td>
          <td>
            <a href="tel:+91${item.phone}" style="color: var(--gold-light);">+91 ${item.phone}</a><br />
            <small style="color: var(--text-muted);">${item.email || 'No email'}</small>
          </td>
          <td>${item.service}</td>
          <td>${item.eventDate}</td>
          <td>
            ${item.location}<br />
            <small style="color: var(--text-muted);">${item.message || '-'}</small>
          </td>
          <td><span class="status-pill status-${item.status}">${item.status}</span></td>
          <td>
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              ${
                item.status !== 'Contacted'
                  ? `<button type="button" class="btn btn-outline btn-sm" data-mark-contacted="${item.id}">Mark Contacted</button>`
                  : ''
              }
              <button type="button" class="btn btn-outline btn-sm" style="border-color: rgba(255,107,107,0.45); color:#ff6b6b;" data-delete-id="${item.id}">Delete</button>
            </div>
          </td>
        </tr>
      `
        )
        .join('');
    } catch (err) {
      console.error('[Admin Load]', err);
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('adminLoginForm');
    const loginErr = document.getElementById('adminLoginError');
    const logoutBtn = document.getElementById('adminLogoutBtn');
    const searchInput = document.getElementById('adminSearchInput');
    const statusFilter = document.getElementById('adminStatusFilter');
    const exportBtn = document.getElementById('adminExportCsvBtn');
    const tbody = document.getElementById('adminTableBody');

    if (getToken()) {
      showDashboard();
    } else {
      showLogin();
    }

    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      loginErr.textContent = '';
      const password = document.getElementById('adminPasswordInput').value;

      try {
        const res = await fetch('/api/admin/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ password })
        });
        const json = await res.json();

        if (!res.ok || !json.success) {
          loginErr.textContent = json.message || 'Invalid password.';
          return;
        }

        setToken(json.token);
        loginForm.reset();
        showDashboard();
      } catch {
        loginErr.textContent = 'Connection error. Please try again.';
      }
    });

    logoutBtn.addEventListener('click', () => {
      clearToken();
      showLogin();
    });

    searchInput.addEventListener('input', loadEnquiries);
    statusFilter.addEventListener('change', loadEnquiries);

    tbody.addEventListener('click', async (e) => {
      const contactBtn = e.target.closest('[data-mark-contacted]');
      if (contactBtn) {
        const id = contactBtn.getAttribute('data-mark-contacted');
        await apiFetch(`/api/enquiries/${encodeURIComponent(id)}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ status: 'Contacted' })
        });
        loadEnquiries();
      }

      const delBtn = e.target.closest('[data-delete-id]');
      if (delBtn) {
        const id = delBtn.getAttribute('data-delete-id');
        if (!window.confirm(`Delete enquiry ${id}?`)) return;
        await apiFetch(`/api/enquiries/${encodeURIComponent(id)}`, { method: 'DELETE' });
        loadEnquiries();
      }
    });

    exportBtn.addEventListener('click', async () => {
      try {
        const res = await apiFetch('/api/enquiries/export');
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `royal-enquiries-${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
      } catch (err) {
        console.error('[CSV Export]', err);
      }
    });
  });
})();
