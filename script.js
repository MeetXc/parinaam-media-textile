// Parinaam Media — Interactive Reels Portfolio & Black Agency Script

document.addEventListener('DOMContentLoaded', () => {
  // 1. Year
  const yearEl = document.getElementById('year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // 2. Mobile drawer
  const menuBtn = document.getElementById('menuBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');
  if (menuBtn && mobileDrawer) {
    menuBtn.addEventListener('click', () => {
      const open = mobileDrawer.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(open));
    });
    mobileDrawer.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => {
        mobileDrawer.classList.remove('open');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 3. Hero showreel sound toggle
  const heroVideo = document.getElementById('heroVideo');
  const heroSoundBtn = document.getElementById('heroSoundBtn');
  if (heroVideo && heroSoundBtn) {
    heroSoundBtn.addEventListener('click', () => {
      heroVideo.muted = !heroVideo.muted;
      heroSoundBtn.textContent = heroVideo.muted ? '🔇 Sound Off' : '🔊 Sound On';
      heroVideo.play().catch(() => {});
    });
  }

  // 4. Render 10–20 Working Vertical Reels from reels-data.js
  const allReels = Array.isArray(window.PARINAAM_REELS) ? window.PARINAAM_REELS : [];
  const reelsGrid = document.getElementById('reelsGrid');
  const reelFilters = document.getElementById('reelFilters');
  let activeList = [...allReels];
  let currentModalIdx = 0;

  const modal = document.getElementById('reelModal');
  const modalVideo = document.getElementById('modalVideo');
  const modalTitle = document.getElementById('modalTitle');
  const modalTag = document.getElementById('modalTag');
  const modalCounter = document.getElementById('modalCounter');
  const modalMuteBtn = document.getElementById('modalMuteBtn');
  const modalCloseBtn = document.getElementById('modalCloseBtn');
  const modalBackdrop = document.getElementById('modalBackdrop');
  const modalPrev = document.getElementById('modalPrev');
  const modalNext = document.getElementById('modalNext');
  const modalCta = document.getElementById('modalCta');

  const openModal = (index) => {
    if (!modal || !modalVideo || !activeList.length) return;
    currentModalIdx = (index + activeList.length) % activeList.length;
    const item = activeList[currentModalIdx];

    // Pause hero video while watching modal
    if (heroVideo) heroVideo.pause();

    modalTag.textContent = `${item.tag.toUpperCase()} · ${item.metric}`;
    modalTitle.textContent = item.title;
    modalCounter.textContent = `${currentModalIdx + 1} / ${activeList.length}`;
    modalVideo.src = item.src;
    modalVideo.muted = false;
    modalMuteBtn.textContent = '🔊 Sound On';
    modal.hidden = false;
    document.body.style.overflow = 'hidden';

    modalVideo.play().catch(() => {
      // Fallback if browser blocks unmuted play
      modalVideo.muted = true;
      modalMuteBtn.textContent = '🔇 Muted';
      modalVideo.play().catch(() => {});
    });
  };

  const closeModal = () => {
    if (!modal || !modalVideo) return;
    modalVideo.pause();
    modalVideo.removeAttribute('src');
    modalVideo.load();
    modal.hidden = true;
    document.body.style.overflow = '';
    if (heroVideo) heroVideo.play().catch(() => {});
  };

  const renderReels = (category = 'all') => {
    if (!reelsGrid) return;
    activeList = category === 'all'
      ? [...allReels]
      : allReels.filter((r) => r.category === category);

    reelsGrid.innerHTML = '';

    activeList.forEach((reel, idx) => {
      const posterSrc = reel.src.replace(/^reels\/(.+)\.mp4$/i, 'reels/posters/$1.jpg');
      const card = document.createElement('article');
      card.className = 'reel-card';
      card.innerHTML = `
        <img class="reel-poster" src="${posterSrc}" alt="${reel.title}" loading="lazy" />
        <div class="reel-top">
          <span class="reel-tag">${reel.tag}</span>
          <span class="reel-metric">${reel.metric}</span>
        </div>
        <div class="reel-play-icon" aria-hidden="true">▶</div>
        <div class="reel-footer">
          <h3>${reel.title}</h3>
        </div>
      `;

      // Only mount a hover preview <video> on desktop fine-pointer devices
      // so mobile browsers never allocate 14 simultaneous video decoders.
      let hoverVid = null;
      if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
        card.addEventListener('mouseenter', () => {
          if (!hoverVid) {
            hoverVid = document.createElement('video');
            hoverVid.src = reel.src;
            hoverVid.muted = true;
            hoverVid.loop = true;
            hoverVid.playsInline = true;
            card.insertBefore(hoverVid, card.querySelector('.reel-top'));
          }
          card.classList.add('playing');
          hoverVid.play().catch(() => {});
        });
        card.addEventListener('mouseleave', () => {
          card.classList.remove('playing');
          if (hoverVid) {
            hoverVid.pause();
            hoverVid.removeAttribute('src');
            hoverVid.load();
            hoverVid.remove();
            hoverVid = null;
          }
        });
      }
      card.addEventListener('click', () => openModal(idx));

      reelsGrid.appendChild(card);
    });
  };

  if (reelFilters) {
    reelFilters.addEventListener('click', (e) => {
      const btn = e.target.closest('.f-tab');
      if (!btn) return;
      reelFilters.querySelectorAll('.f-tab').forEach((b) => {
        b.classList.toggle('active', b === btn);
        b.setAttribute('aria-selected', String(b === btn));
      });
      renderReels(btn.dataset.cat);
    });
  }

  renderReels('all');

  if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeModal);
  if (modalBackdrop) modalBackdrop.addEventListener('click', closeModal);
  if (modalCta) modalCta.addEventListener('click', closeModal);
  if (modalPrev) modalPrev.addEventListener('click', () => openModal(currentModalIdx - 1));
  if (modalNext) modalNext.addEventListener('click', () => openModal(currentModalIdx + 1));
  if (modalMuteBtn && modalVideo) {
    modalMuteBtn.addEventListener('click', () => {
      modalVideo.muted = !modalVideo.muted;
      modalMuteBtn.textContent = modalVideo.muted ? '🔇 Muted' : '🔊 Sound On';
    });
  }

  document.addEventListener('keydown', (e) => {
    if (modal && !modal.hidden) {
      if (e.key === 'Escape') closeModal();
      if (e.key === 'ArrowLeft') openModal(currentModalIdx - 1);
      if (e.key === 'ArrowRight') openModal(currentModalIdx + 1);
    }
    if (photoModal && !photoModal.hidden) {
      if (e.key === 'Escape') closePhotoModal();
      if (e.key === 'ArrowLeft') showPhotoSlide(currentSlideIdx - 1);
      if (e.key === 'ArrowRight') showPhotoSlide(currentSlideIdx + 1);
    }
  });

  // 4b. Studio Shoot Image Catalog — Grouped Same-Design Sliding Cards + Lightbox
  const allDesigns = Array.isArray(window.PARINAAM_CATALOG) ? window.PARINAAM_CATALOG : [];
  const catalogGrid = document.getElementById('catalogGrid');
  const catalogFilters = document.getElementById('catalogFilters');
  let activeDesign = null;
  let currentSlideIdx = 0;

  const photoModal = document.getElementById('photoModal');
  const photoBackdrop = document.getElementById('photoBackdrop');
  const photoImg = document.getElementById('photoImg');
  const photoTag = document.getElementById('photoTag');
  const photoTitle = document.getElementById('photoTitle');
  const photoCounter = document.getElementById('photoCounter');
  const photoCloseBtn = document.getElementById('photoCloseBtn');
  const photoPrev = document.getElementById('photoPrev');
  const photoNext = document.getElementById('photoNext');
  const photoCta = document.getElementById('photoCta');

  const showPhotoSlide = (index) => {
    if (!photoModal || !photoImg || !activeDesign || !activeDesign.images.length) return;
    const imgs = activeDesign.images;
    currentSlideIdx = (index + imgs.length) % imgs.length;
    photoTag.textContent = `${activeDesign.tag.toUpperCase()} · ${activeDesign.detail}`;
    photoTitle.textContent = activeDesign.title;
    photoCounter.textContent = `${currentSlideIdx + 1} / ${imgs.length}`;
    photoImg.src = imgs[currentSlideIdx];
    photoImg.alt = `${activeDesign.title} — View ${currentSlideIdx + 1}`;
  };

  const openPhotoModal = (design, startIdx = 0) => {
    activeDesign = design;
    showPhotoSlide(startIdx);
    photoModal.hidden = false;
    document.body.style.overflow = 'hidden';
  };

  const closePhotoModal = () => {
    if (!photoModal) return;
    photoModal.hidden = true;
    document.body.style.overflow = '';
  };

  const renderCatalog = (category = 'all') => {
    if (!catalogGrid) return;
    const filtered = category === 'all'
      ? [...allDesigns]
      : allDesigns.filter((d) => d.category === category);

    catalogGrid.innerHTML = '';

    filtered.forEach((design) => {
      const imgs = design.images || [];
      if (!imgs.length) return;
      let slide = 0;

      const card = document.createElement('article');
      card.className = 'catalog-card';
      card.innerHTML = `
        <img src="${imgs[0]}" alt="${design.title}" loading="lazy" />
        <div class="reel-top">
          <span class="reel-tag">${design.tag}</span>
        </div>
        <span class="catalog-zoom">1 / ${imgs.length}</span>
        ${imgs.length > 1 ? `
          <button type="button" class="slide-arrow slide-prev" aria-label="Previous angle">‹</button>
          <button type="button" class="slide-arrow slide-next" aria-label="Next angle">›</button>
        ` : ''}
        <div class="catalog-caption">
          <span>${design.detail}</span>
          <h3>${design.title}</h3>
          ${imgs.length > 1 ? `<div class="slide-dots">${imgs.map((_, i) => `<button type="button" class="s-dot${i === 0 ? ' active' : ''}" data-i="${i}" aria-label="Slide ${i + 1}"></button>`).join('')}</div>` : ''}
        </div>
      `;

      const imgEl = card.querySelector('img');
      const countEl = card.querySelector('.catalog-zoom');
      const dots = card.querySelectorAll('.s-dot');

      const goToSlide = (nextIdx) => {
        slide = (nextIdx + imgs.length) % imgs.length;
        imgEl.src = imgs[slide];
        countEl.textContent = `${slide + 1} / ${imgs.length}`;
        dots.forEach((d, i) => d.classList.toggle('active', i === slide));
      };

      const prevBtn = card.querySelector('.slide-prev');
      const nextBtn = card.querySelector('.slide-next');
      if (prevBtn) {
        prevBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          goToSlide(slide - 1);
        });
      }
      if (nextBtn) {
        nextBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          goToSlide(slide + 1);
        });
      }
      dots.forEach((dot) => {
        dot.addEventListener('click', (e) => {
          e.stopPropagation();
          goToSlide(Number(dot.dataset.i));
        });
      });

      // Touch swipe support on mobile phones
      let startX = 0;
      let swiped = false;
      card.addEventListener('touchstart', (e) => {
        startX = e.touches[0].clientX;
        swiped = false;
      }, { passive: true });
      card.addEventListener('touchend', (e) => {
        const dx = e.changedTouches[0].clientX - startX;
        if (Math.abs(dx) > 36 && imgs.length > 1) {
          swiped = true;
          goToSlide(dx < 0 ? slide + 1 : slide - 1);
        }
      }, { passive: true });

      card.addEventListener('click', () => {
        if (swiped) { swiped = false; return; }
        openPhotoModal(design, slide);
      });

      catalogGrid.appendChild(card);
    });
  };

  if (catalogFilters) {
    catalogFilters.addEventListener('click', (e) => {
      const btn = e.target.closest('.f-tab');
      if (!btn) return;
      catalogFilters.querySelectorAll('.f-tab').forEach((b) => {
        b.classList.toggle('active', b === btn);
        b.setAttribute('aria-selected', String(b === btn));
      });
      renderCatalog(btn.dataset.cat);
    });
  }

  renderCatalog('all');

  if (photoCloseBtn) photoCloseBtn.addEventListener('click', closePhotoModal);
  if (photoBackdrop) photoBackdrop.addEventListener('click', closePhotoModal);
  if (photoCta) photoCta.addEventListener('click', closePhotoModal);
  if (photoPrev) photoPrev.addEventListener('click', () => showPhotoSlide(currentSlideIdx - 1));
  if (photoNext) photoNext.addEventListener('click', () => showPhotoSlide(currentSlideIdx + 1));

  // 5. Contact Form & Need Chips
  const needChips = document.getElementById('needChips');
  if (needChips) {
    needChips.addEventListener('click', (e) => {
      const chip = e.target.closest('.n-chip');
      if (!chip) return;
      needChips.querySelectorAll('.n-chip').forEach((c) => c.classList.remove('active'));
      chip.classList.add('active');
    });
  }

  // 5. Contact Form -> Google Sheet Webhook + WhatsApp Brief
  const GOOGLE_SHEET_WEBHOOK_URL = 'https://script.google.com/macros/s/AKfycbyIK7JPRX6aEuZ9tGu_mVrDPm3ylSxWkS1Z7uTJ5wUE52CNJD5XowFHhMS9JA5ZtRs-/exec';

  const contactForm = document.getElementById('contactForm');
  const formDone = document.getElementById('formDone');
  const doneMsg = document.getElementById('doneMsg');
  const waSendBtn = document.getElementById('waSendBtn');
  const copyBtn = document.getElementById('copyBtn');
  const resetBtn = document.getElementById('resetBtn');
  const submitBtn = contactForm ? contactForm.querySelector('button[type="submit"]') : null;
  let dmText = '';

  if (contactForm && formDone) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const fName = document.getElementById('fName');
      const fBrand = document.getElementById('fBrand');
      const fPhone = document.getElementById('fPhone');
      const fType = document.getElementById('fType');

      let ok = true;
      [fName, fBrand, fPhone].forEach((inp) => {
        const empty = !inp.value.trim();
        inp.classList.toggle('err', empty);
        if (empty) ok = false;
      });
      if (!ok) return;

      const rawPhone = fPhone.value.trim();
      const payload = {
        name: fName.value.trim(),
        brand: fBrand.value.trim(),
        phone: rawPhone.startsWith('+') ? `'${rawPhone}` : rawPhone,
        businessType: fType.value.trim() || 'Textile Brand',
        service: needChips?.querySelector('.n-chip.active')?.dataset.val || 'AI Shoots & Reels',
      };

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Saving Enquiry...';
      }

      if (GOOGLE_SHEET_WEBHOOK_URL) {
        try {
          await fetch(GOOGLE_SHEET_WEBHOOK_URL, {
            method: 'POST',
            mode: 'no-cors',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' },
            body: JSON.stringify(payload),
          });
        } catch (err) {
          console.error('Sheet submit error:', err);
        }
      }

      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Send Inquiry & Get Free AI Demo →';
      }

      dmText =
        `Hi Parinaam Media! I'm ${payload.name} from ${payload.brand} (${payload.businessType}). ` +
        `Interested in: ${payload.service}. WhatsApp: ${rawPhone}.`;

      doneMsg.textContent =
        `Thanks ${payload.name}! Your enquiry for ${payload.brand} has been saved. You can also message us directly on WhatsApp (+91 93279 81706) for a faster reply.`;

      if (waSendBtn) {
        waSendBtn.href = `https://wa.me/919327981706?text=${encodeURIComponent(dmText)}`;
      }

      contactForm.hidden = true;
      formDone.hidden = false;
    });

    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(dmText);
          copyBtn.textContent = 'Brief Copied ✓';
          setTimeout(() => { copyBtn.textContent = 'Copy Brief'; }, 2400);
        } catch {
          copyBtn.textContent = 'Ready to send';
        }
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        formDone.hidden = true;
        contactForm.hidden = false;
      });
    }
  }
});
