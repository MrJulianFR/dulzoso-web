// Pedido a domicilio: elegir, personalizar y enviar por WhatsApp.
(function () {
  const WHATSAPP = '573003477505';
  const LINES = {
    obleas:   { name: 'Obleas', icon: 'oblea-ilustracion', w: 480, h: 371 },
    pancakes: { name: 'Mini pancakes', icon: 'pancakes-ilustracion', w: 480, h: 304 },
    bolis:    { name: 'Bolis', icon: 'bolis', w: 481, h: 319 }
  };
  // h: alto de la foto a 480 px de ancho.
  const PRODUCTS = [
    { id:'oa',  line:'obleas', name:'Arequipe Sencilla', img:'arequipeSencilla', h:384, price:10000, desc:'Oblea + arequipe + queso fresco', salsas:1, toppings:1, frutas:0 },
    { id:'on',  line:'obleas', name:'Nutella Sencilla',  img:'nutellaSencilla',  h:384, price:13000, desc:'Oblea + Nutella + queso fresco', salsas:0, toppings:1, frutas:0 },
    { id:'oap', line:'obleas', name:'Arequipe Premium',  img:'arequipePremium',  h:384, price:15000, desc:'Doble capa · crema de la casa + 1 fruta + 2 toppings + 1 salsa', salsas:1, toppings:2, frutas:1 },
    { id:'onp', line:'obleas', name:'Nutella Premium',   img:'nutellaPremium',   h:384, price:18000, desc:'Doble capa · crema de la casa + 2 toppings + 1 salsa', salsas:1, toppings:2, frutas:0 },
    { id:'ods', line:'obleas', name:'Doble Street',      img:'dobleStreet',      h:262, price:19000, desc:'Mitad arequipe + mitad Nutella · fresas + Oreo + salsa de chocolate', salsas:0, toppings:0, frutas:0, preTop:['Arequipe + Nutella','Queso fresco','Crema de la casa','Fresas','Oreo triturada','Salsa de chocolate'] },
    { id:'md5', line:'pancakes', name:'Mini Dulce x5',    img:'miniDulcex5',    h:268, price:5000,  desc:'5 minis + 1 topping + 1 salsa', salsas:1, toppings:1, frutas:0 },
    { id:'mc8', line:'pancakes', name:'Mini Crunch x8',   img:'miniCrunchx8',   h:262, price:9000,  desc:'8 minis + 2 toppings + 1 salsa', salsas:1, toppings:2, frutas:0 },
    { id:'mp8', line:'pancakes', name:'Mini Premium x8',  img:'miniPremiumx8',  h:262, price:12000, desc:'8 minis + 1 fruta + 2 toppings + 1 salsa', salsas:1, toppings:2, frutas:1 },
    { id:'mv8', line:'pancakes', name:'Mini Volcano x8',  img:'miniVolcanox8',  h:262, price:15000, desc:'8 minis + brownie troceado (incluido) + 3 toppings + 2 salsas', salsas:2, toppings:3, frutas:0 },
    { id:'ps25',line:'pancakes', name:'Party Street x25', img:'partyStreetx25', h:262, price:25000, desc:'25 minis + 3 toppings + 3 salsas + 1 fruta', salsas:3, toppings:3, frutas:1 },
    { id:'bchoco', line:'bolis', name:'Choco Berry',    price:6000, desc:'Chocolate cremoso · fresas · crema suave', quick:true, preTop:['Chocolate cremoso','Fresas','Crema suave'] },
    { id:'boreo',  line:'bolis', name:'Oreo Blast',     price:5500, desc:'Crema suave · Oreo triturado · chocolate cookies and cream', quick:true, preTop:['Crema suave','Oreo triturado','Chocolate cookies and cream'] },
    { id:'bmarac', line:'bolis', name:'Maracuyá Cream', price:6000, desc:'Maracuyá · crema suave', quick:true, preTop:['Maracuyá','Crema suave'] }
  ];
  const CHOICES = {
    toppings: { title:'Toppings', one:'topping', extra:'top_ex', items:['Oreo triturada','Festival triturada','Chispas de chocolate','Kipitos','Gusanitos','Granola','Coco rallado'] },
    salsas:   { title:'Salsas',   one:'salsa',   extra:'sal_ex', items:['Arequipe','Chocolate','Mora','Lecherita'] },
    frutas:   { title:'Frutas',   one:'fruta',   extra:'frut_ex', items:['Fresas','Duraznos','Banano','Mango'] }
  };
  const EXTRAS = [
    { id:'top_ex',     name:'Topping extra',    price:1000, hint:'Oreo, Festival, Kipitos, Gusanitos, Chispas, Coco o Granola' },
    { id:'sal_ex',     name:'Salsa extra',      price:1000, hint:'Arequipe, chocolate, mora o lecherita' },
    { id:'frut_ex',    name:'Fruta extra',      price:2000, hint:'Fresas, banano, mango o durazno' },
    { id:'nut_ex',     name:'Nutella extra',    price:3000, hint:'Capa extra o topping premium' },
    { id:'brownie_ex', name:'Brownie troceado', price:3000, hint:'Ideal para pancakes, obleas y Volcano' }
  ];
  const MAX_QTY = 10;
  const CART_KEY = 'dulzoso_pedido';

  const $ = id => document.getElementById(id);
  const fmt = n => '$' + n.toLocaleString('es-CO');
  const product = id => PRODUCTS.find(p => p.id === id);
  // Crea elementos sin interpretar HTML.
  function el(tag, props = {}, ...children) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) {
      if (k === 'text') node.textContent = v;
      else if (k === 'on') node.addEventListener('click', v);
      else node.setAttribute(k, v);
    }
    node.append(...children);
    return node;
  }

  let current = null;   // selección en curso
  const drafts = {};    // selecciones sin agregar, por producto
  const phone = matchMedia('(max-width:900px)');
  let cart = loadCart();

  // El carrito sobrevive a la navegación dentro de la pestaña. No incluye datos personales.
  function loadCart() {
    try {
      const saved = JSON.parse(sessionStorage.getItem(CART_KEY)) || [];
      return saved.filter(i => product(i.id) && Number.isInteger(i.qty) && i.qty > 0 && i.extras &&
        ['toppings', 'salsas', 'frutas'].every(k => Array.isArray(i[k])));
    } catch { return []; }
  }
  function saveCart() {
    try { sessionStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch { /* almacenamiento bloqueado */ }
  }
  const unitPrice = item => product(item.id).price +
    EXTRAS.reduce((sum, ex) => sum + ex.price * (item.extras[ex.id] || 0), 0);
  const cartTotal = () => cart.reduce((sum, i) => sum + unitPrice(i) * i.qty, 0);
  const cartCount = () => cart.reduce((sum, i) => sum + i.qty, 0);

  function details(item) {
    const p = product(item.id);
    const out = [];
    if (p.preTop) out.push(['Incluye', p.preTop]);
    for (const [key, c] of Object.entries(CHOICES)) if (item[key].length) out.push([c.title, item[key]]);
    const extras = EXTRAS.filter(e => item.extras[e.id]).map(e => `${e.name} x${item.extras[e.id]}`);
    if (extras.length) out.push(['Extras', extras]);
    return out.map(([label, list]) => `${label}: ${list.join(', ')}`);
  }

  function addToCart(item) {
    const sig = i => JSON.stringify([i.id, [...i.toppings].sort(), [...i.salsas].sort(), [...i.frutas].sort(), EXTRAS.map(e => i.extras[e.id] || 0)]);
    const same = cart.find(i => sig(i) === sig(item));
    if (same) same.qty += item.qty; else cart.push(item);
    saveCart();
    toast(`${item.qty > 1 ? item.qty + '× ' : ''}${product(item.id).name} agregado al pedido`);
    renderCartBar();
  }

  let toastTimer;
  function toast(msg) {
    const t = $('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2600);
  }

  let step = 1;
  function showStep(n, focus = true) {
    step = n;
    $('contenido').dataset.step = n;
    for (let i = 1; i <= 3; i++) {
      $('step' + i).classList.toggle('active', i === n);
      const pb = $('pb' + i);
      pb.classList.toggle('active', i === n);
      pb.classList.toggle('done', i < n);
      if (i === n) pb.setAttribute('aria-current', 'step'); else pb.removeAttribute('aria-current');
    }
    if (n === 3) renderCheckout();
    renderCartBar();
    if (focus) {
      // En celular se salta el encabezado para que las opciones empiecen arriba.
      if (n === 2 && phone.matches) $('step2').scrollIntoView({ behavior: 'instant' });
      else window.scrollTo({ top: 0 });
      $('t' + n).focus({ preventScroll: true });
    }
  }

  function renderCartBar() {
    const n = cartCount();
    $('cartBar').hidden = n === 0 || step !== 1;
    $('cartText').textContent = `${n} ${n === 1 ? 'producto' : 'productos'} · ${fmt(cartTotal())}`;
  }

  function stepper(label, get, set, min) {
    const out = el('output', { text: String(get()) });
    const change = d => () => {
      const v = Math.min(MAX_QTY, Math.max(min, get() + d));
      out.textContent = v;
      set(v);
    };
    return el('div', { class: 'qty', role: 'group', 'aria-label': label },
      el('button', { type: 'button', 'aria-label': `Quitar: ${label}`, text: '−', on: change(-1) }), out,
      el('button', { type: 'button', 'aria-label': `Agregar: ${label}`, text: '+', on: change(1) }));
  }

  // ─── Paso 1 ──────────────────────────────────────────────
  function productCard(p) {
    const card = el('div', { class: 'prod', id: 'p-' + p.id });
    const main = el('button', { type: 'button', class: 'prod-main' });
    if (p.img) main.append(el('img', { src: `assets/img/${p.img}-480.webp`, width: 480, height: p.h, alt: '', loading: 'lazy' }));
    main.append(el('span', {},
      el('span', { class: 'prod-top' }, el('span', { class: 'prod-name', text: p.name }), el('span', { class: 'prod-price', text: fmt(p.price) })),
      el('span', { class: 'prod-desc', text: p.desc }),
      el('span', { class: 'prod-cta', text: p.quick ? 'Elegir cantidad' : 'Personalizar →' })));
    card.append(main);

    if (!p.quick) { main.addEventListener('click', () => startCustom(p)); return card; }

    let qty = 1;
    const quick = el('div', { class: 'quick' });
    quick.hidden = true;
    main.setAttribute('aria-expanded', 'false');
    const toggle = open => {
      quick.hidden = !open;
      card.classList.toggle('open', open);
      main.setAttribute('aria-expanded', String(open));
    };
    const count = stepper(p.name, () => qty, v => { qty = v; }, 1);
    quick.append(count, el('button', { type: 'button', class: 'btn btn-primary', text: 'Agregar al pedido', on: () => {
      addToCart({ id: p.id, qty, toppings: [], salsas: [], frutas: [], extras: {} });
      qty = 1; count.querySelector('output').textContent = '1';
      toggle(false); main.focus();
    } }));
    main.addEventListener('click', () => toggle(quick.hidden));
    card.append(quick);
    return card;
  }

  function renderProducts() {
    for (const [key, line] of Object.entries(LINES)) {
      const grid = el('div', { class: 'prod-grid' });
      PRODUCTS.filter(p => p.line === key).forEach(p => grid.append(productCard(p)));
      $('prodGrid').append(el('h3', { class: 'line-title', id: 'sec-' + key, text: line.name }), grid);
    }
  }

  // ─── Paso 2 ──────────────────────────────────────────────
  const max = key => Math.min((product(current.id)[key] || 0) + (current.extras[CHOICES[key].extra] || 0), CHOICES[key].items.length);

  function startCustom(p) {
    current = drafts[p.id] ||= { id: p.id, qty: 1, toppings: [], salsas: [], frutas: [], extras: {} };
    $('t2').textContent = `Personaliza: ${p.name}`;
    $('qtyVal').textContent = current.qty;
    $('sumError').hidden = true;
    expandSummary(false);
    const main = $('custMain');
    main.replaceChildren();
    const refresh = {};

    for (const [key, c] of Object.entries(CHOICES)) {
      const count = el('p', { class: 'count', 'aria-live': 'polite' });
      const chips = el('div', { class: 'chips' });
      const set = el('fieldset', {}, el('legend', { text: c.title }), count, chips);
      c.items.forEach(name => chips.append(el('button', { type: 'button', class: 'chip', 'aria-pressed': 'false', text: name, on: () => {
        const i = current[key].indexOf(name);
        if (i > -1) current[key].splice(i, 1);
        else if (current[key].length < max(key)) current[key].push(name);
        refresh[key]();
      } })));
      refresh[key] = () => {
        const m = max(key);
        current[key].length = Math.min(current[key].length, m);
        set.hidden = m === 0;
        count.textContent = `Elige ${m}. Llevas ${current[key].length} de ${m}.`;
        [...chips.children].forEach(chip => {
          const on = current[key].includes(chip.textContent);
          chip.setAttribute('aria-pressed', String(on));
          chip.disabled = !on && current[key].length >= m;
        });
        renderSummary();
      };
      main.append(set);
    }

    const extras = el('fieldset', {}, el('legend', { text: 'Adicionales (opcional)' }));
    EXTRAS.forEach(ex => extras.append(el('div', { class: 'extra' },
      el('div', {}, el('strong', { text: ex.name }), el('small', { text: `+${fmt(ex.price)} c/u · ${ex.hint}` })),
      stepper(ex.name, () => current.extras[ex.id] || 0, v => {
        current.extras[ex.id] = v;
        const key = Object.keys(CHOICES).find(k => CHOICES[k].extra === ex.id);
        if (key) refresh[key](); else renderSummary();
      }, 0))));
    main.append(extras);
    Object.values(refresh).forEach(f => f());
    showStep(2);
  }

  function expandSummary(open) {
    $('sumToggle').setAttribute('aria-expanded', String(open));
    $('sumToggle').textContent = open ? 'Ocultar selección' : 'Ver selección';
  }
  $('sumToggle').addEventListener('click', () => expandSummary($('sumToggle').getAttribute('aria-expanded') !== 'true'));

  function renderSummary() {
    const p = product(current.id);
    const unit = unitPrice(current);
    $('sumProduct').textContent = p.name;
    const lines = details(current);
    $('sumLines').replaceChildren(...(lines.length ? lines : ['Aún no has elegido ingredientes.']).map(t => el('li', { text: t })));
    $('sumPrice').textContent = fmt(unit);
    $('addToOrder').textContent = current.qty > 1
      ? `Agregar ${current.qty} · ${fmt(unit * current.qty)}`
      : `Agregar al pedido · ${fmt(unit)}`;
  }

  function changeQty(d) {
    current.qty = Math.min(MAX_QTY, Math.max(1, current.qty + d));
    $('qtyVal').textContent = current.qty;
    renderSummary();
  }
  $('qtyDown').addEventListener('click', () => changeQty(-1));
  $('qtyUp').addEventListener('click', () => changeQty(1));

  $('addToOrder').addEventListener('click', () => {
    const p = product(current.id);
    const missing = Object.entries(CHOICES)
      .filter(([key]) => current[key].length < (p[key] || 0))
      .map(([key, c]) => { const n = p[key] - current[key].length; return `${n} ${c.one}${n > 1 ? 's' : ''}`; });
    if (missing.length) {
      $('sumError').textContent = 'Falta elegir: ' + missing.join(', ');
      $('sumError').hidden = false;
      return;
    }
    addToCart(current);
    delete drafts[current.id];
    showStep(1);
  });

  // ─── Paso 3 ──────────────────────────────────────────────
  function renderCheckout() {
    const list = $('orderItems');
    list.replaceChildren(...cart.map((item, index) => {
      const p = product(item.id);
      return el('li', {},
        el('div', { class: 'item-top' },
          el('span', { text: item.qty > 1 ? `${p.name} × ${item.qty}` : p.name }),
          el('span', { text: fmt(unitPrice(item) * item.qty) })),
        el('p', { class: 'item-detail', text: details(item).join(' · ') }),
        el('button', { type: 'button', class: 'remove', text: item.qty > 1 ? 'Quitar una' : 'Eliminar', 'aria-label': `${item.qty > 1 ? 'Quitar una' : 'Eliminar'}: ${p.name}`, on: () => {
          if (item.qty > 1) item.qty--; else cart.splice(index, 1);
          saveCart(); renderCheckout(); renderCartBar(); $('t3').focus({ preventScroll: true });
        } }));
    }));
    if (!cart.length) list.append(el('li', { text: 'Aún no has agregado productos.' }));
    $('orderTotal').textContent = fmt(cartTotal());
  }

  $('orderForm').addEventListener('submit', e => {
    e.preventDefault();
    const error = $('orderError');
    const fail = msg => { error.textContent = msg; error.hidden = false; };
    if (!cart.length) return fail('Tu pedido está vacío. Agrega al menos un producto.');
    let firstBad = null;
    ['oNombre', 'oDireccion', 'oWA'].forEach(id => {
      const bad = !$(id).value.trim();
      $(id).setAttribute('aria-invalid', String(bad));
      if (bad && !firstBad) firstBad = $(id);
    });
    if (firstBad) { firstBad.focus(); return fail('Completa tu nombre, dirección y WhatsApp.'); }
    error.hidden = true;

    const items = cart.map((item, i) => {
      const p = product(item.id);
      const name = item.qty > 1 ? `${p.name} x${item.qty}` : p.name;
      return `\n*${i + 1}. ${name}* - ${fmt(unitPrice(item) * item.qty)}` + details(item).map(d => `\n   ${d}`).join('');
    }).join('');
    const nota = $('oNota').value.trim();
    const msg = `*Hola Dulzoso! Quiero hacer un pedido:*\n${items}\n\n--------------------\n*Direccion:* ${$('oDireccion').value.trim()}\n*Nombre:* ${$('oNombre').value.trim()}\n*WhatsApp:* ${$('oWA').value.trim()}${nota ? `\n*Nota:* ${nota}` : ''}\n\n*Total: ${fmt(cartTotal())} COP*\n\nPueden confirmar disponibilidad y tiempo de entrega? Gracias!`;
    window.open(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
  });

  $('back2').addEventListener('click', () => showStep(1));
  $('back3').addEventListener('click', () => showStep(1));
  $('cartBar').addEventListener('click', () => showStep(3));

  renderProducts();
  renderCartBar();

  // Enlaces directos desde la carta: ?producto=ID o ?linea=obleas|pancakes|bolis
  const params = new URLSearchParams(location.search);
  const wanted = product(params.get('producto'));
  const linea = params.get('linea') === 'waffles' ? 'pancakes' : params.get('linea');
  if (wanted && !wanted.quick) startCustom(wanted);
  else if (wanted) {
    const card = $('p-' + wanted.id);
    card.querySelector('.prod-main').click();
    card.scrollIntoView({ block: 'center' });
  } else if (Object.hasOwn(LINES, linea)) $('sec-' + linea).scrollIntoView();
})();
