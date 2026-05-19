(function () {
  'use strict';

  const PRODUCTS = [
    {
      id: 'paris-blend',
      name: 'Mélange Parisien',
      origin: 'Brésil & Colombie',
      desc: 'Un assemblage équilibré aux notes de chocolat et de fruits rouges. Idéal pour tous les moments.',
      price: 14.90,
      image: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?w=600&q=80',
      alt: 'Sac de café Mélange Parisien avec grains torréfiés'
    },
    {
      id: 'ethiopia-arabica',
      name: 'Éthiopie Yirgacheffe',
      origin: 'Éthiopie',
      desc: 'Café monoculture aux arômes floraux et agrumes. Une expérience douce et fruitée.',
      price: 18.50,
      image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600&q=80',
      alt: 'Tasse de café noir avec grains d\'Éthiopie'
    },
    {
      id: 'grand-cru-espresso',
      name: 'Grand Cru Espresso',
      origin: 'Guatemala & Costa Rica',
      desc: 'Mélange intense pour espresso. Notes de cacao et de caramel, corps velouté.',
      price: 16.90,
      image: 'https://images.unsplash.com/photo-1510707577719-ae7c14805e3a?w=600&q=80',
      alt: 'Expresso crémeux dans une tasse blanche'
    },
    {
      id: 'bio-francais',
      name: 'Café Bio Français',
      origin: 'Agriculture biologique - France',
      desc: 'Notre fierté : un café bio cultivé et torréfié en France. Saveur douce et authentique.',
      price: 19.90,
      image: 'https://images.unsplash.com/photo-1587734195503-904fca47e0e9?w=600&q=80',
      alt: 'Grains de café bio français en gros plan'
    },
    {
      id: 'decafine',
      name: 'Décaféiné doux',
      origin: 'Mexique',
      desc: 'Tout le goût, sans la caféine. Un procédé naturel à l\'eau pour préserver les arômes.',
      price: 13.90,
      image: 'https://images.unsplash.com/photo-1614632537423-0ada9e4f6f34?w=600&q=80',
      alt: 'Tasse de café décaféiné'
    },
    {
      id: 'coffret-decouverte',
      name: 'Coffret Découverte',
      origin: '4 origines sélectionnées',
      desc: '4 x 125g pour explorer notre gamme. Le cadeau idéal pour les amateurs de café.',
      price: 39.90,
      image: 'https://images.unsplash.com/photo-1559526324-4f87f2c44e2c?w=600&q=80',
      alt: 'Coffret cadeau avec quatre paquets de café'
    }
  ];

  const DOM = {
    productsGrid: document.getElementById('productsGrid'),
    cartToggle: document.getElementById('cartToggle'),
    cartDrawer: document.getElementById('cartDrawer'),
    cartOverlay: document.getElementById('cartOverlay'),
    cartClose: document.getElementById('cartClose'),
    cartBody: document.getElementById('cartBody'),
    cartEmpty: document.getElementById('cartEmpty'),
    cartItems: document.getElementById('cartItems'),
    cartCount: document.getElementById('cartCount'),
    cartSubtotal: document.getElementById('cartSubtotal'),
    shippingNote: document.getElementById('shippingNote'),
    cartFooter: document.getElementById('cartFooter'),
    toast: document.getElementById('toast'),
    googlePayBtn: document.getElementById('googlePayBtn')
  };

  const STATE = {
    items: [],
    drawerOpen: false
  };

  const STORAGE_KEY = 'cafe-france-cart';

  function loadCart () {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) STATE.items = JSON.parse(raw);
    } catch { /* ignore */ }
  }

  function saveCart () {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(STATE.items));
  }

  function formatPrice (n) {
    return n.toFixed(2).replace('.', ',') + ' \u20AC';
  }

  function subtotal () {
    return STATE.items.reduce((s, i) => s + i.price * i.qty, 0);
  }

  function totalQty () {
    return STATE.items.reduce((s, i) => s + i.qty, 0);
  }

  function findItemIndex (id) {
    return STATE.items.findIndex(i => i.id === id);
  }

  function addItem (product, qty) {
    const idx = findItemIndex(product.id);
    if (idx > -1) {
      STATE.items[idx].qty += qty;
    } else {
      STATE.items.push({
        id: product.id,
        name: product.name,
        price: product.price,
        origin: product.origin,
        qty: qty
      });
    }
    saveCart();
    renderCart();
    renderCount();
    showToast(product.name + ' ajouté au panier');
  }

  function updateQty (id, delta) {
    const idx = findItemIndex(id);
    if (idx === -1) return;
    STATE.items[idx].qty += delta;
    if (STATE.items[idx].qty <= 0) {
      STATE.items.splice(idx, 1);
    }
    saveCart();
    renderCart();
    renderCount();
  }

  function removeItem (id) {
    const idx = findItemIndex(id);
    if (idx > -1) STATE.items.splice(idx, 1);
    saveCart();
    renderCart();
    renderCount();
  }

  function renderCount () {
    DOM.cartCount.textContent = totalQty();
  }

  function renderCart () {
    const isEmpty = STATE.items.length === 0;
    DOM.cartEmpty.hidden = !isEmpty;
    DOM.cartItems.hidden = isEmpty;
    DOM.cartFooter.hidden = isEmpty;

    if (isEmpty) return;

    DOM.cartItems.innerHTML = '';
    STATE.items.forEach(item => {
      const tpl = document.getElementById('cartItemTemplate');
      const clone = tpl.content.cloneNode(true);
      const li = clone.querySelector('li');

      li.querySelector('.cart-item__name').textContent = item.name;
      li.querySelector('.cart-item__details').textContent = item.origin + ' - ' + item.price.toFixed(2).replace('.', ',') + ' \u20AC/unité';
      li.querySelector('.cart-item__qty').textContent = item.qty;
      li.querySelector('.cart-item__line-total').textContent = formatPrice(item.price * item.qty);

      li.querySelector('.cart-item__qty-btn--minus').addEventListener('click', function () {
        updateQty(item.id, -1);
      });
      li.querySelector('.cart-item__qty-btn--plus').addEventListener('click', function () {
        updateQty(item.id, 1);
      });
      li.querySelector('.cart-item__remove').addEventListener('click', function () {
        removeItem(item.id);
      });

      DOM.cartItems.appendChild(clone);
    });

    DOM.cartSubtotal.textContent = formatPrice(subtotal());
    DOM.shippingNote.textContent = subtotal() >= 30
      ? 'Livraison offerte'
      : 'Plus que ' + formatPrice(30 - subtotal()) + ' pour la livraison offerte';
  }

  function renderProducts () {
    PRODUCTS.forEach(product => {
      const tpl = document.getElementById('productTemplate');
      const clone = tpl.content.cloneNode(true);
      const card = clone.querySelector('article');

      card.querySelector('img').src = product.image;
      card.querySelector('img').alt = product.alt;
      card.querySelector('.product-card__name').textContent = product.name;
      card.querySelector('.product-card__origin').textContent = product.origin;
      card.querySelector('.product-card__desc').textContent = product.desc;
      card.querySelector('.product-card__price').textContent = formatPrice(product.price);

      const qtySelect = card.querySelector('.product-card__qty');
      for (let i = 1; i <= 10; i++) {
        const opt = document.createElement('option');
        opt.value = i;
        opt.textContent = i;
        if (i === 1) opt.selected = true;
        qtySelect.appendChild(opt);
      }

      card.querySelector('.product-card__add').addEventListener('click', function () {
        const qty = parseInt(qtySelect.value, 10);
        addItem(product, qty);
      });

      DOM.productsGrid.appendChild(clone);
    });
  }

  /* Drawer */
  function openDrawer () {
    STATE.drawerOpen = true;
    DOM.cartDrawer.classList.add('cart-drawer--open');
    DOM.cartDrawer.removeAttribute('inert');
    DOM.cartToggle.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    DOM.cartClose.focus();
  }

  function closeDrawer () {
    STATE.drawerOpen = false;
    DOM.cartDrawer.classList.remove('cart-drawer--open');
    DOM.cartDrawer.setAttribute('inert', '');
    DOM.cartToggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    DOM.cartToggle.focus();
  }

  function toggleDrawer () {
    if (STATE.drawerOpen) {
      closeDrawer();
    } else {
      openDrawer();
    }
  }

  /* Toast */
  let toastTimer = null;

  function showToast (msg) {
    DOM.toast.textContent = msg;
    DOM.toast.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      DOM.toast.hidden = true;
    }, 3000);
  }

  /* ---- Google Pay Integration ---- */
  function initGooglePay () {
    if (typeof google === 'undefined' || !google.payments) {
      var s = document.createElement('script');
      s.src = 'https://pay.google.com/gp/p/js/pay.js';
      s.onload = setupGooglePay;
      document.head.appendChild(s);
    } else {
      setupGooglePay();
    }
  }

  function setupGooglePay () {
    if (!window.google || !window.google.payments) return;

    var client = new google.payments.api.PaymentsClient({
      environment: 'TEST'
    });

    var baseRequest = {
      apiVersion: 2,
      apiVersionMinor: 0,
      allowedPaymentMethods: [{
        type: 'CARD',
        parameters: {
          allowedAuthMethods: ['PAN_ONLY', 'CRYPTOGRAM_3DS'],
          allowedCardNetworks: ['MASTERCARD', 'VISA', 'AMEX']
        },
        tokenizationSpecification: {
          type: 'PAYMENT_GATEWAY',
          parameters: {
            gateway: 'example',
            gatewayMerchantId: 'exampleMerchantId'
          }
        }
      }]
    };

    client.isReadyToPay(baseRequest).then(function (resp) {
      if (resp.result) {
        DOM.googlePayBtn.disabled = false;
      }
    })['catch'](function () {});

    DOM.googlePayBtn.addEventListener('click', function () {
      if (STATE.items.length === 0) {
        showToast('Votre panier est vide');
        return;
      }

      var total = subtotal();
      var paymentDataRequest = Object.assign({}, baseRequest, {
        merchantInfo: {
          merchantId: '12345678901234567890',
          merchantName: 'Caf\u00e9 France'
        },
        transactionInfo: {
          totalPriceStatus: 'FINAL',
          totalPrice: total.toFixed(2),
          currencyCode: 'EUR',
          countryCode: 'FR'
        }
      });

      client.loadPaymentData(paymentDataRequest)
        .then(function (paymentData) {
          showToast('Paiement Google Pay r\u00e9ussi ! Merci.');
          STATE.items = [];
          saveCart();
          renderCart();
          renderCount();
          closeDrawer();
        })
        ['catch'](function (err) {
          if (err.statusCode !== 'CANCELED') {
            showToast('Erreur de paiement Google Pay');
          }
        });
    });
  }

  /* ---- PayPal Integration ---- */
  var paypalRendered = false;

  function initPayPal () {
    if (paypalRendered) return;

    var s = document.createElement('script');
    s.src = 'https://www.paypal.com/sdk/js?client-id=sb&currency=EUR&locale=fr_FR&intent=capture';
    s.onload = function () {
      if (typeof paypal === 'undefined') return;
      paypal.Buttons({
        createOrder: function (data, actions) {
          if (STATE.items.length === 0) {
            showToast('Votre panier est vide');
            return actions.reject();
          }
          var total = subtotal();
          return actions.order.create({
            purchase_units: [{
              amount: {
                value: total.toFixed(2),
                currency_code: 'EUR'
              },
              description: 'Caf\u00e9 France',
              items: STATE.items.map(function (i) {
                return {
                  name: i.name,
                  unit_amount: { value: i.price.toFixed(2), currency_code: 'EUR' },
                  quantity: i.qty,
                  category: 'PHYSICAL_GOODS'
                };
              })
            }]
          });
        },
        onApprove: function (data, actions) {
          return actions.order.capture().then(function (details) {
            var name = details.payer.name.given_name;
            showToast('Paiement PayPal r\u00e9ussi ! Merci ' + name + '.');
            STATE.items = [];
            saveCart();
            renderCart();
            renderCount();
            closeDrawer();
          });
        },
        onCancel: function () {
          showToast('Paiement PayPal annul\u00e9');
        },
        onError: function () {
          showToast('Erreur de paiement PayPal');
        },
        style: {
          layout: 'vertical',
          color: 'blue',
          shape: 'rect',
          label: 'paypal',
          height: 40
        }
      }).render('#paypalButtonContainer');
      paypalRendered = true;
    };
    document.head.appendChild(s);
  }

  /* Lazy-render PayPal when drawer opens (container must be visible) */
  function onDrawerOpen () {
    if (!paypalRendered) initPayPal();
  }

  /* Keyboard: Escape closes drawer */
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && STATE.drawerOpen) {
      closeDrawer();
    }
  });

  /* Focus trap inside drawer */
  DOM.cartDrawer.addEventListener('keydown', function (e) {
    if (e.key !== 'Tab') return;
    var focusable = DOM.cartDrawer.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    if (focusable.length === 0) return;
    var first = focusable[0];
    var last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  });

  /* Events */
  DOM.cartToggle.addEventListener('click', function () {
    toggleDrawer();
    if (STATE.drawerOpen) onDrawerOpen();
  });
  DOM.cartOverlay.addEventListener('click', closeDrawer);
  DOM.cartClose.addEventListener('click', closeDrawer);

  /* Init */
  loadCart();
  renderProducts();
  renderCart();
  renderCount();
  initGooglePay();

  if (STATE.items.length > 0) {
    renderCart();
  }
})();
