import test from 'node:test'
import assert from 'node:assert/strict'
import {cost} from './costs.mjs'
test('shared room and exact budget',()=>assert.equal(cost([40,90,20],3,2,160),160))
test('day trip',()=>assert.equal(cost([40,90,20],1,0,60),60))
test('invalid inputs',()=>{for(const v of [[40,90,20],['',20,20]])assert.throws(()=>cost(v,v[0]?0:2,2,300))})
