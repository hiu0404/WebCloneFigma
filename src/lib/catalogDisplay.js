export function publicCode(value) {
  const code = String(value ?? '').trim()
  return /^(?:[-–—.\s]+|n\/?a|none|null|undefined|tbd|đang cập nhật[. …]*|chưa cập nhật|cập nhật|coming soon|không có)$/iu.test(code) ? '' : code
}

export function newsPages(current,total) {
  return Array.from({length:total},(_,i)=>i+1)
    .filter(n=>total<=10 || n===1 || n===total || Math.abs(n-current)<=2)
}

const printers = 'https://biohiggins.com/wp-content/uploads/2024/01/catalogo-parte1.pdf#page='
export function documentLabel(url) {
  if (url === printers + '45') return 'Catalogue Citotest (PDF, 61,5 MB) · trang 45 (bản in 79–80)'
  if (url === printers + '46') return 'Catalogue Citotest (PDF, 61,5 MB) · trang 46 (bản in 81–82)'
  return url === 'https://downloads.leica-microsystems.com/DM4%20B/Brochure%20or%20Flyer/DM4%20B-DM6%20B%20Brochure_EN.pdf'
    ? 'Tải tài liệu kỹ thuật (PDF, 51,7 MB)' : 'Tải tài liệu kỹ thuật'
}
