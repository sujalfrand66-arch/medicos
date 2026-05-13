document.addEventListener('DOMContentLoaded', () => {
    // Mobile Menu Toggle
    const menuToggle = document.getElementById('menuToggle');
    const navLinks = document.querySelector('.nav-links');
    if (menuToggle && navLinks) {
        menuToggle.addEventListener('click', () => {
            navLinks.classList.toggle('active');
        });
    }

    // Hero Slider Logic
    const slides = document.querySelectorAll('.slide');
    const dots = document.querySelectorAll('.dot');
    let currentSlide = 0;

    if (slides.length > 0) {
        function showSlide(index) {
            slides.forEach(slide => slide.classList.remove('active'));
            dots.forEach(dot => dot.classList.remove('active'));
            
            slides[index].classList.add('active');
            if(dots.length > index) dots[index].classList.add('active');
        }

        function nextSlide() {
            currentSlide = (currentSlide + 1) % slides.length;
            showSlide(currentSlide);
        }

        // Auto slide every 5 seconds
        setInterval(nextSlide, 5000);

        // Dot clicks
        dots.forEach((dot, index) => {
            dot.addEventListener('click', () => {
                currentSlide = index;
                showSlide(currentSlide);
            });
        });
    }

    // Cart State
    let cart = JSON.parse(localStorage.getItem('parmarth_cart')) || [];
    updateCartCount();

    // Add to Cart Logic
    const addToCartBtns = document.querySelectorAll('.add-cart-btn');
    addToCartBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const card = e.target.closest('.product-card');
            const id = card.dataset.id;
            const name = card.dataset.name;
            const price = parseFloat(card.dataset.price);
            const img = card.dataset.img;

            const existingItem = cart.find(item => item.id === id);
            if (existingItem) {
                existingItem.qty += 1;
            } else {
                cart.push({ id, name, price, img, qty: 1 });
            }

            saveCart();
            alert(`${name} added to cart!`);
        });
    });

    // WhatsApp Order (Single Product)
    const waOrderBtns = document.querySelectorAll('.order-wa-btn');
    waOrderBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const card = e.target.closest('.product-card');
            const name = card.dataset.name;
            const price = card.dataset.price;
            
            const message = `Hello Parmarth Medicos,\n\I want to order:\n- ${name} (₹${price})\n\nPlease let me know the availability.`;
            const encodedMessage = encodeURIComponent(message);
            window.open(`https://wa.me/919251771518?text=${encodedMessage}`, '_blank');
        });
    });

    // Render Cart Page
    const cartContainer = document.getElementById('cart-items-container');
    if (cartContainer) {
        renderCart();
    }

    function saveCart() {
        localStorage.setItem('parmarth_cart', JSON.stringify(cart));
        updateCartCount();
    }

    function updateCartCount() {
        const counts = document.querySelectorAll('.cart-count');
        const total = cart.reduce((sum, item) => sum + item.qty, 0);
        counts.forEach(count => {
            count.textContent = total;
            count.style.display = total > 0 ? 'flex' : 'none';
        });
    }

    function renderCart() {
        if (!cartContainer) return;
        
        cartContainer.innerHTML = '';
        let subtotal = 0;

        if (cart.length === 0) {
            cartContainer.innerHTML = '<p>Your cart is empty. <a href="products.html">Continue Shopping</a></p>';
            document.getElementById('cart-subtotal').textContent = '₹0';
            document.getElementById('cart-total').textContent = '₹0';
            return;
        }

        cart.forEach((item, index) => {
            subtotal += item.price * item.qty;
            
            const itemEl = document.createElement('div');
            itemEl.className = 'cart-item';
            itemEl.innerHTML = `
                <img src="${item.img}" alt="${item.name}">
                <div class="cart-item-info">
                    <h4>${item.name}</h4>
                    <p>₹${item.price}</p>
                </div>
                <div class="qty-control">
                    <button class="qty-btn minus" data-index="${index}">-</button>
                    <span>${item.qty}</span>
                    <button class="qty-btn plus" data-index="${index}">+</button>
                </div>
                <p style="font-weight:bold; min-width:80px; text-align:right;">₹${item.price * item.qty}</p>
                <button class="item-remove" data-index="${index}"><i class="fas fa-trash"></i></button>
            `;
            cartContainer.appendChild(itemEl);
        });

        document.getElementById('cart-subtotal').textContent = `₹${subtotal}`;
        document.getElementById('cart-total').textContent = `₹${subtotal}`; // Add delivery logic here if needed

        // Add event listeners for cart controls
        document.querySelectorAll('.qty-btn.plus').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const idx = e.target.dataset.index;
                cart[idx].qty += 1;
                saveCart();
                renderCart();
            });
        });

        document.querySelectorAll('.qty-btn.minus').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const idx = e.target.dataset.index;
                if (cart[idx].qty > 1) {
                    cart[idx].qty -= 1;
                } else {
                    cart.splice(idx, 1);
                }
                saveCart();
                renderCart();
            });
        });

        document.querySelectorAll('.item-remove').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const idx = e.currentTarget.dataset.index;
                cart.splice(idx, 1);
                saveCart();
                renderCart();
            });
        });
    }

    // Checkout via WhatsApp
    const checkoutBtn = document.getElementById('checkout-wa-btn');
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', () => {
            if (cart.length === 0) {
                alert("Cart is empty!");
                return;
            }

            let orderText = `Hello Parmarth Medicos,\n\nI want to order:\n\n`;
            let total = 0;

            cart.forEach(item => {
                orderText += `* ${item.name} x${item.qty} (₹${item.price * item.qty})\n`;
                total += item.price * item.qty;
            });

            orderText += `\n*Total Amount: ₹${total}*\n\nCustomer Name: \nPhone: \nAddress: \n`;
            
            const encodedMessage = encodeURIComponent(orderText);
            window.open(`https://wa.me/919251771518?text=${encodedMessage}`, '_blank');
        });
    }
});
