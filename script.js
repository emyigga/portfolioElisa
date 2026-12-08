let allCollections = [];
let currentAlbumImages = [];
let currentPhotoIndex = 0;

function getThumb(path) {
  if (!path) return '';
  return path.startsWith('uploads/') ? path.replace('uploads/', 'uploads/thumbs/') : path;
}

function getCategory(col) {
  return col.categoria || col.moto || '';
}

// Blocca tasto destro e trascinamento sulle immagini
document.addEventListener('contextmenu', (e) => {
  if (e.target.tagName === 'IMG') e.preventDefault();
});

document.addEventListener('dragstart', (e) => {
  if (e.target.tagName === 'IMG') e.preventDefault();
});

async function initPortfolio() {
  if (!document.getElementById('collections-grid')) return;

  try {
    const res = await fetch('foto.json');
    const data = await res.json();
    allCollections = data.collections || [];
    populateFilters();
    renderRecent();
    renderArchive();
  } catch (e) {
    console.error('Errore nel caricamento di foto.json:', e);
  }
}

function populateFilters() {
  const catSelect = document.getElementById('filter-categoria') || document.getElementById('filter-moto');
  const luogoSelect = document.getElementById('filter-luogo');
  if (!catSelect || !luogoSelect) return;

  const categorie = [...new Set(allCollections.map(getCategory).filter(Boolean))].sort();
  const luoghi = [...new Set(allCollections.map(c => c.luogo).filter(Boolean))].sort();

  categorie.forEach(cat => {
    const opt = document.createElement('option');
    opt.value = cat;
    opt.textContent = cat;
    catSelect.appendChild(opt);
  });

  luoghi.forEach(l => {
    const opt = document.createElement('option');
    opt.value = l;
    opt.textContent = l;
    luogoSelect.appendChild(opt);
  });

  catSelect.addEventListener('change', renderArchive);
  luogoSelect.addEventListener('change', renderArchive);
  document.getElementById('reset-filters')?.addEventListener('click', () => {
    catSelect.value = 'all';
    luogoSelect.value = 'all';
    renderArchive();
  });
}

function renderRecent() {
  const container = document.getElementById('recent-carousel');
  const recent = allCollections.slice(0, 4);
  document.getElementById('recent-counter').textContent = `${recent.length} ${recent.length === 1 ? 'raccolta' : 'raccolte'}`;

  container.innerHTML = recent.map((col, idx) => {
    const cover = col.images?.[0] || '';
    const count = col.images?.length || 0;
    const cat = getCategory(col);
    return `
      <article onclick="openAlbum(${idx})" class="snap-start shrink-0 w-[88%] sm:w-[75%] bg-zinc-950 border border-zinc-900 rounded-3xl overflow-hidden cursor-pointer group">
        <div class="relative aspect-[16/10] overflow-hidden bg-zinc-900">
          <img src="${getThumb(cover)}" onerror="this.onerror=null;this.src='${cover}'" alt="${col.title}" class="w-full h-full object-cover group-hover:scale-105 transition duration-500" loading="lazy" decoding="async" />
          <span class="absolute top-3 right-3 bg-black/75 backdrop-blur-md border border-zinc-700 text-white text-xs font-bold px-3 py-1 rounded-full">
            ${count} foto
          </span>
        </div>
        <div class="p-4 space-y-1.5">
          <h3 class="text-xl font-bold leading-tight">${col.title}</h3>
          <p class="text-xs text-zinc-400">${cat} &middot; ${col.luogo}</p>
          ${col.description ? `<p class="text-sm text-zinc-300 line-clamp-2 pt-1">${col.description}</p>` : ''}
        </div>
      </article>
    `;
  }).join('');
}

function renderArchive() {
  const catSelect = document.getElementById('filter-categoria') || document.getElementById('filter-moto');
  const luogoSelect = document.getElementById('filter-luogo');
  const selectedCat = catSelect.value;
  const selectedLuogo = luogoSelect.value;
  const resetBtn = document.getElementById('reset-filters');

  // Evidenzia il bordo del filtro quando è attivo
  catSelect.classList.toggle('border-purple-500', selectedCat !== 'all');
  luogoSelect.classList.toggle('border-purple-500', selectedLuogo !== 'all');

  const filtered = allCollections.filter(c => {
    const matchCat = selectedCat === 'all' || getCategory(c) === selectedCat;
    const matchLuogo = selectedLuogo === 'all' || c.luogo === selectedLuogo;
    return matchCat && matchLuogo;
  });

  const isFiltered = selectedCat !== 'all' || selectedLuogo !== 'all';
  resetBtn.classList.toggle('hidden', !isFiltered);

  let titleText = 'Tutte le raccolte';
  if (selectedCat !== 'all' && selectedLuogo !== 'all') titleText = `${selectedCat} · ${selectedLuogo}`;
  else if (selectedCat !== 'all') titleText = selectedCat;
  else if (selectedLuogo !== 'all') titleText = selectedLuogo;

  document.getElementById('archive-title').textContent = titleText;
  document.getElementById('archive-count').textContent = `${filtered.length} ${filtered.length === 1 ? 'raccolta' : 'raccolte'}`;

  const grid = document.getElementById('collections-grid');
  grid.innerHTML = filtered.map(col => {
    const realIndex = allCollections.indexOf(col);
    const cover = col.images?.[0] || '';
    const previews = (col.images || []).slice(1, 4);
    const count = col.images?.length || 0;
    const cat = getCategory(col);

    return `
      <article onclick="openAlbum(${realIndex})" class="bg-zinc-950 border border-zinc-800/90 hover:border-zinc-700 rounded-[28px] overflow-hidden cursor-pointer group transition">
        <div class="relative aspect-[16/10] bg-zinc-900 overflow-hidden">
          <img src="${getThumb(cover)}" onerror="this.onerror=null;this.src='${cover}'" alt="${col.title}" class="w-full h-full object-cover group-hover:scale-105 transition duration-500" loading="lazy" decoding="async" />
          <div class="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-transparent opacity-80"></div>
          <span class="absolute top-3.5 right-3.5 bg-[#811198] text-white text-xs font-bold px-3.5 py-1.5 rounded-full shadow-lg">
            Apri galleria &middot; ${count} foto
          </span>
        </div>

        <div class="p-5 space-y-4">
          <div>
            <div class="flex items-center justify-between gap-2">
              <h4 class="font-extrabold text-xl tracking-tight">${col.title}</h4>
            </div>
            <p class="text-xs text-zinc-400 mt-1">${cat} &middot; ${col.luogo}</p>
            ${col.description ? `<p class="text-sm text-zinc-300 mt-2 leading-relaxed">${col.description}</p>` : ''}
          </div>

          ${previews.length > 0 ? `
            <div class="grid grid-cols-3 gap-2 pt-1">
              ${previews.map((img, pIdx) => `
                <div onclick="openDirectPhoto(event, ${realIndex}, ${pIdx + 1})" class="aspect-square rounded-xl overflow-hidden bg-zinc-900 border border-zinc-800 hover:border-purple-500 transition">
                  <img src="${getThumb(img)}" onerror="this.onerror=null;this.src='${img}'" alt="" class="w-full h-full object-cover opacity-85 group-hover:opacity-100 transition" loading="lazy" decoding="async" />
                </div>
              `).join('')}
            </div>
          ` : ''}
        </div>
      </article>
    `;
  }).join('');
}

function openDirectPhoto(event, albumIndex, photoIndex) {
  event.stopPropagation();
  const col = allCollections[albumIndex];
  if (!col) return;
  currentAlbumImages = col.images || [];
  openLightbox(photoIndex);
}

function openAlbum(index) {
  const col = allCollections[index];
  if (!col) return;
  currentAlbumImages = col.images || [];
  const cat = getCategory(col);

  document.getElementById('album-title').textContent = col.title;
  document.getElementById('album-meta').textContent = `${cat} · ${col.luogo} · ${currentAlbumImages.length} foto`;
  document.getElementById('album-desc').textContent = col.description || '';

  const grid = document.getElementById('album-photos-grid');
  grid.innerHTML = currentAlbumImages.map((img, i) => `
    <div onclick="openLightbox(${i})" class="break-inside-avoid rounded-2xl overflow-hidden bg-zinc-900 border border-zinc-800 cursor-pointer group">
      <img src="${getThumb(img)}" onerror="this.onerror=null;this.src='${img}'" alt="${col.title} ${i + 1}" class="w-full h-auto object-cover group-hover:opacity-90 transition" loading="lazy" decoding="async" />
    </div>
  `).join('');

  const modal = document.getElementById('album-modal');
  modal.classList.remove('hidden');
  modal.classList.add('flex');
  document.body.style.overflow = 'hidden';
}

document.getElementById('close-album')?.addEventListener('click', () => {
  const modal = document.getElementById('album-modal');
  modal.classList.add('hidden');
  modal.classList.remove('flex');
  document.body.style.overflow = '';
});

function openLightbox(index) {
  currentPhotoIndex = index;
  updateLightbox();
  const lb = document.getElementById('lightbox');
  lb.classList.remove('hidden');
  lb.classList.add('flex');
}

function updateLightbox() {
  document.getElementById('lb-img').src = currentAlbumImages[currentPhotoIndex];
  document.getElementById('lb-counter').textContent = `${currentPhotoIndex + 1} / ${currentAlbumImages.length}`;

  if (currentAlbumImages.length > 1) {
    const nextIdx = (currentPhotoIndex + 1) % currentAlbumImages.length;
    const preloadNext = new Image();
    preloadNext.src = currentAlbumImages[nextIdx];
  }
}

function showPrevPhoto() {
  if (!currentAlbumImages.length) return;
  currentPhotoIndex = (currentPhotoIndex - 1 + currentAlbumImages.length) % currentAlbumImages.length;
  updateLightbox();
}

function showNextPhoto() {
  if (!currentAlbumImages.length) return;
  currentPhotoIndex = (currentPhotoIndex + 1) % currentAlbumImages.length;
  updateLightbox();
}

document.getElementById('prev-photo')?.addEventListener('click', (e) => {
  e.stopPropagation();
  showPrevPhoto();
});

document.getElementById('next-photo')?.addEventListener('click', (e) => {
  e.stopPropagation();
  showNextPhoto();
});

document.getElementById('close-lightbox')?.addEventListener('click', () => {
  const lb = document.getElementById('lightbox');
  lb.classList.add('hidden');
  lb.classList.remove('flex');
});

// Navigazione da tastiera (Frecce + Esc)
document.addEventListener('keydown', (e) => {
  const lb = document.getElementById('lightbox');
  const isLightboxOpen = lb && !lb.classList.contains('hidden');

  if (isLightboxOpen && e.key === 'ArrowLeft') {
    showPrevPhoto();
  } else if (isLightboxOpen && e.key === 'ArrowRight') {
    showNextPhoto();
  } else if (e.key === 'Escape') {
    lb?.classList.add('hidden');
    lb?.classList.remove('flex');
    document.getElementById('album-modal')?.classList.add('hidden');
    document.getElementById('album-modal')?.classList.remove('flex');
    document.body.style.overflow = '';
  }
});

// Scorrimento con swipe su smartphone nel Lightbox
let touchStartX = 0;
const lightboxEl = document.getElementById('lightbox');
lightboxEl?.addEventListener('touchstart', (e) => {
  touchStartX = e.changedTouches[0].screenX;
}, { passive: true });

lightboxEl?.addEventListener('touchend', (e) => {
  const diffX = e.changedTouches[0].screenX - touchStartX;
  if (Math.abs(diffX) > 45) {
    if (diffX > 0) showPrevPhoto();
    else showNextPhoto();
  }
}, { passive: true });

// Frecce e rotellina carosello Ultime sessioni
const recentCarousel = document.getElementById('recent-carousel');
document.getElementById('recent-prev')?.addEventListener('click', () => {
  recentCarousel?.scrollBy({ left: -350, behavior: 'smooth' });
});
document.getElementById('recent-next')?.addEventListener('click', () => {
  recentCarousel?.scrollBy({ left: 350, behavior: 'smooth' });
});
recentCarousel?.addEventListener('wheel', (e) => {
  if (e.deltaY !== 0) {
    e.preventDefault();
    recentCarousel.scrollLeft += e.deltaY;
  }
}, { passive: false });

// Pulsante Torna su
const backToTopBtn = document.getElementById('back-to-top');
window.addEventListener('scroll', () => {
  if (!backToTopBtn) return;
  const shouldShow = window.scrollY > 500;
  backToTopBtn.classList.toggle('hidden', !shouldShow);
  backToTopBtn.classList.toggle('flex', shouldShow);
}, { passive: true });

backToTopBtn?.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

initPortfolio();