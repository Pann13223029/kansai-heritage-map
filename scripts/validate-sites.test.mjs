import assert from 'node:assert/strict'
import { mkdtemp, mkdir, readFile, copyFile, writeFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { spawnSync } from 'node:child_process'
import test from 'node:test'

const original = JSON.parse(await readFile(new URL('../src/data/sites.geojson', import.meta.url), 'utf8'))

// Each fixture runs in isolation; tests never modify the real dataset or report.
async function check(mutate, inspect) {
  const directory = await mkdtemp(join(tmpdir(), 'kansai-validator-'))
  try {
    await mkdir(join(directory, 'scripts'))
    await mkdir(join(directory, 'src/data'), { recursive: true })
    await copyFile(new URL('./validate-sites.mjs', import.meta.url), join(directory, 'scripts/validate-sites.mjs'))
    const data = structuredClone(original)
    mutate(data)
    await writeFile(join(directory, 'src/data/sites.geojson'), JSON.stringify(data))
    const result = spawnSync(process.execPath, [join(directory, 'scripts/validate-sites.mjs')], { encoding: 'utf8' })
    await inspect(result, directory)
  } finally {
    await rm(directory, { recursive: true, force: true })
  }
}

test('valid data produces exactly 30 linked review rows', async () => {
  await check(() => {}, async (result, directory) => {
    assert.equal(result.status, 0, result.stderr)
    const report = await readFile(join(directory, 'docs/data-review.md'), 'utf8')
    assert.equal((report.match(/https:\/\/www.google.com\/maps\?q=/g) ?? []).length, 30)
  })
})

test('every required property is rejected when missing, including nullable photo fields', async () => {
  for (const field of Object.keys(original.features[0].properties)) {
    await check((data) => { delete data.features[0].properties[field] }, (result) => {
      assert.equal(result.status, 1, `Missing ${field} was accepted`)
      assert.match(result.stderr, new RegExp(field))
    })
  }
})

test('duplicate IDs and incorrect counts fail', async () => {
  await check((data) => { data.features[1].properties.id = data.features[0].properties.id }, (result) => {
    assert.equal(result.status, 1)
    assert.match(result.stderr, /duplicate id/)
  })
  await check((data) => { data.features.pop() }, (result) => {
    assert.equal(result.status, 1)
    assert.match(result.stderr, /Expected 30 features/)
  })
})

test('each edge of the Kansai box is enforced', async () => {
  for (const point of [[135.199, 35], [136.201, 35], [135.5, 34.299], [135.5, 35.301]]) {
    await check((data) => { data.features[0].geometry.coordinates = point }, (result) => {
      assert.equal(result.status, 1)
      assert.match(result.stderr, /outside the Kansai box/)
    })
  }
})

test('nearby points warn without failing', async () => {
  await check((data) => {
    const [lon, lat] = data.features[0].geometry.coordinates
    data.features[1].geometry.coordinates = [lon, lat + 0.0005]
  }, (result) => {
    assert.equal(result.status, 0)
    assert.match(result.stderr, /Warning: kamigamo-shrine and shimogamo-shrine are 55\.6 m apart/)
  })
})

test('a photo with an empty credit warns without failing', async () => {
  for (const credit of [null, '', '   ']) {
    await check((data) => {
      Object.assign(data.features[0].properties, {
        image_url: 'https://upload.wikimedia.org/example.jpg',
        image_source_page: 'https://commons.wikimedia.org/wiki/File:Example.jpg',
        image_credit: credit,
      })
    }, (result) => {
      assert.equal(result.status, 0, result.stderr)
      assert.match(result.stderr, /image_url is set but image_credit is empty/)
    })
  }
})
