import { createElement as h } from 'react'

function comparison(columns, rows, label) {
  return h('table', { 'aria-label': label },
    h('thead', null, h('tr', null, columns.map(name => h('th', { key: name, scope: 'col' }, name)))),
    h('tbody', null, rows.map(([name, value]) => h('tr', { key: name },
      h('th', { scope: 'row' }, name), h('td', null, value)))))
}

export function ProductGuide({ guide }) {
  return h('article', { className: 'product-guide' },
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
}
