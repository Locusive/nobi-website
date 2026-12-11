import assert from 'node:assert/strict';
import test from 'node:test';

import { matchDehumidifierRecallModel } from '../src/utils/shopNobiDehumidifierRecall.js';

test('CPSC-listed SoleusAir models accept both printed suffix formats', () => {
  for (const [model, suffix] of [
    ['GL-DEH-45F-2', 'Q3'],
    ['GL-DEH-70EIP-6', 'L3'],
    ['GL-DEH-70F-2', 'L3'],
    ['GM-DEH-30M-1', 'Q3'],
    ['GM-DEH-45-1', 'Q3'],
    ['GM-DEH-70-1', 'L3'],
    ['SG-DEH-30E-1', 'Q3'],
    ['SG-DEH-45E-1', 'Q3'],
    ['SG-DEH-70E-1', 'L3'],
    ['SG-DEH-70E-2', 'L3'],
  ]) {
    assert.deepEqual(matchDehumidifierRecallModel('SoleusAir', model + suffix), { dateCode: null });
    assert.deepEqual(matchDehumidifierRecallModel('SoleusAir', model + ' ' + suffix), { dateCode: null });
  }
  assert.deepEqual(matchDehumidifierRecallModel('SoleusAir', 'SG-DEH-25-4'), { dateCode: null });
  assert.equal(matchDehumidifierRecallModel('SoleusAir', 'GL-DEH-45F-2L3'), null);
  assert.equal(matchDehumidifierRecallModel('GE', 'GL-DEH-45F-2Q3'), null);
  assert.deepEqual(matchDehumidifierRecallModel('GE', 'ADER50LSL1'), { dateCode: '01/14' });
});
