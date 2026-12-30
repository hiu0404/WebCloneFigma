import path from 'node:path'
import { randomUUID } from 'node:crypto'
import { cmsCategoryPath, publicCategoryPath } from '../src/lib/publicCategoryPaths.js'
import { placementUsesCategory } from './placements.js'

const conflict=res=>res.status(409).json({error:'Danh mục đã thay đổi, URL được giữ lại hoặc còn liên kết. Vui lòng kiểm tra lại.'})
const scopePath=c=>publicCategoryPath('/kinh-hien-vi/'+(c.parentSlug?c.parentSlug+'/':'')+c.slug)

export function categoryRoutes(app,{
  store,dataDir,requireAdminApi,publicCategoryBases,readCategories,writeCategories,
  readMicroscopeCategories,writeMicroscopeCategories,normalizeProductCategoryFields,
  productsFile,forensicProductsFile,piccProductsFile,microscopesFile,placementsFile,guideFile,
  defaultCategories,catalogLookups,
}) {
  function pathFor(sector,slug) {
    const base=publicCategoryBases[sector]
    return base && publicCategoryPath(base+'/'+slug)
  }
  function usedByPlacement(sector,id) {
    return placementUsesCategory(store.read(placementsFile),sector,id)
  }
  function migrate(file,from,to) {
    const list=store.read(file)
    const matches=list.filter(p=>p.categorySlug===from)
    if (!matches.length) return
    for (const row of matches) row.categorySlug=to
    store.write(file,list)
  }
  function reserve(from,to,slug) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug==='all') return false
    if (!to) return !from
    const file=path.join(dataDir,'category-redirects.json')
    const aliases=store.read(file,{})
    if (aliases[to] || catalogLookups[to] || cmsCategoryPath(to).split('/').at(-1)!==slug) return false
    if (from && from!==to) {
      for (const source of Object.keys(aliases)) if (aliases[source]===from) aliases[source]=to
      aliases[from]=to
      store.write(file,aliases)
    }
    return true
  }

  function ambiguous(categories,id) {
    if (!id) return false
    const rows=categories.flatMap(root=>[root,...root.children.flatMap(c=>[c,...(c.children || [])])])
    return rows.filter(c=>c.id===id).length>1
  }

  function categorySlugExists(categories, slug, ignoreId) {
    return categories.some(
      (category) =>
        (category.slug === slug && category.id !== ignoreId) ||
        category.children.some((child) =>
          (child.slug === slug && child.id !== ignoreId)
          || child.children?.some((nested) => nested.slug === slug && nested.id !== ignoreId)),
    )
  }

  function findCategoryNode(categories, id) {
    for (const category of categories) {
      if (category.id === id) return { type: 'parent', category }
      const child = category.children.find((item) => item.id === id)
      if (child) return { type: 'child', parent: category, category: child }
      for (const child of category.children) {
        const nested = child.children?.find((item) => item.id === id)
        if (nested) return { type: 'grandchild', parent: category, group: child, category: nested }
      }
    }
    return null
  }

  function productUsesCategory(product, node, parentSlug) {
    const normalized = normalizeProductCategoryFields(product)
    if (node.type === 'parent') return normalized.parentCategorySlug === node.category.slug
    return normalized.parentCategorySlug === parentSlug && normalized.categorySlug === node.category.slug
  }

  app.get('/api/categories', (_req, res) => {
    res.json(readCategories())
  })

  app.post('/api/categories', requireAdminApi, (req, res) => {
    const id = String(req.body?.id || '').trim()
    const slug = String(req.body?.slug || '').trim()
    const label = String(req.body?.label || '').trim()
    const imageUrl = String(req.body?.imageUrl || '').trim()
    const sortOrder = Number.isFinite(Number(req.body?.sortOrder)) ? Number(req.body.sortOrder) : undefined
    const status = req.body?.status === 'hidden' ? 'hidden' : 'active'
    const parentId = String(req.body?.parentId || '').trim()
    if (!slug || !label) return res.status(400).json({ error: 'Missing category slug/label' })

    const categories = readCategories()
    const editing=req.body.action==='edit'
    if (editing!==!!id || !['create','edit'].includes(req.body.action))
      return res.status(409).json({error:'Hãy tải lại trang và chọn đúng thao tác thêm hoặc sửa danh mục.'})
    const categoryId = id || randomUUID()
    if (categorySlugExists(categories, slug, categoryId)) {
      return res.status(409).json({ error: 'Slug danh mục đã tồn tại' })
    }

    if (ambiguous(categories,id) || ambiguous(categories,parentId)) return conflict(res)
    const previous = findCategoryNode(categories, categoryId)
    if (editing && !previous) return conflict(res)
    if (previous?.type==='parent' && (parentId || (previous.category.slug!==slug && defaultCategories.some(c=>c.slug===previous.category.slug)))) return conflict(res)
    if (previous && previous.category.slug!==slug && categorySlugExists(categories,previous.category.slug,categoryId)) return conflict(res)
    if (previous && previous.type!=='parent' && !parentId) return conflict(res)
    const description = String(req.body?.description ?? previous?.category.description ?? '').trim().slice(0,1200)
    const previousParentSlug = previous?.type === 'parent' ? previous.category.slug : previous?.parent.slug
    const previousSlug = previous?.category.slug
    const previousChildren = previous?.type === 'parent' || previous?.type === 'child'
      ? previous.category.children ?? []
      : []
    for (const category of categories) {
      category.children = category.children.filter((child) => child.id !== categoryId)
      for (const child of category.children) {
        child.children = (child.children ?? []).filter((nested) => nested.id !== categoryId)
      }
    }

    const parent = parentId ? categories.find((category) => category.id === parentId) : null
    const groupParent = parentId && !parent
      ? categories.find((category) => category.children.some((child) => child.id === parentId))
      : null
    const group = groupParent?.children.find((child) => child.id === parentId)
    if (parentId && !parent && !group) return res.status(400).json({ error: 'Danh mục cha không hợp lệ' })
    if (group && previousChildren.length) return res.status(400).json({ error: 'Không thể đưa nhóm có danh mục con vào danh mục cấp ba' })
    const destination=parent?.slug || groupParent?.slug
    const moving=previous && previousParentSlug!==destination && previous.type!=='parent'
    if (group && destination!=='intensive-care') return conflict(res)
    if (moving && (!req.body.confirmMove || previousChildren.length ||
      [previousParentSlug,destination].some(k=>['forensic-science','intensive-care','microscopes'].includes(k)) ||
      usedByPlacement(previousParentSlug,categoryId) || store.read(guideFile,{})[previousParentSlug+':'+categoryId])) return conflict(res)
    if (previousSlug!==slug || moving) {
      if (previousSlug==='khang-the-vitro' || slug==='khang-the-vitro') return conflict(res)
      const oldPath=previous && pathFor(previousParentSlug,previousSlug)
      if (!reserve(oldPath,pathFor(destination,slug),slug)) return conflict(res)
    }
    if (parent) {
      parent.children.push({ id: categoryId, slug, label, description, imageUrl, sortOrder, status, children: previousChildren })
    } else if (group) {
      group.children ??= []
      group.children.push({ id: categoryId, slug, label, description, imageUrl, sortOrder, status })
    } else {
      const existingIndex = categories.findIndex((category) => category.id === categoryId)
      const next = { ...previous?.category, id: categoryId, slug, label, description, imageUrl, sortOrder, status, children: previousChildren }
      if (existingIndex >= 0) categories[existingIndex] = next
      else categories.push(next)
    }

    writeCategories(categories)

    if (previous && (previousSlug!==slug || moving)) {
      if (previousParentSlug==='forensic-science') migrate(forensicProductsFile,previousSlug,slug)
      else if (previousParentSlug==='intensive-care') migrate(piccProductsFile,previousSlug,slug)
      const list=store.read(productsFile)
      let changed=false
      for (const row of list) {
        const p=normalizeProductCategoryFields(row)
        if (p.parentCategorySlug!==previousParentSlug) continue
        if (previous.type==='parent') {
          row.category=row.parentCategorySlug=slug
        } else {
          if (p.categorySlug!==previousSlug) continue
          row.category=row.parentCategorySlug=destination
          row.categorySlug=row.categoryId=slug
          if (destination==='chemicals') row.chemicalGroup=slug
          if (destination==='consumables') row.consumableGroup=slug
        }
        changed=true
      }
      if (changed) store.write(productsFile,list)
    }

    res.json(readCategories())
  })

  app.delete('/api/categories/:id', requireAdminApi, (req, res) => {
    const id = req.params.id
    const categories = readCategories()
    if (ambiguous(categories,id)) return conflict(res)
    const node = findCategoryNode(categories, id)
    if (!node) return res.status(404).json({ error: 'Không tìm thấy danh mục' })
    if ((node.type === 'parent' || node.type === 'child') && node.category.children?.length > 0) {
      return res.status(409).json({ error: 'Không thể xóa danh mục cha khi vẫn còn danh mục con. Hãy chuyển hoặc xóa danh mục con trước.' })
    }

    const parentSlug = node.type === 'parent' ? node.category.slug : node.parent.slug
    if (node.type==='parent' && defaultCategories.some(c=>c.slug===node.category.slug)) return conflict(res)
    const used = usedByPlacement(parentSlug,id) || store.read(productsFile).some((product) => productUsesCategory(product, node, parentSlug))
      || (parentSlug === 'intensive-care' && store.read(piccProductsFile).some((item) => item.categorySlug === node.category.slug))
      || (parentSlug === 'forensic-science' && store.read(forensicProductsFile).some((item) => item.categorySlug === node.category.slug))
    if (used) {
      return res.status(409).json({ error: 'Không thể xóa danh mục khi vẫn còn sản phẩm thuộc danh mục này' })
    }

    if (node.type === 'parent') {
      const index = categories.findIndex((category) => category.id === id)
      categories.splice(index, 1)
    } else if (node.type === 'child') {
      node.parent.children = node.parent.children.filter((child) => child.id !== id)
    } else {
      node.group.children = node.group.children.filter((child) => child.id !== id)
    }
    writeCategories(categories)
    res.json(readCategories())
  })

  app.get('/api/microscope-categories', (_req, res) => {
    res.json(readMicroscopeCategories())
  })

  app.post('/api/microscope-categories', requireAdminApi, (req, res) => {
    const id = String(req.body?.id || '').trim()
    const slug = String(req.body?.slug || '').trim()
    const label = String(req.body?.label || '').trim()
    const sortOrder = Number.isFinite(Number(req.body?.sortOrder)) ? Number(req.body.sortOrder) : undefined
    const status = req.body?.status === 'hidden' ? 'hidden' : 'active'
    const parentSlug = String(req.body?.parentSlug || '').trim()
    if (!slug || !label) return res.status(400).json({ error: 'Missing microscope category slug/label' })

    const categories = readMicroscopeCategories()
    const editing=req.body.action==='edit'
    if (editing!==!!id || !['create','edit'].includes(req.body.action))
      return res.status(409).json({error:'Hãy tải lại trang và chọn đúng thao tác thêm hoặc sửa danh mục.'})
    const categoryId = id || randomUUID()
    const duplicate = categories.some((item) => item.slug === slug && item.id !== categoryId)
    if (duplicate) return res.status(409).json({ error: 'Slug danh mục kính hiển vi đã tồn tại' })

    const previous = categories.find((item) => item.id === categoryId)
    if (editing && !previous) return conflict(res)
    if (previous?.slug === 'light-microscopes' && slug !== previous.slug) return res.status(409).json({ error: 'Không thể đổi slug danh mục kính hiển vi quang học' })
    if (parentSlug && (parentSlug !== 'light-microscopes' || !categories.some((item) => item.slug === parentSlug) || slug === parentSlug)) {
      return res.status(400).json({ error: 'Danh mục cha không hợp lệ' })
    }
    const from=previous && scopePath(previous)
    const to=scopePath({slug,parentSlug})
    if (from!==to && !reserve(from,to,slug)) return conflict(res)
    const nextCategory = { id: categoryId, slug, label, parentSlug: parentSlug || undefined, sortOrder, status }
    const index = categories.findIndex((item) => item.id === categoryId)
    if (index >= 0) categories[index] = nextCategory
    else categories.push(nextCategory)
    writeMicroscopeCategories(categories)

    if (previous && previous.slug !== slug) {
      migrate(microscopesFile,previous.slug,slug)
    }

    res.json(readMicroscopeCategories())
  })

  app.delete('/api/microscope-categories/:id', requireAdminApi, (req, res) => {
    const id = req.params.id
    const categories = readMicroscopeCategories()
    const category = categories.find((item) => item.id === id)
    if (!category) return res.status(404).json({ error: 'Không tìm thấy danh mục kính hiển vi' })
    const used = usedByPlacement('microscopes',id) || store.read(microscopesFile).some((item) => item.categorySlug === category.slug)
    if (used) return res.status(409).json({ error: 'Không thể xóa danh mục khi vẫn còn kính hiển vi thuộc danh mục này' })
    if (categories.some((item) => item.parentSlug === category.slug)) return res.status(409).json({ error: 'Không thể xóa danh mục khi còn danh mục con' })
    if (categories.length===1) return conflict(res)
    writeMicroscopeCategories(categories.filter((item) => item.id !== id))
    res.json(readMicroscopeCategories())
  })

}
