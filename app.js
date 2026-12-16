const $ = selector => document.querySelector(selector)
const all = selector => document.querySelectorAll(selector)
const chat = msg => 'https://wa.me/919099495524?text=' + encodeURIComponent(msg)
all('[data-chat]').forEach(a => a.href = chat(a.dataset.chat))

const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const slides = all('.scenes img')
const playback = $('#playback')
let index = 0
let autoplay = !reduced.matches
let visible = true
let timer

function schedule(){
  clearTimeout(timer)
  if(autoplay && visible && !document.hidden){
    timer = setTimeout(() => advance(1), 5000)
  }
}
function advance(step){
  index = (index + step + slides.length) % slides.length
  slides.forEach((slide,i) => {
    slide.classList.toggle('active', i === index)
    slide.setAttribute('aria-hidden', i !== index)
  })
  $('#number').textContent = String(index + 1).padStart(2,'0')
  $('.track i').style.width = (index+1)*100/slides.length + '%'
  schedule()
}
function setPlayback(enabled){
  autoplay = enabled
  playback.setAttribute('aria-label', enabled ? 'Pause slideshow' : 'Play slideshow')
  $('#playback path').setAttribute('d',enabled ? 'M8 6v12M16 6v12' : 'M8 5l10 7-10 7Z')
  $('.counter').setAttribute('aria-live', enabled ? 'off' : 'polite')
  schedule()
}
playback.onclick = () => setPlayback(!autoplay)
all('.controls button:not(#playback)').forEach((button,i) => button.onclick = () => {
  advance(i ? 1 : -1)
})
reduced.addEventListener('change', () => setPlayback(!reduced.matches))
document.addEventListener('visibilitychange',schedule)
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting
  schedule()
}).observe($('.hero'))
setPlayback(autoplay)

function reveal(element,delay = 0){
  if(reduced.matches || element.hidden) return
  element.animate([
    { opacity:0, transform:'translateY(22px)' },
    { opacity:1, transform:'translateY(0)' }
  ],{duration:630,delay,easing:'cubic-bezier(.2,.7,.2,1)',fill:'backwards'})
}

const products = [
  ['Double Charge','600 × 600 mm',1,'Square vitrified floor tiles. Ask for shade options and box coverage for your floor area.'],
  ['Wall Tiles','12 × 18 in',2,'Rectangular ceramic wall tiles. Ask for matching designs for your kitchen or bathroom.'],
  ['Large Slabs','1200 × 1800 mm',3,'15 mm thick, large-format slabs. Share your project dimensions to check design options and quantities.'],
  ['PGVT','600 × 1200 mm',1,'Polished glazed vitrified tiles in a rectangular format. Request close-up photos to compare patterns and shades.']
]
const dialog = $('dialog')
products.forEach(([name,size,type,description],i) => {
  const button = document.createElement('button')
  button.dataset.type = type
  button.innerHTML = `<div><img src="assets/${i}.jpg" alt=""></div><svg><use href="#arrow"/></svg><h3>${name}</h3><span>${size}</span>`
  button.onclick = () => {
    $('dialog img').src = button.querySelector('img').src
    $('#product').textContent = name
    $('dialog strong').textContent = size
    $('dialog p').textContent = description
    $('dialog a').href = chat(`Hello Stylix International, please share the available designs and prices for ${name} (${size}).`)
    dialog.showModal()
  }
  $('.grid').append(button)
})
$('.close').onclick = () => dialog.close()
dialog.onclick = e => {if(e.target === dialog) dialog.close()}
all('.filters button').forEach((filter,i) => filter.onclick = () => {
  all('.filters button').forEach(b => b.setAttribute('aria-pressed', b === filter))
  all('.grid button').forEach((b,n) => {
    b.hidden = i !== 0 && Number(b.dataset.type) !== i
    if(!b.hidden) reveal(b,i ? 0 : n*65)
  })
})
function menu(open){
  $('nav').classList.toggle('open',open)
  $('#menu').setAttribute('aria-expanded',open)
}
document.addEventListener('click',e => menu(!!e.target.closest('#menu') && !$('nav').classList.contains('open')))
document.addEventListener('keydown',e => {if(e.key === 'Escape') menu(false)})
function activeSection(){
  let active = '#home'
  for(const hash of ['#highlights','#collections','#about','#founder','#feedback','#contact']){
    if($(hash).getBoundingClientRect().top <= 116) active = hash
  }
  if(scrollY + innerHeight >= document.documentElement.scrollHeight-2) active = '#contact'
  all('nav a').forEach(a => a.classList.toggle('current',a.hash === active))
}
addEventListener('scroll',activeSection)
activeSection()

const figures = [
  [4,'','Collections'],[2,'','Floor tile formats'],[1800,' mm','Longest slab edge'],[15,' mm','Slab thickness']
]
figures.forEach(([value,unit,label]) => {
  const item = document.createElement('div')
  item.innerHTML = `<strong><span>${value.toLocaleString('en-IN')}</span>${unit}</strong>${label}`
  $('.stats').append(item)
})
if(!reduced.matches){
  const observer = new IntersectionObserver(([entry]) => {
    if(!entry.isIntersecting) return
    observer.disconnect()
    const start = performance.now()
    function count(time){
      const progress = reduced.matches ? 1 : Math.max(0,Math.min(1,(time-start)/1100))
      all('.stats span').forEach((el,i) => {
        el.textContent = Math.round(figures[i][0]*(1-(1-progress)**3)).toLocaleString('en-IN')
      })
      if(progress<1) requestAnimationFrame(count)
    }
    requestAnimationFrame(count)
  })
  observer.observe($('.stats'))
}
const entrances = new IntersectionObserver(entries => {
  for(const {target,isIntersecting} of entries){
    if(!isIntersecting) continue
    entrances.unobserve(target)
    const position = [...target.parentElement.children].indexOf(target)
    reveal(target,position * 75)
  }
},{rootMargin:'0px 0px -4% 0px'})
all('#collections > .label, .row, .grid button, #about > *, #founder > *, #feedback > *, footer > div').forEach(el => entrances.observe(el))
