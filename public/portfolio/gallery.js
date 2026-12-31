const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const reveal = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue
    reveal.unobserve(entry.target)
    if (!reduced.matches) entry.target.animate([
      {opacity:0, transform:'translateY(26px)'},
      {opacity:1, transform:'none'}
    ], {duration:540, delay:Number(entry.target.dataset.delay || 0), fill:'backwards', easing:'cubic-bezier(.2,.7,.2,1)'})
  }
})
document.querySelectorAll('h2,#about p').forEach(item => reveal.observe(item))
const projects = [
  ['Canyon Void','three-d-canyon-void'], ['Floral Branch',0],
  ['Petal Lamp','three-d-petal-lamp'], ['Misty Forest',2],
  ['Lunar Console','three-d-lunar-console'], ['Fairy Garden',1],
  ['Arch Tree',3], ['Playroom','three-d-playroom'], ['Jungle Landscape',4]
]
const grid = document.querySelector('.grid')
const filters = document.querySelectorAll('.filters button')
const viewer = document.querySelector('dialog')
const [closeButton, previous, next] = viewer.querySelectorAll('button')
let current, visible, collection
function show(index, items = viewer.open ? collection : visible) {
  collection = items
  current = (index + collection.length) % collection.length
  const [title,file] = collection[current]
  const img = viewer.querySelector('img')
  img.src = 'assets/'+file+'.webp'
  img.alt = title
  viewer.querySelector('.caption').textContent = stories[projects.indexOf(collection[current])][0]
  viewer.querySelector('strong').textContent = title + '  ·  ' + (current+1) + '/' + collection.length
  if (viewer.open && !reduced.matches) img.animate([{opacity:.25,scale:'.98'},{opacity:1,scale:'1'}],250)
  if (!viewer.open) viewer.showModal()
}
function render(category) {
  visible = projects.filter(([,file]) => !category || (typeof file === 'string' ? 1 : 2) === category)
  grid.querySelectorAll("button").forEach(item => reveal.unobserve(item))
  grid.replaceChildren()
  visible.forEach(([title,file],index) => {
    const card = document.createElement('button')
    const img = new Image()
    img.alt = ''
    img.loading = 'lazy'
    img.src = 'assets/'+file+'.webp'
    const frame = document.createElement('span')
    frame.className = 'frame'
    frame.append(img)
    card.append(frame,title)
    const tag = document.createElement('small')
    tag.textContent = typeof file === 'string' ? '3D visualization' : 'Installed mural / Surat'
    card.append(tag)
    card.dataset.delay = innerWidth > 760 ? index % 3 * 65 : 0
    reveal.observe(card)
    card.onclick = () => show(index)
    grid.append(card)
  })
}
filters.forEach((button,index) => button.onclick = () => {
  filters.forEach(item => item.setAttribute('aria-pressed',item === button))
  render(index)
})
closeButton.onclick = () => viewer.close()
previous.onclick = () => show(current-1)
next.onclick = () => show(current+1)
viewer.onkeydown = event => {
  if(event.key === 'ArrowLeft') previous.click()
  if(event.key === 'ArrowRight') next.click()
}
viewer.onclick = event => { if(event.target === viewer) viewer.close() }
render(0)

const strip = document.querySelector('.strip')
const repeat = strip.firstElementChild.cloneNode(true)
repeat.setAttribute('aria-hidden','true')
strip.firstElementChild.after(repeat, repeat.cloneNode(true))
const motion = strip.querySelector('button')
motion.onclick = () => {
  const paused = document.body.classList.toggle('paused')
  motion.textContent = paused ? '▶' : 'Ⅱ'
  motion.setAttribute('aria-label', paused ? 'Resume motion' : 'Pause motion')
}

const hero = document.querySelector('.hero')
hero.onpointermove = event => {
  if (event.pointerType !== 'mouse' || reduced.matches || document.body.classList.contains('paused')) return
  const rect = hero.getBoundingClientRect()
  hero.style.setProperty('--x', (event.clientX / rect.width - .5)*32+'px')
  hero.style.setProperty('--y', ((event.clientY-rect.top) / rect.height - .5)*24+'px')
}
hero.onpointerleave = () => {
  hero.style.removeProperty('--x')
  hero.style.removeProperty('--y')
}

const links = [...document.querySelectorAll('nav a')]
function updateNav() {
  const atEnd = scrollY + innerHeight >= document.documentElement.scrollHeight - 3
  const active = atEnd ? links.at(-1) : links.filter(link =>
    document.querySelector(link.hash).getBoundingClientRect().top <= innerHeight*.42
  ).pop()
  links.forEach(link => link === active ? link.setAttribute('aria-current','location') : link.removeAttribute('aria-current'))
}
addEventListener('scroll',updateNav,{passive:true})
updateNav()

let start
viewer.ontouchstart = e => { start = e.touches.length === 1 ? e.touches[0] : null }
viewer.ontouchend = e => {
  if (!start) return
  const dx = e.changedTouches[0].clientX - start.clientX
  const dy = e.changedTouches[0].clientY - start.clientY
  if (Math.abs(dx)>50 && Math.abs(dx)>Math.abs(dy)*1.5) show(current + (dx<0 ? 1 : -1))
  start = null
}


const stories = [
  ['A shaft of amber light cuts through the rock. Its reflection on the floor makes the opening feel twice as deep.', ['#211B19','#674238','#A56447','#DE9669','#F6C49F']],
  ['Surat · Blue blossoms break up the warm plaster tones. The branches reach across the corner into the adjoining wall.'],
  ['A fine brass stem holds a cluster of translucent petals. The glowing edges reveal how each layer folds around the bulb.', ['#171411','#392D23','#745538','#BD905D','#FCE0AE']],
  ['Surat · Faint layers of trees recede into the bedroom wall, leaving the circular bedside lamp in sharp focus.'],
  ['A polished sphere balances a heavy stone slab. Long bands of daylight repeat the lines of the console across the room.', ['#48392C','#8B7865','#BEA78F','#D8C6AF','#F6E8D5']],
  ['Surat · A pink figure floats above the garden. Soft foliage frames the bed without competing with the figure.'],
  ['Surat · A single tree follows the curve of the arch. The open area around the trunk keeps the silhouette easy to read.'],
  ['The curves of the doorways repeat in the low seats and rounded toys. Dusty blue cools the terracotta tones in the next room.', ['#714331','#BD785A','#DDAC86','#F3E3CC','#71818D']],
  ['Surat · Layers of palms frame a distant clearing. Sepia tones tie the dense leaves to the warm trim around the mural.']
]
const featured = [0,2,4,7]
let slide = 0
const scene = document.querySelector('.scene')
const palette = document.querySelector('#palette')
const label = document.querySelector('#paletteLabel')
function displayScene(n) {
  slide = (n + featured.length) % featured.length
  const index = featured[slide]
  const [title,file] = projects[index]
  const [story,colors] = stories[index]
  const picture = scene.querySelector('img')
  picture.src = 'assets/'+file+'.webp'
  picture.alt = title
  document.querySelector('#sceneTitle').textContent = title
  document.querySelector('#counter').textContent = '0'+(slide+1)+' / 04'
  document.querySelector('#note').textContent = story
  label.textContent = 'Color palette · Click to copy'
  palette.replaceChildren()
  colors.forEach(color => {
    const swatch = document.createElement('button')
    swatch.style.background = color
    swatch.title = 'Copy '+color
    swatch.setAttribute('aria-label',swatch.title)
    swatch.onclick = async () => {
      try {
        await navigator.clipboard.writeText(color)
        label.textContent = 'Copied '+color
      } catch { label.textContent = color }
    }
    palette.append(swatch)
  })
  if (!reduced.matches) picture.animate([{opacity:.4,scale:'1.04'},{opacity:1,scale:'1'}],440)
}
document.querySelectorAll('.controls button').forEach((button,i) => {
  button.onclick = () => displayScene(slide + (i ? 1 : -1))
})
scene.onclick = () => {
  show(slide, featured.map(i => projects[i]))
}
displayScene(0)
document.querySelectorAll('details').forEach(item => {
  const link = document.createElement('a')
  link.href = 'mailto:hello@studioviana.in?subject='+encodeURIComponent(item.querySelector('summary').textContent)
  link.textContent = 'Discuss a project ↗'
  item.append(link)
})



const copyEmail = document.querySelector('#copyEmail')
let copyTimeout
copyEmail.onclick = async () => {
  const email = document.querySelector('.channels a')
  try {
    await navigator.clipboard.writeText(email.href.slice(7))
    copyEmail.textContent = 'Copied!'
  } catch {
    const range = document.createRange()
    range.setStart(email.firstChild,0)
    range.setEnd(email.firstChild,email.href.slice(7).length)
    window.getSelection().removeAllRanges()
    window.getSelection().addRange(range)
    copyEmail.textContent = 'Selected'
  }
  clearTimeout(copyTimeout)
  copyTimeout = setTimeout(() => copyEmail.textContent = 'Copy', 2200)
}
