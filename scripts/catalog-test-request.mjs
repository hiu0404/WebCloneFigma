import assert from 'node:assert/strict'

// Used by the disposable integration tests only.
export function testSender(request) {
  return async (url,body,cookie,method='POST')=>{
    const headers={'Content-Type':'application/json',...(cookie?{cookie}:{})}
    const collection=url.match(/^\/api\/(?:products|categories|microscopes|microscope-categories|forensic-products|picc-products|brands|admin\/news)(?=\/|$)/)?.[0]
    if (cookie && collection) {
      const snapshot=await request(collection,{headers:{cookie,'X-Catalog-Version':'read'}})
      assert.equal(snapshot.status,200)
      headers['X-Catalog-Version']=snapshot.headers.get('X-Catalog-Version')
      assert.ok(headers['X-Catalog-Version'])
      await snapshot.arrayBuffer()
    }
    return request(url,{method,headers,body:JSON.stringify(body)})
  }
}
