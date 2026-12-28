// Read-only Chrome regression checks. Pass the staging origin or https://eco-link.vn.
import assert from 'node:assert/strict'
import { pathToFileURL } from 'node:url'
const origin = process.argv[2]
assert.ok(origin === 'https://eco-link.vn' || /^http:\/\/127\.0\.0\.1:\d+$/.test(origin))
const { chromium } = await import(process.env.PLAYWRIGHT_PATH ? pathToFileURL(process.env.PLAYWRIGHT_PATH).href : 'playwright-core')
const browser = await chromium.launch({ channel:'chrome', headless:true })
try {
  for (const javaScriptEnabled of [false, true]) {
    const page = await browser.newPage({ javaScriptEnabled, hasTouch:true, isMobile:true, reducedMotion:'reduce' })
    for (const width of [320,360,375,390,414,540,768,1024]) {
      await page.setViewportSize({ width, height:844 })
      await page.goto(origin+'/san-pham/may-xu-ly-mo')
      if (javaScriptEnabled) {
        await page.locator('#product-faq-title').waitFor()
        const deny = page.getByRole('button',{ name:'Từ chối', exact:true })
        if (await deny.isVisible()) await deny.click()
      }
      const names = page.locator('main h1 span')
      assert.deepEqual(await names.allTextContents(), ['B-PRO450','Bio-Optica'])
      assert.ok(await names.evaluateAll(parts => parts.every(p => p.getClientRects().length === 1)))
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth-innerWidth), 0)
      await page.locator('.product-guide a[href="#thong-so"]').tap()
      const call = page.locator('.guide-mobile-contact a[href="tel:+84812119668"]')
      await call.waitFor()
      await page.waitForFunction(() => {
        const bar = document.querySelector('.guide-mobile-contact').getBoundingClientRect()
        const heading = document.querySelector('#thong-so').getBoundingClientRect()
        return bar.top >= 0 && bar.bottom <= heading.top && heading.top < innerHeight
      })
      assert.ok((await call.boundingBox()).height >= 44)
      assert.equal(await page.locator('a[aria-label^="Gọi Ecolink"]').isVisible(),false)
      const tables = page.locator('.product-guide table')
      assert.equal(await tables.count(),4)
      for (const table of await tables.all()) {
        // Exercise the top, middle and end of each table without placing a real call.
        for (const fraction of [0,0.5,1]) {
          await table.evaluate((t,f) => {
            const box=t.getBoundingClientRect()
            window.scrollBy({ top:box.top + f*box.height - innerHeight/2, behavior:'instant' })
          },fraction)
          await call.tap({trial:true,timeout:5000})
          assert.ok(await table.evaluate(t => {
            const r=t.getBoundingClientRect()
            const bar=document.querySelector('.guide-mobile-contact').getBoundingClientRect()
            return r.left>=0 && r.right<=innerWidth+1 && r.top<innerHeight && r.bottom>bar.bottom && bar.top>=0 && bar.bottom<innerHeight/2
          }))
        }
      }
      await page.locator('.guide-mobile-contact a[href="#bao-gia"]').tap()
      await page.waitForFunction(() => {
        const y=document.querySelector('#bao-gia').getBoundingClientRect().top
        return location.hash==='#bao-gia' && y>=document.querySelector('.guide-mobile-contact').getBoundingClientRect().bottom && y<innerHeight
      })
      console.log('BPRO450_MOBILE_VIEW_OK',width,javaScriptEnabled?'React':'HTML')
    }
    await page.close()
  }
} finally {
  await browser.close()
}
