import assert from 'node:assert/strict'
import test from 'node:test'
import { allowedLicense, creditArtist, normalizeName, plainText, resolveTitle } from './fetch-photo-credits.mjs'

test('name matching ignores case and decomposed or composed diacritics', () => {
  assert.equal(normalizeName('TŌ-JI'), normalizeName('To\u0304-ji'))
  assert.equal(normalizeName('Hōryū-ji'), 'horyu-ji')
})

test('credits remove markup and decode common and numeric entities', () => {
  assert.equal(plainText('<a href="x">A &amp; B</a><br> &#xA9; &#169;'), 'A & B © ©')
  assert.equal(plainText('<script>bad()</script><b>Artist</b>'), 'Artist')
})

test('licence allowlist excludes restrictive and unrelated licences', () => {
  for (const license of ['CC BY 4.0', 'CC BY-SA 3.0', 'CC0', 'CC0 1.0', 'Public domain', 'Attribution']) {
    assert.equal(allowedLicense(license), true, license)
  }
  for (const license of ['', 'GFDL', 'CC BY-NC 4.0', 'CC BY-ND 4.0', 'CC BY-SA 4.0 extra']) {
    assert.equal(allowedLicense(license), false, license)
  }
})


test('category lookup paginates and chooses the first JPEG in API order', async () => {
  const requests = []
  const title = await resolveTitle({ category: 'Hokkiji' }, async (parameters) => {
    requests.push(parameters)
    if (requests.length === 1) return {
      query: { categorymembers: [{ title: 'File:First.png' }] },
      continue: { cmcontinue: 'next', continue: '-||' },
    }
    return { query: { categorymembers: [{ title: 'File:Second.JPEG' }, { title: 'File:Third.jpg' }] } }
  })
  assert.equal(title, 'File:Second.JPEG')
  assert.equal(requests[0].cmtype, 'file')
  assert.equal(requests[0].cmtitle, 'Category:Hokkiji')
  assert.equal(requests[1].cmcontinue, 'next')
})

test('a category with no JPEG is reported instead of choosing a different format', async () => {
  await assert.rejects(resolveTitle({ category: 'Empty' }, async () => ({
    query: { categorymembers: [{ title: 'File:Only.png' }] },
  })), /no JPEG/)
})


test('missing artists use the requested public-domain or uploader fallback', () => {
  assert.equal(creditArtist({ user: 'Uploader' }, 'Public domain'), 'Public domain')
  assert.equal(creditArtist({ user: 'Uploader' }, 'CC BY 4.0'), 'Uploader')
  assert.equal(creditArtist({ user: 'Uploader', extmetadata: { Artist: { value: '<b>Artist</b>' } } }, 'CC BY 4.0'), 'Artist')
})
