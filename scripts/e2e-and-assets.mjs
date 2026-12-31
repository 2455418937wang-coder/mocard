import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import JSZip from 'jszip';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const qaDir = path.join(rootDir, '.secrets', 'qa-screenshots');
const assetsDir = path.join(rootDir, 'launch-kit', 'assets');
const PORT = 4173;
const BASE_URL = `http://127.0.0.1:${PORT}/`;

fs.mkdirSync(qaDir, { recursive: true });
fs.mkdirSync(assetsDir, { recursive: true });

function assert(cond, msg) {
  if (!cond) {
    throw new Error(`ASSERTION FAILED: ${msg}`);
  }
}

async function waitForServer(url, timeoutMs = 20000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(url);
      if (res.ok) return;
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error(`Preview server did not start within ${timeoutMs}ms`);
}

async function launchBrowser() {
  for (const channel of ['msedge', 'chrome', undefined]) {
    try {
      const browser = await chromium.launch({
        headless: true,
        ...(channel ? { channel } : {}),
      });
      console.log(`Launched browser (${channel ?? 'playwright-chromium'})`);
      return browser;
    } catch {
      // try next
    }
  }
  throw new Error('Could not launch Edge, Chrome, or Playwright Chromium.');
}

function getTestKey() {
  const file = path.join(rootDir, '.secrets', 'batches', 'test-keys-5.txt');
  return fs.readFileSync(file, 'utf8').trim().split(/\r?\n/)[0];
}

async function saveDownload(downloadPromise, outPath) {
  const download = await downloadPromise;
  await download.saveAs(outPath);
  return fs.readFileSync(outPath);
}

async function main() {
  const previewProc = spawn(
    process.platform === 'win32' ? 'npx.cmd' : 'npx',
    ['vite', 'preview', '--port', String(PORT), '--strictPort', '--host', '127.0.0.1'],
    { cwd: rootDir, stdio: 'pipe', shell: process.platform === 'win32' }
  );

  let browser;
  try {
    await waitForServer(BASE_URL);
    browser = await launchBrowser();

    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      acceptDownloads: true,
      locale: 'zh-CN',
    });
    const page = await context.newPage();

    const errors = [];
    page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        errors.push(`console.error: ${msg.text()}`);
      }
    });

    await page.goto(BASE_URL, { waitUntil: 'networkidle' });
    await page.waitForSelector('[data-testid="card-canvas-root"]');

    // 1. Screenshot ZH studio UI
    await page.screenshot({ path: path.join(qaDir, 'ui-zh.png') });
    await page.screenshot({ path: path.join(assetsDir, 'ui-showcase-zh.png') });

    // 2. Test Free template switch & Markdown edit
    await page.click('[data-testid="template-warm-cream"]');
    await page.fill('[data-testid="markdown-editor"]', '# 测试标题 ==高亮==\n\n这是免费版卡片内容。\n\n---\n\n## 第二页\n\n- 要点一\n- 要点二');
    await page.waitForTimeout(250);
    const cardText = await page.textContent('[data-testid="card-canvas-root"]');
    assert(cardText && cardText.includes('测试标题'), 'Card preview did not update with Markdown edit');

    // 3. Test Free PNG 2x export
    const freePngPath = path.join(qaDir, 'free-export.png');
    const freePngBuf = await saveDownload(
      Promise.all([
        page.waitForEvent('download'),
        page.click('[data-testid="export-png-2x"]'),
      ]).then(([d]) => d),
      freePngPath
    );
    assert(freePngBuf.length > 15000, `Free PNG too small: ${freePngBuf.length} bytes`);
    assert(
      freePngBuf[0] === 0x89 && freePngBuf[1] === 0x50 && freePngBuf[2] === 0x4e && freePngBuf[3] === 0x47,
      'Free PNG invalid magic bytes'
    );
    console.log(`Free 2x PNG verified (${freePngBuf.length} bytes)`);

    // 4. Test Pro gating before activation
    await page.click('[data-testid="export-zip-btn"]');
    await page.waitForSelector('[data-testid="upgrade-modal"]');
    await page.screenshot({ path: path.join(qaDir, 'upgrade-modal.png') });

    // 5. Invalid key rejected
    await page.fill('[data-testid="license-key-input"]', 'MOCARD-PRO-INVALID.KEY');
    await page.click('[data-testid="activate-license-btn"]');
    await page.waitForSelector('[data-testid="license-status-msg"]');
    const errText = await page.textContent('[data-testid="license-status-msg"]');
    assert(errText && !errText.includes('成功') && !errText.includes('unlocked'), 'Invalid key should not succeed');

    // 6. Valid key activates Pro & persists across reload
    const testKey = getTestKey();
    await page.fill('[data-testid="license-key-input"]', testKey);
    await page.click('[data-testid="activate-license-btn"]');
    await page.waitForTimeout(300);
    const upgradeBtnText = await page.textContent('[data-testid="upgrade-btn"]');
    assert(upgradeBtnText && upgradeBtnText.includes('PRO'), 'Upgrade button did not switch to PRO active');

    await page.reload({ waitUntil: 'networkidle' });
    const afterReloadBtn = await page.textContent('[data-testid="upgrade-btn"]');
    assert(afterReloadBtn && afterReloadBtn.includes('PRO'), 'Pro state did not persist across reload');
    console.log('ECDSA License activation & persistence verified');

    // 7. Test Pro Batch ZIP & Batch PDF export
    const zipPath = path.join(qaDir, 'test-deck.zip');
    const zipBuf = await saveDownload(
      Promise.all([
        page.waitForEvent('download'),
        page.click('[data-testid="export-zip-btn"]'),
      ]).then(([d]) => d),
      zipPath
    );
    assert(zipBuf[0] === 0x50 && zipBuf[1] === 0x4b, 'Batch ZIP invalid magic bytes');
    const loadedZip = await JSZip.loadAsync(zipBuf);
    assert(Object.keys(loadedZip.files).length === 3, 'Batch ZIP should contain 3 slides after reload');
    console.log(`Batch ZIP verified (${zipBuf.length} bytes, 3 slides)`);

    const pdfPath = path.join(qaDir, 'test-deck.pdf');
    const pdfBuf = await saveDownload(
      Promise.all([
        page.waitForEvent('download'),
        page.click('[data-testid="export-pdf-btn"]'),
      ]).then(([d]) => d),
      pdfPath
    );
    assert(pdfBuf.subarray(0, 4).toString('ascii') === '%PDF', 'Batch PDF invalid magic bytes');
    console.log(`Batch PDF verified (${pdfBuf.length} bytes)`);

    // 8. Generate Real Promotional Assets using MoCard itself!
    // 8a. English UI showcase (with English starter + 4:5 ratio)
    await page.click('[data-testid="lang-toggle"]');
    await page.selectOption('[data-testid="starter-selector"]', 'viral-carousel');
    await page.selectOption('[data-testid="ratio-selector"]', '4:5');
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(300);
    await page.screenshot({ path: path.join(assetsDir, 'ui-showcase-en.png') });

    // 8b. Gumroad 16:9 Cover (EN)
    await page.selectOption('[data-testid="ratio-selector"]', '16:9');
    await page.click('[data-testid="template-apple-glass"]');
    await page.fill(
      '[data-testid="markdown-editor"]',
      `# MoCard — Markdown to Carousel Studio\n\nTurn plain notes into ==scroll-stopping visual decks== in seconds.\n\n- 26 curated themes · 100% local in your browser\n- Export **3x Ultra-HD PNGs, Batch ZIP, & LinkedIn PDF**`
    );
    await page.waitForTimeout(300);
    const gumroadCover = await saveDownload(
      Promise.all([
        page.waitForEvent('download'),
        page.click('[data-testid="export-png-2x"]'),
      ]).then(([d]) => d),
      path.join(assetsDir, 'gumroad-cover-en.png')
    );
    assert(gumroadCover.length > 20000, 'Gumroad cover too small');

    // 8c. Switch back to ZH for Xiaohongshu 5-slide carousel + Domestic store cover
    await page.click('[data-testid="lang-toggle"]');
    await page.selectOption('[data-testid="ratio-selector"]', '3:4');
    await page.click('[data-testid="template-xhs-peach-pop"]');
    await page.fill(
      '[data-testid="markdown-editor"]',
      `# 写完笔记不会排版？30秒批量出图！

用 **墨卡 MoCard** 把任意 Markdown 一键变成 ==小红书高赞图文==

> 不用注册、不用充会员、100% 浏览器本地运行

#自媒体神器 #小红书排版 #效率工具

---

## 01 · 为什么你需要卡片工作流

长文直接截图密密麻麻，读者 **1.8 秒** 就划走了：

- 封面要有强视觉焦点与高亮关键词
- 每页只讲 1 个核心观点，留白 30%
- 代码块、清单、金句自动美化排版

---

## 02 · 三步极速出图

1. 粘贴你的公众号草稿、笔记或 Markdown
2. 点击 **智能一键分页** 自动拆分成多页轮播
3. 挑一套高定模板，一键导出 **高清图组**

---

## 03 · 26 套设计师高定主题

免费版即可使用 **6 套精选模板** + 2x 高清导出：

- 极简白纸 / 奶油手账 / 午夜极客
- 瑞士网格 / 清新薄荷 / 柔光渐变
- Pro 买断解锁 **20+ 高定模板 + 去水印 + 批量 ZIP/PDF**

---

## 04 · 零隐私泄露 · 永久买断

- **100% 本地运行**：草稿永远不上传云端
- **一次买断 ¥19.9**：告别按月扣费的订阅焦虑
- 评论区或简介获取体验链接 👇`
    );
    await page.waitForTimeout(300);

    const xhsZipPath = path.join(qaDir, 'xhs-promo-pack.zip');
    const xhsZipBuf = await saveDownload(
      Promise.all([
        page.waitForEvent('download'),
        page.click('[data-testid="export-zip-btn"]'),
      ]).then(([d]) => d),
      xhsZipPath
    );
    const xhsZip = await JSZip.loadAsync(xhsZipBuf);
    const xhsNames = Object.keys(xhsZip.files).sort();
    assert(xhsNames.length === 5, `Expected 5 XHS slides, got ${xhsNames.length}`);
    for (let i = 0; i < xhsNames.length; i++) {
      const content = await xhsZip.files[xhsNames[i]].async('nodebuffer');
      fs.writeFileSync(path.join(assetsDir, `xhs-promo-0${i + 1}.png`), content);
    }

    // Also save domestic store cover (slide 1 in obsidian-gold)
    await page.click('[data-testid="template-obsidian-gold"]');
    await page.waitForTimeout(250);
    await saveDownload(
      Promise.all([
        page.waitForEvent('download'),
        page.click('[data-testid="export-png-2x"]'),
      ]).then(([d]) => d),
      path.join(assetsDir, 'domestic-cover-zh.png')
    );

    // 9. Verify the 3 new Suite Tools (#/shot, #/resume, #/invoice) & capture showcases
    // 9a. Shot Studio
    await page.click('[data-testid="nav-tool-shot"]');
    await page.waitForSelector('[data-testid="shot-canvas-root"]');
    await page.fill('[data-testid="shot-title-input"]', 'MoCard Mockup · 一键生成产品宣传图');
    await page.waitForTimeout(250);
    await page.screenshot({ path: path.join(assetsDir, 'shot-showcase.png') });
    const shotPng = await saveDownload(
      Promise.all([
        page.waitForEvent('download'),
        page.click('[data-testid="shot-export-2x"]'),
      ]).then(([d]) => d),
      path.join(qaDir, 'shot-export.png')
    );
    assert(shotPng.length > 20000, `Shot PNG too small: ${shotPng.length}`);
    assert(shotPng[0] === 0x89 && shotPng[1] === 0x50, 'Shot PNG invalid magic bytes');
    console.log(`Shot Studio 2x PNG verified (${shotPng.length} bytes)`);

    // 9b. Resume Studio
    await page.click('[data-testid="nav-tool-resume"]');
    await page.waitForSelector('[data-testid="resume-a4-root"]');
    await page.waitForTimeout(250);
    await page.screenshot({ path: path.join(assetsDir, 'resume-showcase.png') });
    const resumePdf = await saveDownload(
      Promise.all([
        page.waitForEvent('download'),
        page.click('[data-testid="resume-export-pdf"]'),
      ]).then(([d]) => d),
      path.join(qaDir, 'resume-export.pdf')
    );
    assert(resumePdf.subarray(0, 4).toString('ascii') === '%PDF', 'Resume PDF invalid magic bytes');
    console.log(`Resume Studio A4 PDF verified (${resumePdf.length} bytes)`);

    // 9c. Invoice Studio
    await page.click('[data-testid="nav-tool-invoice"]');
    await page.waitForSelector('[data-testid="invoice-a4-root"]');
    await page.waitForTimeout(250);
    await page.screenshot({ path: path.join(assetsDir, 'invoice-showcase.png') });
    const invoicePdf = await saveDownload(
      Promise.all([
        page.waitForEvent('download'),
        page.click('[data-testid="invoice-export-pdf"]'),
      ]).then(([d]) => d),
      path.join(qaDir, 'invoice-export.pdf')
    );
    assert(invoicePdf.subarray(0, 4).toString('ascii') === '%PDF', 'Invoice PDF invalid magic bytes');
    console.log(`Invoice Studio A4 PDF verified (${invoicePdf.length} bytes)`);

    assert(errors.length === 0, `Browser errors detected:\n${errors.join('\n')}`);
    console.log('E2E verification and promo asset generation PASSED with 0 browser errors!');
  } finally {
    if (browser) await browser.close();
    previewProc.kill();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
