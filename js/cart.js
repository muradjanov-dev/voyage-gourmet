/**
 * Voyage Gourmet - Savat & Telegram Buyurtma Integratsiyasi
 * Telegram manzili: https://t.me/muradjanovvn
 * To'q Yashil (Emerald) & Oltin Luxury Format
 */

const CART_STORAGE_KEY = 'voyage_gourmet_cart';
const TELEGRAM_USERNAME = 'muradjanovvn';

class CartManager {
  constructor() {
    this.items = this.loadCart();
    this.deliveryThreshold = 250000;
    this.deliveryFee = 20000;
  }

  loadCart() {
    try {
      const data = localStorage.getItem(CART_STORAGE_KEY);
      if (!data) return [];
      const parsed = JSON.parse(data);
      // Agar eski savatda noto'g'ri rasmlar bo'lsa yangilangan rasmlar bilan sinxronlashtirish
      if (Array.isArray(parsed) && typeof PRODUCTS !== 'undefined') {
        return parsed.map(item => {
          const fresh = PRODUCTS.find(p => p.id === item.id);
          if (fresh) {
            return { ...item, image: fresh.image, name: fresh.name, origin: fresh.origin };
          }
          return item;
        });
      }
      return parsed;
    } catch (e) {
      console.error('Savatni yuklashda xatolik:', e);
      return [];
    }
  }

  saveCart() {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(this.items));
      this.updateCartUI();
    } catch (e) {
      console.error('Savatni saqlashda xatolik:', e);
    }
  }

  addItem(product, quantity = 1) {
    const existing = this.items.find(item => item.id === product.id);
    if (existing) {
      existing.quantity += quantity;
    } else {
      this.items.push({
        id: product.id,
        name: product.name,
        category: product.category,
        price: product.price,
        unit: product.unit,
        origin: product.origin,
        image: product.image,
        quantity: quantity
      });
    }
    this.saveCart();
    this.animateBadge();
    return true;
  }

  removeItem(productId) {
    this.items = this.items.filter(item => item.id !== productId);
    this.saveCart();
  }

  updateQuantity(productId, delta) {
    const item = this.items.find(i => i.id === productId);
    if (!item) return;

    item.quantity += delta;
    if (item.quantity <= 0) {
      this.removeItem(productId);
    } else {
      this.saveCart();
    }
  }

  clearCart() {
    this.items = [];
    this.saveCart();
  }

  getTotalCount() {
    return this.items.reduce((sum, item) => sum + item.quantity, 0);
  }

  getSubtotal() {
    return this.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  }

  getDeliveryFee() {
    if (this.items.length === 0) return 0;
    return this.getSubtotal() >= this.deliveryThreshold ? 0 : this.deliveryFee;
  }

  getTotalPrice() {
    return this.getSubtotal() + this.getDeliveryFee();
  }

  formatPrice(num) {
    return num.toLocaleString('uz-UZ') + " so'm";
  }

  animateBadge() {
    const badges = document.querySelectorAll('.cart-counter-badge');
    badges.forEach(badge => {
      badge.classList.remove('badge-bounce');
      void badge.offsetWidth;
      badge.classList.add('badge-bounce');
    });
  }

  generateTelegramOrderUrl(customerInfo = {}) {
    if (this.items.length === 0) return `https://t.me/${TELEGRAM_USERNAME}`;

    const { name, phone, address, notes } = customerInfo;
    const subtotal = this.getSubtotal();
    const delivery = this.getDeliveryFee();
    const total = this.getTotalPrice();

    let text = `✨ *VOYAGE GOURMET — YANGI BUYURTMA* ✨\n\n`;
    text += `Assalomu alaykum! Men quyidagi tansiq va organik mahsulotlarni buyurtma qilmoqchiman:\n\n`;
    text += `🛒 *Xarid qilingan mahsulotlar:* \n`;

    this.items.forEach((item, index) => {
      const itemTotal = item.price * item.quantity;
      text += `${index + 1}. *${item.name}*\n`;
      text += `   ↳ ${item.quantity} ${item.unit} × ${this.formatPrice(item.price)} = *${this.formatPrice(itemTotal)}*\n`;
      text += `   ↳ _Kelib chiqishi: ${item.origin}_\n`;
    });

    text += `\n📊 *Hisob-kitob:* \n`;
    text += `• Mahsulotlar soni: *${this.getTotalCount()} ta*\n`;
    text += `• Mahsulotlar summasi: *${this.formatPrice(subtotal)}*\n`;
    text += `• Yetkazib berish: *${delivery === 0 ? "Bepul (Aksiya)" : this.formatPrice(delivery)}*\n`;
    text += `• 💳 *JAMI TO'LOV: ${this.formatPrice(total)}*\n\n`;

    if (name || phone || address || notes) {
      text += `📋 *Yetkazib berish ma'lumotlari:*\n`;
      if (name) text += `👤 Mijoz: ${name}\n`;
      if (phone) text += `📞 Tel: ${phone}\n`;
      if (address) text += `📍 Manzil: ${address}\n`;
      if (notes) text += `💬 Izoh: ${notes}\n`;
      text += `\n`;
    }

    text += `Iltimos, buyurtmani tasdiqlasangiz! Rahmat! 🌿`;

    return `https://t.me/${TELEGRAM_USERNAME}?text=${encodeURIComponent(text)}`;
  }

  updateCartUI() {
    const totalCount = this.getTotalCount();
    const subtotal = this.getSubtotal();
    const delivery = this.getDeliveryFee();
    const total = this.getTotalPrice();

    // 1. Hisoblagichlarni yangilash
    document.querySelectorAll('.cart-counter-badge').forEach(badge => {
      badge.textContent = totalCount;
      badge.style.display = totalCount > 0 ? 'flex' : 'none';
    });

    // 2. Savat konteynerini yangilash
    const cartItemsContainer = document.getElementById('cart-items-list');
    const emptyState = document.getElementById('cart-empty-state');
    const footerContainer = document.getElementById('cart-footer-details');

    if (!cartItemsContainer) return;

    if (this.items.length === 0) {
      cartItemsContainer.innerHTML = '';
      if (emptyState) emptyState.style.display = 'flex';
      if (footerContainer) footerContainer.style.display = 'none';
      return;
    }

    if (emptyState) emptyState.style.display = 'none';
    if (footerContainer) footerContainer.style.display = 'block';

    // Savatdagi mahsulotlar HTMLi - ULTRA YUQORI KONTRAST & LUXURY EMERALD FORMAT
    cartItemsContainer.innerHTML = this.items.map(item => `
      <div class="flex items-center gap-3.5 p-3.5 bg-emerald-50/70 dark:bg-emerald-950/60 rounded-2xl border border-emerald-200/80 dark:border-emerald-800/60 shadow-sm">
        <img src="${item.image}" alt="${item.name}" class="w-16 h-16 rounded-xl object-cover border border-emerald-300 dark:border-emerald-700 shadow-sm flex-shrink-0">
        
        <div class="flex-1 min-w-0">
          <h4 class="font-extrabold text-sm text-slate-900 dark:text-white truncate">${item.name}</h4>
          <p class="text-xs text-emerald-700 dark:text-emerald-300 font-bold mt-0.5">${item.origin}</p>
          <div class="text-xs font-black text-emerald-900 dark:text-amber-300 mt-1">${this.formatPrice(item.price * item.quantity)}</div>
        </div>

        <div class="flex flex-col items-end gap-2">
          <!-- O'chirish -->
          <button onclick="cartManager.removeItem('${item.id}')" class="text-slate-400 hover:text-rose-500 dark:hover:text-rose-400 transition-colors p-1" title="O'chirish">
            <i data-lucide="trash-2" class="w-4 h-4"></i>
          </button>

          <!-- Soni boshqaruvi (Dark modeda ham tiniq ko'rinadigan son) -->
          <div class="flex items-center bg-white dark:bg-emerald-900/80 rounded-xl border border-emerald-300 dark:border-emerald-700 shadow-sm px-1 py-0.5">
            <button onclick="cartManager.updateQuantity('${item.id}', -1)" class="w-7 h-7 flex items-center justify-center text-emerald-800 dark:text-emerald-200 hover:bg-emerald-100 dark:hover:bg-emerald-800 rounded-lg text-sm font-black transition-colors">
              -
            </button>
            <span class="w-7 text-center font-black text-xs text-slate-900 dark:text-white">${item.quantity}</span>
            <button onclick="cartManager.updateQuantity('${item.id}', 1)" class="w-7 h-7 flex items-center justify-center text-emerald-800 dark:text-emerald-200 hover:bg-emerald-100 dark:hover:bg-emerald-800 rounded-lg text-sm font-black transition-colors">
              +
            </button>
          </div>
        </div>
      </div>
    `).join('');

    // Narxlarni yangilash (Tungi rejimda tiniq va ravshan)
    const subtotalEl = document.getElementById('cart-subtotal-price');
    const deliveryEl = document.getElementById('cart-delivery-price');
    const totalEl = document.getElementById('cart-total-price');
    const checkoutLink = document.getElementById('cart-telegram-checkout-btn');

    if (subtotalEl) subtotalEl.textContent = this.formatPrice(subtotal);
    if (deliveryEl) {
      deliveryEl.textContent = delivery === 0 ? "Bepul (Aksiya)" : this.formatPrice(delivery);
      deliveryEl.className = delivery === 0 ? "text-emerald-600 dark:text-emerald-400 font-extrabold" : "text-slate-800 dark:text-slate-200 font-extrabold";
    }
    if (totalEl) totalEl.textContent = this.formatPrice(total);

    if (checkoutLink) {
      checkoutLink.href = this.generateTelegramOrderUrl();
    }

    if (window.lucide) window.lucide.createIcons();
  }
}

const cartManager = new CartManager();
