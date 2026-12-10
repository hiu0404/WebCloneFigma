export const companyContact = {
  legalName: 'Công ty Cổ phần Đầu tư và Phát triển ECOLINK',
  taxCode: '0109989039',
  phoneDisplay: '+84 812 119 668',
  phoneHref: 'tel:+84812119668',
  email: 'info.ecolinkvn@gmail.com',
  hanoiHeadquarters: 'Số 67, Ngõ 281, Phố Đội Cấn, P. Ngọc Hà, TP. Hà Nội',
  hanoiOffice: 'LK9-59, Khu liền kề Tổng cục V, P. Thanh Liệt, TP. Hà Nội',
  hoChiMinhOffice: 'Số 48, đường S7, P. Tây Thạnh, TP. Hồ Chí Minh',
} as const

export function googleMapsSearch(address: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`
}
