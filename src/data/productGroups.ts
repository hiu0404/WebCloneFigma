import { histologyLabel, histologyPath } from './forensicHistology'

export type ProductGroupKey =
  | 'equipment'
  | 'histology'
  | 'forensic-science'
  | 'microscopes'
  | 'consumables'
  | 'chemicals'
  | 'antibodies'
  | 'intensive-care'

export const productGroups: { key: ProductGroupKey; label: string; to: string }[] = [
  { key: 'equipment', label: 'Giải phẫu bệnh', to: '/giai-phau-benh' },
  { key: 'histology', label: histologyLabel, to: histologyPath },
  { key: 'forensic-science', label: 'Giám định hình sự', to: '/giam-dinh-hinh-su' },
  { key: 'microscopes', label: 'Kính hiển vi', to: '/kinh-hien-vi' },
  { key: 'consumables', label: 'Vật tư tiêu hao', to: '/vat-tu-tieu-hao' },
  { key: 'chemicals', label: 'Hóa chất', to: '/hoa-chat' },
  { key: 'antibodies', label: 'Kháng thể', to: '/khang-the' },
  { key: 'intensive-care', label: 'Đường tiếp cận mạch máu', to: '/hoi-suc-tich-cuc' },
]
