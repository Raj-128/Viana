(() => {
  const lab = document.querySelector('#lab')
  const canvas = lab.querySelector('canvas')
  const ctx = canvas.getContext('2d')
  const title = lab.querySelector('input')
  const art = lab.querySelector('select')
  const save = lab.querySelector('#save')
  const message = lab.querySelector('#feedback')
  const fonts = ['900 300px Arial','italic 300px Georgia','bold 300px monospace']
  const papers = ['#ff612d','#d4f65b','#c0adff','#f9f4df','#83d3ff']
  const groups = [...lab.querySelectorAll('fieldset')]
  let font = 0, paper = 0
  const images = printImages.map(src => {
    const img = new Image()
    img.onload = () => { if (images[art.selectedIndex] === img) draw() }
    img.onerror = () => { if (images[art.selectedIndex] === img) message.textContent = 'Please select another artwork.' }
    img.src = src
    return img
  })
  function draw() {
    const index = art.selectedIndex
    const img = images[index]
    const word = title.value.trim().toUpperCase() || 'FORM'
    groups.forEach((group,g) => group.querySelectorAll('button').forEach((btn,i) =>
      btn.setAttribute('aria-pressed',i === (g ? paper : font))))
    message.textContent = ''
    save.disabled = !img.naturalWidth
    if (save.disabled) return
    ctx.fillStyle = papers[paper]
    ctx.fillRect(0,0,1080,1350)
    ctx.fillStyle = '#131313'
    ctx.font = 'bold 28px monospace'
    ctx.textAlign = 'left'
    ctx.fillText('VR / POSTER SERIES',52,72)
    ctx.textAlign = 'right'
    ctx.fillText('Nº 0'+(index+1),1028,72)
    ctx.fillRect(52,98,976,4)
    ctx.font = fonts[font]
    ctx.textAlign = 'center'
    const bounds = ctx.measureText(word)
    const height = bounds.actualBoundingBoxAscent + bounds.actualBoundingBoxDescent
    ctx.save()
    ctx.translate(540,265)
    ctx.scale(916 / Math.max(bounds.width,1),240 / Math.max(height,1))
    ctx.fillText(word,0,(bounds.actualBoundingBoxAscent-bounds.actualBoundingBoxDescent)/2)
    ctx.restore()
    const width = Math.min(img.width,img.height*976/754)
    const h = width*754/976
    ctx.drawImage(img,(img.width-width)/2,(img.height-h)/2,width,h,52,432,976,754)
    ctx.save()
    ctx.translate(887,1045)
    ctx.rotate(-.22)
    ctx.fillStyle = papers[paper]
    for(let i=0;i<8;i++){
      ctx.fillRect(-119,-15,238,30)
      ctx.rotate(Math.PI/8)
    }
    ctx.restore()
    ctx.font = 'bold 38px Arial'
    ctx.textAlign = 'left'
    ctx.fillText(art.value.toUpperCase(),52,1250)
    ctx.font = '26px monospace'
    ctx.fillText('3D ART BY VICKY RANA',52,1301)
    ctx.textAlign = 'right'
    ctx.fillText('SURAT / IN',1028,1301)
    canvas.setAttribute('aria-label',word+' poster featuring '+art.value)
  }
  groups.forEach((group,g) => group.querySelectorAll('button').forEach((btn,i) => {
    if(g) btn.style.background = papers[i]
    btn.onclick = () => {
      if (g) paper = i
      else font = i
      draw()
    }
  }))
  title.oninput = art.onchange = draw
  lab.querySelector('#shuffle').onclick = () => {
    const next = (value,count) => (value+1+Math.floor(Math.random()*(count-1)))%count
    art.selectedIndex = next(art.selectedIndex,images.length)
    font = next(font,fonts.length)
    paper = next(paper,papers.length)
    draw()
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
      canvas.animate([{scale:'.96',rotate:'-3deg'},{scale:'1',rotate:'0deg'}],300)
  }
  save.onclick = () => canvas.toBlob(blob => {
    if (!blob) { message.textContent = 'Export failed. Try again.'; return }
    const link = document.createElement('a')
    link.download = 'Vicky-Rana-Poster.png'
    link.href = URL.createObjectURL(blob)
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href),30000)
  })
  draw()
})()

