import { spawn } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'

const PORT = 4179
const BASE_URL = `http://127.0.0.1:${PORT}`
const CAPTURE_SCREENSHOT = process.argv.includes('--screenshot')

const MOCK_PDB = [
  'HEADER    PLANT PROTEIN                           30-APR-81   1CRN              ',
  'TITLE     WATER STRUCTURE OF A HYDROPHOBIC PROTEIN AT ATOMIC RESOLUTION         ',
  'EXPDTA    X-RAY DIFFRACTION                                                     ',
  'REMARK   2 RESOLUTION.    0.94 ANGSTROMS.                                       ',
  'HELIX    1   1 ALA A    1  LEU A    3  1                                   3    ',
  'SHEET    1   A 1 GLY A   4  VAL A   5  0                                        ',
  'ATOM      1  N   ALA A   1       0.000   0.000   0.000  1.00 10.00           N  ',
  'ATOM      2  CA  ALA A   1       1.460   0.000   0.000  1.00 11.00           C  ',
  'ATOM      3  C   ALA A   1       2.200   1.270   0.000  1.00 12.00           C  ',
  'ATOM      4  CA  GLY A   2       3.650   1.270   0.500  1.00 14.00           C  ',
  'ATOM      5  CA  LEU A   3       4.900   0.400   1.200  1.00 16.00           C  ',
  'ATOM      6  CA  GLY A   4       6.100  -0.600   0.400  1.00 19.00           C  ',
  'ATOM      7  CA  VAL A   5       7.500  -1.100  -0.200  1.00 22.00           C  ',
  'HETATM   10  FE  HEM A  50       3.000   3.000   0.000  1.00 15.00          FE  ',
  'HETATM   11  O   HOH A  99       6.000   4.000   1.000  1.00 32.00           O  ',
].join('\n')

function findChromiumExecutable() {
  if (process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH) {
    return process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
  }

  const cacheRoots = [
    path.join(process.env.LOCALAPPDATA || '', 'ms-playwright'),
    path.join(os.homedir(), '.cache', 'ms-playwright'),
    path.join(os.homedir(), 'Library', 'Caches', 'ms-playwright'),
  ]

  for (const root of cacheRoots) {
    if (!root || !fs.existsSync(root)) continue
    const dirs = fs
      .readdirSync(root)
      .filter((d) => d.startsWith('chromium-') || d.startsWith('chromium_headless_shell-'))
      .sort()
      .reverse()

    for (const dir of dirs) {
      const candidates = [
        path.join(root, dir, 'chrome-win', 'chrome.exe'),
        path.join(root, dir, 'chrome-win64', 'chrome.exe'),
        path.join(root, dir, 'chrome-headless-shell-win64', 'chrome-headless-shell.exe'),
        path.join(root, dir, 'chrome-linux', 'chrome'),
        path.join(root, dir, 'chrome-mac', 'Chromium.app', 'Contents', 'MacOS', 'Chromium'),
      ]
      for (const candidate of candidates) {
        if (fs.existsSync(candidate)) return candidate
      }
    }
  }

  const systemCandidates = [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe',
    '/usr/bin/chromium',
    '/usr/bin/google-chrome',
  ]
  for (const candidate of systemCandidates) {
    if (fs.existsSync(candidate)) return candidate
  }

  return undefined
}

async function waitForServer(url, timeoutMs = 15000) {
  const start = Date.now()
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url)
      if (res.ok) return
    } catch {
      // retry until preview server listens
    }
    await new Promise((r) => setTimeout(r, 200))
  }
  throw new Error(`Timed out waiting for preview server at ${url}`)
}

async function run() {
  const viteBin = path.resolve('node_modules', 'vite', 'bin', 'vite.js')
  const preview = spawn(
    process.execPath,
    [viteBin, 'preview', '--host', '127.0.0.1', '--port', String(PORT), '--strictPort'],
    { stdio: 'pipe' },
  )

  let browser
  try {
    await waitForServer(BASE_URL)
    const executablePath = findChromiumExecutable()
    browser = await chromium.launch({
      executablePath,
      headless: true,
      args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
    })

    const pageErrors = []
    const consoleErrors = []

    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
    const page = await context.newPage()
    page.on('pageerror', (err) => pageErrors.push(err.message))
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text())
    })

    await page.route('https://files.rcsb.org/download/*', async (route) => {
      if (CAPTURE_SCREENSHOT) {
        try {
          const live = await fetch(route.request().url())
          if (live.ok) {
            const text = await live.text()
            await route.fulfill({ status: 200, contentType: 'text/plain', body: text })
            return
          }
        } catch {
          // Fall back to deterministic fixture when offline
        }
      }
      await route.fulfill({
        status: 200,
        contentType: 'text/plain',
        body: MOCK_PDB,
      })
    })

    // 1. Desktop Dark Mode Studio load
    await page.goto(BASE_URL, { waitUntil: 'networkidle' })
    await page.waitForSelector('canvas', { timeout: 10000 })
    await page.waitForSelector('aside[aria-label="Structure Inspector"]', { timeout: 10000 })
    const isDarkInitially = await page.evaluate(() =>
      document.documentElement.classList.contains('dark'),
    )
    assert.equal(isDarkInitially, true, 'Expected dark theme by default')

    if (CAPTURE_SCREENSHOT) {
      await page.getByRole('button', { name: /Sequence/i }).click()
      await page.waitForSelector('[aria-label="Polymer sequence strip"]')
      await page.waitForTimeout(900)
      await page.screenshot({
        path: path.resolve('docs', 'screenshot.jpg'),
        type: 'jpeg',
        quality: 86,
      })
      console.log('Captured updated docs/screenshot.jpg at 1440x900.')
      await page.getByRole('button', { name: /Sequence/i }).click()
    }

    // 2. Toggle Light Mode
    await page.getByRole('button', { name: 'Switch to light mode' }).click()
    const isDarkAfterToggle = await page.evaluate(() =>
      document.documentElement.classList.contains('dark'),
    )
    assert.equal(isDarkAfterToggle, false, 'Expected light theme after toggle')

    // 3. Keyboard Command Palette (Ctrl+K -> Escape)
    await page.keyboard.press('Control+k')
    await page.waitForSelector('[role="dialog"][aria-label="Command palette"]')
    await page.keyboard.press('Escape')
    assert.equal(
      await page.locator('[role="dialog"][aria-label="Command palette"]').count(),
      0,
      'Command palette should close on Escape',
    )

    // 4. Shortcuts Modal (? -> Escape)
    await page.keyboard.press('Shift+?')
    await page.waitForSelector('[role="dialog"][aria-label="Keyboard shortcuts"]')
    await page.keyboard.press('Escape')
    assert.equal(
      await page.locator('[role="dialog"][aria-label="Keyboard shortcuts"]').count(),
      0,
      'Shortcuts modal should close on Escape',
    )

    // 5. Sequence Strip toggle
    await page.getByRole('button', { name: /Sequence/i }).click()
    await page.waitForSelector('[aria-label="Polymer sequence strip"]')

    // 6. Lazy-loaded Overview (LandingPage)
    await page.getByRole('button', { name: 'Overview' }).click()
    await page.waitForSelector('h1')
    const h1Text = await page.locator('h1').textContent()
    assert.match(h1Text || '', /Protein structures rendered in raw WebGL/i)
    const externalImgCount = await page.locator('img[src*="picsum"]').count()
    assert.equal(externalImgCount, 0, 'LandingPage must not render external picsum images')

    // Return to 3D Studio and verify mobile viewport (375x812)
    await page.getByRole('button', { name: 'Open Studio' }).click()
    await page.setViewportSize({ width: 375, height: 812 })
    await page.waitForSelector('canvas', { timeout: 10000 })
    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth + 2,
    )
    assert.equal(hasHorizontalOverflow, false, 'Studio viewport should not overflow horizontally at 375px')

    assert.deepEqual(pageErrors, [], `Unexpected page errors: ${pageErrors.join('; ')}`)
    assert.deepEqual(consoleErrors, [], `Unexpected console errors: ${consoleErrors.join('; ')}`)

    console.log('Playwright smoke tests passed (1440px dark/light, a11y dialogs, sequence strip, lazy Overview, 375px mobile).')
  } finally {
    if (browser) await browser.close()
    preview.kill()
  }
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
