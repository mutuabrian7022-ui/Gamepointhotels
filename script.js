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
const menuItems = document.querySelectorAll('.menu-item, .menu-group-label');
menuTabs.forEach((tab) => tab.addEventListener('click', () => {
  menuTabs.forEach((item) => {
    item.classList.remove('active');
    item.setAttribute('aria-selected', 'false');
  });
  tab.classList.add('active');
  tab.setAttribute('aria-selected', 'true');
  const category = tab.dataset.menu;
  menuItems.forEach((item) => {
    item.hidden = category !== 'all' && item.dataset.category !== category;
  });
}));

// Original menu category slider
const menuCarousel = document.querySelector('[data-menu-carousel]');
const menuTrack = document.querySelector('[data-menu-track]');
const menuPrev = document.querySelector('[data-menu-prev]');
const menuNext = document.querySelector('[data-menu-next]');
const menuCurrent = document.querySelector('[data-menu-current]');
const menuImage = document.querySelector('[data-menu-image]');
const menuImageElement = menuImage?.querySelector('img');
const menuCategories = ['drinks', 'main', 'bar'];
let menuSlideIndex = 0;
let menuTouchStart = 0;
let menuTimer;
function updateMenuSlide() {
  if (!menuTrack) return;
  menuTrack.style.transform = `translateX(-${menuSlideIndex * 100}%)`;
  const slides = menuTrack.querySelectorAll('.menu-slide');
  slides.forEach((slide, index) => {
    slide.setAttribute('aria-hidden', String(index !== menuSlideIndex));
  });
  const activeSlide = slides[menuSlideIndex];
  if (activeSlide) menuTrack.style.height = `${activeSlide.scrollHeight}px`;
  const activeCategory = menuCategories[menuSlideIndex];
  const nextImage = menuImage?.dataset[`menuImage${activeCategory[0].toUpperCase()}${activeCategory.slice(1)}`];
  if (menuImage && menuImageElement && nextImage && menuImageElement.getAttribute('src') !== nextImage) {
    menuImage.classList.add('is-changing');
    window.setTimeout(() => {
      menuImageElement.src = nextImage;
      menuImageElement.alt = activeCategory === 'drinks'
        ? 'Assorted soft drinks at Gamepoint Hotels'
        : activeCategory === 'main' ? 'A plated chicken meal at Gamepoint Hotels' : 'Bar bottles at Gamepoint Hotels';
      menuImage.classList.remove('is-changing');
    }, 180);
  }
  if (menuCurrent) menuCurrent.textContent = String(menuSlideIndex + 1).padStart(2, '0');
}
function moveMenuSlide(direction) {
  menuSlideIndex = (menuSlideIndex + direction + menuCategories.length) % menuCategories.length;
  updateMenuSlide();
}
function startMenuAutoplay() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  window.clearInterval(menuTimer);
  menuTimer = window.setInterval(() => moveMenuSlide(1), 5000);
}
function pauseMenuAutoplay() { window.clearInterval(menuTimer); }
if (menuCarousel && menuTrack) {
  const groupedNodes = menuCategories.map((category) => {
    const slide = document.createElement('div');
    slide.className = 'menu-slide';
    slide.dataset.menuSlide = category;
    [...menuTrack.children].filter((node) => node.dataset.category === category).forEach((node) => slide.append(node));
    return slide;
  });
  menuTrack.replaceChildren(...groupedNodes);
  menuTrack.classList.add('is-ready');
  menuPrev?.addEventListener('click', () => moveMenuSlide(-1));
  menuNext?.addEventListener('click', () => moveMenuSlide(1));
  menuCarousel.addEventListener('mouseenter', pauseMenuAutoplay);
  menuCarousel.addEventListener('mouseleave', startMenuAutoplay);
  menuCarousel.addEventListener('focusin', pauseMenuAutoplay);
  menuCarousel.addEventListener('focusout', startMenuAutoplay);
  menuCarousel.addEventListener('touchstart', (event) => { pauseMenuAutoplay(); menuTouchStart = event.changedTouches[0].clientX; }, { passive: true });
  menuCarousel.addEventListener('touchend', (event) => {
    const distance = event.changedTouches[0].clientX - menuTouchStart;
    if (Math.abs(distance) > 40) moveMenuSlide(distance < 0 ? 1 : -1);
    startMenuAutoplay();
  }, { passive: true });
  updateMenuSlide();
  startMenuAutoplay();
}

// Booking modal
const bookingModal = document.querySelector('#booking-modal');
const bookingForm = document.querySelector('#booking-form');
const openBookingButtons = document.querySelectorAll('.js-open-booking');
const closeBookingButtons = document.querySelectorAll('.js-close-booking');
const dateField = bookingForm?.querySelector('input[type="date"]');
if (dateField) {
  const now = new Date();
  dateField.min = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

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
  if (!bookingForm.reportValidity()) return;
  const data = new FormData(bookingForm);
  const message = [
    'Hello Gamepoint Hotels, I would like to request a table reservation.',
    `Name: ${data.get('name').trim()}`,
    `Date: ${data.get('date')}`,
    `Time: ${data.get('time')}`,
    `Guests: ${data.get('guests')}`,
    `Occasion: ${data.get('occasion')}`,
    'Please let me know if this reservation is available. Thank you.'
  ].join('\n');
  window.location.assign(`https://wa.me/254184296556?text=${encodeURIComponent(message)}`);
});

// Ordered gallery carousel + lightbox
const galleryCarousel = document.querySelector('[data-gallery-carousel]');
const galleryTrack = document.querySelector('[data-gallery-track]');
const galleryPrev = document.querySelector('[data-gallery-prev]');
const galleryNext = document.querySelector('[data-gallery-next]');
const galleryCurrent = document.querySelector('[data-gallery-current]');
const lightbox = document.querySelector('#lightbox');
const lightboxImage = document.querySelector('#lightbox-image');
const lightboxCaption = document.querySelector('#lightbox-caption');
const galleryItems = document.querySelectorAll('.gallery-item');
const closeLightboxButtons = document.querySelectorAll('.js-close-lightbox');
let galleryIndex = 0;
let galleryTimer;
let galleryPointerStart = 0;
let galleryPointerDelta = 0;
let galleryDragDistance = 0;
let galleryIsDragging = false;
function galleryStep() {
  if (!galleryItems[0] || !galleryTrack) return 0;
  const gap = parseFloat(window.getComputedStyle(galleryTrack).columnGap || window.getComputedStyle(galleryTrack).gap || '0');
  return galleryItems[0].getBoundingClientRect().width + gap;
}
function updateGalleryProgress() {
  if (galleryCurrent) galleryCurrent.textContent = String(galleryIndex + 1).padStart(2, '0');
}
function moveGallery(direction) {
  if (!galleryTrack || !galleryItems.length) return;
  galleryIndex = Math.max(0, Math.min(galleryItems.length - 1, galleryIndex + direction));
  galleryTrack.scrollTo({ left: galleryIndex * galleryStep(), behavior: 'smooth' });
  updateGalleryProgress();
}
function startGalleryAutoplay() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  window.clearInterval(galleryTimer);
  galleryTimer = window.setInterval(() => {
    const nextIndex = galleryIndex >= galleryItems.length - 1 ? 0 : galleryIndex + 1;
    galleryIndex = nextIndex;
    galleryTrack?.scrollTo({ left: nextIndex * galleryStep(), behavior: 'smooth' });
    updateGalleryProgress();
  }, 3600);
}
function pauseGalleryAutoplay() { window.clearInterval(galleryTimer); }
galleryPrev?.addEventListener('click', () => moveGallery(-1));
galleryNext?.addEventListener('click', () => moveGallery(1));
galleryCarousel?.addEventListener('mouseenter', pauseGalleryAutoplay);
galleryCarousel?.addEventListener('mouseleave', startGalleryAutoplay);
galleryCarousel?.addEventListener('focusin', pauseGalleryAutoplay);
galleryCarousel?.addEventListener('focusout', startGalleryAutoplay);
galleryTrack?.addEventListener('pointerdown', (event) => {
  if (event.pointerType === 'touch') return;
  galleryIsDragging = true;
  galleryPointerStart = event.clientX;
  galleryPointerDelta = 0;
  galleryDragDistance = 0;
  galleryTrack.classList.add('is-dragging');
  pauseGalleryAutoplay();
  galleryTrack.setPointerCapture?.(event.pointerId);
});
galleryTrack?.addEventListener('pointermove', (event) => {
  if (event.pointerType === 'touch' || !galleryIsDragging) return;
  galleryPointerDelta = event.clientX - galleryPointerStart;
  galleryDragDistance += galleryPointerDelta;
  galleryTrack.scrollLeft -= galleryPointerDelta;
  galleryPointerStart = event.clientX;
});
galleryTrack?.addEventListener('pointerup', () => {
  if (!galleryIsDragging) return;
  galleryIsDragging = false;
  galleryTrack.classList.remove('is-dragging');
  if (Math.abs(galleryDragDistance) > 35) moveGallery(galleryDragDistance < 0 ? 1 : -1);
  else galleryTrack.scrollTo({ left: galleryIndex * galleryStep(), behavior: 'smooth' });
  startGalleryAutoplay();
});
galleryTrack?.addEventListener('pointercancel', () => {
  if (!galleryIsDragging) return;
  galleryIsDragging = false;
  galleryTrack.classList.remove('is-dragging');
  startGalleryAutoplay();
});
galleryTrack?.addEventListener('touchstart', pauseGalleryAutoplay, { passive: true });
galleryTrack?.addEventListener('touchend', () => {
  if (!galleryStep()) return;
  galleryIndex = Math.max(0, Math.min(galleryItems.length - 1, Math.round(galleryTrack.scrollLeft / galleryStep())));
  galleryTrack.scrollTo({ left: galleryIndex * galleryStep(), behavior: 'smooth' });
  updateGalleryProgress();
  startGalleryAutoplay();
}, { passive: true });
galleryTrack?.addEventListener('scroll', () => {
  if (galleryIsDragging || !galleryStep()) return;
  galleryIndex = Math.max(0, Math.min(galleryItems.length - 1, Math.round(galleryTrack.scrollLeft / galleryStep())));
  updateGalleryProgress();
}, { passive: true });
updateGalleryProgress();
startGalleryAutoplay();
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
