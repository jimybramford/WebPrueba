
// --- Data (demo) ---
const PRODUCTS = [
  {id:1, name:'Polera Básica Premium', price:45, img:'assets/img/prod-1.svg', desc:'100% algodón peruano, perfecta para el día a día.', categoria:'Hombres', colores:['Negro','Beige','Blanco'], tallas:['S','M','L','XL']},
  {id:2, name:'Joggers Premium', price:75, img:'assets/img/prod-2.svg', desc:'Máxima comodidad en algodón suave.', categoria:'Hombres', colores:['Gris','Negro'], tallas:['S','M','L']},
  {id:3, name:'Polo Manga Larga', price:65, img:'assets/img/prod-3.svg', desc:'Elegancia casual para cualquier ocasión.', categoria:'Mujeres', colores:['Azul','Blanco','Negro'], tallas:['S','M','L']},
  {id:4, name:'Cafarena Kids', price:39, img:'assets/img/prod-1.svg', desc:'Suave y abrigadora, ideal para niños.', categoria:'Niños', colores:['Celeste','Blanco'], tallas:['4','6','8','10','12']},
  {id:5, name:'Set Polera + Jogger', price:120, img:'assets/img/prod-2.svg', desc:'Combo premium para toda la semana.', categoria:'Hombres', colores:['Gris','Negro'], tallas:['S','M','L','XL']},
  {id:6, name:'Polo Básico Pima', price:55, img:'assets/img/prod-3.svg', desc:'Algodón Pima de alta calidad.', categoria:'Mujeres', colores:['Beige','Blanco','Negro'], tallas:['S','M','L']},
];

// --- Utilities ---
const $ = (sel, ctx=document)=>ctx.querySelector(sel);
const $$ = (sel, ctx=document)=>Array.from(ctx.querySelectorAll(sel));
const params = new URLSearchParams(location.search);
function money(s) { return 'S/ ' + Number(s).toFixed(0); }

// --- Nav ---
function toggleMenu(){ $('#main-nav').classList.toggle('open'); }

// --- Cart (localStorage) ---
function getCart(){ return JSON.parse(localStorage.getItem('monzzai_cart')||'[]'); }
function setCart(c){ localStorage.setItem('monzzai_cart', JSON.stringify(c)); updateCartCount(); }
function updateCartCount(){ const c=getCart().reduce((a,i)=>a+i.qty,0); const el=$('#cart-count'); if(el) el.textContent=c; }
function addToCart(){
  const id=Number(params.get('id'));
  const product=PRODUCTS.find(p=>p.id===id);
  const sizeBtn = $('.chips#sizes .chip.active');
  const size = sizeBtn ? sizeBtn.dataset.value : null;
  const color = $('#color') ? $('#color').value.trim() : '';
  if(!product){ alert('Producto no encontrado'); return; }
  if(product.tallas?.length && !size){ alert('Selecciona una talla'); return; }
  const cart=getCart();
  const key = `${id}-${size||''}-${color}`;
  const existing = cart.find(i=>i.key===key);
  if(existing){ existing.qty+=1; } else { cart.push({key,id, size, color, qty:1, price:product.price, name:product.name, img:product.img}); }
  setCart(cart);
  alert('Añadido al carrito');
}
function removeFromCart(key){
  const cart=getCart().filter(i=>i.key!==key);
  setCart(cart); renderCart();
}

// --- Catalog ---
function renderCatalog(list){
  const container = $('#catalog-list');
  if(!container) return;
  container.innerHTML = list.map(p=>`
    <a class="card product" href="producto.html?id=${p.id}">
      <img src="${p.img}" alt="${p.name}">
      <div class="p-16">
        <h3>${p.name}</h3>
        <p class="muted">${p.desc}</p>
        <div class="price">${money(p.price)}</div>
      </div>
    </a>`).join('');
}
function applyFilters(){
  const selectedSizes = $$('#chip-sizes .chip.active').map(b=>b.dataset.value.toLowerCase());
  const color = ($('#color-input')?.value||'').toLowerCase();
  const categoria = $('#categoria-select')?.value || '';
  const list = PRODUCTS.filter(p=>{
    const okCat = !categoria || p.categoria===categoria;
    const okColor = !color || p.colores.some(c=>c.toLowerCase().includes(color));
    const okSize = selectedSizes.length===0 || p.tallas.some(t=>selectedSizes.includes(t.toLowerCase()));
    return okCat && okColor && okSize;
  });
  renderCatalog(list);
}
function setupChips(){
  $$('#chip-sizes .chip').forEach(ch=>{
    ch.addEventListener('click', ()=> ch.classList.toggle('active'));
  });
}

// --- Product detail ---
function renderProduct(){
  const id = Number(params.get('id'));
  const p = PRODUCTS.find(x=>x.id===id) || PRODUCTS[0];
  if($('#product-image')) $('#product-image').src = p.img;
  if($('#product-name')) $('#product-name').textContent = p.name;
  if($('#product-desc')) $('#product-desc').textContent = p.desc;
  if($('#product-price')) $('#product-price').textContent = money(p.price);
  const sizes = $('#sizes');
  if(sizes){
    sizes.innerHTML = (p.tallas||[]).map(t=>`<button class="chip" data-value="${t}">${t}</button>`).join('');
    $$('#sizes .chip').forEach(b=> b.addEventListener('click', ()=>{
      $$('#sizes .chip').forEach(x=>x.classList.remove('active'));
      b.classList.add('active');
    }));
  }
}

// --- Cart page ---
function renderCart(){
  const wrap = $('#cart-items');
  if(!wrap) return;
  const cart = getCart();
  if(cart.length===0){ wrap.innerHTML='<p class="muted">Tu carrito está vacío.</p>'; $('#cart-total').textContent = 'S/ 0'; return; }
  wrap.innerHTML = cart.map(i=>`
    <div class="item">
      <div>
        <strong>${i.name}</strong>
        <div class="muted small">${i.size?('Talla '+i.size+' · '):''}${i.color||''}</div>
      </div>
      <div>${i.qty} u.</div>
      <div>${money(i.price)}</div>
      <button class="btn small" onclick="removeFromCart('${i.key}')">Quitar</button>
    </div>
  `).join('');
  const total = cart.reduce((a,i)=>a+i.price*i.qty,0);
  $('#cart-total').textContent = money(total);
}

// --- Checkout (demo) ---
function fakePay(e){
  e.preventDefault();
  const total = getCart().reduce((a,i)=>a+i.price*i.qty,0);
  alert('Pedido confirmado. Total: ' + money(total) + '. Te contactaremos por WhatsApp.');
  localStorage.removeItem('monzzai_cart');
  location.href='index.html';
}

// --- Contact (demo) ---
function sendContact(e){
  e.preventDefault();
  alert('Gracias por escribirnos, te responderemos a '+ $('#c-email').value);
}

// --- Init ---
document.addEventListener('DOMContentLoaded', ()=>{
  updateCartCount();
  setupChips();
  // Catalog initial state
  if($('#catalog-list')){
    renderCatalog(PRODUCTS);
    const catParam = new URLSearchParams(location.search).get('categoria');
    if(catParam){ $('#categoria-select').value = catParam; applyFilters(); }
  }
  // Product detail
  if($('#product-name')) renderProduct();
  // Cart page
  if($('#cart-items')) renderCart();
});
