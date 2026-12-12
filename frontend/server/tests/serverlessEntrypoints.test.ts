import assert from 'node:assert/strict';
import test from 'node:test';
import catchAllHandler from '../../api/[...path].js';
import apiHandler from '../../api/index.js';
import healthHandler from '../../api/health-root.js';
import { handleHealthRequest, handleRequest } from '../handler.js';

test('Vercel entry points resolve to the shared serverless handlers', () => {
  assert.equal(apiHandler, handleRequest);
  assert.equal(catchAllHandler, handleRequest);
  assert.equal(healthHandler, handleHealthRequest);
});
