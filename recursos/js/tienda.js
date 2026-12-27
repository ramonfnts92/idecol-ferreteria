const $ = s=>document.querySelector(s)
const whatsapp='https://wa.me/56993447864'
const byKg=key=>products[key.split('-')[0]][3]===1
const categories=['Catálogo','Clavos','Discos de corte']
const lengths=[1,2,3,4,5,6].map(n=>n+'″')
const discs=['4,5','7','9'].flatMap(d=>['1,5','3'].map(t=>d+'″ × '+t+' mm'))
const products=[
 ['Clavos','Venta por kilo (kg)',lengths,1],
 ['Clavos corrientes','Venta por kilo (kg)',['Largo por confirmar'],1],
 ['Disco de corte','Acero al carbono',discs,2],
 ['Disco de corte','Acero inoxidable',discs,2]
]
const clean=s=>s.toLowerCase().replaceAll('.',',').replace(/["″]/g,'').replace('inoxidable','inoxidable inox')
const search=$('#search'), dialog=$('dialog'), panel=$('#panel')
let cart={}
try{cart=JSON.parse(localStorage.idecolCotizacion||'{}')}catch{}
function save(){
 $('#count').textContent=Object.keys(cart).length
 try{localStorage.idecolCotizacion=JSON.stringify(cart)}catch{}
}
save()
function show(c=0,q=''){
 $('h2').textContent=q?'Resultados':categories[c]
 $('#more').style.display=c||q?'':'none'
 $('#filtros').innerHTML=['Todos','Clavos','Discos de corte'].map((name,i)=>`<button aria-pressed="${i===c}" class="${i===c?'active':''}" onclick="filterBy(${i})">${name}</button>`).join('')
 $('#grid').innerHTML=products.map(([name,desc,options,k],i)=>{
 if(c&&c!==k)return ''
 const choices=options.map((size,j)=>{
 const terms=clean(name+' '+desc+' '+categories[k]+' '+size)
 return clean(q).split(/\s+/).every(t=>terms.includes(t))?`<option value="${j}">${size}</option>`:''
 }).join('')
 if(!choices)return ''
 return `<article><div class="photo" style="--x:${i%2*100}%;--y:${Math.floor(i/2)*100}%"></div><h3>${name}</h3><p class="desc">${desc}</p><select id="size${i}" aria-label="Medida de ${name} ${desc}" ${options.length===1?'disabled':''}>${choices}</select><button class="orange" onclick="add(${i})"><svg><use href="#cart"/></svg>Agregar al carrito</button></article>`
 }).join('')||'<p>No encontramos ese material. Prueba con otra palabra.</p>'
}
function filterBy(i){
 search.value=''
 show(i)
 $('main').scrollIntoView({behavior:'smooth'})
}
// El menú utiliza enlaces internos. Inicio también muestra los productos.
const links = [...document.querySelectorAll('nav a')]
function navigate() {
  const active = links.find(link => link.hash === location.hash) || links[0]
  for (const link of links) {
    if (link === active) link.setAttribute('aria-current', 'page')
    else link.removeAttribute('aria-current')
  }
  for (const section of document.querySelectorAll('main > section')) {
    const homeCatalog = active.hash === '#inicio' && section.id === 'catalogo'
    section.hidden = '#' + section.id !== active.hash && !homeCatalog
  }
  $('#filtros').hidden = active.hash !== '#catalogo'
  document.title = active.textContent + ' | IDECOL Ferretería'
  search.value = ''
  show()
  window.scrollTo(0, 0)
}
window.addEventListener('hashchange', navigate)
navigate()

$('#more').onclick = () => filterBy(0)
search.oninput = () => {
  const text = search.value
  if (location.hash !== '#catalogo') {
    history.pushState(null, '', '#catalogo')
    navigate()
    search.value = text
  }
  show(0, text.trim())
}
search.onkeydown = event => {
  if (event.key === 'Enter') {
    search.oninput()
    $('#catalogo').scrollIntoView()
  }
}
function add(i){
 const key=i+'-'+$('#size'+i).value
 cart[key]=Math.min(99999,(cart[key]||0)+1)
 save()
 basket()
}
function title(key){
 const [i,j]=key.split('-')
 const [name,desc,options,k]=products[i]
 return name+(k===2?' para '+desc.toLowerCase():'')+' · '+(i==='1'?'largo por confirmar':options[j])
}
function openPanel(html){
 panel.innerHTML=html
 if(!dialog.open)dialog.showModal()
}
function basket(){
 const items=Object.keys(cart)
 openPanel('<h3>Mi carrito</h3>'+(items.length?items.map(key=>`<div class="line"><div><strong>${title(key)}</strong></div><input aria-label="Cantidad en ${byKg(key)?'kilos':'unidades'} de ${title(key)}" type="number" min="1" max="99999" value="${cart[key]}" oninput="updateQty(this,'${key}')" onchange="this.value=cart['${key}']"><span>${byKg(key)?'kg':'un.'}</span><button onclick="removeItem('${key}')">Quitar</button></div>`).join('')+'<p>Precios y disponibilidad por confirmar.</p><button class="orange" onclick="order()">Preparar cotización</button>':'<p>Tu carrito está vacío.</p>')+'<p><button onclick="dialog.close()">Seguir comprando</button></p>')
}
function removeItem(key){
 delete cart[key]
 save()
 basket()
}
function updateQty(input,key){
 if(!input.value)return
 cart[key]=Math.max(1,Math.min(99999,Math.floor(input.value)||1))
 save()
}
function itemText(key){
 const n=cart[key]
 return n+(byKg(key)?' kg de ':' × ')+title(key)
}
// Destinatario de las cotizaciones. Si queda vacío, se abre un borrador sin destinatario.
const correoCotizaciones = 'ventas@idecol.cl'

function mensajeCotizacion() {
  const items = Object.keys(cart)
  if (!items.length) {
    return '¡Hola, equipo de IDECOL! 👋\n\nQuisiera consultar el precio y la disponibilidad de los siguientes materiales:\n\n'
  }
  return [
    '¡Hola, equipo de IDECOL! 👋',
    '',
    'Quisiera cotizar estos materiales para mi proyecto:',
    ...items.map(key => '• ' + itemText(key)),
    '',
    '¿Me pueden confirmar el stock, el precio de cada producto y el total?',
    '',
    '¡Muchas gracias!'
  ].join('\n')
}

function order() {
  openPanel(`
    <div class="quote">
      <h3>Solicitar cotización</h3>
      <fieldset>
        <legend>¿Cómo quieres enviar tu solicitud?</legend>
        <div class="channels">
          <label><input type="radio" name="canal" value="whatsapp" checked>WhatsApp</label>
          <label><input type="radio" name="canal" value="correo">Correo electrónico</label>
        </div>
      </fieldset>
      <div class="message-title">
        <label for="mensaje">Tu mensaje</label>
        <button id="copy">Copiar mensaje</button>
      </div>
      <textarea id="mensaje" aria-label="Mensaje"></textarea>
      <p id="recipient" aria-live="polite"></p>
      <a class="orange" id="send" rel="noopener noreferrer">Abrir WhatsApp</a>
      <p class="hint">Puedes editar el mensaje antes de enviarlo. Cotizar no genera ningún cobro.</p>
    </div>
  `)

  const message = $('#mensaje')
  const send = $('#send')
  const copy = $('#copy')
  message.value = mensajeCotizacion()

  function updateLink() {
    const email = $('.quote input:checked').value === 'correo'
    const subject = encodeURIComponent('Solicitud de cotización | IDECOL Ferretería')
    const body = encodeURIComponent(message.value)
    send.href = email
      ? 'mailto:' + correoCotizaciones + '?subject=' + subject + '&body=' + body
      : whatsapp + '?text=' + body
    send.target = email ? '_self' : '_blank'
    send.textContent = email ? 'Abrir borrador de correo' : 'Abrir WhatsApp'
    $('#recipient').textContent = email
      ? (correoCotizaciones || 'Falta el correo de IDECOL. El borrador se abrirá sin destinatario.')
      : 'IDECOL Ferretería · +56 9 9344 7864'
    copy.textContent = 'Copiar mensaje'
  }

  $('.channels').onchange = updateLink
  message.oninput = updateLink
  updateLink()
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(message.value)
    } catch {
      message.select()
      if (!document.execCommand('copy')) {
        copy.textContent = 'Copia el texto seleccionado'
        return
      }
    }
    copy.textContent = 'Mensaje copiado'
  }
}
$('#basket').onclick=basket
$('#wa').onclick=order
$('.close').onclick=()=>dialog.close()



