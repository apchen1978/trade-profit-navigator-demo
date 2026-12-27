import test from 'node:test'
import assert from 'node:assert/strict'
import { estimate } from './sg-model.js'

test('SG sample keeps unpriced funding pending and distinguishes deposit, net 30 and net 90',()=>{
  const order={qty:300,price:20.5,cost:5880,goods:4500,shipDays:46,arrivalDays:58}
  assert.deepEqual(estimate({...order,payment:'pending'}),{funding:null,balance:null})
  assert.deepEqual(estimate({...order,payment:'advance'}),{funding:0,balance:270})
  assert.deepEqual(estimate({...order,payment:'net30'}),{funding:67.74,balance:202.26})
  assert.deepEqual(estimate({...order,payment:'net90'}),{funding:145.07,balance:124.93})
  assert.deepEqual(estimate({...order,price:19.48,payment:'net90'}),{funding:145.07,balance:-181.07})
})
