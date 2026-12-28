import panels from './vitroPanels.json'

export const VITRO_ANTIBODY_SOURCE = 'https://vitro.bio/en/anatomical-pathology-reagent/anatomical-pathology-immunohistochemistry-reagents-antibodies/'
export const VITRO_ANTIBODY_DESCRIPTION = 'Tìm hiểu tám nhóm kháng thể hóa mô miễn dịch được Vitro giới thiệu, xem tài liệu nhà sản xuất và các sản phẩm hiện có tại Ecolink.'
export const vitroPanelUrl = (slug: string) => `/khang-the/khang-the-vitro/${slug}`

export const VITRO_ANTIBODY_PANELS = panels
