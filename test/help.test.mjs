import 'alemonjs';
import { regular } from '../lib/response/help/res.js';
import assert from 'node:assert/strict';
import test from 'node:test';
import { closeRenderers, renderComponentIsHtmlToBuffer } from 'jsxp';
import Help from '../lib/img/src/views/XHelp.js';
import data from '../lib/response/help/config.js';

test('帮助卡通过默认渲染器输出 WebP', async t => {
  t.after(() => closeRenderers());
  const image = await renderComponentIsHtmlToBuffer(Help, { data });
  assert.ok(Buffer.isBuffer(image) && image.length > 100);
  assert.equal(image.toString('ascii', 0, 4), 'RIFF');
  assert.equal(image.toString('ascii', 8, 12), 'WEBP');
});

test('订阅帮助仅接受半角斜杠前缀', () => {
  assert.ok(regular.test('/code-help'));
  for (const prefix of ['#', '＃', '!', '！', '／', '+', '*', '¥', '￥', '']) assert.equal(regular.test(prefix + 'code-help'), false);
});
