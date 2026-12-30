import {createElement as h, Fragment} from 'react'

export function MicroscopeApplications({groups,generic=false,link='a',quick=[],techniques=[]}) {
  if (!groups.length) return null
  const anchor = (href,text) => h(link,link==='a'?{href}:{to:href},text)
  const list = links => h('ul',null,links.map(({href,name,badge})=>
    h('li',{key:href},anchor(href,name),badge && h('small',null,badge))))
  return h(Fragment,null,
    !generic && h('nav',{className:'scope-quick','aria-label':'Truy cập nhanh theo loại kính'},
      quick.map(({href,label,count})=>h('span',{key:href},anchor(href,label+' ('+count+')'))),
      techniques.length>0 && anchor('/kinh-hien-vi#ky-thuat-tu-dong-hoa','Có tính năng tự động hóa ('+techniques.length+')'),
      anchor('/kinh-hien-vi#danh-sach-kinh','Xem danh sách sản phẩm')),
    h('section',{className:generic?'microscope-apps industry-apps':'microscope-apps','aria-labelledby':'chon-kinh'},
      h('details',{open:typeof window==='undefined'||window.innerWidth>768},
        h('summary',null,h('h2',{id:'chon-kinh'},generic?'Chọn sản phẩm theo ứng dụng':'Chọn kính hiển vi theo ứng dụng')),
        h('div',null,groups.map(({anchor,label,links})=>
          h('section',{id:anchor,key:anchor},h('h3',null,label),list(links)))))),
    techniques.length>0 && h('details',{id:'ky-thuat-tu-dong-hoa',className:'scope-tech',open:typeof window==='undefined'||window.innerWidth>768},
      h('summary',null,h('h2',null,'Có tính năng tự động hóa')),list(techniques)))
}
