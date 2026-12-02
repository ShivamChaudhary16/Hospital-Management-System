(() => {
  const STORAGE_KEY = 'medicare-demo-data-v1';
  const today = new Date();
  const dateISO = (offset = 0) => { const d = new Date(); d.setDate(d.getDate() + offset); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const initialData = () => ({
    patients: [
      { id: 'p1', name: 'Aarav Mehta', age: 34, gender: 'Male', phone: '98765 43210', disease: 'Seasonal flu', status: 'Outpatient' },
      { id: 'p2', name: 'Diya Nair', age: 27, gender: 'Female', phone: '98220 14567', disease: 'Migraine', status: 'Under observation' },
      { id: 'p3', name: 'Kabir Singh', age: 58, gender: 'Male', phone: '99104 87654', disease: 'Hypertension', status: 'Admitted' },
      { id: 'p4', name: 'Ananya Rao', age: 42, gender: 'Female', phone: '98990 12345', disease: 'Type 2 diabetes', status: 'Outpatient' },
      { id: 'p5', name: 'Rohan Das', age: 63, gender: 'Male', phone: '98710 55667', disease: 'Pneumonia', status: 'Admitted' }
    ],
    doctors: [
      { id: 'd1', name: 'Dr. Neha Kapoor', specialization: 'Cardiology', phone: '98100 11223', timing: '9:00 AM – 2:00 PM', available: true },
      { id: 'd2', name: 'Dr. Arjun Iyer', specialization: 'Pediatrics', phone: '98200 22334', timing: '10:00 AM – 4:00 PM', available: true },
      { id: 'd3', name: 'Dr. Meera Joshi', specialization: 'Neurology', phone: '98300 33445', timing: '11:00 AM – 5:00 PM', available: false },
      { id: 'd4', name: 'Dr. Vikram Patel', specialization: 'Orthopedics', phone: '98400 44556', timing: '8:30 AM – 1:30 PM', available: true }
    ],
    appointments: [
      { id: 'a1', patient: 'Aarav Mehta', doctor: 'Dr. Neha Kapoor', date: dateISO(0), time: '09:30', reason: 'Routine checkup', status: 'Scheduled' },
      { id: 'a2', patient: 'Diya Nair', doctor: 'Dr. Meera Joshi', date: dateISO(0), time: '10:15', reason: 'Headache consultation', status: 'Scheduled' },
      { id: 'a3', patient: 'Kabir Singh', doctor: 'Dr. Neha Kapoor', date: dateISO(1), time: '11:00', reason: 'Blood pressure review', status: 'Scheduled' },
      { id: 'a4', patient: 'Ananya Rao', doctor: 'Dr. Arjun Iyer', date: dateISO(-1), time: '14:00', reason: 'Follow-up visit', status: 'Completed' },
      { id: 'a5', patient: 'Rohan Das', doctor: 'Dr. Vikram Patel', date: dateISO(2), time: '12:30', reason: 'Respiratory review', status: 'Scheduled' }
    ],
    beds: [
      { id: 1, ward: 'General', patient: 'Kabir Singh' }, { id: 2, ward: 'General', patient: '' }, { id: 3, ward: 'General', patient: '' }, { id: 4, ward: 'General', patient: 'Aarav Mehta' },
      { id: 5, ward: 'General', patient: '' }, { id: 6, ward: 'ICU', patient: 'Rohan Das' }, { id: 7, ward: 'ICU', patient: '' }, { id: 8, ward: 'Private', patient: 'Priya Shah' }, { id: 9, ward: 'Private', patient: '' }, { id: 10, ward: 'Private', patient: '' }
    ],
    bills: [
      { id: 'b1', patient: 'Aarav Mehta', date: dateISO(0), consultation: 800, room: 0, medicine: 450, paid: true },
      { id: 'b2', patient: 'Kabir Singh', date: dateISO(-1), consultation: 1200, room: 2500, medicine: 900, paid: false },
      { id: 'b3', patient: 'Ananya Rao', date: dateISO(-2), consultation: 800, room: 0, medicine: 320, paid: true },
      { id: 'b4', patient: 'Diya Nair', date: dateISO(-3), consultation: 1000, room: 0, medicine: 275, paid: false }
    ]
  });
  let data;
  let initializeStorage = false;
  try {
    const savedData = localStorage.getItem(STORAGE_KEY);
    data = savedData ? JSON.parse(savedData) : initialData();
    if (!data || !Array.isArray(data.patients) || !Array.isArray(data.doctors) || !Array.isArray(data.appointments) || !Array.isArray(data.beds) || !Array.isArray(data.bills)) throw new Error('Invalid saved demo data');
    initializeStorage = !savedData;
  } catch { data = initialData(); initializeStorage = true; }
  let toastTimer;
  const $ = (selector, root = document) => root.querySelector(selector);
  const escapeHTML = (value = '') => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const save = () => { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch { } };
  if (initializeStorage) save();
  const money = n => '₹' + Number(n || 0).toLocaleString('en-IN');
  const fmtDate = value => { if (!value) return '—'; const d = new Date(`${value}T00:00:00`); return d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }); };
  const fmtTime = value => { if (!value) return '—'; const [h, m] = value.split(':').map(Number); const d = new Date(); d.setHours(h, m, 0, 0); return d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' }); };
  const initials = name => String(name || '?').split(/\s+/).filter(Boolean).slice(0, 2).map(x => x.replace(/[^A-Za-z]/g, '').slice(0, 1)).join('').toUpperCase() || '?';
  const badge = (text, kind = 'slate') => `<span class="badge badge-${kind}">${escapeHTML(text)}</span>`;
  const emptyRow = (cols, message) => `<tr><td class="empty-state" colspan="${cols}">${escapeHTML(message)}</td></tr>`;
  function toast(message) { const node = $('#toast'); node.textContent = message; node.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => node.classList.remove('show'), 2500); }
  function updateDate() { $('#today-label').textContent = today.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }); }
  function statCard(label, value, note, icon, color = '') { return `<article class="stat-card"><div><div class="stat-label">${label}</div><div class="stat-value">${value}</div><div class="stat-note">${note}</div></div><div class="stat-icon ${color}">${icon}</div></article>`; }
  function personCell(name, detail, tone = '') { return `<div class="person-cell"><span class="avatar ${tone}">${escapeHTML(initials(name))}</span><span class="person-meta">${escapeHTML(name)}<small>${escapeHTML(detail || '')}</small></span></div>`; }

  function renderDashboard() {
    const occupied = data.beds.filter(b => b.patient).length;
    $('#dashboard-stats').innerHTML = [
      statCard('Total Patients', data.patients.length, 'Registered patient records', '♙', ''),
      statCard('Available Beds', data.beds.length - occupied, `${occupied} beds currently occupied`, '▤', 'blue'),
      statCard('Appointments', data.appointments.filter(a => a.status === 'Scheduled').length, 'Visits awaiting completion', '▦', 'violet'),
      statCard('Total Revenue', money(data.bills.reduce((s, b) => s + Number(b.consultation) + Number(b.room) + Number(b.medicine), 0)), 'Across all patient bills', '₹', 'amber')
    ].join('');
    const rows = [...data.appointments].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)).slice(0, 5);
    $('#recent-appointments').innerHTML = rows.length ? rows.map(a => `<tr><td>${personCell(a.patient, 'Patient')}</td><td>${escapeHTML(a.doctor)}</td><td>${fmtDate(a.date)}<br><small>${fmtTime(a.time)}</small></td><td>${escapeHTML(a.reason)}</td><td>${badge(a.status, a.status === 'Completed' ? 'green' : a.status === 'Cancelled' ? 'red' : 'amber')}</td></tr>`).join('') : emptyRow(5, 'No appointments yet.');
  }
  function renderPatients() {
    const query = $('#patient-search').value.trim().toLowerCase();
    const patients = data.patients.filter(p => String(p.name).toLowerCase().includes(query));
    $('#patient-count').textContent = `${data.patients.length} patient${data.patients.length === 1 ? '' : 's'}`;
    $('#patients-table').innerHTML = patients.length ? patients.map(p => `<tr><td>${personCell(p.name, `ID · ${p.id.toUpperCase()}`)}</td><td>${p.age} yrs · ${escapeHTML(p.gender)}</td><td>${escapeHTML(p.phone)}</td><td>${escapeHTML(p.disease)}</td><td>${badge(p.status, p.status === 'Admitted' ? 'amber' : 'green')}</td><td><button class="button-small danger" data-action="delete-patient" data-id="${escapeHTML(p.id)}" type="button">Delete</button></td></tr>`).join('') : emptyRow(6, query ? 'No matching patients found.' : 'No patients added yet.');
  }
  function renderDoctors() {
    $('#doctor-count').textContent = `${data.doctors.length} doctor${data.doctors.length === 1 ? '' : 's'}`;
    $('#doctors-grid').innerHTML = data.doctors.length ? data.doctors.map(d => `<article class="doctor-card"><div class="doctor-top"><div class="doctor-avatar">${escapeHTML(initials(d.name))}</div><div><div class="doctor-name">${escapeHTML(d.name)}</div><div class="doctor-specialty">${escapeHTML(d.specialization)}</div></div></div><div class="doctor-details"><div class="doctor-detail">◷ &nbsp;${escapeHTML(d.timing)}</div><div class="doctor-detail">☎ &nbsp;${escapeHTML(d.phone)}</div></div><div class="doctor-bottom">${badge(d.available ? 'Available' : 'On Leave', d.available ? 'green' : 'red')}<button class="button-small" type="button" data-action="toggle-doctor" data-id="${escapeHTML(d.id)}">${d.available ? 'Mark on leave' : 'Mark available'}</button></div></article>`).join('') : '<div class="panel empty-state">No doctors added yet.</div>';
    const options = data.doctors.map(d => `<option value="${escapeHTML(d.name)}">`).join(''); $('#doctor-options').innerHTML = options;
  }
  function renderAppointments() {
    const sorted = [...data.appointments].sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
    $('#appointment-count').textContent = `${data.appointments.length} appointment${data.appointments.length === 1 ? '' : 's'}`;
    $('#appointments-table').innerHTML = sorted.length ? sorted.map(a => `<tr><td>${personCell(a.patient, 'Patient')}</td><td>${escapeHTML(a.doctor)}</td><td>${fmtDate(a.date)}</td><td>${fmtTime(a.time)}</td><td>${escapeHTML(a.reason)}</td><td>${badge(a.status, a.status === 'Completed' ? 'green' : a.status === 'Cancelled' ? 'red' : 'amber')}</td><td><div class="row-actions">${a.status === 'Scheduled' ? `<button class="button-small" data-action="complete-appointment" data-id="${escapeHTML(a.id)}" type="button">Complete</button><button class="button-small danger" data-action="cancel-appointment" data-id="${escapeHTML(a.id)}" type="button">Cancel</button>` : '—'}</div></td></tr>`).join('') : emptyRow(7, 'No appointments yet.');
    const options = data.patients.map(p => `<option value="${escapeHTML(p.name)}">`).join(''); $('#patient-options').innerHTML = options; $('#bill-patient-options').innerHTML = options;
  }
  function renderBeds() {
    const occupied = data.beds.filter(b => b.patient).length, available = data.beds.length - occupied;
    $('#bed-summary').innerHTML = [statCard('Total beds', data.beds.length, 'Across all wards', '▤'), statCard('Available', available, 'Ready for admission', '✓'), statCard('Occupied', occupied, 'Currently in use', '♙', 'amber'), statCard('Occupancy rate', `${data.beds.length ? Math.round(occupied / data.beds.length * 100) : 0}%`, 'Hospital-wide occupancy', '%', 'blue')].join('');
    $('#beds-grid').innerHTML = data.beds.map(b => `<article class="bed-card ${b.patient ? 'occupied' : ''}" data-bed-id="${b.id}" tabindex="0" role="button" aria-label="Bed ${String(b.id).padStart(2, '0')}, ${escapeHTML(b.ward)}, ${b.patient ? 'occupied' : 'available'}"><div class="bed-header"><div><div class="bed-number">Bed ${String(b.id).padStart(2, '0')}</div><div class="bed-ward">${escapeHTML(b.ward)} ward</div></div>${badge(b.patient ? 'Occupied' : 'Available', b.patient ? 'red' : 'green')}</div><div class="bed-patient"><small>ASSIGNED PATIENT</small>${b.patient ? escapeHTML(b.patient) : 'No patient assigned'}</div><button class="bed-toggle" type="button" tabindex="-1">${b.patient ? 'Mark as available' : 'Assign patient'}</button></article>`).join('');
  }
  function renderBilling() {
    $('#bill-count').textContent = `${data.bills.length} invoice${data.bills.length === 1 ? '' : 's'}`;
    const rows = [...data.bills].sort((a, b) => b.date.localeCompare(a.date));
    $('#billing-table').innerHTML = rows.length ? rows.map(b => `<tr><td><strong>${escapeHTML(b.id.toUpperCase())}</strong></td><td>${personCell(b.patient, 'Patient')}</td><td>${fmtDate(b.date)}</td><td>${money(b.consultation)}</td><td>${money(b.room)}</td><td>${money(b.medicine)}</td><td><strong>${money(Number(b.consultation) + Number(b.room) + Number(b.medicine))}</strong></td><td>${b.paid ? badge('Paid', 'green') : `<button class="button-small" type="button" data-action="pay-bill" data-id="${escapeHTML(b.id)}">Mark Paid</button> ${badge('Unpaid', 'red')}`}</td></tr>`).join('') : emptyRow(8, 'No bills created yet.');
  }
  function renderReports() {
    const total = data.bills.reduce((s, b) => s + Number(b.consultation) + Number(b.room) + Number(b.medicine), 0), paid = data.bills.filter(b => b.paid).reduce((s, b) => s + Number(b.consultation) + Number(b.room) + Number(b.medicine), 0), unpaid = total - paid;
    const occupancy = data.beds.length ? Math.round(data.beds.filter(b => b.patient).length / data.beds.length * 100) : 0;
    $('#report-stats').innerHTML = [statCard('Total patients', data.patients.length, 'In the patient directory', '♙'), statCard('Bed occupancy', `${occupancy}%`, 'Hospital-wide occupancy', '▤', 'blue'), statCard('Revenue collected', money(paid), 'Paid invoices', '₹', ''), statCard('Outstanding', money(unpaid), 'Unpaid invoices', '◷', 'amber')].join('');
    const wards = ['General', 'ICU', 'Private'];
    $('#ward-bars').innerHTML = wards.map((w, i) => { const beds = data.beds.filter(b => b.ward === w), used = beds.filter(b => b.patient).length, pct = beds.length ? Math.round(used / beds.length * 100) : 0; return `<div><div class="progress-row-head"><span>${w} ward <small>(${used}/${beds.length} beds)</small></span><strong>${pct}%</strong></div><div class="progress-track"><div class="progress-fill ${['', 'blue', 'violet'][i]}" style="width:${pct}%"></div></div></div>`; }).join('');
    $('#revenue-total').innerHTML = `${money(total)}<small>Total billed revenue</small>`;
    const paidPct = total ? Math.round(paid / total * 100) : 0, unpaidPct = 100 - paidPct;
    $('#revenue-bars').innerHTML = `<div><div class="progress-row-head"><span>Paid revenue</span><strong>${money(paid)} · ${paidPct}%</strong></div><div class="progress-track"><div class="progress-fill" style="width:${paidPct}%"></div></div></div><div><div class="progress-row-head"><span>Unpaid revenue</span><strong>${money(unpaid)} · ${unpaidPct}%</strong></div><div class="progress-track"><div class="progress-fill red" style="width:${unpaidPct}%"></div></div></div>`;
  }
  function renderAll() { renderDashboard(); renderPatients(); renderDoctors(); renderAppointments(); renderBeds(); renderBilling(); renderReports(); }
  function showSection(name, updateHash = true) {
    const valid = ['dashboard', 'patients', 'doctors', 'appointments', 'beds', 'billing', 'reports'].includes(name) ? name : 'dashboard';
    document.querySelectorAll('.page-section').forEach(section => section.classList.toggle('active', section.id === `section-${valid}`));
    document.querySelectorAll('.nav-link').forEach(link => { const active = link.dataset.section === valid; link.classList.toggle('active', active); if (active) link.setAttribute('aria-current', 'page'); else link.removeAttribute('aria-current'); });
    $('#page-title').textContent = valid === 'beds' ? 'Beds & Wards' : valid[0].toUpperCase() + valid.slice(1);
    if (updateHash && location.hash !== `#${valid}`) history.pushState(null, '', `#${valid}`);
  }
  $('#main-nav').addEventListener('click', e => { const link = e.target.closest('[data-section]'); if (link) { e.preventDefault(); showSection(link.dataset.section); } });
  document.addEventListener('click', e => {
    const go = e.target.closest('[data-go]'); if (go) { e.preventDefault(); showSection(go.dataset.go); return; } const button = e.target.closest('[data-action]'); if (!button) return; const { action, id } = button.dataset;
    if (action === 'delete-patient') { const p = data.patients.find(x => x.id === id); if (p && confirm(`Delete ${p.name} from the patient directory?`)) { data.patients = data.patients.filter(x => x.id !== id); save(); renderAll(); toast('Patient record deleted.'); } }
    if (action === 'toggle-doctor') { const d = data.doctors.find(x => x.id === id); if (d) { d.available = !d.available; save(); renderAll(); toast(`${d.name} marked ${d.available ? 'available' : 'on leave'}.`); } }
    if (action === 'complete-appointment' || action === 'cancel-appointment') { const a = data.appointments.find(x => x.id === id); if (a) { a.status = action === 'complete-appointment' ? 'Completed' : 'Cancelled'; save(); renderAll(); toast(`Appointment ${a.status.toLowerCase()}.`); } }
    if (action === 'pay-bill') { const b = data.bills.find(x => x.id === id); if (b && !b.paid) { b.paid = true; save(); renderAll(); toast('Invoice marked paid.'); } }
  });
  function toggleBed(id) {
    const bed = data.beds.find(item => String(item.id) === String(id));
    if (!bed) return;
    if (bed.patient) { bed.patient = ''; }
    else {
      const patientName = prompt(`Enter the patient name to assign to Bed ${String(bed.id).padStart(2, '0')}:`);
      if (patientName === null) return;
      if (!patientName.trim()) { toast('Enter a patient name to occupy this bed.'); return; }
      bed.patient = patientName.trim();
    }
    save(); renderAll(); toast(`Bed ${String(bed.id).padStart(2, '0')} is now ${bed.patient ? 'occupied' : 'available'}.`);
  }
  $('#beds-grid').addEventListener('click', e => { const card = e.target.closest('[data-bed-id]'); if (card) toggleBed(card.dataset.bedId); });
  $('#beds-grid').addEventListener('keydown', e => { const card = e.target.closest('[data-bed-id]'); if (card && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); toggleBed(card.dataset.bedId); } });
  $('#patient-form').addEventListener('submit', e => { e.preventDefault(); const f = new FormData(e.currentTarget); data.patients.unshift({ id: `p${Date.now()}`, name: String(f.get('name')).trim(), age: Number(f.get('age')), gender: f.get('gender'), phone: String(f.get('phone')).trim(), disease: String(f.get('disease')).trim(), status: f.get('status') }); save(); e.currentTarget.reset(); renderAll(); toast('Patient added successfully.'); });
  $('#patient-search').addEventListener('input', renderPatients);
  $('#doctor-form').addEventListener('submit', e => { e.preventDefault(); const f = new FormData(e.currentTarget); data.doctors.unshift({ id: `d${Date.now()}`, name: String(f.get('name')).trim(), specialization: String(f.get('specialization')).trim(), phone: String(f.get('phone')).trim(), timing: String(f.get('timing')).trim(), available: true }); save(); e.currentTarget.reset(); renderAll(); toast('Doctor added to the care team.'); });
  $('#appointment-form').addEventListener('submit', e => { e.preventDefault(); const f = new FormData(e.currentTarget); const doctor = data.doctors.find(d => d.name.toLowerCase() === String(f.get('doctor')).trim().toLowerCase()); if (!doctor) { toast('Choose a doctor from the care team.'); return; } if (!doctor.available) { toast('This doctor is currently on leave.'); return; } data.appointments.unshift({ id: `a${Date.now()}`, patient: String(f.get('patient')).trim(), doctor: doctor.name, date: f.get('date'), time: f.get('time'), reason: String(f.get('reason')).trim(), status: 'Scheduled' }); save(); e.currentTarget.reset(); renderAll(); toast('Appointment booked successfully.'); });
  const billForm = $('#bill-form');
  const totalOutput = document.createElement('div');
  totalOutput.className = 'bill-live-total';
  totalOutput.setAttribute('aria-live', 'polite');
  totalOutput.style.cssText = 'grid-column:1/-1;display:flex;justify-content:space-between;align-items:center;padding:10px 12px;border:1px solid #dcebe8;border-radius:7px;background:#f3faf9;color:#475569;font-size:11px;font-weight:600';
  totalOutput.innerHTML = '<span>Estimated total</span><strong style="font-size:15px;color:#0f766e">₹0</strong>';
  billForm.insertBefore(totalOutput, billForm.querySelector('.form-actions'));
  function updateBillTotal() { const amount = ['consultation', 'room', 'medicine'].reduce((sum, name) => sum + Number(billForm.elements[name].value || 0), 0); totalOutput.querySelector('strong').textContent = money(amount); }
  billForm.addEventListener('input', updateBillTotal);
  billForm.addEventListener('submit', e => { e.preventDefault(); const f = new FormData(e.currentTarget); const values = ['consultation', 'room', 'medicine'].map(k => Number(f.get(k))); if (values.some(v => v < 0)) { toast('Bill amounts must be zero or greater.'); return; } data.bills.unshift({ id: `b${Date.now()}`, patient: String(f.get('patient')).trim(), date: dateISO(), consultation: values[0], room: values[1], medicine: values[2], total: values.reduce((sum, value) => sum + value, 0), paid: false }); save(); e.currentTarget.reset(); updateBillTotal(); renderAll(); toast('Bill created and marked unpaid.'); });
  $('#reset-button').addEventListener('click', () => { if (confirm('Reset all MediCare demo data to the original sample records?')) { data = initialData(); save(); renderAll(); showSection('dashboard'); toast('Demo data has been reset.'); } });
  window.addEventListener('popstate', () => showSection(location.hash.slice(1), false));
  window.addEventListener('hashchange', () => showSection(location.hash.slice(1), false));
  updateDate(); renderAll(); showSection(location.hash.slice(1), false);
})();
