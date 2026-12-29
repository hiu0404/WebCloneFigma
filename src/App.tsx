import { histologyPath } from './data/forensicHistology'
import { SeoHead } from './components/SeoHead'
import { lazy, Suspense } from 'react'
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { FigmaScaledLayout } from './layouts/FigmaScaledLayout'
import { RequireAdmin } from './pages/admin/RequireAdmin'
import { ScrollToTop } from './components/ScrollToTop'
import { OrganizationJsonLd } from './components/OrganizationJsonLd'
import { GoogleAnalytics } from './components/GoogleAnalytics'
import { FloatingHotline } from './components/FloatingHotline'
import { LanguageProvider } from './i18n/LanguageProvider'
import { DocumentTranslator } from './i18n/DocumentTranslator'

const HomePage = lazy(() => import('./pages/HomePage').then(module => ({default:module.HomePage})))
const ContactPage = lazy(() => import('./pages/ContactPage').then((module) => ({ default: module.ContactPage })))
const AboutPage = lazy(() => import('./pages/AboutPage').then((module) => ({ default: module.AboutPage })))
const ProductDetailPage = lazy(() => import('./pages/ProductDetailPage').then((module) => ({ default: module.ProductDetailPage })))
const ProductsOverviewPage = lazy(() => import('./pages/ProductsOverviewPage').then((module) => ({ default: module.ProductsOverviewPage })))
const EquipmentCatalogPage = lazy(() => import('./pages/EquipmentCatalogPage').then((module) => ({ default: module.EquipmentCatalogPage })))
const VatTuTieuHaoPage = lazy(() => import('./pages/VatTuTieuHaoPage').then((module) => ({ default: module.VatTuTieuHaoPage })))
const ChemicalsPage = lazy(() => import('./pages/ChemicalsPage').then((module) => ({ default: module.ChemicalsPage })))
const AntibodiesPage = lazy(() => import('./pages/AntibodiesPage').then((module) => ({ default: module.AntibodiesPage })))
const VitroAntibodiesStandalonePage = lazy(() => import('./pages/VitroAntibodiesStandalonePage').then((module) => ({ default: module.VitroAntibodiesStandalonePage })))
const VitroAntibodyPanelPage = lazy(() => import('./pages/VitroAntibodyPanelPage').then((module) => ({ default: module.VitroAntibodyPanelPage })))
const MicroscopePage = lazy(() => import('./pages/MicroscopePage'))
const LaserSlide = lazy(() => import('./pages/LaserSlide'))
const SupportService = lazy(() => import('./pages/SupportService'))
const BrandPage = lazy(() => import('./pages/BrandPage'))
const NewsPage = lazy(() => import('./pages/NewsPage'))
const NewsDetailPage = lazy(() => import('./pages/NewsDetailPage'))
const PICC = lazy(() => import('./pages/PICC'))
const ForensicPage = lazy(() => import('./pages/ForensicPage'))
const SearchPage = lazy(() => import('./pages/SearchPage').then((module) => ({ default: module.SearchPage })))
const PrivacyPolicyPage = lazy(() => import('./pages/PrivacyPolicyPage').then((module) => ({ default: module.PrivacyPolicyPage })))
const SitePoliciesIndexPage = lazy(() => import('./pages/SitePoliciesPage').then((module) => ({ default: module.SitePoliciesIndexPage })))
const SitePolicyDetailPage = lazy(() => import('./pages/SitePoliciesPage').then((module) => ({ default: module.SitePolicyDetailPage })))

// Admin screens are requested only after entering /admin, keeping their forms
// and editor code out of the public site's first download.
const AdminLoginPage = lazy(() => import('./pages/admin/AdminLoginPage').then((module) => ({ default: module.AdminLoginPage })))
const ProductManagePage = lazy(() => import('./pages/admin/ProductManagePage').then((module) => ({ default: module.ProductManagePage })))
const AdminLayout = lazy(() => import('./components/admin/AdminLayout').then((module) => ({ default: module.AdminLayout })))
const DashboardPage = lazy(() => import('./pages/admin/DashboardPage').then((module) => ({ default: module.DashboardPage })))
const CategoryManagePage = lazy(() => import('./pages/admin/CategoryManagePage').then((module) => ({ default: module.CategoryManagePage })))
const AdminSecurityPage = lazy(() => import('./pages/admin/AdminSecurityPage').then((module) => ({ default: module.AdminSecurityPage })))
const AdminSimplePage = lazy(() => import('./pages/admin/AdminSimplePage').then((module) => ({ default: module.AdminSimplePage })))
const AdminConsumablesPage = lazy(() => import('./pages/admin/AdminConsumablesPage').then((module) => ({ default: module.AdminConsumablesPage })))
const ConsumableCategoryManagePage = lazy(() => import('./pages/admin/ConsumableCategoryManagePage').then((module) => ({ default: module.ConsumableCategoryManagePage })))
const ChemicalCategoryManagePage = lazy(() => import('./pages/admin/ChemicalCategoryManagePage').then((module) => ({ default: module.ChemicalCategoryManagePage })))
const AntibodyCategoryManagePage = lazy(() => import('./pages/admin/AntibodyCategoryManagePage').then((module) => ({ default: module.AntibodyCategoryManagePage })))
const ForensicCategoryManagePage = lazy(() => import('./pages/admin/ForensicCategoryManagePage').then((module) => ({ default: module.ForensicCategoryManagePage })))
const ForensicProductManagePage = lazy(() => import('./pages/admin/ForensicProductManagePage').then((module) => ({ default: module.ForensicProductManagePage })))
const PiccCategoryManagePage = lazy(() => import('./pages/admin/PiccCategoryManagePage').then((module) => ({ default: module.PiccCategoryManagePage })))
const PiccProductManagePage = lazy(() => import('./pages/admin/PiccProductManagePage').then((module) => ({ default: module.PiccProductManagePage })))
const MicroscopeCategoryManagePage = lazy(() => import('./pages/admin/MicroscopeCategoryManagePage').then((module) => ({ default: module.MicroscopeCategoryManagePage })))
const MicroscopeManagePage = lazy(() => import('./pages/admin/MicroscopeManagePage').then((module) => ({ default: module.MicroscopeManagePage })))
const EquipmentCategoryManagePage = lazy(() => import('./pages/admin/EquipmentCategoryManagePage').then((module) => ({ default: module.EquipmentCategoryManagePage })))
const AdminBrandsPage = lazy(() => import('./pages/admin/AdminBrandsPage').then((module) => ({ default: module.AdminBrandsPage })))
const AdminNewsPage = lazy(() => import('./pages/admin/AdminNewsPage').then((module) => ({ default: module.AdminNewsPage })))
const AdminContactMessagesPage = lazy(() => import('./pages/admin/AdminContactMessagesPage').then((module) => ({ default: module.AdminContactMessagesPage })))

const legacyCategoryPaths = [
  ['/EquipmentPage', '/giai-phau-benh'],
  ['/GiamDinhKhoaHocKyThuatHinhSu', '/giam-dinh-hinh-su'],
  ['/MicroscopePage', '/kinh-hien-vi'],
  ['/ChemicalsPage', '/hoa-chat'],
  ['/AntibodiesPage', '/khang-the'],
  ['/PICC', '/hoi-suc-tich-cuc'],
  ['/SupportService', '/dich-vu-ho-tro'],
  ['/ContactPage', '/lien-he'],
] as const

function LegacyCategoryRedirect({ from, to }: { from: string; to: string }) {
  const { pathname } = useLocation()
  return <Navigate to={`${to}${pathname.slice(from.length)}`} replace />
}

function LegacyBrandRedirect() {
  const { search, hash } = useLocation()
  return <Navigate to={`/hang-dai-dien${search}${hash}`} replace />
}

export default function App() {
  return (
    <BrowserRouter>
      <LanguageProvider>
      <DocumentTranslator />
      <OrganizationJsonLd />
      <ScrollToTop />
      <GoogleAnalytics />
      <FloatingHotline />
      <Suspense fallback={<div role="status">Đang tải trang...</div>}><Routes>
        <Route element={<FigmaScaledLayout />}>
          <Route path="/khang-the/khang-the-vitro" element={<VitroAntibodiesStandalonePage />} />
          <Route path="/khang-the/khang-the-vitro/:panelSlug" element={<VitroAntibodyPanelPage />} />
          <Route path="/" element={<HomePage />} />
          <Route path="/gioi-thieu" element={<AboutPage />} />
          <Route path="/dich-vu-ho-tro" element={<SupportService />} />
          <Route path="/hang-dai-dien" element={<BrandPage />} />
          <Route path="/BrandPage" element={<LegacyBrandRedirect />} />
          <Route path="/tin-tuc" element={<NewsPage />} />
          <Route path="/tim-kiem" element={<SearchPage />} />
          <Route path="/tin-tuc/:slug" element={<NewsDetailPage />} />
          <Route path="/san-pham" element={<ProductsOverviewPage />} />
          <Route path="/giai-phau-benh" element={<EquipmentCatalogPage />} />
          <Route path="/giai-phau-benh/:categorySlug" element={<EquipmentCatalogPage />} />
          <Route path="/san-pham-chi-tiet" element={<ProductDetailPage />} />
          <Route path="/san-pham/:slug" element={<ProductDetailPage />} />
          <Route path="/vat-tu-tieu-hao" element={<VatTuTieuHaoPage />} />
          <Route path="/vat-tu-tieu-hao/:categorySlug" element={<VatTuTieuHaoPage />} />
          <Route path="/hoa-chat" element={<ChemicalsPage />} />
          <Route path="/hoa-chat/:categorySlug" element={<ChemicalsPage />} />
          <Route path="/khang-the" element={<AntibodiesPage />} />
          <Route path="/khang-the/:categorySlug" element={<AntibodiesPage />} />
          <Route path="/lien-he" element={<ContactPage />} />
          <Route path="/chinh-sach-bao-mat" element={<PrivacyPolicyPage />} />
          <Route path="/chinh-sach" element={<SitePoliciesIndexPage />} />
          <Route path="/chinh-sach/:slug" element={<SitePolicyDetailPage />} />
          <Route path="/kinh-hien-vi" element={<MicroscopePage />} />
          <Route path="/kinh-hien-vi/:categorySlug" element={<MicroscopePage />} />
          <Route path="/kinh-hien-vi/:categorySlug/:subcategorySlug" element={<MicroscopePage />} />
          <Route path="/LaserSlide" element={<LaserSlide />} />
          <Route path="/hoi-suc-tich-cuc" element={<PICC />} />
          <Route path="/hoi-suc-tich-cuc/:categorySlug" element={<PICC />} />
          <Route path={histologyPath} element={<EquipmentCatalogPage histology />} />
          <Route path="/giam-dinh-hinh-su" element={<ForensicPage />} />
          <Route path="/giam-dinh-hinh-su/:categorySlug" element={<ForensicPage />} />
          {legacyCategoryPaths.flatMap(([from, to]) => [
            <Route key={from} path={from} element={<Navigate to={to} replace />} />,
            <Route key={`${from}/*`} path={`${from}/*`} element={<LegacyCategoryRedirect from={from} to={to} />} />,
          ])}
          <Route path="/Trimmingtech" element={<Navigate to="/giai-phau-benh/trimmingtech" replace />} />
          <Route path="/TissueProcessing" element={<Navigate to="/giai-phau-benh/tissue-processing" replace />} />
          <Route path="/Scaning" element={<Navigate to="/giai-phau-benh/scaning" replace />} />
          <Route path="/LaserCassette" element={<Navigate to="/giai-phau-benh/laser-cassette" replace />} />
          <Route path="/Immunohistochemistry" element={<Navigate to="/giai-phau-benh/immunohistochemistry" replace />} />
          <Route path="/DyeingMachine" element={<Navigate to="/giai-phau-benh/dyeing-machine" replace />} />
          <Route path="/CuttingMachine" element={<Navigate to="/giai-phau-benh/cutting-machine" replace />} />
          <Route path="/Casting" element={<Navigate to="/giai-phau-benh/casting" replace />} />
          <Route path="/DryingTable" element={<Navigate to="/giai-phau-benh/drying-table" replace />} />
          <Route path="/TissueTension" element={<Navigate to="/giai-phau-benh/tissue-tension" replace />} />
          <Route path="/LaminatingMachine" element={<Navigate to="/giai-phau-benh/laminating-machine" replace />} />
          <Route path="/GiamDinhTruyenThongCoHocSungDan" element={<Navigate to="/giam-dinh-hinh-su/giam-dinh-truyen-thong-co-hoc-sung-dan" replace />} />
          <Route path="/GiamDinhTaiLieuChuVietTienTem" element={<Navigate to="/giam-dinh-hinh-su/giam-dinh-tai-lieu-chu-viet-tien-tem" replace />} />
          <Route path="/GiamDinhSinhHoc" element={<Navigate to="/giam-dinh-hinh-su/giam-dinh-sinh-hoc" replace />} />
          <Route path="/GiamDinhADN" element={<Navigate to="/giam-dinh-hinh-su/giam-dinh-adn" replace />} />
        </Route>
        <Route element={<FigmaScaledLayout />}>
          <Route path="*" element={<main style={{maxWidth:960,margin:'48px auto',padding:'0 24px'}}>
            <SeoHead title="Không tìm thấy trang | Ecolink" description="Đường dẫn không còn tồn tại trên website Ecolink." robots="noindex,follow" />
            <h1>Không tìm thấy trang</h1>
            <p>Bạn có thể <Link to="/san-pham">xem danh mục sản phẩm</Link> hoặc <Link to="/">trở về trang chủ</Link>.</p>
          </main>} />
        </Route>
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route element={<RequireAdmin />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="products" element={<ProductManagePage />} />
            <Route path="contact-messages" element={<AdminContactMessagesPage />} />
            <Route path="equipment-categories" element={<EquipmentCategoryManagePage />} />
            <Route path="products/PICC" element={<PiccProductManagePage />} />
            <Route path="categories" element={<CategoryManagePage />} />
            <Route path="consumables" element={<ConsumableCategoryManagePage />} />
            <Route path="consumables/overview" element={<AdminConsumablesPage />} />
            <Route path="consumable-categories" element={<ConsumableCategoryManagePage />} />
            <Route path="chemical-categories" element={<ChemicalCategoryManagePage />} />
            <Route path="antibody-categories" element={<AntibodyCategoryManagePage />} />
            <Route path="forensic-categories" element={<ForensicCategoryManagePage />} />
            <Route path="forensic-products" element={<ForensicProductManagePage />} />
            <Route path="picc-categories" element={<PiccCategoryManagePage />} />
            <Route path="picc-products" element={<PiccProductManagePage />} />
            <Route path="microscope-categories" element={<MicroscopeCategoryManagePage />} />
            <Route path="microscopes" element={<MicroscopeManagePage />} />
            <Route path="news" element={<AdminNewsPage />} />
            <Route path="brands" element={<AdminBrandsPage />} />
            <Route path="security" element={<AdminSecurityPage />} />
            <Route path="settings" element={<AdminSimplePage title="Cài đặt" description="Khu vực cấu hình hệ thống admin." />} />
          </Route>
        </Route>

      </Routes></Suspense>
      </LanguageProvider>
    </BrowserRouter>
  )
}
