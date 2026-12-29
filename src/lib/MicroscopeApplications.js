import {createElement as h} from 'react'

export function MicroscopeApplications({groups,link='a'}) {
  if (!groups.length) return null
  return h('section',{className:'microscope-apps','aria-labelledby':'chon-kinh'},
    h('h2',{id:'chon-kinh'},'Chọn kính hiển vi theo ứng dụng'),
    h('div',null,groups.map(({anchor,label,links})=>
      h('section',{id:anchor,key:anchor},
        h('h3',null,label),
        h('ul',null,links.map(({href,name})=>
          h('li',{key:href},h(link,link==='a'?{href}:{to:href},name))))))))
}
