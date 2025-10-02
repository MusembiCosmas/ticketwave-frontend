// js/main.js

function getEvents() {
  return JSON.parse(localStorage.getItem('ticketwave_events') || '[]');
}

function saveEvents(events) {
  localStorage.setItem('ticketwave_events', JSON.stringify(events));
}

function getEventById(id) {
  return getEvents().find(e => e.id === Number(id));
}

function getQueryParam(name) {
  const params = new URLSearchParams(window.location.search);
  return params.get(name);
}

// ---------- index rendering ----------
function renderEventsList() {
  const container = document.getElementById('events-list');
  if (!container) return;
  const events = getEvents();
  container.innerHTML = events.map(ev => `
    <div class="card">
      <h3>${ev.title}</h3>
      <p class="meta">${ev.date} • ${ev.time}</p>
      <p>${ev.description}</p>
      <p class="price">KSh ${ev.price} • <strong>${ev.available} seats left</strong></p>
      <div class="card-actions">
        <a class="btn" href="event.html?id=${ev.id}">View</a>
        <a class="btn outline" href="checkout.html?id=${ev.id}">Buy Ticket</a>
      </div>
    </div>
  `).join('');
}

// ---------- event page ----------
function renderEventDetail() {
  const id = getQueryParam('id');
  const container = document.getElementById('event-detail');
  if (!container) return;
  const ev = getEventById(id);
  if (!ev) {
    container.innerHTML = '<p>Event not found.</p>';
    return;
  }
  container.innerHTML = `
    <h2>${ev.title}</h2>
    <p class="meta">${ev.date} • ${ev.time}</p>
    <p>${ev.description}</p>
    <p class="price">KSh ${ev.price} • <strong>${ev.available} seats left</strong></p>
    <a class="btn" href="checkout.html?id=${ev.id}">Buy Tickets</a>
  `;
}

// ---------- checkout ----------
function renderCheckoutForm() {
  const id = getQueryParam('id');
  const container = document.getElementById('checkout-section');
  if (!container) return;
  const ev = getEventById(id);
  if (!ev) {
    container.innerHTML = '<p>Event not found.</p>';
    return;
  }

  container.innerHTML = `
    <h2>Checkout — ${ev.title}</h2>
    <p class="meta">${ev.date} • ${ev.time}</p>
    <p class="price">KSh ${ev.price} • <strong>${ev.available} seats left</strong></p>

    <form id="checkout-form">
      <label>
        Full name
        <input name="name" required />
      </label>
      <label>
        Email
        <input name="email" type="email" required />
      </label>
      <label>
        Quantity
        <input name="qty" type="number" min="1" max="${ev.available}" value="1" required />
      </label>

      <p>Payment method (demo):</p>
      <label><input type="radio" name="pay" value="mpesa" checked /> M-Pesa (demo)</label>
      <label><input type="radio" name="pay" value="card" /> Card (demo)</label>

      <div style="margin-top:12px;">
        <button class="btn" type="submit">Pay KSh <span id="total-cost">${ev.price}</span></button>
      </div>
      <div id="checkout-message" role="status" aria-live="polite"></div>
    </form>
  `;

  // update total when qty changes
  const form = document.getElementById('checkout-form');
  const qtyInput = form.querySelector('input[name="qty"]');
  const totalSpan = document.getElementById('total-cost');
  qtyInput.addEventListener('input', () => {
    const q = Math.max(1, Number(qtyInput.value || 1));
    totalSpan.textContent = ev.price * q;
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    handleCheckoutSubmit(ev.id, new FormData(form));
  });
}

function handleCheckoutSubmit(eventId, formData) {
  const events = getEvents();
  const evIndex = events.findIndex(x => x.id === Number(eventId));
  if (evIndex === -1) return alert('Event not found');

  const ev = events[evIndex];
  const qty = Number(formData.get('qty'));
  if (qty > ev.available) {
    const msg = document.getElementById('checkout-message');
    msg.textContent = `Only ${ev.available} seats available. Choose fewer tickets.`;
    return;
  }

  // simulate payment step (always success in this demo)
  const booking = {
    id: 'bk_' + Date.now(),
    eventId: ev.id,
    name: formData.get('name'),
    email: formData.get('email'),
    qty,
    total: ev.price * qty,
    date: new Date().toISOString()
  };

  // reduce availability and save
  events[evIndex].available = ev.available - qty;
  saveEvents(events);

  // save booking list
  const bookings = JSON.parse(localStorage.getItem('ticketwave_bookings') || '[]');
  bookings.push(booking);
  localStorage.setItem('ticketwave_bookings', JSON.stringify(bookings));

  // redirect to success with booking id
  window.location.href = `success.html?booking=${booking.id}`;
}

// ---------- success page ----------
function renderSuccess() {
  const id = getQueryParam('booking');
  const container = document.getElementById('success-section');
  if (!container) return;
  const bookings = JSON.parse(localStorage.getItem('ticketwave_bookings') || '[]');
  const booking = bookings.find(b => b.id === id);
  if (!booking) {
    container.innerHTML = '<p>Booking not found.</p>';
    return;
  }
  const ev = getEventById(booking.eventId);
  container.innerHTML = `
    <h2>Booking Confirmed</h2>
    <p>Thank you, <strong>${booking.name}</strong>.</p>
    <p>Your booking for <strong>${ev ? ev.title : 'the event'}</strong> is confirmed.</p>
    <ul>
      <li>Booking id: <strong>${booking.id}</strong></li>
      <li>Tickets: ${booking.qty}</li>
      <li>Total paid: KSh ${booking.total}</li>
    </ul>
    <p>An email receipt (demo) was "sent" to <strong>${booking.email}</strong>.</p>
    <a class="btn" href="index.html">Back to events</a>
  `;
}
