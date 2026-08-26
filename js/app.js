/**
 * Voyage Gourmet - Asosiy Ilova Mantiqi (App Engine)
 * 5 Soniyalik Pop-up mexanizmi, Tungi Rejim (Dark Mode), Fable formati, Qidiruv & Savat
 */

// Ilova holati (State)
const AppState = {
  currentCategory: 'all',
  activeTag: 'all',
  searchQuery: '',
  sortBy: 'popular',
  favorites: JSON.parse(localStorage.getItem('voyage_favorites') || '[]'),
  soundEnabled: true,
  isDarkTheme: localStorage.getItem('voyage_theme') === 'dark',
  toastTimeout: null
};

// =========================================================================
// 1. TUNGI REJIM (DARK MODE) BOSHQARUVI
// =========================================================================
function initTheme() {
  if (AppState.isDarkTheme) {
    document.documentElement.classList.add('dark-theme');
  } else {
    document.documentElement.classList.remove('dark-theme');
  }
  updateThemeIcon();
}

function toggleTheme() {
  AppState.isDarkTheme = !AppState.isDarkTheme;
  if (AppState.isDarkTheme) {
    document.documentElement.classList.add('dark-theme');
    localStorage.setItem('voyage_theme', 'dark');
  } else {
    document.documentElement.classList.remove('dark-theme');
    localStorage.setItem('voyage_theme', 'light');
  }
  updateThemeIcon();
}

function updateThemeIcon() {
  const iconContainer = document.getElementById('theme-icon-slot');
  if (!iconContainer) return;
  if (AppState.isDarkTheme) {
    iconContainer.innerHTML = '<i data-lucide="sun" class="w-5 h-5 text-amber-400"></i>';
  } else {
    iconContainer.innerHTML = '<i data-lucide="moon" class="w-5 h-5 text-violet-700"></i>';
  }
  if (window.lucide) window.lucide.createIcons();
}

// =========================================================================
// 2. WEB AUDIO API - Mayin va yoqimli "Chime" sado effekti (Self-contained)
// =========================================================================
function playSoftChime() {
  if (!AppState.soundEnabled) return;
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();
    
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    // Pentatonik ohang (C6 -> G6)
    osc.frequency.setValueAtTime(1046.5, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1567.98, ctx.currentTime + 0.14);

    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.5);
  } catch (e) {
    // Audio xatosiz o'tadi
  }
}

// =========================================================================
// 3. 5 SONIYALIK FOYDALI XUSUSIYATLAR VA MOTIVATSIYA POP-UP OYNASI
// =========================================================================
function showBenefitPopup(product) {
  const container = document.getElementById('benefit-toast-container');
  if (!container) return;

  // Oldingi ochiq toast bo'lsa darhol tozalash
  if (AppState.toastTimeout) {
    clearTimeout(AppState.toastTimeout);
  }

  // Pop-up HTMLi (Fable Storybook Style)
  container.innerHTML = `
    <div id="active-benefit-toast" class="benefit-toast popup-enter">
      <!-- Yopish (✕) tugmasi -->
      <button class="toast-close-btn" onclick="closeBenefitPopup()" title="Yopish (✕)">
        ✕
      </button>

      <div class="flex items-start gap-4 pr-6">
        <!-- Mahsulot rasmi & Origin -->
        <div class="relative flex-shrink-0">
          <img src="${product.image}" alt="${product.name}" class="w-16 h-16 rounded-2xl object-cover border-2 border-violet-400/60 shadow-lg">
          <span class="absolute -bottom-1 -right-1 bg-emerald-500 text-white text-[10px] p-1 rounded-full flex items-center justify-center shadow-sm font-bold">
            ✓
          </span>
        </div>

        <!-- Matnlar & Motivatsiya -->
        <div class="flex-1 min-w-0">
          <div class="flex items-center gap-2 mb-1 flex-wrap">
            <span class="text-[11px] font-bold text-violet-700 dark:text-violet-300 bg-violet-100/90 dark:bg-violet-900/60 px-2.5 py-0.5 rounded-full">
              ${product.origin}
            </span>
            <span class="text-[11px] font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-100/90 dark:bg-emerald-900/60 px-2.5 py-0.5 rounded-full">
              Savatga qo'shildi ✨
            </span>
          </div>

          <h4 class="font-extrabold text-base leading-snug truncate">${product.name}</h4>
          
          <!-- Foydali xususiyati (5 soniya turadi) -->
          <p class="text-xs mt-1.5 font-medium leading-relaxed opacity-90">
            <strong class="text-violet-700 dark:text-violet-300 font-bold">🌿 Foydali xususiyati:</strong> ${product.benefits}
          </p>

          <!-- Ilhomlantiruvchi Fable motivatsiyasi -->
          <div class="mt-2.5 bg-amber-500/10 border border-amber-500/20 p-2.5 rounded-xl text-[12px] italic flex items-center gap-2 font-serif-fable text-amber-800 dark:text-amber-300">
            <span class="text-amber-500 text-sm">✨</span>
            <span>"${product.motivation}"</span>
          </div>
        </div>
      </div>

      <!-- 5 Soniyalik Progress Bar -->
      <div class="toast-progress-track">
        <div class="toast-progress-fill popup-progress-bar"></div>
      </div>
    </div>
  `;

  // 5 soniyadan keyin avtomatik yopilish (5000ms)
  AppState.toastTimeout = setTimeout(() => {
    closeBenefitPopup();
  }, 5000);
}

function closeBenefitPopup() {
  const toast = document.getElementById('active-benefit-toast');
  if (toast) {
    toast.classList.remove('popup-enter');
    toast.classList.add('popup-leave');
    setTimeout(() => {
      const container = document.getElementById('benefit-toast-container');
      if (container) container.innerHTML = '';
    }, 320);
  }
  if (AppState.toastTimeout) {
    clearTimeout(AppState.toastTimeout);
    AppState.toastTimeout = null;
  }
}

// =========================================================================
// 4. SAVATGA QO'SHISH HODISASI
// =========================================================================
function handleAddToCart(productId, event) {
  if (event) event.stopPropagation();
  const product = PRODUCTS.find(p => p.id === productId);
  if (!product) return;

  // Savatga qo'shish
  cartManager.addItem(product, 1);

  // Audio va 5 soniyalik Pop-up
  playSoftChime();
  showBenefitPopup(product);
}

// =========================================================================
// 5. SEVIMLILAR (WISHLIST)
// =========================================================================
function toggleFavorite(productId, event) {
  if (event) event.stopPropagation();
  const idx = AppState.favorites.indexOf(productId);
  if (idx > -1) {
    AppState.favorites.splice(idx, 1);
  } else {
    AppState.favorites.push(productId);
  }
  localStorage.setItem('voyage_favorites', JSON.stringify(AppState.favorites));
  renderAllCategories();
  renderFavoritesCount();
}

function renderFavoritesCount() {
  const badge = document.getElementById('favorites-badge');
  if (badge) {
    badge.textContent = AppState.favorites.length;
    badge.style.display = AppState.favorites.length > 0 ? 'flex' : 'none';
  }
}

// =========================================================================
// 6. MAHSULOT KO'RISH MODALI (DETAIL MODAL)
// =========================================================================
function openProductModal(productId) {
  const product = PRODUCTS.find(p => p.id === productId);
  if (!product) return;

  const modal = document.getElementById('product-modal');
  const container = document.getElementById('product-modal-container');
  if (!modal || !container) return;

  const isFav = AppState.favorites.includes(product.id);

  container.innerHTML = `
    <div class="p-6 md:p-8">
      <!-- Yuqori qism: Sarlavha & Yopish -->
      <div class="flex items-center justify-between pb-4 border-b border-violet-100 dark:border-violet-900/50">
        <div class="flex items-center gap-2">
          <span class="px-3 py-1 bg-violet-100 dark:bg-violet-900/60 text-violet-800 dark:text-violet-300 font-bold text-xs rounded-full">
            ${product.origin}
          </span>
          <span class="px-3 py-1 bg-amber-100 dark:bg-amber-900/60 text-amber-800 dark:text-amber-300 font-bold text-xs rounded-full">
            ★ ${product.rating} (${product.reviewsCount} baho)
          </span>
        </div>
        <button onclick="closeProductModal()" class="w-9 h-9 rounded-full bg-slate-100 dark:bg-violet-900/50 text-slate-600 dark:text-slate-300 hover:bg-violet-100 dark:hover:bg-violet-800 flex items-center justify-center transition-colors font-bold">
          ✕
        </button>
      </div>

      <!-- Asosiy Tarkib -->
      <div class="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6 items-center">
        <!-- Chap: Rasm -->
        <div class="relative rounded-2xl overflow-hidden border border-violet-100 dark:border-violet-900/50 shadow-md h-64 md:h-72">
          <img src="${product.image}" alt="${product.name}" class="w-full h-full object-cover">
          <span class="tag-badge">${product.badge}</span>
        </div>

        <!-- O'ng: Ma'lumotlar -->
        <div class="flex flex-col justify-between h-full">
          <div>
            <h3 class="text-2xl font-black font-serif-fable">${product.name}</h3>
            <p class="text-violet-600 dark:text-violet-400 font-bold text-xl mt-1">${cartManager.formatPrice(product.price)} <span class="text-sm font-normal opacity-70">/ ${product.unit}</span></p>
            <p class="opacity-80 text-sm mt-3 leading-relaxed">${product.shortDesc}</p>
          </div>

          <!-- Ozuqaviy qiymati (KBJU jadvali) -->
          <div class="mt-4 bg-violet-50/70 dark:bg-violet-950/40 p-3.5 rounded-2xl border border-violet-100 dark:border-violet-900/40">
            <h5 class="text-xs font-bold text-violet-800 dark:text-violet-300 mb-2">100g dagi ozuqaviy qiymati (KBJU):</h5>
            <div class="grid grid-cols-4 gap-2 text-center text-xs">
              <div class="bg-white dark:bg-violet-900/30 p-1.5 rounded-xl border border-violet-100 dark:border-violet-800/40">
                <span class="block opacity-60 text-[10px]">Kaloriya</span>
                <strong class="font-bold">${product.nutrition.cal}</strong>
              </div>
              <div class="bg-white dark:bg-violet-900/30 p-1.5 rounded-xl border border-violet-100 dark:border-violet-800/40">
                <span class="block opacity-60 text-[10px]">Oqsil</span>
                <strong class="text-violet-600 dark:text-violet-400 font-bold">${product.nutrition.protein}</strong>
              </div>
              <div class="bg-white dark:bg-violet-900/30 p-1.5 rounded-xl border border-violet-100 dark:border-violet-800/40">
                <span class="block opacity-60 text-[10px]">Yog'</span>
                <strong class="text-amber-600 dark:text-amber-400 font-bold">${product.nutrition.fat}</strong>
              </div>
              <div class="bg-white dark:bg-violet-900/30 p-1.5 rounded-xl border border-violet-100 dark:border-violet-800/40">
                <span class="block opacity-60 text-[10px]">Uglevod</span>
                <strong class="text-emerald-600 dark:text-emerald-400 font-bold">${product.nutrition.carbs}</strong>
              </div>
            </div>
          </div>

          <!-- Foydasi va Motivatsiya -->
          <div class="mt-4 space-y-2">
            <div class="text-xs opacity-90 flex items-start gap-2">
              <span class="text-emerald-500 text-sm">🌿</span>
              <span><strong>Foydali xususiyati:</strong> ${product.benefits}</span>
            </div>
            <div class="text-xs bg-amber-500/10 border border-amber-500/20 p-2.5 rounded-xl italic flex items-center gap-1.5 font-serif-fable text-amber-800 dark:text-amber-300">
              <span class="text-amber-500">✨</span>
              <span>"${product.motivation}"</span>
            </div>
          </div>

          <!-- Tugmalar -->
          <div class="flex items-center gap-3 mt-6">
            <button onclick="handleAddToCart('${product.id}'); closeProductModal();" class="btn-primary flex-1 py-3 text-sm font-bold">
              <i data-lucide="shopping-bag" class="w-4 h-4"></i> Savatga qo'shish
            </button>
            <button onclick="toggleFavorite('${product.id}', event)" class="p-3 rounded-xl border ${isFav ? 'bg-rose-50 dark:bg-rose-950/40 border-rose-200 text-rose-500' : 'bg-slate-50 dark:bg-violet-900/30 border-slate-200 dark:border-violet-800/40 opacity-70'} hover:scale-105 transition-transform">
              <i data-lucide="heart" class="w-5 h-5 ${isFav ? 'fill-rose-500' : ''}"></i>
            </button>
          </div>
        </div>
      </div>
    </div>
  `;

  modal.classList.add('modal-open');
  if (window.lucide) window.lucide.createIcons();
}

function closeProductModal() {
  const modal = document.getElementById('product-modal');
  if (modal) modal.classList.remove('modal-open');
}

// =========================================================================
// 7. MAHSULOTLARNI RENDER QILISH (10 KATEGORIYA & 100+ MAHSULOT)
// =========================================================================
function renderAllCategories() {
  const mainContainer = document.getElementById('categories-main-feed');
  if (!mainContainer) return;

  const query = AppState.searchQuery.toLowerCase().trim();
  let html = '';

  CATEGORIES.forEach(cat => {
    if (AppState.currentCategory !== 'all' && AppState.currentCategory !== cat.id) {
      return;
    }

    let catProducts = PRODUCTS.filter(p => p.category === cat.id);

    if (query) {
      catProducts = catProducts.filter(p => 
        p.name.toLowerCase().includes(query) ||
        p.origin.toLowerCase().includes(query) ||
        p.shortDesc.toLowerCase().includes(query) ||
        p.benefits.toLowerCase().includes(query)
      );
    }

    if (AppState.activeTag !== 'all') {
      catProducts = catProducts.filter(p => p.tags && p.tags.includes(AppState.activeTag));
    }

    if (AppState.sortBy === 'price-asc') {
      catProducts.sort((a, b) => a.price - b.price);
    } else if (AppState.sortBy === 'price-desc') {
      catProducts.sort((a, b) => b.price - a.price);
    } else if (AppState.sortBy === 'rating') {
      catProducts.sort((a, b) => b.rating - a.rating);
    }

    if (catProducts.length === 0 && (query || AppState.activeTag !== 'all')) {
      return;
    }

    html += `
      <section id="cat-${cat.id}" class="category-section pt-12 pb-6 scroll-mt-28">
        <!-- Kategoriya Sarlavhasi -->
        <div class="flex flex-col md:flex-row md:items-end justify-between mb-8 pb-4 border-b border-violet-100 dark:border-violet-900/40 gap-4">
          <div>
            <div class="flex items-center gap-2.5">
              <span class="px-3 py-1 bg-violet-100 dark:bg-violet-900/70 text-violet-800 dark:text-violet-300 text-xs font-black rounded-full uppercase tracking-wider">
                ${cat.badge}
              </span>
              <span class="text-xs opacity-60 font-semibold">• ${catProducts.length} xil saralangan</span>
            </div>
            <h2 class="text-2xl md:text-3xl font-black font-serif-fable mt-2 flex items-center gap-2">
              ${cat.name}
            </h2>
            <p class="opacity-70 text-sm mt-1 max-w-2xl">${cat.desc}</p>
          </div>

          <a href="https://t.me/muradjanovvn" target="_blank" class="text-xs font-bold text-violet-600 dark:text-violet-400 hover:underline flex items-center gap-1 self-start md:self-auto">
            <span>Ushbu toifadan buyurtma</span>
            <i data-lucide="arrow-up-right" class="w-3.5 h-3.5"></i>
          </a>
        </div>

        <!-- Mahsulotlar Gridi (Kamida 10 ta mahsulot) -->
        <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          ${catProducts.map(product => renderProductCard(product)).join('')}
        </div>
      </section>
    `;
  });

  if (html.trim() === '') {
    mainContainer.innerHTML = `
      <div class="text-center py-20 bg-white/60 dark:bg-violet-950/30 rounded-3xl border border-violet-100 dark:border-violet-900/40 p-8 shadow-sm">
        <div class="w-20 h-20 mx-auto bg-violet-100 dark:bg-violet-900/50 rounded-full flex items-center justify-center text-3xl mb-4 text-violet-600">
          🔍
        </div>
        <h3 class="text-xl font-bold font-serif-fable">Hech qanday mahsulot topilmadi</h3>
        <p class="opacity-70 text-sm mt-1 max-w-md mx-auto">
          Qidiruv so'zini yoki tanlangan filtrlarni o'zgartirib ko'ring.
        </p>
        <button onclick="resetFilters()" class="btn-primary mt-6 text-sm">
          Barcha toifalarni ko'rsatish
        </button>
      </div>
    `;
  } else {
    mainContainer.innerHTML = html;
  }

  if (window.lucide) window.lucide.createIcons();
}

// Bitta mahsulot kartochkasi HTMLi
function renderProductCard(product) {
  const isFav = AppState.favorites.includes(product.id);

  return `
    <div class="product-card cursor-pointer group" onclick="openProductModal('${product.id}')">
      <!-- Rasm va Belgilar -->
      <div class="product-img-wrapper">
        <img src="${product.image}" alt="${product.name}" class="card-img" loading="lazy">
        <span class="origin-badge">
          <span>📍</span> ${product.origin}
        </span>
        <span class="tag-badge">
          ${product.badge}
        </span>

        <!-- Sevimli qilish tugmasi -->
        <button onclick="toggleFavorite('${product.id}', event)" class="absolute bottom-3 right-3 w-8 h-8 rounded-full bg-white/90 dark:bg-slate-900/90 backdrop-blur-md flex items-center justify-center text-slate-400 hover:text-rose-500 shadow-sm transition-all hover:scale-110">
          <i data-lucide="heart" class="w-4 h-4 ${isFav ? 'fill-rose-500 text-rose-500' : ''}"></i>
        </button>
      </div>

      <!-- Ma'lumotlar qismi -->
      <div class="p-4 flex flex-col justify-between flex-1">
        <div>
          <!-- Baho & Taqriz -->
          <div class="flex items-center gap-1 text-amber-500 text-xs font-bold mb-1">
            <span>★</span>
            <span class="opacity-90">${product.rating}</span>
            <span class="opacity-50 font-normal">(${product.reviewsCount})</span>
          </div>

          <h3 class="font-bold text-sm leading-snug group-hover:text-violet-600 dark:group-hover:text-violet-400 transition-colors line-clamp-2">
            ${product.name}
          </h3>

          <p class="opacity-70 text-xs mt-1.5 line-clamp-2 leading-relaxed font-normal">
            ${product.shortDesc}
          </p>
        </div>

        <!-- Narx & Savatga qo'shish tugmasi -->
        <div class="mt-4 pt-3 border-t border-violet-100 dark:border-violet-900/30 flex items-center justify-between gap-2">
          <div>
            <span class="text-[11px] opacity-60 block">${product.unit} uchun</span>
            <div class="text-sm font-black text-violet-700 dark:text-violet-300">
              ${cartManager.formatPrice(product.price)}
            </div>
          </div>

          <button onclick="handleAddToCart('${product.id}', event)" class="w-9 h-9 rounded-xl bg-violet-600 hover:bg-violet-700 text-white flex items-center justify-center transition-all hover:scale-110 shadow-md shadow-violet-500/20" title="Savatga qo'shish">
            <i data-lucide="plus" class="w-5 h-5"></i>
          </button>
        </div>
      </div>
    </div>
  `;
}

// =========================================================================
// 8. TOIFALAR NAVIGATSIYA PANELINI CHIQARISH
// =========================================================================
function renderCategoryPills() {
  const container = document.getElementById('category-pills-bar');
  if (!container) return;

  let html = `
    <button onclick="filterByCategory('all')" class="cat-pill-btn ${AppState.currentCategory === 'all' ? 'active' : ''}">
      <span>✨</span> Barcha toifalar (${PRODUCTS.length}+)
    </button>
  `;

  CATEGORIES.forEach(cat => {
    const count = PRODUCTS.filter(p => p.category === cat.id).length;
    const isActive = AppState.currentCategory === cat.id;
    html += `
      <button onclick="filterByCategory('${cat.id}')" class="cat-pill-btn ${isActive ? 'active' : ''}">
        <span>${cat.badge.split(' ')[0]}</span>
        <span>${cat.name}</span>
        <span class="text-[10px] px-1.5 py-0.5 rounded-full ${isActive ? 'bg-white/20' : 'bg-violet-100 dark:bg-violet-900/50'} font-bold">${count}</span>
      </button>
    `;
  });

  container.innerHTML = html;
}

function filterByCategory(catId) {
  AppState.currentCategory = catId;
  renderCategoryPills();
  renderAllCategories();

  if (catId !== 'all') {
    const el = document.getElementById(`cat-${catId}`);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  }
}

function resetFilters() {
  AppState.currentCategory = 'all';
  AppState.activeTag = 'all';
  AppState.searchQuery = '';
  const searchInput = document.getElementById('global-search-input');
  if (searchInput) searchInput.value = '';
  renderCategoryPills();
  renderAllCategories();
}

// =========================================================================
// 9. SAVAT DRAWER BOSHQARUVI
// =========================================================================
function toggleCart(open = true) {
  const drawer = document.getElementById('cart-drawer');
  const overlay = document.getElementById('cart-overlay');
  if (!drawer || !overlay) return;

  if (open) {
    drawer.classList.add('cart-open');
    overlay.classList.add('overlay-open');
    document.body.style.overflow = 'hidden';
    cartManager.updateCartUI();
  } else {
    drawer.classList.remove('cart-open');
    overlay.classList.remove('overlay-open');
    document.body.style.overflow = '';
  }
}

// =========================================================================
// 10. ILANI ISHGA TUSHIRISH (INIT)
// =========================================================================
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  renderCategoryPills();
  renderAllCategories();
  renderFavoritesCount();
  cartManager.updateCartUI();

  // Jonli qidiruv
  const searchInput = document.getElementById('global-search-input');
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      AppState.searchQuery = e.target.value;
      renderAllCategories();
    });
  }

  // Saralash (Sort)
  const sortSelect = document.getElementById('sort-select');
  if (sortSelect) {
    sortSelect.addEventListener('change', (e) => {
      AppState.sortBy = e.target.value;
      renderAllCategories();
    });
  }

  // Teg tugmalari (Organik, Vegan, Keto...)
  const tagBtns = document.querySelectorAll('.tag-filter-btn');
  tagBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tagBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      AppState.activeTag = btn.dataset.tag;
      renderAllCategories();
    });
  });

  // Sticky header soyasi
  window.addEventListener('scroll', () => {
    const header = document.querySelector('.site-header');
    if (header) {
      if (window.scrollY > 20) {
        header.classList.add('header-scrolled');
      } else {
        header.classList.remove('header-scrolled');
      }
    }
  });

  if (window.lucide) window.lucide.createIcons();
});
