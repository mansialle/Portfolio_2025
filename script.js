// Config: adjust these to match your files
const pagesFolder = 'assets/pages/';                // trailing slash required
const prefix = 'Portfolio_pages-to-jpg-';           // exact filename prefix
const ext = '.jpg';                                 // .jpg or .png
const padLength = 4;                                // digits in the numeric part (e.g., 0026 => 4)
const startNumber = 1;                             // the file number that corresponds to viewer page 1
const pageCount = 26;                               // total number of pages you want to navigate

// viewer DOM
const viewer = document.getElementById('viewer');
const pageWrap = document.getElementById('pageWrap');
const loader = document.getElementById('loader');
const msg = document.getElementById('msg');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');
const pageIndicator = document.getElementById('pageIndicator');
document.getElementById('year').textContent = new Date().getFullYear();

let current = 1; // 1-based viewer page index

function zeroPad(num, len) {
  const s = String(num);
  if (s.length >= len) return s;
  return '0'.repeat(len - s.length) + s;
}

function buildFilenameForViewerPage(n) {
  // viewer page n maps to file number (startNumber + (n - 1))
  const fileNum = startNumber + (n - 1);
  return `${pagesFolder}${prefix}${zeroPad(fileNum, padLength)}${ext}`;
}

function showLoader(on){
  loader.style.display = on ? 'block' : 'none';
}

function showMessage(text, timeout=3000){
  msg.hidden = false;
  msg.textContent = text;
  if(timeout) setTimeout(()=> { msg.hidden = true; }, timeout);
}

function loadPage(n){
  showLoader(true);
  pageWrap.setAttribute('aria-hidden', 'true');
  pageWrap.innerHTML = '';

  const img = new Image();
  img.decoding = 'async';
  img.loading = 'eager';
  img.alt = `Page ${n}`;
  img.style.visibility = 'hidden';

  const src = buildFilenameForViewerPage(n);
  let loaded = false;
  const t = setTimeout(()=> {
    if(!loaded) showMessage('Taking a little longer to load this page…');
  }, 800);

  img.onload = () => {
    loaded = true;
    clearTimeout(t);
    img.style.visibility = 'visible';
    pageWrap.appendChild(img);
    showLoader(false);
    pageWrap.setAttribute('aria-hidden', 'false');
    updateControls();
    prefetch(n+1);
    prefetch(n-1);
  };

  img.onerror = () => {
    clearTimeout(t);
    showLoader(false);
    pageWrap.innerHTML = '';
    const placeholder = document.createElement('div');
    placeholder.style.padding = '20px';
    placeholder.style.color = '#444';
    placeholder.textContent = `Unable to load page ${n} (${src}).`;
    pageWrap.appendChild(placeholder);
    updateControls();
  };

  img.src = src;
}

function prefetch(n){
  if(n < 1 || n > pageCount) return;
  const href = buildFilenameForViewerPage(n);
  const link = document.createElement('link');
  link.rel = 'preload';
  link.as = 'image';
  link.href = href;
  link.crossOrigin = 'anonymous';
  document.head.appendChild(link);
  setTimeout(()=> link.remove(), 5000);
}

function updateControls(){
  prevBtn.disabled = current <= 1;
  nextBtn.disabled = current >= pageCount;
  pageIndicator.textContent = `${current} / ${pageCount}`;
}

prevBtn.addEventListener('click', ()=> {
  if(current <= 1) return;
  current--;
  loadPage(current);
});
nextBtn.addEventListener('click', ()=> {
  if(current >= pageCount) return;
  current++;
  loadPage(current);
});

document.addEventListener('keydown', (e)=> {
  if(e.key === 'ArrowLeft') prevBtn.click();
  if(e.key === 'ArrowRight') nextBtn.click();
});

// touch swipe
let touchStartX = 0;
viewer.addEventListener('touchstart', (e) => {
  touchStartX = e.changedTouches[0].clientX;
}, {passive:true});
viewer.addEventListener('touchend', (e) => {
  const dx = e.changedTouches[0].clientX - touchStartX;
  if (dx > 40) prevBtn.click();
  else if (dx < -40) nextBtn.click();
}, {passive:true});

// initial load
if(pageCount < 1){
  pageWrap.innerHTML = '<div style="padding:20px;">No pages configured. Set pageCount in script.js.</div>';
  updateControls();
} else {
  loadPage(current);
}
