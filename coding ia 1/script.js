// sample apartment data (in-memory). Photo data and coordinates are optional.
let apartments = [
  { id: 1, name: "Apartment 1", address: "123 Main St, Apt 4B", rent: 1200, size: 850, rooms: 2, tenant: "John Smith", moveInDate: "2024-01-15", lat: 51.505, lng: -0.09, photoData: null, issues: [] },
  { id: 2, name: "Apartment 2", address: "456 Oak Ave, Unit 12", rent: 1500, size: 1100, rooms: 3, tenant: "Sarah Johnson", moveInDate: "2023-11-20", lat: 51.51, lng: -0.1, photoData: null, issues: [] }
];

// Leaflet map and marker group (initialized on DOMContentLoaded)
let map = null;
let markersGroup = null;

// Render apartment cards into #apartment-list
function displayApartments() {
  const list = document.getElementById('apartment-list');
  if (!list) return;
  list.innerHTML = '';
  apartments.forEach(apt => {
    const card = document.createElement('div');
    card.className = 'apartment-card';
    // Image area: show uploaded photo if present, otherwise a placeholder
    const imgHtml = apt.photoData
      ? `<div class="apt-image"><img src="${apt.photoData}" alt="${apt.name}"></div>`
      : `<div class="apt-image"><div class="apt-placeholder">No image</div></div>`;

    card.innerHTML = `
      ${imgHtml}
      <h3>${apt.name}</h3>
      <p><strong>Address:</strong> ${apt.address}</p>
      <div class="details">
        <span>💰 $${apt.rent}/mo</span>
        <span>🛏 ${apt.rooms} rooms</span>
      </div>
      <p><strong>Size:</strong> ${apt.size} sq ft</p>
      <p><strong>Tenant:</strong> ${apt.tenant || '—'}</p>
      <p><strong>Move-in:</strong> ${apt.moveInDate || '—'}</p>
      <div class="card-actions">
        <button class="btn" onclick="viewDetails(${apt.id})">View Details</button>
      </div>
    `;
    list.appendChild(card);
  });
}

// Track which apartment is currently being edited in the edit modal
let currentEditId = null;

// Open the edit modal and pre-fill fields for the given apartment id
function viewDetails(id) {
  const apt = apartments.find(a => a.id === id);
  if (!apt) return alert('Apartment not found');
  currentEditId = id;
  // Fill form fields
  document.getElementById('edit-apt-name').value = apt.name || '';
  document.getElementById('edit-apt-address').value = apt.address || '';
  document.getElementById('edit-apt-rent').value = apt.rent || '';
  document.getElementById('edit-apt-rooms').value = apt.rooms || '';
  document.getElementById('edit-apt-size').value = apt.size || '';
  document.getElementById('edit-apt-tenant').value = apt.tenant || '';
  document.getElementById('edit-apt-movedate').value = apt.moveInDate || '';
  document.getElementById('edit-apt-lat').value = apt.lat != null ? apt.lat : '';
  document.getElementById('edit-apt-lng').value = apt.lng != null ? apt.lng : '';
  // Show existing photo if available
  const preview = document.getElementById('edit-photo-preview');
  if (apt.photoData) { preview.src = apt.photoData; preview.style.display = 'block'; } else { preview.src = ''; preview.style.display = 'none'; }
  // Ensure delete button in edit modal deletes this apartment
  const delBtn = document.getElementById('delete-from-edit');
  if (delBtn) { delBtn.onclick = () => { deleteApartment(currentEditId); closeEditForm(); }; }
  openEditForm();
}

// Open/close edit modal
function openEditForm() {
  const modal = document.getElementById('edit-form-modal');
  if (!modal) return;
  modal.classList.remove('hidden'); modal.style.display = 'flex'; modal.setAttribute('aria-hidden','false');
  const focusTarget = modal.querySelector('input, textarea, select, button'); if (focusTarget) focusTarget.focus();
}
function closeEditForm() {
  const modal = document.getElementById('edit-form-modal'); if (!modal) return; modal.classList.add('hidden'); modal.style.display = 'none'; modal.setAttribute('aria-hidden','true');
  currentEditId = null; try { if (document.activeElement) document.activeElement.blur(); } catch(e){}
}

// Save edited apartment (submit handler)
async function saveEditedApartment(e) {
  e.preventDefault();
  if (!currentEditId) return alert('No apartment selected');
  const apt = apartments.find(a => a.id === currentEditId);
  if (!apt) return alert('Apartment not found');
  // Read form values
  const name = document.getElementById('edit-apt-name').value.trim();
  const address = document.getElementById('edit-apt-address').value.trim();
  const rent = parseInt(document.getElementById('edit-apt-rent').value, 10);
  const rooms = parseInt(document.getElementById('edit-apt-rooms').value, 10);
  const size = parseInt(document.getElementById('edit-apt-size').value, 10);
  const tenant = document.getElementById('edit-apt-tenant').value.trim();
  const moveInDate = document.getElementById('edit-apt-movedate').value;
  const latVal = document.getElementById('edit-apt-lat').value.trim();
  const lngVal = document.getElementById('edit-apt-lng').value.trim();
  const lat = latVal ? parseFloat(latVal) : null;
  const lng = lngVal ? parseFloat(lngVal) : null;
  if (!name || !address || Number.isNaN(rent) || Number.isNaN(rooms) || Number.isNaN(size)) { alert('Please complete required numeric fields.'); return; }
  // Handle photo file if selected
  const photoInput = document.getElementById('edit-apt-photo');
  if (photoInput && photoInput.files && photoInput.files.length) {
    try { apt.photoData = await fileToDataURL(photoInput.files[0]); } catch(e){ console.warn('Edit image read failed', e); }
  }
  // Update fields
  apt.name = name; apt.address = address; apt.rent = rent; apt.rooms = rooms; apt.size = size; apt.tenant = tenant; apt.moveInDate = moveInDate;
  apt.lat = Number.isFinite(lat) ? lat : null; apt.lng = Number.isFinite(lng) ? lng : null;
  // Refresh UI
  displayApartments(); updateTenantSelect(); updateMapMarkers(); closeEditForm();
  alert('Property saved.');
}

// Setup preview for edit modal file input
function setupEditPhotoPreview() {
  const fileInput = document.getElementById('edit-apt-photo');
  const preview = document.getElementById('edit-photo-preview');
  if (!fileInput || !preview) return;
  fileInput.addEventListener('change', async () => {
    if (fileInput.files && fileInput.files[0]) {
      try {
        const data = await fileToDataURL(fileInput.files[0]);
        preview.src = data; preview.style.display = 'block';
      } catch(err) { console.warn('Edit preview failed', err); }
    } else { preview.style.display = 'none'; preview.src = ''; }
  });
}

// Update the map markers to reflect apartments with coordinates
function updateMapMarkers() {
  if (!map || !markersGroup) return;
  markersGroup.clearLayers();
  const bounds = [];
  apartments.forEach(apt => {
    // Only add markers when we have valid numeric coordinates (allow 0)
    if (apt.lat != null && apt.lng != null && Number.isFinite(apt.lat) && Number.isFinite(apt.lng)) {
      const marker = L.marker([apt.lat, apt.lng]);
      // Popup shows details, a Google Street View link and a View Details action
      const streetViewUrl = `https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${apt.lat},${apt.lng}`;
      const popupHtml = `
        <strong>${apt.name}</strong><br>
        ${apt.address}<br>
        Rent: $${apt.rent}/mo<br>
        Rooms: ${apt.rooms} • ${apt.size} sq ft<br>
        <a href="${streetViewUrl}" target="_blank">Open Google Street View</a>
        <br><a href="#" onclick="viewDetails(${apt.id});return false;">View Details</a>
      `;
      marker.bindPopup(popupHtml);
      marker.addTo(markersGroup);
      bounds.push([apt.lat, apt.lng]);
    }
  });
  // If we have markers, fit the map to show them
  if (bounds.length) {
    map.fitBounds(bounds, { padding: [40, 40] });
  }
}

// Navigation helpers: show/hide sections
function showHome() {
  document.getElementById('home').classList.remove('hidden');
  document.getElementById('apartments').classList.add('hidden');
  document.getElementById('tenant').classList.add('hidden');
}
function showApartments() {
  document.getElementById('home').classList.add('hidden');
  document.getElementById('apartments').classList.remove('hidden');
  document.getElementById('tenant').classList.add('hidden');
  displayApartments();
  updateTenantSelect();
  // Ensure map is visible and correctly rendered
  if (map) { setTimeout(()=>{ map.invalidateSize(); updateMapMarkers(); }, 120); } else { updateMapMarkers(); }
}
function showTenant() {
  document.getElementById('home').classList.add('hidden');
  document.getElementById('apartments').classList.add('hidden');
  document.getElementById('tenant').classList.remove('hidden');
  updateTenantSelect();
}

// Show login landing page and hide the sidebar/content until authenticated
function showLogin() {
  // hide sidebar
  const sb = document.getElementById('sidebar'); if (sb) { sb.classList.add('hidden'); sb.setAttribute('aria-hidden','true'); }
  // show login section
  document.getElementById('login').classList.remove('hidden');
  // hide other main sections
  document.getElementById('home').classList.add('hidden');
  document.getElementById('apartments').classList.add('hidden');
  document.getElementById('tenant').classList.add('hidden');
}

// Logout: return to login landing and hide UI
function logout() {
  // hide sidebar and reset forms
  const sb = document.getElementById('sidebar'); if (sb) { sb.classList.add('hidden'); sb.setAttribute('aria-hidden','true'); }
  // show login and reset forms
  showLogin();
  const clientForm = document.getElementById('client-login-form'); if (clientForm) clientForm.reset();
  const tenantQuick = document.getElementById('tenant-quick-login'); if (tenantQuick) tenantQuick.reset();
  // hide tenant section's login/view
  const tLogin = document.getElementById('tenant-login-form'); if (tLogin) tLogin.classList.remove('hidden');
  const tView = document.getElementById('tenant-view'); if (tView) tView.classList.add('hidden');
}

// Modal open/close - use explicit display and aria attributes to avoid cases
function openAddForm() {
  const modal = document.getElementById('add-form-modal');
  if (!modal) return;
  // show modal (use inline style to be explicit)
  modal.classList.remove('hidden');
  modal.style.display = 'flex';
  modal.setAttribute('aria-hidden', 'false');
  // focus first input inside modal for accessibility
  const focusTarget = modal.querySelector('input, textarea, select, button');
  if (focusTarget) focusTarget.focus();
}
function closeAddForm() {
  const modal = document.getElementById('add-form-modal');
  if (!modal) return;
  modal.classList.add('hidden');
  modal.style.display = 'none';
  modal.setAttribute('aria-hidden', 'true');
  // blur any focused element so we don't accidentally re-open dialogs
  try { if (document.activeElement) document.activeElement.blur(); } catch(e) {}
}

// Helper to read a selected file into a data URL (returns a Promise)
function fileToDataURL(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// Add a new apartment from the form. Supports optional photo and coordinates.
async function addNewApartment(e) {
  e.preventDefault();
  // Basic input values
  const name = document.getElementById('apt-name').value.trim();
  const address = document.getElementById('apt-address').value.trim();
  const rent = parseInt(document.getElementById('apt-rent').value, 10);
  const rooms = parseInt(document.getElementById('apt-rooms').value, 10);
  const size = parseInt(document.getElementById('apt-size').value, 10);
  const tenant = document.getElementById('apt-tenant').value.trim();
  const moveInDate = document.getElementById('apt-movedate').value;
  // Optional numeric coordinates
  const latVal = document.getElementById('apt-lat').value.trim();
  const lngVal = document.getElementById('apt-lng').value.trim();
  const lat = latVal ? parseFloat(latVal) : null;
  const lng = lngVal ? parseFloat(lngVal) : null;

  // Simple validation: required fields
  if (!name || !address || Number.isNaN(rent) || Number.isNaN(rooms) || Number.isNaN(size)) {
    alert('Please complete the required fields with valid values (rent, rooms, size).');
    return;
  }

  // Get photo file if provided
  const photoInput = document.getElementById('apt-photo');
  let photoData = null;
  if (photoInput && photoInput.files && photoInput.files.length) {
    try {
      photoData = await fileToDataURL(photoInput.files[0]);
    } catch (err) {
      console.warn('Image read failed', err);
    }
  }

  const newApt = {
    id: apartments.length ? Math.max(...apartments.map(a=>a.id)) + 1 : 1,
    name, address, rent, rooms, size, tenant, moveInDate,
    lat: Number.isFinite(lat) ? lat : null,
    lng: Number.isFinite(lng) ? lng : null,
    photoData,
    issues: []
  };

  apartments.push(newApt);
  document.getElementById('add-apartment-form').reset();
  // hide preview
  const prev = document.getElementById('photo-preview'); if (prev) { prev.style.display = 'none'; prev.src = ''; }
  closeAddForm();
  displayApartments();
  updateTenantSelect();
  updateMapMarkers();
  alert('Property added.');
}

// Delete apartment by id
function deleteApartment(id) {
  if (!confirm('Delete this property?')) return;
  apartments = apartments.filter(a => a.id !== id);
  displayApartments();
  updateTenantSelect();
  updateMapMarkers();
}

// Update tenant select dropdown for maintenance form
function updateTenantSelect() {
  const sel = document.getElementById('tenant-apt-select');
  if (!sel) return;
  sel.innerHTML = '<option value="">Select your apartment...</option>';
  apartments.forEach(a => {
    const opt = document.createElement('option');
    opt.value = a.id;
    opt.textContent = `${a.name} - ${a.address}`;
    sel.appendChild(opt);
  });
}

// Tenant login (demo - no backend)
function handleTenantLogin(e) {
  e.preventDefault();
  const email = document.getElementById('tenant-email').value.trim();
  const password = document.getElementById('tenant-password').value.trim();
  if (!email || !password) { alert('Enter email and password.'); return; }
  document.getElementById('tenant-login-form').classList.add('hidden');
  document.getElementById('tenant-view').classList.remove('hidden');
  updateTenantSelect();
  alert('Logged in (demo).');
}

// Handle client login from landing page (very simple demo auth)
function handleClientLogin(e) {
  e.preventDefault();
  const user = document.getElementById('client-username').value.trim();
  const pass = document.getElementById('client-password').value.trim();
  // Demo credentials: admin / admin
  if (user === 'admin' && pass === 'admin') {
    // show sidebar
    const sb = document.getElementById('sidebar'); if (sb) { sb.classList.remove('hidden'); sb.setAttribute('aria-hidden','false'); }
    // hide login and show home
    document.getElementById('login').classList.add('hidden');
    // Show Properties immediately for the admin (user requested behavior)
    showApartments();
    // Ensure apartments render and map update
    displayApartments();
    updateTenantSelect();
    // Ensure any modal (add or edit) is closed after login (prevent accidental open)
    try { closeAddForm(); closeEditForm(); currentEditId = null; } catch(e) { /* ignore */ }
    // Extra defensive close in case of race / focus: run again shortly and blur
    setTimeout(()=>{ try { closeAddForm(); closeEditForm(); currentEditId = null; if (document.activeElement) document.activeElement.blur(); } catch(e){} }, 120);
    alert('Client logged in (demo).');
  } else {
    alert('Invalid client credentials for demo. Use admin / admin');
  }
}

// Handle tenant quick login from landing page: shows tenant portal
function handleTenantQuickLogin(e) {
  e.preventDefault();
  const email = document.getElementById('tenant-quick-email').value.trim();
  if (!email) { alert('Enter email.'); return; }
  // Show sidebar as well (so user can navigate back), but you can hide if desired
  const sb = document.getElementById('sidebar'); if (sb) { sb.classList.remove('hidden'); sb.setAttribute('aria-hidden','false'); }
  // hide landing login and show tenant portal
  document.getElementById('login').classList.add('hidden');
  showTenant();
  // In tenant section, hide its login form and show tenant view
  const tLogin = document.getElementById('tenant-login-form'); if (tLogin) tLogin.classList.add('hidden');
  const tView = document.getElementById('tenant-view'); if (tView) tView.classList.remove('hidden');
  updateTenantSelect();
  alert('Tenant logged in (demo).');
}

// Submit maintenance issue (stored in-memory)
function handleMaintenanceSubmit(e) {
  e.preventDefault();
  const aptId = parseInt(document.getElementById('tenant-apt-select').value, 10);
  const issue = document.getElementById('issue-description').value.trim();
  if (!aptId || !issue) { alert('Select apartment and describe issue.'); return; }
  const apt = apartments.find(a => a.id === aptId);
  apt.issues = apt.issues || [];
  apt.issues.push({ text: issue, date: new Date().toLocaleDateString() });
  document.getElementById('maintenance-form').reset();
  alert('Issue reported (demo).');
}

// Photo preview while selecting a file
function setupPhotoPreview() {
  const fileInput = document.getElementById('apt-photo');
  const preview = document.getElementById('photo-preview');
  if (!fileInput || !preview) return;
  fileInput.addEventListener('change', async () => {
    if (fileInput.files && fileInput.files[0]) {
      try {
        const data = await fileToDataURL(fileInput.files[0]);
        preview.src = data;
        preview.style.display = 'block';
      } catch (err) {
        console.warn('Preview failed', err);
      }
    } else {
      preview.style.display = 'none';
      preview.src = '';
    }
  });
}

// Initialize default view and map when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  // Start on the portfolio page (show properties by default)
  // Reveal sidebar and hide the login landing so users land on the portfolio
  const sbEl = document.getElementById('sidebar'); if (sbEl) { sbEl.classList.remove('hidden'); sbEl.setAttribute('aria-hidden','false'); }
  const loginEl = document.getElementById('login'); if (loginEl) loginEl.classList.add('hidden');
  showApartments();
  // Initialize Leaflet map
  try {
    map = L.map('map', { center: [51.505, -0.09], zoom: 13 });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors'
    }).addTo(map);
    markersGroup = L.layerGroup().addTo(map);
    // Show markers for initial data when user navigates to properties
    updateMapMarkers();
  } catch (err) {
    console.warn('Leaflet map failed to initialize', err);
  }

  setupPhotoPreview();
  setupEditPhotoPreview();
  // Close modal when clicking outside of modal content
  window.addEventListener('click', (ev) => {
    const modal = document.getElementById('add-form-modal');
    if (!modal) return;
    if (!modal.classList.contains('hidden') && ev.target === modal) { closeAddForm(); }
  });
  // Close modal on Escape key
  window.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') {
      const modal = document.getElementById('add-form-modal');
      if (modal && !modal.classList.contains('hidden')) closeAddForm();
    }
  });
  // Ensure modal is definitely hidden on load
  const modalInit = document.getElementById('add-form-modal');
  if (modalInit) { modalInit.classList.add('hidden'); modalInit.style.display = 'none'; modalInit.setAttribute('aria-hidden','true'); }

  // Defensive: ensure close button definitely closes modal
  const closeBtn = document.querySelector('#add-form-modal .close');
  if (closeBtn) {
    closeBtn.addEventListener('click', (e) => { e.preventDefault(); closeAddForm(); });
  }
});
