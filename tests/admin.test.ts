// Unit tests for the parts of the admin app that do not need WordPress. Run with: npm test
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { formatBytes, progressPercent, savedPercent } from '../src/admin/format.ts';
import { MAX_FATAL_IN_A_ROW, runQueue } from '../src/admin/runQueue.ts';

function harness(convert: (id: number) => Promise<string>, options: { stopAfter?: number; fatal?: boolean } = {}) {
	const ok: number[] = [];
	const failed: number[] = [];
	return {
		ok,
		failed,
		handlers: {
			convert,
			onSuccess: (id: number) => { ok.push(id); },
			onFailure: (id: number) => { failed.push(id); },
			shouldStop: () => options.stopAfter !== undefined && ok.length >= options.stopAfter,
			isFatal: () => options.fatal ?? false,
		},
	};
}

test('formatBytes picks a readable unit', () => {
	assert.equal(formatBytes(0), '0 B');
	assert.equal(formatBytes(1536), `${(1.5).toLocaleString()} KB`);
	assert.equal(formatBytes(250 * 1024 * 1024), '250 MB');
	assert.equal(formatBytes(-5), '0 B');
});

test('savedPercent handles savings, growth and missing sizes', () => {
	assert.equal(savedPercent(1000, 380), 62);
	assert.equal(savedPercent(1000, 1100), -10);
	assert.equal(savedPercent(0, 500), 0);
});

test('progressPercent shows 100 only when everything is done', () => {
	assert.equal(progressPercent(999, 1000), 99);
	assert.equal(progressPercent(1000, 1000), 100);
	assert.equal(progressPercent(0, 0), 0);
});

test('runQueue converts every image, in order, one at a time', async () => {
	let running = 0;
	const h = harness(async () => {
		assert.equal(++running, 1);
		await new Promise((resolve) => setTimeout(resolve, 1));
		running--;
		return 'done';
	});
	assert.deepEqual(await runQueue([3, 1, 2], h.handlers), { outcome: 'finished' });
	assert.deepEqual(h.ok, [3, 1, 2]);
});

test('runQueue carries on after an image fails', async () => {
	const h = harness(async (id) => { if (id === 2) throw new Error('bad file'); return 'done'; });
	assert.deepEqual(await runQueue([1, 2, 3], h.handlers), { outcome: 'finished' });
	assert.deepEqual([h.ok, h.failed], [[1, 3], [2]]);
});

test('runQueue stops when asked', async () => {
	const h = harness(async () => 'done', { stopAfter: 2 });
	assert.deepEqual(await runQueue([1, 2, 3, 4], h.handlers), { outcome: 'stopped' });
	assert.deepEqual(h.ok, [1, 2]);
});

test('runQueue gives up when the connection or login is lost', async () => {
	const h = harness(async () => { throw new Error('offline'); }, { fatal: true });
	const result = await runQueue([1, 2, 3, 4, 5, 6], h.handlers);
	assert.equal(result.outcome, 'interrupted');
	assert.equal(h.failed.length, MAX_FATAL_IN_A_ROW);
});
