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
        const isActive = mobileMenu.classList.toggle('active');
        document.body.style.overflow = isActive ? 'hidden' : '';
        if (hamburger) hamburger.setAttribute('aria-expanded', isActive ? 'true' : 'false');
    }

    if (hamburger) {
        hamburger.setAttribute('aria-expanded', 'false');
        hamburger.setAttribute('aria-controls', 'mobileMenu');
        hamburger.addEventListener('click', toggleMenu);
    }
    if (mobileMenu) mobileMenu.id = 'mobileMenu';
    if (mobileClose) {
        mobileClose.setAttribute('aria-label', 'Закрыть меню');
        mobileClose.addEventListener('click', toggleMenu);
    }
    mobileLinks.forEach(link => link.addEventListener('click', toggleMenu));

    // 4. FAQ Accordion Logic (keyboard accessible)
    const faqItems = document.querySelectorAll('.faq-item');

    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        const answer = item.querySelector('.faq-answer');

        if (question && answer) {
            // Ensure button semantics
            question.setAttribute('aria-expanded', 'false');
            if (answer.id) {
                question.setAttribute('aria-controls', answer.id);
            } else {
                answer.id = 'faq-answer-' + Math.random().toString(36).substr(2, 9);
                question.setAttribute('aria-controls', answer.id);
            }
            answer.setAttribute('role', 'region');

            function toggleFaq() {
                const isActive = item.classList.contains('active');
                faqItems.forEach(otherItem => {
                    if (otherItem !== item) {
                        otherItem.classList.remove('active');
                        const otherAnswer = otherItem.querySelector('.faq-answer');
                        const otherQuestion = otherItem.querySelector('.faq-question');
                        if (otherAnswer) otherAnswer.style.maxHeight = null;
                        if (otherQuestion) otherQuestion.setAttribute('aria-expanded', 'false');
                    }
                });

                item.classList.toggle('active');
                if (item.classList.contains('active')) {
                    answer.style.maxHeight = answer.scrollHeight + 'px';
                    question.setAttribute('aria-expanded', 'true');
                } else {
                    answer.style.maxHeight = null;
                    question.setAttribute('aria-expanded', 'false');
                }
            }

            question.addEventListener('click', toggleFaq);
            question.addEventListener('keydown', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    toggleFaq();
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

        // Package data: flat price + max postcards included
        const packages = {
            'base': { price: 35000, maxPostcards: 100 },
            'mid':  { price: 65000, maxPostcards: 250 },
            'max':  { price: 120000, maxPostcards: 500 }
        };
        const extraPostcardPrice = 150; // ₽ per extra postcard beyond limit

        function recalc() {
            const guests = parseInt(guestCount.value) || 50;
            const pkg = packageType.value;

            guestValue.textContent = guests;

            const pkgData = packages[pkg] || packages['base'];
            // Each guest sends ~1 postcard; if exceeds package limit, add extra
            const extraCards = Math.max(0, guests - pkgData.maxPostcards);
            const total = pkgData.price + extraCards * extraPostcardPrice;

            resultEl.textContent = total.toLocaleString('ru-RU') + ' ₽';
        }

        eventType.addEventListener('change', recalc);
        guestCount.addEventListener('input', recalc);
        packageType.addEventListener('change', recalc);

        recalc();
    }

    // 6. Contact Form (POST, honeypot, error handling)
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.onsubmit = function (e) {
            e.preventDefault();

            const formData = new FormData(contactForm);
            const name = formData.get('name');
            const email = formData.get('email');
            const message = formData.get('message');
            const website = formData.get('website'); // honeypot

            // Honeypot: if filled, silently "succeed" without sending
            if (website) {
                contactForm.innerHTML = '<div style="text-align: center; padding: 40px;"><div style="font-size: 3rem; margin-bottom: 20px;">🎉</div><h3>Спасибо!</h3><p>Мы получили вашу заявку и скоро свяжемся с вами.</p></div>';
                return;
            }

            const webhookUrl = 'https://novak.planfix.ru/webhook/get/mypostman';
            const payload = new URLSearchParams({ name, email, message });

            const submitBtn = contactForm.querySelector('button[type="submit"]');
            if (submitBtn) {
                submitBtn.disabled = true;
                submitBtn.textContent = 'Отправка...';
            }

            fetch(webhookUrl, {
                method: 'POST',
                body: payload,
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
            })
            .then(response => {
                if (!response.ok) throw new Error('Webhook failed');
                if (typeof ym === 'function') {
                    ym(106592020, 'reachGoal', 'lead');
                }
                contactForm.innerHTML = '<div style="text-align: center; padding: 40px;"><div style="font-size: 3rem; margin-bottom: 20px;">🎉</div><h3>Спасибо!</h3><p>Мы получили вашу заявку и скоро свяжемся с вами.</p></div>';
            })
            .catch(err => {
                console.error('Webhook error:', err);
                if (submitBtn) {
                    submitBtn.disabled = false;
                    submitBtn.textContent = 'Отправить';
                }
                alert('Произошла ошибка при отправке. Пожалуйста, позвоните нам: +7 902 992-60-66');
            });
        };
    }
});
