import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';

const baseline = readFileSync('docs/MASTER-SPEC.md');
assert.equal(createHash('sha256').update(baseline).digest('hex'), '9c0d4436862fe18fa0fd9d239c2b7bea0326401446295aae7ea2b6f2817a4ab1');
assert.equal((baseline.toString().match(/^## \d+\./gm) ?? []).length, 25);
for (const name of readdirSync('docs').filter(name => name.endsWith('.md') && name !== 'MASTER-SPEC.md')) {
  const source = readFileSync(resolve('docs',name),'utf8');
  for (const [, path] of source.matchAll(/\[[^\]]+\]\(([^)#]+\.md)\)/g)) {
    assert.ok(existsSync(resolve('docs', path)), name + ' references ' + path);
  }
}
console.log('Specification digest, section count and documentation links verified.');
