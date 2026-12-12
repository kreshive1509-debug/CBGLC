import assert from 'node:assert/strict';
import test from 'node:test';
import catchAllHandler from '../../api/[...path]';
import apiHandler from '../../api/index';
import healthHandler from '../../api/health-root';
import { handleHealthRequest, handleRequest } from '../handler';

test('Vercel entry points resolve to the shared serverless handlers', () => {
  assert.equal(apiHandler, handleRequest);
  assert.equal(catchAllHandler, handleRequest);
  assert.equal(healthHandler, handleHealthRequest);
});
