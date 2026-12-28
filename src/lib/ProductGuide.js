import { createElement as h, Fragment } from 'react'

function comparison(columns, rows, label) {
  return h('table', { 'aria-label': label },
    h('thead', null, h('tr', null, columns.map(name => h('th', { key: name, scope: 'col' }, name)))),
    h('tbody', null, rows.map(([name, value]) => h('tr', { key: name },
      h('th', { scope: 'row' }, name), h('td', null, value)))))
}

// Keep commercial names together without changing the text indexed by crawlers.
export function GuideHeading({ title }) {
  return h(Fragment, null, title.split(/(\bTrimming Tech 1[58]0\b|\bB-Print C\b|\b\w{1,8}-\w{1,8}\b)/).map((part, index) =>
    index % 2 ? h('span', { key:index, style:{ whiteSpace:'nowrap' } }, part) : part))
}

export function ProductGuide({ guide, contact }) {
  const actions = guide.mobileContact && contact && h('div', { className:'guide-mobile-contact', 'data-inline-contact':guide.inlineContact || undefined },
    h('a', { href:contact.phoneHref }, 'Gọi ' + contact.phoneDisplay),
    h('a', { href:'#bao-gia' }, 'Báo giá'))
  const content = h('article', { className: 'product-guide' },
    h('dl', null, guide.facts.map(([key, value]) =>
      h('div', { key }, h('dt', null, key), h('dd', null, value)))),
    h('nav', { 'aria-label': 'Mục lục sản phẩm' },
      h('strong', null, 'Nội dung sản phẩm'),
      h('ol', null, guide.sections.map(({ id, title }) =>
        h('li', { key:id }, h('a', { href:'#'+id }, title))))),
    guide.sections.map(({ id, title, blocks }) =>
      h('section', { key:id, id },
        h('h2', null, title),
        blocks.map(({ heading, text, table, columns, rows, links }, index) =>
          h('div', { key:index },
            heading && h('h3', { id:id+'-'+index }, heading),
            text && h('p', null, text),
            table === 'specs' && comparison(['Thông số', 'Đặc tính kỹ thuật'], guide.specs, title),
            rows && comparison(columns, rows, heading),
            links?.length ? h('ul', null, links.map(([href,label]) =>
              /^\/(?![/\\])/.test(href) ? h('li', { key:href }, h('a', { href }, label)) : null)) : null)))))
  return actions ? h(Fragment, null, actions, content) : content
}
