// СТАТИЧЕСКИЙ ДИЗАЙН - CSS ZOOM вместо TRANSFORM
// zoom НЕ масштабирует padding/margin = ИДЕАЛЬНАЯ СТАТИЧНОСТЬ!
(function staticDesign() {
    'use strict';
    
    const basePixelRatio = 1.0;
    let currentZoom = 1;
    let isApplying = false;
    let rafId = null;
    
    /**
     * КРИТИЧНО: НУЛЕВОЕ ИЗМЕНЕНИЕ PADDING/MARGIN
     * Используем CSS zoom вместо transform scale()
     */
    function compensateZoom() {
        // Отменяем предыдущий запрос для избежания накопления
        if (rafId) {
            cancelAnimationFrame(rafId);
        }
        
        if (isApplying) return;
        
        // Выполняем в следующем кадре для синхронизации с браузером
        rafId = requestAnimationFrame(function() {
            isApplying = true;
            
            try {
                const currentDPR = window.devicePixelRatio || 1;
                const browserZoom = currentDPR / basePixelRatio;
                const zoomLevel = 1 / browserZoom;
                
                // Применяем ТОЛЬКО при РЕАЛЬНОМ изменении
                if (Math.abs(zoomLevel - currentZoom) > 0.0001) {
                    currentZoom = zoomLevel;
                    
                    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
                    console.log('🔍 DPR: ' + currentDPR.toFixed(4) + ' → zoom(' + zoomLevel.toFixed(4) + ')');
                    console.log('✅ СТАТИЧЕСКИЙ ДИЗАЙН: PADDING/MARGIN НЕ МЕНЯЮТСЯ');
                    console.log('🚫 НЕТ визуального масштабирования spacing');
                    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
                    
                    const root = document.documentElement;
                    
                    // КРИТИЧНО: Используем CSS zoom (Chrome/Edge/Safari)
                    // + fallback на transform для Firefox
                    root.style.cssText = 
                        'zoom:' + zoomLevel + '!important;' +
                        '-moz-transform:scale(' + zoomLevel + ')!important;' +
                        '-moz-transform-origin:0 0!important;' +
                        'width:100vw!important;' +
                        'height:100vh!important;';
                    
                    // Принудительный СИНХРОННЫЙ reflow
                    void root.offsetHeight;
                }
                
            } catch (e) {
                console.error('❌ Ошибка компенсации:', e);
            } finally {
                isApplying = false;
                rafId = null;
            }
        });
    }
    
    // Отслеживание изменения DPR через matchMedia
    function setupDPRMonitoring() {
        const updateDPRMedia = function() {
            const currentDPR = window.devicePixelRatio || 1;
            const mqString = `(resolution: ${currentDPR}dppx)`;
            const media = matchMedia(mqString);
            
            media.addEventListener('change', function() {
                compensateZoom();
                updateDPRMedia();
            }, { once: true });
        };
        
        updateDPRMedia();
    }
    
    // КРИТИЧНО: Мониторинг resize с debounce для ПЛАВНОСТИ
    let resizeTimer;
    window.addEventListener('resize', function() {
        clearTimeout(resizeTimer);
        // Немедленная компенсация для мгновенного отклика
        compensateZoom();
        // Дополнительная проверка через 50мс для стабильности
        resizeTimer = setTimeout(compensateZoom, 50);
    }, { passive: true });
    
    // Отслеживание через визуальный viewport (для мобильных)
    if (window.visualViewport) {
        window.visualViewport.addEventListener('resize', compensateZoom, { passive: true });
    }
    
    // КРИТИЧНО: Первая компенсация ДО всего
        compensateZoom();
    
    // Запуск мониторинга DPR
    setupDPRMonitoring();
    
    // Финальная компенсация после полной загрузки
    window.addEventListener('load', function() {
        setTimeout(compensateZoom, 0);
    });
    
    // Компенсация при возврате фокуса
    window.addEventListener('focus', compensateZoom, { passive: true });
    
    // Компенсация при изменении видимости вкладки
    document.addEventListener('visibilitychange', function() {
        if (!document.hidden) {
            compensateZoom();
        }
    }, { passive: true });
    
})();

// Основной функционал страницы
document.addEventListener('DOMContentLoaded', function() {
    
    // Cookie Banner
    const cookieBanner = document.getElementById('cookieBanner');
    const acceptCookiesBtn = document.getElementById('acceptCookies');
    
    if (cookieBanner && acceptCookiesBtn) {
        setTimeout(function() {
            cookieBanner.classList.add('show');
        }, 1000);
        
        acceptCookiesBtn.addEventListener('click', function() {
            cookieBanner.classList.remove('show');
            localStorage.setItem('cookiesAccepted', 'true');
        });
        
        if (localStorage.getItem('cookiesAccepted') === 'true') {
            cookieBanner.classList.remove('show');
        }
    }
    
    // Form Validation
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const inputs = registerForm.querySelectorAll('input[required]');
            let isValid = true;
            
            inputs.forEach(function(input) {
                if (!input.value.trim()) {
                    isValid = false;
                    input.style.borderColor = '#E31E24';
                } else {
                    input.style.borderColor = '#ddd';
                }
            });
            
            if (isValid) {
                alert('Регистрация успешна!');
                registerForm.reset();
            } else {
                alert('Пожалуйста, заполните все обязательные поля');
            }
        });
        
        const formInputs = registerForm.querySelectorAll('.form-input');
        formInputs.forEach(function(input) {
            input.addEventListener('input', function() {
                this.style.borderColor = '#ddd';
            });
        });
    }
    
    // Search functionality
    const searchSubmitBtn = document.querySelector('.search-submit-btn');
    if (searchSubmitBtn) {
        searchSubmitBtn.addEventListener('click', function(e) {
            e.preventDefault();
            const searchInput = document.querySelector('.search-input');
            const regionSelect = document.querySelector('.region-select-main');
            
            if (searchInput && searchInput.value.trim()) {
                alert('Поиск: ' + searchInput.value + ' в регионе: ' + (regionSelect ? regionSelect.value : 'Все регионы'));
            } else {
                alert('Пожалуйста, введите название резюме');
            }
        });
    }
    
    // Action buttons
    const addResumeBtn = document.querySelector('.add-resume-btn');
    const addVacancyBtn = document.querySelector('.add-vacancy-btn');
    
    if (addResumeBtn) {
        addResumeBtn.addEventListener('click', function() {
            alert('Переход к добавлению резюме');
        });
    }
    
    if (addVacancyBtn) {
        addVacancyBtn.addEventListener('click', function() {
            window.location.href = 'register.html';
        });
    }
    
    // Phone input formatting
    const phoneInput = document.querySelector('input[type="tel"]');
    if (phoneInput) {
        phoneInput.addEventListener('input', function(e) {
            let value = e.target.value.replace(/\D/g, '');
            e.target.value = value;
        });
    }
    
    // Email validation
    const emailInput = document.querySelector('input[type="email"]');
    if (emailInput) {
        emailInput.addEventListener('blur', function() {
            const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
            if (this.value && !emailPattern.test(this.value)) {
                this.style.borderColor = '#E31E24';
                alert('Пожалуйста, введите корректный email адрес');
            }
        });
    }
    
    // Smooth scroll
    document.querySelectorAll('a[href^="#"]').forEach(function(anchor) {
        anchor.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            if (href !== '#') {
                e.preventDefault();
                const target = document.querySelector(href);
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth' });
                }
            }
        });
    });
});
