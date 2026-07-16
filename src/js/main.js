document.addEventListener('DOMContentLoaded', () => {

    // 1. Smooth Scroll for Anchor Links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (href === '#' || href.length < 2) return;
            const target = document.querySelector(href);
            if (target) {
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });

    // 2. Reveal Animations (Pop Effect)
    const observerOptions = { threshold: 0.1, rootMargin: '0px' };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0) scale(1)';
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    const animElements = document.querySelectorAll('.bento-item, h2, .form-container, .hero-card, .pricing-card, .review-card, .case-item, .landing-feature, .calculator');
    animElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(50px) scale(0.9)';
        el.style.transition = 'all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
        observer.observe(el);
    });

    // 3. Mobile Menu Logic
    const hamburger = document.querySelector('.hamburger');
    const mobileMenu = document.querySelector('.mobile-menu');
    const mobileClose = document.querySelector('.mobile-close');
    const mobileLinks = document.querySelectorAll('.mobile-link');

    function toggleMenu() {
        if (!mobileMenu) return;
        mobileMenu.classList.toggle('active');
        document.body.style.overflow = mobileMenu.classList.contains('active') ? 'hidden' : '';
    }

    if (hamburger) hamburger.addEventListener('click', toggleMenu);
    if (mobileClose) mobileClose.addEventListener('click', toggleMenu);
    mobileLinks.forEach(link => link.addEventListener('click', toggleMenu));

    // 4. FAQ Accordion Logic
    const faqItems = document.querySelectorAll('.faq-item');

    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        const answer = item.querySelector('.faq-answer');

        if (question && answer) {
            question.addEventListener('click', () => {
                const isActive = item.classList.contains('active');
                faqItems.forEach(otherItem => {
                    if (otherItem !== item) {
                        otherItem.classList.remove('active');
                        const otherAnswer = otherItem.querySelector('.faq-answer');
                        if (otherAnswer) otherAnswer.style.maxHeight = null;
                    }
                });

                item.classList.toggle('active');
                if (item.classList.contains('active')) {
                    answer.style.maxHeight = answer.scrollHeight + 'px';
                } else {
                    answer.style.maxHeight = null;
                }
            });
        }
    });

    // 5. Cost Calculator
    const calc = document.getElementById('costCalculator');
    if (calc) {
        const eventType = document.getElementById('calcEventType');
        const guestCount = document.getElementById('calcGuestCount');
        const guestValue = document.getElementById('calcGuestValue');
        const packageType = document.getElementById('calcPackage');
        const resultEl = document.getElementById('calcResult');

        // Base prices per guest by event type
        const eventPrices = {
            'corporate':   { base: 35, mid: 65, max: 120 },
            'conference':  { base: 35, mid: 65, max: 120 },
            'wedding':      { base: 35, mid: 65, max: 120 },
            'private':      { base: 35, mid: 65, max: 120 }
        };

        // Package multipliers
        const packageMult = { 'base': 1, 'mid': 1.85, 'max': 3.4 };

        function recalc() {
            const ev = eventType.value;
            const guests = parseInt(guestCount.value) || 50;
            const pkg = packageType.value;

            guestValue.textContent = guests;

            // Base per-guest price for selected event type
            const perGuest = eventPrices[ev] ? eventPrices[ev].base : 35;
            // Package flat fee
            const pkgKey = pkg === 'mid' ? 'mid' : (pkg === 'max' ? 'max' : 'base');
            const pkgFlat = eventPrices[ev] ? eventPrices[ev][pkgKey] : 35;

            // Formula: perGuest * guests + pkgFlat * 1000
            const total = (perGuest * guests + pkgFlat) * 1000;

            resultEl.textContent = total.toLocaleString('ru-RU') + ' ₽';
        }

        eventType.addEventListener('change', recalc);
        guestCount.addEventListener('input', recalc);
        packageType.addEventListener('change', recalc);

        recalc();
    }

    // 6. Contact Form
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.onsubmit = function (e) {
            e.preventDefault();
            try {
                const formData = new FormData(contactForm);
                const name = formData.get('name');
                const email = formData.get('email');
                const message = formData.get('message');

                const webhookUrl = `https://novak.planfix.ru/webhook/get/mypostman?name=${encodeURIComponent(name)}&email=${encodeURIComponent(email)}&message=${encodeURIComponent(message)}`;

                const img = new Image();
                img.src = webhookUrl;

                fetch(webhookUrl, { mode: 'no-cors' })
                    .catch(err => console.error('Webhook fetch error:', err));

                if (typeof ym === 'function') {
                    ym(106592020, 'reachGoal', 'lead');
                }

                contactForm.innerHTML = '<div style="text-align: center; padding: 40px;"><div style="font-size: 3rem; margin-bottom: 20px;">🎉</div><h3>Спасибо!</h3><p>Мы получили вашу заявку и скоро свяжемся с вами.</p></div>';
            } catch (error) {
                console.error('Critical form error:', error);
                alert('Произошла ошибка при отправке. Пожалуйста, попробуйте позже.');
            }
        };
    }
});
