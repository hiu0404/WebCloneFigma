const forensics = '/giam-dinh-hinh-su'
const vascular = '/hoi-suc-tich-cuc/duong-truyen-trung-tam'

function picc(model) {
  return {
    title: 'Tra cứu catheter PICC ' + model,
    description: 'Danh mục công khai hiện chưa có hồ sơ cho mã PICC ' + model + '. Liên hệ Ecolink để đối chiếu tên thiết bị và quy cách trên nhãn.',
    parent: vascular,
    parentLabel: 'Đường truyền trung tâm',
  }
}

export const catalogLookups = {
  [forensics + '/giam-dinh-adn']: {
    title: 'Giám định ADN',
    description: 'Danh mục công khai hiện chưa có thiết bị riêng cho nhóm giám định ADN. Liên hệ Ecolink để trao đổi về tài liệu và cấu hình thiết bị cần đối chiếu.',
    parent: forensics,
    parentLabel: 'Giám định hình sự',
  },
  [forensics + '/giam-dinh-sinh-hoc']: {
    title: 'Giám định sinh học',
    description: 'Danh mục công khai hiện chưa có thiết bị riêng cho nhóm giám định sinh học. Liên hệ Ecolink để trao đổi về tài liệu và thiết bị liên quan.',
    parent: forensics,
    parentLabel: 'Giám định hình sự',
  },
  '/hoi-suc-tich-cuc/picc-3f-1n': picc('3F-1N'),
  '/hoi-suc-tich-cuc/picc-5fr-2n': picc('5Fr-2N'),
}
