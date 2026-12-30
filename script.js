const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) entry.target.classList.add('visible');
  });
}, { threshold: 0.08 });

document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

const box = document.getElementById('lightbox');
const img = document.getElementById('lightbox-img');
const title = document.getElementById('lightbox-title');

function openLightbox(src, label = '') {
  img.src = src.startsWith('assets/') ? src : 'assets/' + src;
  title.textContent = label;
  box.classList.add('open');
  box.setAttribute('aria-hidden', 'false');
}

document.querySelectorAll('[data-lightbox]').forEach(el => {
  el.addEventListener('click', () => openLightbox(el.dataset.lightbox, el.dataset.title || ''));
});

function closeLightbox() {
  box.classList.remove('open');
  box.setAttribute('aria-hidden', 'true');
  img.src = '';
}

document.querySelector('.close').addEventListener('click', closeLightbox);
box.addEventListener('click', e => { if (e.target === box) closeLightbox(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeLightbox(); });

// Lightweight touch-friendly carousels for multi-image projects.
document.querySelectorAll('[data-carousel]').forEach(carousel => {
  const images = carousel.dataset.images.split(',').map(s => s.trim());
  const imageButton = carousel.querySelector('.carousel-image');
  const image = imageButton.querySelector('img');
  const prev = carousel.querySelector('.carousel-prev');
  const next = carousel.querySelector('.carousel-next');
  const dots = carousel.querySelector('.carousel-dots');
  let index = 0;
  let touchStartX = null;

  images.forEach((src, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'carousel-dot' + (i === 0 ? ' active' : '');
    dot.setAttribute('aria-label', `Show visual ${i + 1}`);
    dot.addEventListener('click', e => {
      e.stopPropagation();
      setSlide(i);
    });
    dots.appendChild(dot);
  });

  function setSlide(nextIndex) {
    index = (nextIndex + images.length) % images.length;
    const src = images[index];
    image.src = src;
    image.alt = `${carousel.dataset.title} visual ${index + 1}`;
    imageButton.dataset.lightbox = src;
    imageButton.dataset.title = `${carousel.dataset.title} — ${index + 1}`;
    dots.querySelectorAll('.carousel-dot').forEach((dot, i) => dot.classList.toggle('active', i === index));
  }

  prev.addEventListener('click', e => { e.stopPropagation(); setSlide(index - 1); });
  next.addEventListener('click', e => { e.stopPropagation(); setSlide(index + 1); });

  imageButton.addEventListener('click', e => {
    e.preventDefault();
    openLightbox(imageButton.dataset.lightbox, imageButton.dataset.title || '');
  });

  carousel.addEventListener('touchstart', e => {
    touchStartX = e.changedTouches[0].clientX;
  }, { passive: true });

  carousel.addEventListener('touchend', e => {
    if (touchStartX === null) return;
    const delta = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(delta) > 45) setSlide(index + (delta < 0 ? 1 : -1));
    touchStartX = null;
  }, { passive: true });
});
