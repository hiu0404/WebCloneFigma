import { useEffect, useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  FiBox,
  FiFileText,
  FiGrid,
  FiLayers,
  FiLogOut,
  FiMail,
  FiMenu,
  FiPackage,
  FiSearch,
  FiSettings,
  FiShield,
  FiTag,
  FiX,
} from 'react-icons/fi'
import { logoutAdminSession } from '../../lib/adminAuthApi'
import { getUnreadContactCount } from '../../services/contactService'
import styles from './AdminLayout.module.css'

const navItems = [
  { to: '/admin', label: 'Dashboard', icon: FiGrid, end: true },
  { to: '/admin/product-content', label: 'Nội dung sản phẩm', icon: FiLayers },
  { to: '/admin/placements', label: 'Phân loại sản phẩm', icon: FiLayers },
  { to: '/admin/products', label: 'Quản lý sản phẩm', icon: FiPackage },
  { to: '/admin/contact-messages', label: 'Yêu cầu liên hệ', icon: FiMail },
  { to: '/admin/equipment-categories', label: 'Danh mục sản phẩm thiết bị', icon: FiBox },
  { to: '/admin/categories', label: 'Quản lý danh mục', icon: FiLayers },
  { to: '/admin/consumables', label: 'Danh mục vật tư tiêu hao', icon: FiBox },
  { to: '/admin/chemical-categories', label: 'Danh mục hóa chất', icon: FiLayers },
  { to: '/admin/antibody-categories', label: 'Danh mục kháng thể', icon: FiLayers },
  { to: '/admin/forensic-categories', label: 'Danh mục giám định hình sự', icon: FiLayers },
  { to: '/admin/forensic-products', label: 'Quản lý giám định hình sự', icon: FiSearch },
  { to: '/admin/picc-categories', label: 'Danh mục đường tiếp cận mạch máu', icon: FiLayers },
  { to: '/admin/picc-products', label: 'Sản phẩm đường tiếp cận mạch máu', icon: FiSearch },
  { to: '/admin/microscope-categories', label: 'Danh mục kính hiển vi', icon: FiLayers },
  { to: '/admin/microscopes', label: 'Quản lý kính hiển vi', icon: FiSearch },
  { to: '/admin/news', label: 'Tin tức', icon: FiFileText },
  { to: '/admin/brands', label: 'Quản lý hãng đại diện', icon: FiTag },
  { to: '/admin/security', label: 'Bảo mật admin', icon: FiShield },
  { to: '/admin/settings', label: 'Cài đặt', icon: FiSettings },
]

export function AdminSidebar() {
  const navigate = useNavigate()
  const location = useLocation()
  const [unreadContacts, setUnreadContacts] = useState(0)
  const [openForPath, setOpenForPath] = useState<string | null>(null)
  const menuOpen = openForPath === location.pathname

  useEffect(() => {
    let active = true
    async function refreshCount() {
      try {
        const count = await getUnreadContactCount()
        if (active) setUnreadContacts(count)
      } catch {
        // Keep the admin navigation usable if the contact API is unavailable.
      }
    }

    void refreshCount()
    const interval = window.setInterval(() => void refreshCount(), 30_000)
    const onUpdate = () => void refreshCount()
    window.addEventListener('focus', onUpdate)
    window.addEventListener('admin-contact-updated', onUpdate)
    return () => {
      active = false
      window.clearInterval(interval)
      window.removeEventListener('focus', onUpdate)
      window.removeEventListener('admin-contact-updated', onUpdate)
    }
  }, [])

  async function handleLogout() {
    await logoutAdminSession()
    navigate('/admin/login', { replace: true })
  }

  return (
    <aside className={`${styles.sidebar} ${menuOpen ? styles.sidebarMenuOpen : ''}`}>
      <div className={styles.brand}>
        <div className={styles.brandMark}>A</div>
        <div className={styles.brandName}>Admin Console</div>
        <div className={styles.brandSub}>Quản trị sản phẩm</div>
      </div>

      <button className={styles.mobileMenuButton} type="button" aria-label={menuOpen ? 'Đóng menu quản trị' : 'Mở menu quản trị'} aria-controls="admin-navigation" aria-expanded={menuOpen} onClick={() => setOpenForPath(menuOpen ? null : location.pathname)}>
        {menuOpen ? <FiX aria-hidden /> : <FiMenu aria-hidden />}
        <span>Menu</span>
      </button>

      <nav id="admin-navigation" className={styles.nav} aria-label="Admin">
        {navItems.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `${styles.navLink} ${isActive ? styles.navLinkActive : ''}`
              }
              onClick={() => setOpenForPath(null)}
            >
              <Icon aria-hidden />
              <span>{item.label}</span>
              {item.to === '/admin/contact-messages' && unreadContacts > 0 && (
                <span className={styles.navCount} aria-label={`${unreadContacts} yêu cầu chưa đọc`}>
                  {unreadContacts > 99 ? '99+' : unreadContacts}
                </span>
              )}
            </NavLink>
          )
        })}
      </nav>

      <button className={styles.logoutButton} type="button" onClick={() => void handleLogout()}>
        <FiLogOut aria-hidden />
        <span>Đăng xuất</span>
      </button>
    </aside>
  )
}
