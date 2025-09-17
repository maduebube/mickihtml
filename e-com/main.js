// Mobile navbar toggle
const bar = document.getElementById("bar");
const nav = document.getElementById("navbar");

if (bar) {
  bar.addEventListener("click", () => {
    nav.classList.toggle("show");
  });
}







document.addEventListener('DOMContentLoaded', function () {
  // --------- Simple helpers ----------
  function getCart() {
    try { return JSON.parse(localStorage.getItem('cart') || '[]'); }
    catch (e) { return []; }
  }
  function saveCart(cart) {
    localStorage.setItem('cart', JSON.stringify(cart));
  }
  function formatPrice(n) {
    return '$' + Number(n).toFixed(2);
  }

  // --------- Update small cart count badge ----------
  function updateCartCount() {
    var cart = getCart();
    var totalQty = 0;
    for (var i = 0; i < cart.length; i++) totalQty += cart[i].qty || 0;

    var cartLink = document.querySelector('#navbar a[href="cart.html"], #navbar a:has(.fa-bag-shopping)');
    // fallback: try to find the cart icon link by searching for fa-bag-shopping
    if (!cartLink) {
      var icons = document.querySelectorAll('#navbar a');
      for (var j = 0; j < icons.length; j++) {
        if (icons[j].innerHTML.indexOf('fa-bag-shopping') !== -1) { cartLink = icons[j]; break; }
      }
    }

    if (cartLink) {
      var badge = document.getElementById('cart-count');
      if (!badge) {
        badge = document.createElement('span');
        badge.id = 'cart-count';
        // small inline style so it shows without extra CSS changes
        badge.style.background = '#088178';
        badge.style.color = '#fff';
        badge.style.padding = '2px 7px';
        badge.style.borderRadius = '12px';
        badge.style.fontSize = '12px';
        badge.style.marginLeft = '6px';
        cartLink.appendChild(badge);
      }
      badge.textContent = totalQty > 0 ? totalQty : '';
      badge.style.display = totalQty > 0 ? 'inline-block' : 'none';
    }
  }

  // --------- Add to cart behavior (home + shop) ----------
  var productButtons = document.querySelectorAll('.pro button');
  for (var i = 0; i < productButtons.length; i++) {
    (function (btn) {
      btn.addEventListener('click', function () {
        // find product block (.pro)
        var block = btn.closest('.pro');
        if (!block) return alert('Product block not found.');

        // extract product info from DOM
        var nameEl = block.querySelector('.des h5');
        var priceEl = block.querySelector('.des h4');
        var imgEl = block.querySelector('img');

        var name = nameEl ? nameEl.innerText.trim() : 'Product';
        var priceText = priceEl ? priceEl.innerText.trim() : '0';
        // remove any non-number except dot
        var price = parseFloat(priceText.replace(/[^0-9.]/g, '')) || 0;
        var image = imgEl ? imgEl.getAttribute('src') : '';

        // get cart, add or increase quantity
        var cart = getCart();
        var found = false;
        for (var k = 0; k < cart.length; k++) {
          if (cart[k].name === name) {
            cart[k].qty = (cart[k].qty || 0) + 1;
            found = true;
            break;
          }
        }
        if (!found) {
          cart.push({ name: name, price: price, image: image, qty: 1 });
        }
        saveCart(cart);
        updateCartCount();
        alert(name + ' added to cart');
      });
    })(productButtons[i]);
  }

  // run once at load
  updateCartCount();

  // --------- Cart page rendering and controls ----------
  var cartTbody = document.querySelector('#cart tbody');
  if (cartTbody) {
    // render function
    function renderCart() {
      var cart = getCart();
      cartTbody.innerHTML = '';
      if (cart.length === 0) {
        var trEmpty = document.createElement('tr');
        trEmpty.innerHTML = '<td colspan="6" style="text-align:center; padding:30px;">Your cart is empty.</td>';
        cartTbody.appendChild(trEmpty);
        updateTotalsDisplay(0);
        return;
      }

      var subtotal = 0;
      for (var i = 0; i < cart.length; i++) {
        var item = cart[i];
        var row = document.createElement('tr');

        var rowHtml =
          '<td><a href="#" class="remove-item" data-index="' + i + '">Remove</a></td>' +
          '<td><img src="' + (item.image || '') + '" alt="" style="max-width:70px;"></td>' +
          '<td>' + item.name + '</td>' +
          '<td>' + formatPrice(item.price) + '</td>' +
          '<td><input type="number" min="1" value="' + item.qty + '" class="qty-input" data-index="' + i + '" style="width:70px; padding:6px;"></td>' +
          '<td class="row-subtotal">' + formatPrice(item.price * item.qty) + '</td>';

        row.innerHTML = rowHtml;
        cartTbody.appendChild(row);

        subtotal += item.price * item.qty;
      }

      // attach remove handlers
      var removeLinks = document.querySelectorAll('.remove-item');
      for (var r = 0; r < removeLinks.length; r++) {
        (function (lnk) {
          lnk.addEventListener('click', function (ev) {
            ev.preventDefault();
            var idx = parseInt(lnk.getAttribute('data-index'));
            var cart = getCart();
            cart.splice(idx, 1);
            saveCart(cart);
            updateCartCount();
            renderCart();
          });
        })(removeLinks[r]);
      }

      // attach qty change handlers
      var qtyInputs = document.querySelectorAll('.qty-input');
      for (var q = 0; q < qtyInputs.length; q++) {
        (function (inp) {
          inp.addEventListener('change', function () {
            var idx = parseInt(inp.getAttribute('data-index'));
            var val = parseInt(inp.value) || 1;
            if (val < 1) val = 1;
            var cart = getCart();
            cart[idx].qty = val;
            saveCart(cart);
            updateCartCount();
            renderCart();
          });
        })(qtyInputs[q]);
      }

      updateTotalsDisplay(subtotal);
    }

    // update subtotal/total display inside the #subtotal box
    function updateTotalsDisplay(subtotal) {
      var formatted = formatPrice(subtotal);
      var subtotalBox = document.getElementById('subtotal');
      if (subtotalBox) {
        var tds = subtotalBox.querySelectorAll('table td');
        // expects table layout: [Subtotal,label,value, Shipping,label,value, Total,label,value]
        // but in your markup there are 3 rows -> tds[1] is subtotal value, tds[5] is total value
        if (tds.length >= 6) {
          tds[1].innerText = formatted;
          tds[5].innerText = formatted;
        } else {
          // try to find id placeholders if you added them
          var sVal = document.getElementById('subtotal-value');
          var tVal = document.getElementById('total-value');
          if (sVal) sVal.innerText = formatted;
          if (tVal) tVal.innerText = formatted;
        }
      }
    }

    // initial render
    renderCart();

    // coupon / checkout basic demo behaviour (optional)
    var couponBtn = document.querySelector('#coupon button');
    if (couponBtn) {
      couponBtn.addEventListener('click', function (e) {
        e.preventDefault();
        var input = document.querySelector('#coupon input');
        if (!input || !input.value.trim()) return alert('Enter a coupon code.');
        if (input.value.trim().toUpperCase() === 'OGUN10') {
          alert('Coupon accepted: 10% off (demo only).');
        } else {
          alert('Coupon not valid (demo).');
        }
      });
    }
    var proceed = document.querySelector('#subtotal button');
    if (proceed) {
      proceed.addEventListener('click', function (e) {
        e.preventDefault();
        var cart = getCart();
        if (!cart.length) return alert('Your cart is empty.');
        alert('Proceeding to checkout (demo).');
      });
    }
  }

  // --------- Simple newsletter (small check) ----------
  var newsBtn = document.querySelector('#newsletter .form button');
  if (newsBtn) {
    newsBtn.addEventListener('click', function (e) {
      e.preventDefault();
      var input = document.querySelector('#newsletter .form input');
      var email = input ? input.value.trim() : '';
      if (!email) return alert('Enter an email to subscribe.');
      if (email.indexOf('@') === -1) return alert('Enter a valid email address.');
      alert('Thanks! You are subscribed (demo).');
      if (input) input.value = '';
    });
  }

  // --------- Contact form simple validation ----------
  var contactForm = document.querySelector('#form-details form');
  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var fields = contactForm.querySelectorAll('input, textarea');
      for (var f = 0; f < fields.length; f++) {
        if (!fields[f].value.trim()) { alert('Please fill all fields.'); return; }
      }
      alert('Message sent (demo).');
      contactForm.reset();
    });
    // ensure clicking button triggers submit
    var contactBtn = contactForm.querySelector('button');
    if (contactBtn) contactBtn.addEventListener('click', function (ev) { ev.preventDefault(); contactForm.dispatchEvent(new Event('submit')); });
  }

  // --------- Simple hamburger toggle for small screens ----------
  (function smallHamburger() {
    var header = document.getElementById('header');
    var navbar = document.getElementById('navbar');
    if (!header || !navbar) return;
    var btn = document.createElement('button');
    btn.id = 'nav-toggle';
    btn.innerHTML = '&#9776;'; // hamburger
    btn.style.display = 'none';
    btn.style.fontSize = '22px';
    btn.style.background = 'transparent';
    btn.style.border = 'none';
    btn.style.cursor = 'pointer';
    header.insertBefore(btn, navbar);

    function check() {
      if (window.innerWidth <= 799) {
        btn.style.display = 'block';
        navbar.style.display = 'none';
      } else {
        btn.style.display = 'none';
        navbar.style.display = 'flex';
      }
    }
    btn.addEventListener('click', function () {
      if (navbar.style.display === 'flex') navbar.style.display = 'none';
      else navbar.style.display = 'flex';
    });
    window.addEventListener('resize', check);
    check();
  })();

}); // end DOMContentLoaded








