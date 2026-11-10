const body = document.body;

// Mobile navigation
const menuToggle = document.querySelector('.menu-toggle');
const mobileNav = document.querySelector('.mobile-nav');
if (menuToggle && mobileNav) {
  menuToggle.addEventListener('click', () => {
    const open = mobileNav.classList.toggle('is-open');
    menuToggle.setAttribute('aria-expanded', String(open));
  });
  mobileNav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
    mobileNav.classList.remove('is-open');
    menuToggle.setAttribute('aria-expanded', 'false');
  }));
}

// Simple editorial reveal motion, disabled gracefully when IntersectionObserver is unavailable.
const revealItems = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver((entries, instance) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        instance.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealItems.forEach((item) => observer.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add('is-visible'));
}

// Menu category tabs
const menuTabs = document.querySelectorAll('.menu-tabs button');
const menuItems = document.querySelectorAll('.menu-item');
menuTabs.forEach((tab) => tab.addEventListener('click', () => {
  menuTabs.forEach((item) => item.classList.remove('active'));
  tab.classList.add('active');
  const category = tab.dataset.menu;
  menuItems.forEach((item) => {
    item.hidden = category !== 'all' && item.dataset.category !== category;
  });
}));

// Booking modal
const bookingModal = document.querySelector('#booking-modal');
const bookingForm = document.querySelector('#booking-form');
const formSuccess = document.querySelector('.form-success');
const openBookingButtons = document.querySelectorAll('.js-open-booking');
const closeBookingButtons = document.querySelectorAll('.js-close-booking');
const dateField = document.querySelector('input[type="date"]');
if (dateField) dateField.min = new Date().toISOString().split('T')[0];

function openBooking() {
  if (!bookingModal) return;
  bookingModal.hidden = false;
  body.classList.add('modal-open');
  setTimeout(() => bookingModal.querySelector('input')?.focus(), 40);
}
function closeBooking() {
  if (!bookingModal) return;
  bookingModal.hidden = true;
  body.classList.remove('modal-open');
}
openBookingButtons.forEach((button) => button.addEventListener('click', openBooking));
closeBookingButtons.forEach((button) => button.addEventListener('click', closeBooking));
bookingForm?.addEventListener('submit', (event) => {
  event.preventDefault();
  bookingForm.hidden = true;
  formSuccess.hidden = false;
});

// Gallery lightbox
const lightbox = document.querySelector('#lightbox');
const lightboxImage = document.querySelector('#lightbox-image');
const lightboxCaption = document.querySelector('#lightbox-caption');
const galleryItems = document.querySelectorAll('.gallery-item');
const closeLightboxButtons = document.querySelectorAll('.js-close-lightbox');
function openLightbox(item) {
  if (!lightbox || !lightboxImage) return;
  lightboxImage.src = item.dataset.image;
  lightboxImage.alt = item.querySelector('img')?.alt || '';
  lightboxCaption.textContent = item.dataset.caption || '';
  lightbox.hidden = false;
  body.classList.add('modal-open');
}
function closeLightbox() {
  if (!lightbox) return;
  lightbox.hidden = true;
  lightboxImage.src = '';
  body.classList.remove('modal-open');
}
galleryItems.forEach((item) => item.addEventListener('click', () => openLightbox(item)));
closeLightboxButtons.forEach((button) => button.addEventListener('click', closeLightbox));

document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape') return;
  if (bookingModal && !bookingModal.hidden) closeBooking();
  if (lightbox && !lightbox.hidden) closeLightbox();
});
