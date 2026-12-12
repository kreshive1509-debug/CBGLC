import assert from 'node:assert/strict';
import test from 'node:test';
import { restoreRewrittenApiPath } from '../utils/vercelApiPath.js';

test('restores nested API request paths after Vercel rewrites them to the shared function', () => {
  const requests = [
    { method: 'GET', path: '/api/faculties/splash-screen' },
    { method: 'POST', path: '/api/upload/image' },
    { method: 'PUT', path: '/api/faculties/6b1bc606b85bb538a7bc5f0b' },
  ];

  for (const { path } of requests) {
    const request = {
      url: `/api/index?__cbgl_original_api_path=${encodeURIComponent(path)}&page=2`,
    };

    restoreRewrittenApiPath(request);

    assert.equal(request.url, `${path}?page=2`);
  }
});

test('leaves requests without an internal Vercel path marker unchanged', () => {
  const request = { url: '/api/faculties?limit=10' };

  restoreRewrittenApiPath(request);

  assert.equal(request.url, '/api/faculties?limit=10');
});
