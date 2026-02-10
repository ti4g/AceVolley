// ===== ACE VOLLEYBALL SHOP - JavaScript =====

document.addEventListener('DOMContentLoaded', () => {
    // Inicializa todas as funcionalidades
    initScrollAnimations();
    initSmoothScroll();
    initHeaderScroll();
    initCart();
    initNewsletterForm();
    initProductHover();
    initMobileMenu();
});

// ===== ANIMAÇÕES DE SCROLL =====
function initScrollAnimations() {
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-in');
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Elementos para animar
    const animateElements = document.querySelectorAll(
        '.product-card, .feature-card, .contact-card, .stat-card, .about-feature, .section-header'
    );

    animateElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(30px)';
        observer.observe(el);
    });

    // Adiciona estilo de animação
    const style = document.createElement('style');
    style.textContent = `
        .animate-in {
            opacity: 1 !important;
            transform: translateY(0) !important;
            transition: opacity 0.6s ease, transform 0.6s ease;
        }
    `;
    document.head.appendChild(style);
}

// ===== SMOOTH SCROLL =====
function initSmoothScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href');
            if (targetId === '#') return;
            
            const targetElement = document.querySelector(targetId);
            if (targetElement) {
                const headerHeight = document.querySelector('.header').offsetHeight;
                const targetPosition = targetElement.getBoundingClientRect().top + window.pageYOffset - headerHeight;
                
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// ===== HEADER SCROLL EFFECT =====
function initHeaderScroll() {
    const header = document.querySelector('.header');
    let lastScroll = 0;

    window.addEventListener('scroll', () => {
        const currentScroll = window.pageYOffset;
        
        // Adiciona sombra quando rola
        if (currentScroll > 50) {
            header.style.boxShadow = '0 4px 30px rgba(0, 0, 0, 0.3)';
        } else {
            header.style.boxShadow = 'none';
        }

        // Esconde/mostra header ao rolar
        if (currentScroll > lastScroll && currentScroll > 300) {
            header.style.transform = 'translateY(-100%)';
        } else {
            header.style.transform = 'translateY(0)';
        }

        lastScroll = currentScroll;
    });

    // Adiciona transição suave
    header.style.transition = 'transform 0.3s ease, box-shadow 0.3s ease';
}

// ===== MENU MOBILE =====
function initMobileMenu() {
    const menuToggle = document.getElementById('menuToggle');
    const mobileMenu = document.getElementById('mobileMenu');
    const mobileNavLinks = document.querySelectorAll('.mobile-nav-link');
    
    if (!menuToggle || !mobileMenu) return;
    
    // Toggle menu
    menuToggle.addEventListener('click', () => {
        const isExpanded = menuToggle.getAttribute('aria-expanded') === 'true';
        menuToggle.setAttribute('aria-expanded', !isExpanded);
        mobileMenu.classList.toggle('active');
        document.body.style.overflow = !isExpanded ? 'hidden' : '';
    });
    
    // Fechar menu ao clicar em um link
    mobileNavLinks.forEach(link => {
        link.addEventListener('click', () => {
            menuToggle.setAttribute('aria-expanded', 'false');
            mobileMenu.classList.remove('active');
            document.body.style.overflow = '';
        });
    });
    
    // Fechar menu ao clicar fora
    mobileMenu.addEventListener('click', (e) => {
        if (e.target === mobileMenu) {
            menuToggle.setAttribute('aria-expanded', 'false');
            mobileMenu.classList.remove('active');
            document.body.style.overflow = '';
        }
    });
    
    // Fechar menu ao rolar (mobile)
    let lastScroll = 0;
    window.addEventListener('scroll', () => {
        const currentScroll = window.pageYOffset;
        if (Math.abs(currentScroll - lastScroll) > 50) {
            if (mobileMenu.classList.contains('active')) {
                menuToggle.setAttribute('aria-expanded', 'false');
                mobileMenu.classList.remove('active');
                document.body.style.overflow = '';
            }
        }
        lastScroll = currentScroll;
    });
}

// ===== CARRINHO DE COMPRAS =====
function initCart() {
    let cartItems = JSON.parse(localStorage.getItem('aceVolleyCart')) || [];
    const cartCountElement = document.querySelector('.cart-count');
    const cartBtn = document.querySelector('.cart-btn');
    const cartModal = document.getElementById('cartModal');
    const closeCartBtn = document.getElementById('closeCart');
    const cartOverlay = document.querySelector('.cart-overlay');
    const cartContent = document.getElementById('cartContent');
    const cartEmpty = document.getElementById('cartEmpty');
    const cartFooter = document.getElementById('cartFooter');
    const checkoutBtn = document.getElementById('checkoutBtn');
    const continueShoppingBtn = document.getElementById('continueShopping');
    const addToCartButtons = document.querySelectorAll('.btn-add-cart');

    if (!cartCountElement || !cartBtn || !cartModal) {
        console.warn('Elementos do carrinho não encontrados');
        return;
    }

    // Atualiza contador inicial e renderiza carrinho
    updateCartCount();
    renderCart();

    // Adicionar produtos ao carrinho
    addToCartButtons.forEach((button, index) => {
        button.addEventListener('click', () => {
            // Pega informações do produto
            const productCard = button.closest('.product-card');
            const productName = productCard.querySelector('h3').textContent;
            const productPrice = productCard.querySelector('.price-current').textContent;
            const productImage = productCard.querySelector('.img-main')?.src || '';

            // Verifica se o produto já está no carrinho
            const existingItem = cartItems.find(item => item.name === productName);
            
            if (existingItem) {
                // Se já existe, aumenta a quantidade
                existingItem.quantity = (existingItem.quantity || 1) + 1;
            } else {
                // Adiciona novo item
                cartItems.push({
                    id: Date.now() + index,
                    name: productName,
                    price: productPrice,
                    image: productImage,
                    quantity: 1
                });
            }

            // Salva no localStorage
            saveCart();
            
            // Atualiza contador e renderiza
            updateCartCount();
            renderCart();
            
            // Feedback visual
            showAddedToCartFeedback(button);
            
            // Animação do ícone do carrinho
            animateCartIcon();
            
            // Abre o carrinho automaticamente
            openCart();
        });
    });

    // Abrir carrinho
    function openCart() {
        cartModal.classList.add('active');
        document.body.style.overflow = 'hidden';
        renderCart();
    }

    // Fechar carrinho
    function closeCart() {
        cartModal.classList.remove('active');
        document.body.style.overflow = '';
    }

    // Event listeners
    cartBtn.addEventListener('click', openCart);
    closeCartBtn.addEventListener('click', closeCart);
    cartOverlay.addEventListener('click', closeCart);
    continueShoppingBtn.addEventListener('click', closeCart);

    // Fechar com ESC
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && cartModal.classList.contains('active')) {
            closeCart();
        }
    });

    // Finalizar compra
    checkoutBtn.addEventListener('click', () => {
        if (cartItems.length === 0) {
            showNotification('Seu carrinho está vazio!', 'error');
            return;
        }
        // Redireciona para página de checkout
        window.location.href = 'checkout.html';
    });

    // Salvar carrinho
    function saveCart() {
        localStorage.setItem('aceVolleyCart', JSON.stringify(cartItems));
    }

    // Atualizar contador
    function updateCartCount() {
        const totalItems = cartItems.reduce((sum, item) => sum + (item.quantity || 1), 0);
        if (cartCountElement) {
            cartCountElement.textContent = totalItems;
            cartCountElement.style.display = totalItems > 0 ? 'flex' : 'none';
            if (totalItems > 0) {
                cartCountElement.style.transform = 'scale(1.3)';
                setTimeout(() => {
                    cartCountElement.style.transform = 'scale(1)';
                }, 200);
            }
        }
    }

    // Renderizar carrinho
    function renderCart() {
        if (cartItems.length === 0) {
            cartEmpty.classList.add('active');
            cartContent.style.display = 'none';
            cartFooter.style.display = 'none';
            return;
        }

        cartEmpty.classList.remove('active');
        cartContent.style.display = 'block';
        cartFooter.style.display = 'block';

        cartContent.innerHTML = cartItems.map((item, index) => {
            const price = parseFloat(item.price.replace('R$', '').replace(/\./g, '').replace(',', '.'));
            const quantity = item.quantity || 1;
            const itemTotal = price * quantity;

            return `
                <div class="cart-item" data-id="${item.id}">
                    <img src="${item.image || 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="80" height="80"%3E%3Crect fill="%2316162A" width="80" height="80"/%3E%3Ctext x="50%25" y="50%25" text-anchor="middle" dy=".3em" fill="%23FF6B35" font-size="24"%3E🏐%3C/text%3E%3C/svg%3E'}" 
                         alt="${item.name}" 
                         class="cart-item-image"
                         onerror="this.src='data:image/svg+xml,%3Csvg xmlns=\\'http://www.w3.org/2000/svg\\' width=\\'80\\' height=\\'80\\'%3E%3Crect fill=\\'%2316162A\\' width=\\'80\\' height=\\'80\\'/%3E%3Ctext x=\\'50%25\\' y=\\'50%25\\' text-anchor=\\'middle\\' dy=\\'.3em\\' fill=\\'%23FF6B35\\' font-size=\\'24\\'%3E🏐%3C/text%3E%3C/svg%3E'">
                    <div class="cart-item-info">
                        <h4 class="cart-item-name">${item.name}</h4>
                        <div class="cart-item-price">R$ ${itemTotal.toFixed(2).replace('.', ',')}</div>
                        <div class="cart-item-actions">
                            <div class="quantity-control">
                                <button class="quantity-btn" onclick="decreaseQuantity(${index})">−</button>
                                <span class="quantity-value">${quantity}</span>
                                <button class="quantity-btn" onclick="increaseQuantity(${index})">+</button>
                            </div>
                            <button class="remove-item" onclick="removeFromCart(${index})" aria-label="Remover item">
                                🗑️
                            </button>
                        </div>
                    </div>
                </div>
            `;
        }).join('');

        updateCartTotals();
    }

    // Atualizar totais
    function updateCartTotals() {
        const subtotal = cartItems.reduce((sum, item) => {
            const price = parseFloat(item.price.replace('R$', '').replace(/\./g, '').replace(',', '.'));
            const quantity = item.quantity || 1;
            return sum + (price * quantity);
        }, 0);

        document.getElementById('cartSubtotal').textContent = `R$ ${subtotal.toFixed(2).replace('.', ',')}`;
        document.getElementById('cartTotal').textContent = `R$ ${subtotal.toFixed(2).replace('.', ',')}`;
    }

    // Funções globais para os botões do carrinho
    window.increaseQuantity = function(index) {
        if (cartItems[index]) {
            cartItems[index].quantity = (cartItems[index].quantity || 1) + 1;
            saveCart();
            updateCartCount();
            renderCart();
        }
    };

    window.decreaseQuantity = function(index) {
        if (cartItems[index]) {
            if (cartItems[index].quantity > 1) {
                cartItems[index].quantity -= 1;
            } else {
                cartItems.splice(index, 1);
            }
            saveCart();
            updateCartCount();
            renderCart();
        }
    };

    window.removeFromCart = function(index) {
        if (cartItems[index]) {
            cartItems.splice(index, 1);
            saveCart();
            updateCartCount();
            renderCart();
            showNotification('Item removido do carrinho', 'info');
        }
    };

    function showAddedToCartFeedback(button) {
        const originalText = button.textContent;
        button.textContent = '✓ Adicionado!';
        button.style.background = '#10B981';
        button.style.color = 'white';
        button.style.borderColor = '#10B981';
        button.disabled = true;
        
        setTimeout(() => {
            button.textContent = originalText;
            button.style.background = '';
            button.style.color = '';
            button.style.borderColor = '';
            button.disabled = false;
        }, 2000);
    }

    function animateCartIcon() {
        if (cartBtn) {
            cartBtn.style.transform = 'scale(1.2) rotate(10deg)';
            setTimeout(() => {
                cartBtn.style.transform = 'scale(1) rotate(0deg)';
            }, 300);
        }
    }
}

// ===== FORMULÁRIO NEWSLETTER =====
function initNewsletterForm() {
    const form = document.querySelector('.cta-form');
    
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const emailInput = form.querySelector('input[type="email"]');
        const email = emailInput.value;

        if (email && isValidEmail(email)) {
            showNotification('🎉 Obrigado! Você receberá seu cupom de 10% em breve!', 'success');
            emailInput.value = '';
            
            // Animação de sucesso
            const button = form.querySelector('button');
            button.textContent = '✓ Enviado!';
            setTimeout(() => {
                button.textContent = 'Quero meu desconto!';
            }, 3000);
        } else {
            showNotification('Por favor, insira um e-mail válido.', 'error');
        }
    });

    function isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }
}

// ===== HOVER DOS PRODUTOS =====
function initProductHover() {
    const productCards = document.querySelectorAll('.product-card');

    productCards.forEach(card => {
        card.addEventListener('mouseenter', () => {
            // Parallax suave nas imagens
            const img = card.querySelector('.img-main');
            if (img) {
                img.style.transform = 'scale(1.1)';
            }
        });

        card.addEventListener('mouseleave', () => {
            const img = card.querySelector('.img-main');
            if (img) {
                img.style.transform = 'scale(1)';
            }
        });

        // Efeito de brilho ao mover o mouse
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            card.style.setProperty('--mouse-x', `${x}px`);
            card.style.setProperty('--mouse-y', `${y}px`);
        });
    });

    // Adiciona estilo do efeito de brilho
    const style = document.createElement('style');
    style.textContent = `
        .product-card::before {
            content: '';
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: radial-gradient(
                600px circle at var(--mouse-x, 50%) var(--mouse-y, 50%),
                rgba(255, 107, 53, 0.1),
                transparent 40%
            );
            pointer-events: none;
            opacity: 0;
            transition: opacity 0.3s;
            z-index: 1;
            border-radius: inherit;
        }
        
        .product-card:hover::before {
            opacity: 1;
        }
    `;
    document.head.appendChild(style);
}

// ===== SISTEMA DE NOTIFICAÇÕES =====
function showNotification(message, type = 'info') {
    // Remove notificação existente
    const existingNotification = document.querySelector('.notification');
    if (existingNotification) {
        existingNotification.remove();
    }

    // Cria nova notificação
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;

    // Estilos da notificação
    Object.assign(notification.style, {
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        padding: '16px 24px',
        borderRadius: '12px',
        color: 'white',
        fontWeight: '500',
        zIndex: '9999',
        transform: 'translateY(100px)',
        opacity: '0',
        transition: 'all 0.3s ease',
        maxWidth: '90%',
        boxShadow: '0 10px 40px rgba(0, 0, 0, 0.3)'
    });

    // Cores por tipo
    const colors = {
        success: '#10B981',
        error: '#EF4444',
        info: '#3B82F6'
    };
    notification.style.background = colors[type] || colors.info;

    document.body.appendChild(notification);

    // Anima entrada
    requestAnimationFrame(() => {
        notification.style.transform = 'translateY(0)';
        notification.style.opacity = '1';
    });

    // Remove após 4 segundos
    setTimeout(() => {
        notification.style.transform = 'translateY(100px)';
        notification.style.opacity = '0';
        setTimeout(() => notification.remove(), 300);
    }, 4000);
}

// ===== PARALLAX SUTIL NO HERO =====
window.addEventListener('scroll', () => {
    const scrolled = window.pageYOffset;
    const hero = document.querySelector('.hero');
    const heroImage = document.querySelector('.floating-ball');
    
    if (hero && heroImage && scrolled < window.innerHeight) {
        heroImage.style.transform = `translateY(${scrolled * 0.3}px)`;
    }
});

// ===== CONTADOR ANIMADO =====
function animateCounters() {
    const counters = document.querySelectorAll('.stat-number');
    
    counters.forEach(counter => {
        const target = counter.textContent;
        const numericValue = parseFloat(target.replace(/[^0-9.]/g, ''));
        const suffix = target.replace(/[0-9.]/g, '');
        
        if (!isNaN(numericValue)) {
            let current = 0;
            const increment = numericValue / 50;
            const timer = setInterval(() => {
                current += increment;
                if (current >= numericValue) {
                    counter.textContent = target;
                    clearInterval(timer);
                } else {
                    counter.textContent = Math.floor(current) + suffix;
                }
            }, 30);
        }
    });
}

// Inicia contadores quando a seção fica visível
const statsSection = document.querySelector('.about-stats');
if (statsSection) {
    const statsObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                animateCounters();
                statsObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.5 });
    
    statsObserver.observe(statsSection);
}

// ===== LOADING SUAVE DAS IMAGENS =====
document.querySelectorAll('.product-image img').forEach(img => {
    img.style.opacity = '0';
    img.style.transition = 'opacity 0.5s ease';
    
    if (img.complete) {
        img.style.opacity = '1';
    } else {
        img.addEventListener('load', () => {
            img.style.opacity = '1';
        });
    }
});

console.log('🏐 Ace Volleyball Shop - Landing Page Carregada!');

