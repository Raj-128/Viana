// Print registration sequence. Keep deep links and reduced-motion visits instant.
const proof = document.createElement('dialog')
proof.id = 'proof'
proof.setAttribute('aria-label', 'Vicky Rana portfolio introduction')
proof.innerHTML = `
  <div class="proof-top"><small>Vicky Rana / Portfolio</small><button>Skip intro ↗</button></div>
  <svg viewBox="0 0 640 390" aria-hidden="true">
    <defs>
      <path id="monogram" fill-rule="evenodd" d="M64 85H145L196 222L247 85H326L235 305H154Z M321 85H439Q526 85 526 162Q526 211 481 229L537 305H450L405 239H395V305H321ZM395 144V185H435C461 185 461 144 435 144Z"/>
      <g id="target" stroke="currentColor" fill="none" stroke-width="1.5">
        <circle r="10"/><path d="M-17 0H17M0 -17V17"/>
      </g>
    </defs>
    <g class="guides" fill="none" stroke="currentColor">
      <path opacity=".32" stroke-dasharray="5 5" d="M0 85H640M0 305H640M64 15V375M584 15V375M320 15V375M0 195H640"/>
      <path stroke-width="2" d="M20 65H44V41M596 41V65H620M20 325H44V349M596 349V325H620"/>
      <use href="#target" x="26" y="195"/><use href="#target" x="614" y="195"/>
    </g>
    <g class="inks">
      <use href="#monogram" fill="#00c8ee" style="--dx:-180px;--dy:55px;--angle:-13deg"/>
      <use href="#monogram" fill="#ff2486" style="--dx:160px;--dy:45px;--angle:12deg"/>
      <use href="#monogram" fill="#ffdf00" style="--dx:20px;--dy:-145px;--angle:5deg"/>
    </g>
    <use href="#monogram" class="key-ink" fill="var(--ink)"/>
    <path class="stamp" fill="var(--orange)" d="M540 261H584V305H540Z"/>
  </svg>
  <div class="proof-bottom"><small>CMYK / 04</small><div class="ink-strip"><i></i><i></i><i></i><i></i></div><small>Surat, IN</small></div>
`
document.body.append(proof)
const motionPreference = matchMedia('(prefers-reduced-motion: reduce)')
const logo = document.querySelector('.logo')
let finishTimer
function finishProof() {
  clearTimeout(finishTimer)
  document.body.classList.remove('printing')
  if (proof.open) proof.close()
}
function playProof() {
  if (motionPreference.matches || proof.open) return
  document.body.classList.add('printing')
  proof.showModal()
  finishTimer = setTimeout(finishProof, 2500)
}
proof.querySelector('button').onclick = finishProof
proof.oncancel = finishProof
proof.onanimationstart = event => {
  if (event.animationName === 'unveil') document.body.classList.remove('printing')
}
proof.onanimationend = event => {
  if (event.animationName === 'unveil') finishProof()
}
motionPreference.addEventListener('change', finishProof)
logo.title = 'Back to top · Replay intro'
logo.onclick = event => {
  if (motionPreference.matches || event.ctrlKey || event.metaKey || event.shiftKey) return
  event.preventDefault()
  history.replaceState(null, '', location.href.split('#')[0])
  window.scrollTo({top:0,behavior:'instant'})
  playProof()
}
if (!location.hash && !window.scrollY) playProof()

