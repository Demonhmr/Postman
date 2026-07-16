document.addEventListener('DOMContentLoaded', () => {
    console.log('✅ DOMContentLoaded: Initializing scripts...');

    // 1. Smooth Scroll for Anchor Links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });

    // 2. Reveal Animations (Simpler Pop Effect)
    const observerOptions = {
        threshold: 0.1,
        rootMargin: "0px"
    };

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0) scale(1)';
                observer.unobserve(entry.target);
            }
        });
    }, observerOptions);

    // Apply to Bento Items and Headlines
    const animElements = document.querySelectorAll('.bento-item, h2, .form-container, .hero-card');
    animElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(50px) scale(0.9)'; // Pop up effect
        el.style.transition = 'all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)'; // Bouncy spring
        observer.observe(el);
    });

    // 3. Mobile Menu Logic
    const hamburger = document.querySelector('.hamburger');
    const mobileMenu = document.querySelector('.mobile-menu');
    const mobileClose = document.querySelector('.mobile-close');
    const mobileLinks = document.querySelectorAll('.mobile-link');

    function toggleMenu() {
        mobileMenu.classList.toggle('active');
        document.body.style.overflow = mobileMenu.classList.contains('active') ? 'hidden' : ''; // Prevent scrolling
    }

    if (hamburger) {
        hamburger.addEventListener('click', toggleMenu);
    }

    if (mobileClose) {
        mobileClose.addEventListener('click', toggleMenu);
    }

    mobileLinks.forEach(link => {
        link.addEventListener('click', toggleMenu);
    });

    // 4. FAQ Accordion Logic
    const faqItems = document.querySelectorAll('.faq-item');

    faqItems.forEach(item => {
        const question = item.querySelector('.faq-question');
        const answer = item.querySelector('.faq-answer');

        if (question && answer) {
            question.addEventListener('click', () => {
                const isActive = item.classList.contains('active');

                // Close all other items (optional - accordion style)
                // faqItems.forEach(otherItem => {
                //     if (otherItem !== item) {
                //         otherItem.classList.remove('active');
                //         otherItem.querySelector('.faq-answer').style.maxHeight = null;
                //     }
                // });

                // Toggle current
                item.classList.toggle('active');

                if (item.classList.contains('active')) {
                    answer.style.maxHeight = answer.scrollHeight + "px";
                } else {
                    answer.style.maxHeight = null;
                }
            });
        }
    });

    // 5. Contact Form with Planfix Webhook
    const contactForm = document.getElementById('contactForm');
    if (contactForm) {
        contactForm.onsubmit = function (e) {
            e.preventDefault();

            try {
                const formData = new FormData(contactForm);
                const name = formData.get('name');
                const email = formData.get('email');
                const message = formData.get('message');

                // Constructing the webhook URL with parameters
                const webhookUrl = `https://novak.planfix.ru/webhook/get/mypostman?name=${encodeURIComponent(name)}&email=${encodeURIComponent(email)}&message=${encodeURIComponent(message)}`;

                // Send data (Image GET + Fetch for redundancy)
                const img = new Image();
                img.src = webhookUrl;

                fetch(webhookUrl, { mode: 'no-cors' })
                    .catch(err => console.error('Webhook fetch error:', err));

                // Yandex Metrika Goal
                if (typeof ym === 'function') {
                    ym(106592020, 'reachGoal', 'lead');
                }

                // Show success message
                contactForm.innerHTML = '<div style="text-align: center; padding: 40px;"><div style="font-size: 3rem; margin-bottom: 20px;">🎉</div><h3>Спасибо!</h3><p>Мы получили вашу заявку и скоро свяжемся с вами.</p></div>';
            } catch (error) {
                console.error('Critical form error:', error);
                alert('Произошла ошибка при отправке. Пожалуйста, попробуйте позже.');
            }
        };
    }
});
