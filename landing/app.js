/* ============================================================
   Califnco — i18n + interactions
   Static site, no dependencies. All DOM text is rendered from
   the I18N table below, so nothing stays hardcoded after render.
   ============================================================ */
(function () {
  'use strict';

  /* ---------------- Locales ---------------- */

  var LOCALES = [
    { code: 'en', short: 'EN', og: 'en_US' },
    { code: 'ru', short: 'RU', og: 'ru_RU' },
    { code: 'es-MX', short: 'ES', og: 'es_MX' }
  ];

  var I18N = {
    /* ---------- English (default) ---------- */
    'en': {
      'meta.title': 'Califnco — Smart Water Purifiers for Clean Water at Home',
      'meta.description': 'Califnco builds smart reverse-osmosis water purifiers with an IoT app, a national dealer network and 24/7 service. Clean water, engineered.',

      'a11y.skip': 'Skip to content',
      'a11y.nav': 'Main navigation',
      'a11y.lang': 'Change language',
      'a11y.menu': 'Open menu',

      'brand.name': 'Califnco',
      'brand.home': 'Califnco — home',

      'nav.features': 'Features',
      'nav.products': 'Products',
      'nav.support': 'Support',
      'nav.contact': 'Contact',

      'hero.eyebrow': 'Trusted in 12,000+ homes across Mexico & the US',
      'hero.titleA': 'Pure water,',
      'hero.titleB': 'smart by design.',
      'hero.lead': 'Califnco reverse-osmosis purifiers remove 99.9% of contaminants — and tell you exactly what is in your glass, in real time, from the Califnco app.',
      'hero.actionsNote': 'APK v2.4 · Android 8+ · 24 MB — free for Califnco customers',
      'hero.frameCap': 'AquaCore RO-800 · 8-stage reverse osmosis',
      'hero.imgAlt': 'Califnco purifier pouring a glass of clean water',
      'hero.stat1.v': '12,000+',
      'hero.stat1.l': 'homes purified',
      'hero.stat2.v': '99.9%',
      'hero.stat2.l': 'contaminant removal',
      'hero.stat3.v': '24/7',
      'hero.stat3.l': 'service & support',
      'hero.tds.label': 'Live TDS',
      'hero.tds.value': '38 ppm',
      'hero.tds.status': 'Excellent',
      'hero.rating.value': '4.9 / 5',
      'hero.rating.label': 'average rating · 3,200 reviews',

      'trust.label': 'Certified & compliant',
      'trust.item1': 'NSF/ANSI 58',
      'trust.item2': 'WQA Gold Seal',
      'trust.item3': 'ISO 9001',
      'trust.item4': 'CE · IEC 60335',

      'features.eyebrow': '01 — Why Califnco',
      'features.titleA': 'Everything a water system',
      'features.titleB': 'should have been.',
      'features.lead': 'From the membrane to the mobile app, every part of Califnco is built in-house and monitored after installation.',
      'features.f1.title': '8-stage reverse osmosis',
      'features.f1.desc': 'A 0.0001-micron RO membrane, remineralization and UV polish remove lead, fluoride, microplastics and PFAS — then put healthy minerals back.',
      'features.f1.li1': '0.0001 μm RO membrane',
      'features.f1.li2': 'Remineralization + UV finish',
      'features.f1.li3': 'Filter-life tracking',
      'features.f2.title': 'IoT smart app',
      'features.f2.desc': 'Every purifier ships connected. Track TDS, filter life and daily intake from your phone — and get a reminder before a filter ever runs out.',
      'features.f2.meta': 'iOS · Android · Web dashboard',
      'features.f3.title': 'Dealer network',
      'features.f3.desc': '250+ certified dealers across Mexico and the US install, stock filters and handle warranty — locally, in person.',
      'features.f3.meta': '250+ dealers · 34 cities',
      'features.f4.title': 'Service & support',
      'features.f4.desc': 'Annual maintenance plans, same-week on-site service and real humans on the phone 24/7. Your water quality is our SLA.',
      'features.f4.meta': 'Avg. response: 4 h',

      'products.eyebrow': '02 — Product highlights',
      'products.titleA': 'Purifiers for every',
      'products.titleB': 'kitchen.',
      'products.lead': 'Four bestsellers, one standard of clean. Prices shown for your region.',
      'products.tag1': 'Bestseller',
      'products.tag2': 'New',
      'products.tag3': 'Eco pick',
      'products.tag4': 'Pro',
      'products.p1.name': 'AquaCore RO-800 · Under-sink system',
      'products.p1.desc': '8-stage RO with smart faucet and leak guard.',
      'products.p1.price': '$349',
      'products.p2.name': 'PureFlow Mini · Countertop purifier',
      'products.p2.desc': 'No plumbing — set it on the counter and plug in.',
      'products.p2.price': '$229',
      'products.p3.name': 'Drop Pitcher S1 · Smart pitcher',
      'products.p3.desc': 'Filter-life sensing pitcher for small households.',
      'products.p3.price': '$59',
      'products.p4.name': 'TapFit Pro · Faucet filter',
      'products.p4.desc': 'Instant filtration for rentals and studios.',
      'products.p4.price': '$89',
      'products.buy': 'Add to cart',
      'products.added': 'Added to cart ✓',

      'cta.login': 'Login',
      'cta.download': 'Download App',
      'cta.catalog': 'Browse Catalog',
      'cta.register': 'Register',
      'cta.eyebrow': '03 — Get started',
      'cta.titleA': 'Ready for water',
      'cta.titleB': 'you can measure?',
      'cta.lead': 'Download the app to pair your purifier, or ask a local dealer for a free water test.',
      'cta.dealer': 'Become a dealer',
      'cta.note': 'Free shipping on orders over $99 · 30-day returns',

      'footer.tagline': 'Smart reverse-osmosis water purifiers, engineered and serviced by Califnco.',
      'footer.langLabel': 'Language',
      'footer.colProducts': 'Products',
      'footer.colCompany': 'Company',
      'footer.colContact': 'Contact',
      'footer.linkShop': 'Shop purifiers',
      'footer.linkFilters': 'Filters & parts',
      'footer.linkApp': 'Califnco app',
      'footer.linkAdmin': 'Admin Panel',
      'footer.linkDealers': 'Dealer program',
      'footer.linkSupport': 'Service & support',
      'footer.email': 'hello@califnco.com',
      'footer.phone': '+52 81 8000 2026',
      'footer.address': 'Monterrey, MX · San Diego, CA',
      'footer.rights': '© 2026 Califnco. All rights reserved.',
      'footer.privacy': 'Privacy',
      'footer.terms': 'Terms'
    },

    /* ---------- Russian ---------- */
    'ru': {
      'meta.title': 'Califnco — умные фильтры для чистой воды дома',
      'meta.description': 'Califnco производит умные системы обратного осмоса с IoT-приложением, дилерской сетью и сервисом 24/7. Чистая вода, которую можно измерить.',

      'a11y.skip': 'Перейти к содержанию',
      'a11y.nav': 'Основная навигация',
      'a11y.lang': 'Выбрать язык',
      'a11y.menu': 'Открыть меню',

      'brand.name': 'Califnco',
      'brand.home': 'Califnco — главная',

      'nav.features': 'Возможности',
      'nav.products': 'Продукты',
      'nav.support': 'Поддержка',
      'nav.contact': 'Контакты',

      'hero.eyebrow': 'Нам доверяют 12 000+ домов в Мексике и США',
      'hero.titleA': 'Чистая вода,',
      'hero.titleB': 'с умом внутри.',
      'hero.lead': 'Обратный осмос Califnco удаляет 99,9% загрязнений — и показывает, что именно в вашем стакане, в реальном времени, в приложении Califnco.',
      'hero.actionsNote': 'APK v2.4 · Android 8+ · 24 МБ — бесплатно для клиентов Califnco',
      'hero.frameCap': 'AquaCore RO-800 · обратный осмос, 8 ступеней',
      'hero.imgAlt': 'Фильтр Califnco наливает стакан чистой воды',
      'hero.stat1.v': '12 000+',
      'hero.stat1.l': 'очищенных домов',
      'hero.stat2.v': '99,9%',
      'hero.stat2.l': 'удаление загрязнений',
      'hero.stat3.v': '24/7',
      'hero.stat3.l': 'сервис и поддержка',
      'hero.tds.label': 'TDS онлайн',
      'hero.tds.value': '38 ppm',
      'hero.tds.status': 'Отлично',
      'hero.rating.value': '4,9 / 5',
      'hero.rating.label': 'средняя оценка · 3 200 отзывов',

      'trust.label': 'Сертификаты и соответствие',
      'trust.item1': 'NSF/ANSI 58',
      'trust.item2': 'WQA Gold Seal',
      'trust.item3': 'ISO 9001',
      'trust.item4': 'CE · IEC 60335',

      'features.eyebrow': '01 — Почему Califnco',
      'features.titleA': 'Всё, что должна давать',
      'features.titleB': 'система воды.',
      'features.lead': 'От мембраны до мобильного приложения — каждый узел Califnco мы производим сами и контролируем после установки.',
      'features.f1.title': 'Обратный осмос, 8 ступеней',
      'features.f1.desc': 'Мембрана 0,0001 мкм, реминерализация и УФ-финиш удаляют свинец, фтор, микропластик и PFAS — а полезные минералы возвращают.',
      'features.f1.li1': 'Мембрана RO 0,0001 мкм',
      'features.f1.li2': 'Реминерализация + УФ',
      'features.f1.li3': 'Учёт ресурса фильтров',
      'features.f2.title': 'Умное IoT-приложение',
      'features.f2.desc': 'Каждый фильтр подключён к сети. Следите за TDS, ресурсом картриджей и нормой воды со смартфона — и получайте напоминание до того, как фильтр исчерпает ресурс.',
      'features.f2.meta': 'iOS · Android · Веб-панель',
      'features.f3.title': 'Дилерская сеть',
      'features.f3.desc': 'Более 250 сертифицированных дилеров в Мексике и США: установка, фильтры и гарантия — лично, рядом с вами.',
      'features.f3.meta': '250+ дилеров · 34 города',
      'features.f4.title': 'Сервис и поддержка',
      'features.f4.desc': 'Годовые планы обслуживания, выезд мастера в течение недели и живые люди на связи 24/7. Качество вашей воды — наш SLA.',
      'features.f4.meta': 'Средний ответ: 4 ч',

      'products.eyebrow': '02 — Линейка',
      'products.titleA': 'Фильтры для любой',
      'products.titleB': 'кухни.',
      'products.lead': 'Четыре бестселлера — один стандарт чистоты. Цены указаны для вашего региона.',
      'products.tag1': 'Бестселлер',
      'products.tag2': 'Новинка',
      'products.tag3': 'Эко-выбор',
      'products.tag4': 'Pro',
      'products.p1.name': 'AquaCore RO-800 · Под мойку',
      'products.p1.desc': '8-ступенчатый RO с умным краном и защитой от протечек.',
      'products.p1.price': '29 900 ₽',
      'products.p2.name': 'PureFlow Mini · Настольный',
      'products.p2.desc': 'Без сантехники — поставьте на стол и включите.',
      'products.p2.price': '18 900 ₽',
      'products.p3.name': 'Drop Pitcher S1 · Умный кувшин',
      'products.p3.desc': 'Кувшин с датчиком ресурса фильтра для небольших семей.',
      'products.p3.price': '4 900 ₽',
      'products.p4.name': 'TapFit Pro · Фильтр-насадка',
      'products.p4.desc': 'Мгновенная фильтрация для аренды и студий.',
      'products.p4.price': '7 400 ₽',
      'products.buy': 'В корзину',
      'products.added': 'Добавлено в корзину ✓',

      'cta.login': 'Войти',
      'cta.download': 'Скачать приложение',
      'cta.catalog': 'Каталог товаров',
      'cta.register': 'Регистрация',
      'cta.eyebrow': '03 — Начните',
      'cta.titleA': 'Готовы к воде,',
      'cta.titleB': 'которую можно измерить?',
      'cta.lead': 'Скачайте приложение и подключите фильтр — или попросите местного дилера провести бесплатный тест воды.',
      'cta.dealer': 'Стать дилером',
      'cta.note': 'Бесплатная доставка от 5 000 ₽ · Возврат 30 дней',

      'footer.tagline': 'Умные системы обратного осмоса: разработка, производство и сервис Califnco.',
      'footer.langLabel': 'Язык',
      'footer.colProducts': 'Продукты',
      'footer.colCompany': 'Компания',
      'footer.colContact': 'Контакты',
      'footer.linkShop': 'Купить фильтры',
      'footer.linkFilters': 'Картриджи и запчасти',
      'footer.linkApp': 'Приложение Califnco',
      'footer.linkAdmin': 'Панель администратора',
      'footer.linkDealers': 'Дилерская программа',
      'footer.linkSupport': 'Сервис и поддержка',
      'footer.email': 'hello@califnco.com',
      'footer.phone': '+52 81 8000 2026',
      'footer.address': 'Монтеррей, Мексика · Сан-Диего, США',
      'footer.rights': '© 2026 Califnco. Все права защищены.',
      'footer.privacy': 'Конфиденциальность',
      'footer.terms': 'Условия'
    },

    /* ---------- Mexican Spanish ---------- */
    'es-MX': {
      'meta.title': 'Califnco — purificadores inteligentes para agua limpia en casa',
      'meta.description': 'Califnco fabrica purificadores de ósmosis inversa con app IoT, red de distribuidores y servicio 24/7. Agua limpia, con ingeniería.',

      'a11y.skip': 'Saltar al contenido',
      'a11y.nav': 'Navegación principal',
      'a11y.lang': 'Cambiar idioma',
      'a11y.menu': 'Abrir menú',

      'brand.name': 'Califnco',
      'brand.home': 'Califnco — inicio',

      'nav.features': 'Beneficios',
      'nav.products': 'Productos',
      'nav.support': 'Soporte',
      'nav.contact': 'Contacto',

      'hero.eyebrow': 'La confianza de más de 12,000 hogares en México y EE.UU.',
      'hero.titleA': 'Agua pura,',
      'hero.titleB': 'inteligente por diseño.',
      'hero.lead': 'Los purificadores de ósmosis inversa Califnco eliminan el 99.9% de contaminantes — y te dicen exactamente qué hay en tu vaso, en tiempo real, desde la app Califnco.',
      'hero.actionsNote': 'APK v2.4 · Android 8+ · 24 MB — gratis para clientes Califnco',
      'hero.frameCap': 'AquaCore RO-800 · ósmosis inversa de 8 etapas',
      'hero.imgAlt': 'Purificador Califnco sirviendo un vaso de agua limpia',
      'hero.stat1.v': '12,000+',
      'hero.stat1.l': 'hogares purificados',
      'hero.stat2.v': '99.9%',
      'hero.stat2.l': 'eliminación de contaminantes',
      'hero.stat3.v': '24/7',
      'hero.stat3.l': 'servicio y soporte',
      'hero.tds.label': 'TDS en vivo',
      'hero.tds.value': '38 ppm',
      'hero.tds.status': 'Excelente',
      'hero.rating.value': '4.9 / 5',
      'hero.rating.label': 'calificación promedio · 3,200 reseñas',

      'trust.label': 'Certificado y conforme',
      'trust.item1': 'NSF/ANSI 58',
      'trust.item2': 'WQA Gold Seal',
      'trust.item3': 'ISO 9001',
      'trust.item4': 'CE · IEC 60335',

      'features.eyebrow': '01 — Por qué Califnco',
      'features.titleA': 'Todo lo que un sistema de agua',
      'features.titleB': 'debería ser.',
      'features.lead': 'De la membrana a la app móvil, cada parte de Califnco se fabrica internamente y se monitorea después de la instalación.',
      'features.f1.title': 'Ósmosis inversa de 8 etapas',
      'features.f1.desc': 'Una membrana de 0.0001 micras, remineralización y pulido UV eliminan plomo, fluoruro, microplásticos y PFAS — y devuelven minerales saludables.',
      'features.f1.li1': 'Membrana RO de 0.0001 μm',
      'features.f1.li2': 'Remineralización + pulido UV',
      'features.f1.li3': 'Control de vida del filtro',
      'features.f2.title': 'App inteligente IoT',
      'features.f2.desc': 'Cada purificador viene conectado. Monitorea TDS, vida del filtro y consumo diario desde tu teléfono — y recibe un aviso antes de que el filtro se agote.',
      'features.f2.meta': 'iOS · Android · Panel web',
      'features.f3.title': 'Red de distribuidores',
      'features.f3.desc': 'Más de 250 distribuidores certificados en México y EE.UU. instalan, tienen refacciones y manejan garantías — localmente, en persona.',
      'features.f3.meta': '250+ distribuidores · 34 ciudades',
      'features.f4.title': 'Servicio y soporte',
      'features.f4.desc': 'Planes de mantenimiento anual, servicio a domicilio en la misma semana y personas reales al teléfono 24/7. La calidad de tu agua es nuestro SLA.',
      'features.f4.meta': 'Respuesta promedio: 4 h',

      'products.eyebrow': '02 — Productos destacados',
      'products.titleA': 'Purificadores para cada',
      'products.titleB': 'cocina.',
      'products.lead': 'Cuatro favoritos, un solo estándar de pureza. Precios mostrados para tu región.',
      'products.tag1': 'Más vendido',
      'products.tag2': 'Nuevo',
      'products.tag3': 'Ecológico',
      'products.tag4': 'Pro',
      'products.p1.name': 'AquaCore RO-800 · Bajo el fregadero',
      'products.p1.desc': 'RO de 8 etapas con grifo inteligente y protección contra fugas.',
      'products.p1.price': '$6,490 MXN',
      'products.p2.name': 'PureFlow Mini · De mostrador',
      'products.p2.desc': 'Sin plomería — colócalo en la mesa y conéctalo.',
      'products.p2.price': '$4,290 MXN',
      'products.p3.name': 'Drop Pitcher S1 · Jarra inteligente',
      'products.p3.desc': 'Jarra con sensor de vida de filtro para hogares pequeños.',
      'products.p3.price': '$1,090 MXN',
      'products.p4.name': 'TapFit Pro · Filtro de grifo',
      'products.p4.desc': 'Filtración al instante para rentas y estudios.',
      'products.p4.price': '$1,690 MXN',
      'products.buy': 'Agregar al carrito',
      'products.added': 'Agregado al carrito ✓',

      'cta.login': 'Iniciar sesión',
      'cta.download': 'Descargar app',
      'cta.catalog': 'Ver catálogo',
      'cta.register': 'Registro',
      'cta.eyebrow': '03 — Empieza ahora',
      'cta.titleA': '¿Listo para agua',
      'cta.titleB': 'que puedes medir?',
      'cta.lead': 'Descarga la app y conecta tu purificador — o pide a un distribuidor local una prueba de agua gratis.',
      'cta.dealer': 'Ser distribuidor',
      'cta.note': 'Envío gratis en pedidos mayores a $99 · Devoluciones en 30 días',

      'footer.tagline': 'Purificadores inteligentes de ósmosis inversa, diseñados y servidos por Califnco.',
      'footer.langLabel': 'Idioma',
      'footer.colProducts': 'Productos',
      'footer.colCompany': 'Empresa',
      'footer.colContact': 'Contacto',
      'footer.linkShop': 'Comprar purificadores',
      'footer.linkFilters': 'Filtros y refacciones',
      'footer.linkApp': 'App Califnco',
      'footer.linkAdmin': 'Panel de administración',
      'footer.linkDealers': 'Programa de distribuidores',
      'footer.linkSupport': 'Servicio y soporte',
      'footer.email': 'hello@califnco.com',
      'footer.phone': '+52 81 8000 2026',
      'footer.address': 'Monterrey, MX · San Diego, CA',
      'footer.rights': '© 2026 Califnco. Todos los derechos reservados.',
      'footer.privacy': 'Privacidad',
      'footer.terms': 'Términos'
    }
  };

  var STORAGE_KEY = 'califnco-locale';
  var current = 'en';

  function t(key) {
    if (I18N[current] && Object.prototype.hasOwnProperty.call(I18N[current], key)) {
      return I18N[current][key];
    }
    return Object.prototype.hasOwnProperty.call(I18N.en, key) ? I18N.en[key] : '';
  }

  /* ---------------- Rendering ---------------- */

  function renderStatic() {
    var nodes = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < nodes.length; i++) {
      nodes[i].textContent = t(nodes[i].getAttribute('data-i18n'));
    }

    var attrNodes = document.querySelectorAll('[data-i18n-attr]');
    for (var j = 0; j < attrNodes.length; j++) {
      var pairs = attrNodes[j].getAttribute('data-i18n-attr').split(';');
      for (var k = 0; k < pairs.length; k++) {
        var eq = pairs[k].indexOf('=');
        if (eq < 1) continue;
        attrNodes[j].setAttribute(pairs[k].slice(0, eq).trim(), t(pairs[k].slice(eq + 1).trim()));
      }
    }

    document.title = t('meta.title');

    var desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute('content', t('meta.description'));

    var ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', t('meta.title'));
    var ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', t('meta.description'));

    var ogLocale = document.querySelector('meta[property="og:locale"]');
    if (ogLocale) {
      var loc = localeByCode(current);
      ogLocale.setAttribute('content', loc ? loc.og : 'en_US');
    }

    document.documentElement.lang = current;
  }

  function renderSwitchers() {
    var groups = document.querySelectorAll('[data-lang-switch]');
    for (var g = 0; g < groups.length; g++) {
      var btns = groups[g].querySelectorAll('[data-lang]');
      for (var b = 0; b < btns.length; b++) {
        var active = btns[b].getAttribute('data-lang') === current;
        btns[b].classList.toggle('is-active', active);
        btns[b].setAttribute('aria-pressed', active ? 'true' : 'false');
      }
    }
  }

  function buildSwitchers() {
    var groups = document.querySelectorAll('[data-lang-switch]');
    for (var g = 0; g < groups.length; g++) {
      var group = groups[g];
      group.textContent = '';
      for (var i = 0; i < LOCALES.length; i++) {
        if (i > 0) {
          var sep = document.createElement('span');
          sep.className = 'lang__sep';
          sep.setAttribute('aria-hidden', 'true');
          sep.textContent = '|';
          group.appendChild(sep);
        }
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'lang__btn';
        btn.setAttribute('data-lang', LOCALES[i].code);
        btn.textContent = LOCALES[i].short;
        btn.addEventListener('click', onLangClick);
        group.appendChild(btn);
      }
    }
  }

  function localeByCode(code) {
    for (var i = 0; i < LOCALES.length; i++) {
      if (LOCALES[i].code === code) return LOCALES[i];
    }
    return null;
  }

  function onLangClick(e) {
    setLang(e.currentTarget.getAttribute('data-lang'));
  }

  /* ---------------- Language switching ---------------- */

  function detectLocale() {
    try {
      var saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        // normalize to the I18N key set (en | ru | es-MX); respect the user's saved choice
        var code = saved.indexOf('es') === 0 ? 'es-MX' : (saved.indexOf('ru') === 0 ? 'ru' : 'en');
        if (I18N[code]) return code;
      }
    } catch (err) { /* storage unavailable — fall through */ }

    var langs = navigator.languages || [navigator.language || 'en'];
    for (var i = 0; i < langs.length; i++) {
      var lang = String(langs[i]).toLowerCase();
      if (lang.indexOf('ru') === 0) return 'ru';
      if (lang.indexOf('es') === 0) return 'es-MX';
      if (lang.indexOf('en') === 0) return 'en';
    }
    return 'en';
  }

  function setLang(code, animate) {
    if (!I18N[code]) code = 'en';
    current = code;

    if (animate !== false) {
      document.body.classList.add('lang-swapping');
      window.setTimeout(function () {
        document.body.classList.remove('lang-swapping');
      }, 170);
    }

    renderStatic();
    renderSwitchers();

    try {
      window.localStorage.setItem(STORAGE_KEY, code);
    } catch (err) { /* ignore */ }
    // Keep catalog + store in sync: re-fetch localized product names + prices
    if (window.__lcRefresh) window.__lcRefresh();
    if (window.__storeRefresh) window.__storeRefresh();
  }

  /* ---------------- Header / mobile menu ---------------- */

  function initHeader() {
    var header = document.querySelector('.site-header');
    var burger = document.querySelector('.hamburger');
    var menu = document.getElementById('mobile-menu');
    if (!header) return;

    var onScroll = function () {
      header.classList.toggle('is-scrolled', window.scrollY > 8);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    if (!burger || !menu) return;

    var closeMenu = function () {
      burger.setAttribute('aria-expanded', 'false');
      burger.setAttribute('aria-label', t('a11y.menu'));
      menu.hidden = true;
    };

    burger.addEventListener('click', function () {
      var open = burger.getAttribute('aria-expanded') === 'true';
      if (open) {
        closeMenu();
      } else {
        burger.setAttribute('aria-expanded', 'true');
        burger.setAttribute('aria-label', t('a11y.menu'));
        menu.hidden = false;
      }
    });

    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) closeMenu();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') {
        closeMenu();
        burger.focus();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth >= 900) closeMenu();
    });
  }

  /* ---------------- Reveal on scroll ---------------- */

  function initReveal() {
    var items = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      for (var i = 0; i < items.length; i++) items[i].classList.add('is-in');
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      for (var i = 0; i < entries.length; i++) {
        if (entries[i].isIntersecting) {
          entries[i].target.classList.add('is-in');
          io.unobserve(entries[i].target);
        }
      }
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });

    var groupIndex = 0;
    for (var j = 0; j < items.length; j++) {
      items[j].style.setProperty('--d', (groupIndex % 4) * 90 + 'ms');
      groupIndex++;
      io.observe(items[j]);
    }
  }

  /* ---------------- Toast (add to cart) ---------------- */

  var toastTimer = null;

  function showToast(message) {
    var toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove('is-visible');
    }, 2000);
  }

  function initCart() {
    var buttons = document.querySelectorAll('[data-add-cart]');
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].addEventListener('click', function () {
        showToast(t('products.added'));
      });
    }
  }

  /* ---------------- Boot ---------------- */

  function init() {
    buildSwitchers();
    current = detectLocale();
    setLang(current, false);
    initHeader();
    initReveal();
    initCart();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
