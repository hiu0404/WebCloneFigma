// Only allow links to active canonical routes or to explicit HTTPS sources.
export function validateGuide(raw,path,paths,{products,articles}) {
  const fail=()=>{throw new Error('Kiểm tra lại nội dung, độ dài và đích liên kết.')}
  function text(v,max) {
    if(typeof v!=='string'||!v.trim()||v.length>max)fail()
    return v.trim()
  }
  function lines(v,fn) {
    if(!Array.isArray(v)||v.length>24)fail()
    return v.map(fn)
  }
  const links=lines(raw?.links,ref=>{
    const label=text(ref?.label,180)
    let href=text(ref.href,1500)
    if(!/^(?:https:\/\/|\/(?!\/))[^\s\\]+$/i.test(href))fail()
    const target=new URL(href,'https://eco-link.vn')
    if(target.username||target.password||target.port)fail()
    if(!['eco-link.vn','www.eco-link.vn'].includes(target.hostname))return {label,href:target.href}
    href=target.pathname+target.search
    if(path===href||!paths.has(href))fail()
    const p=products.find(p=>p.canonicalPath===href)
    if(p)return {label,productId:p.id}
    const a=articles.find(a=>'/tin-tuc/'+encodeURIComponent(a.slug)===href)
    return a?{label,articleId:a.id}:{label,href}
  })
  if(new Set(links.map(({label,...ref})=>JSON.stringify(ref))).size!==links.length)fail()
  return {heading:text(raw.heading,200),intro:text(raw.intro,2500),
    points:lines(raw.points,p=>text(p,2000)),
    faqs:lines(raw.faqs,f=>({question:text(f?.question,250),answer:text(f?.answer,3000)})),
    links}
}
