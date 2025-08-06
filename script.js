const addButtons = document.querySelectorAll('.add-btn');
const bundleSlots = document.querySelectorAll('.bundle-slot');
const discountAmount = document.querySelector('.discount-amount');
const subtotalAmount = document.querySelector('.subtotal-amount');
const cartBtn = document.querySelector('.cart-btn');
const progressBar = document.querySelector('.progress-bar');

let selectedProducts = [];
const PRODUCT_PRICE = 150;
const DISCOUNT_PERCENT = 30;

// Add product to bundle
addButtons.forEach(button => {
  button.addEventListener('click', () => {
    const card = button.closest('.product-card');
    const id = card.dataset.id;
    const title = card.querySelector('h4').textContent;
    const image = card.querySelector('img').src;

    const existing = selectedProducts.find(p => p.id === id);

    if (!existing && selectedProducts.length < 3) {
      selectedProducts.push({ id, title, image, quantity: 1 });
      button.classList.add('added');
    } else if (existing) {
      existing.quantity++;
    }

    updateBundleUI();
  });
});

function updateBundleUI() {
  // Reset all bundle slots
  bundleSlots.forEach(slot => {
    slot.innerHTML = '';
    slot.classList.remove('filled');
  });

  // Add selected items to slots
  selectedProducts.forEach((product, index) => {
    const slot = bundleSlots[index];
    if (slot) {
      slot.classList.add('filled');
      slot.innerHTML = `
        <img src="${product.image}" alt="${product.title}" />
        <div class="bundle-info">
          <p>${product.title}</p>
          <p>$${PRODUCT_PRICE.toFixed(2)}</p>
          <div class="quantity-control">
            <button class="decrease">−</button>
            <span>${product.quantity}</span>
            <button class="increase">+</button>
          </div>
        </div>
        <button class="remove-item">🗑️</button>
      `;

      // Increase quantity
      slot.querySelector('.increase').addEventListener('click', () => {
        product.quantity++;
        updateBundleUI();
      });

      // Decrease quantity
      slot.querySelector('.decrease').addEventListener('click', () => {
        if (product.quantity > 1) {
          product.quantity--;
        } else {
          selectedProducts = selectedProducts.filter(p => p.id !== product.id);
          document.querySelector(`.product-card[data-id="${product.id}"] .add-btn`).classList.remove('added');
        }
        resetCartBtn();
        updateBundleUI();
      });

      // Remove item
      slot.querySelector('.remove-item').addEventListener('click', () => {
        selectedProducts = selectedProducts.filter(p => p.id !== product.id);
        document.querySelector(`.product-card[data-id="${product.id}"] .add-btn`).classList.remove('added');
        resetCartBtn();
        updateBundleUI();
      });
    }
  });

  // Calculate price
  const totalQuantity = selectedProducts.reduce((sum, p) => sum + p.quantity, 0);
  const subtotal = totalQuantity * PRODUCT_PRICE;
  const discount = totalQuantity >= 3 ? (subtotal * DISCOUNT_PERCENT) / 100 : 0;

  discountAmount.textContent = discount > 0 ? `- $${discount.toFixed(2)} (${DISCOUNT_PERCENT}%)` : '$0.00';
  subtotalAmount.textContent = `$${(subtotal - discount).toFixed(2)}`;

  // Progress bar
  const progressWidth = Math.min((totalQuantity / 3) * 100, 100);
  progressBar.style.width = `${progressWidth}%`;

  // Update cart button
  if (totalQuantity >= 3) {
    if (!cartBtn.classList.contains('added')) {
      cartBtn.innerHTML = `Add 3 Items to Cart <span class="tick-icon">➔</span>`;
      cartBtn.disabled = false;
    }
  } else {
    resetCartBtn();
  }
}

// Reset cart button when items are removed
function resetCartBtn() {
  cartBtn.innerHTML = `Add 3 Items to Proceed <span class="tick-icon">➔</span>`;
  cartBtn.disabled = true;
  cartBtn.classList.remove('added');
}

// Cart button click action
cartBtn.addEventListener('click', () => {
  if (cartBtn.textContent.includes("Add 3 Items to Cart")) {
    cartBtn.innerHTML = `Added to Cart <span class="tick-icon">✔</span>`;
    cartBtn.disabled = true;
    cartBtn.classList.add('added');

    // ✅ Log the selected products
    console.log("Bundle submitted:", selectedProducts);
  }
});
