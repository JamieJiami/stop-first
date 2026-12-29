import test from 'node:test'
import assert from 'node:assert/strict'
import {inspectAddress,extractAddresses,spellingDiff} from '../src/lens.ts'

test('display the destination without login details or query parameters',()=>{
 const data=inspectAddress('https://telegram.org:private@example.org/?key=secret')
 assert.equal(data.host,'example.org')
 assert.equal(data.hasLogin,true)
 assert.doesNotMatch(JSON.stringify(data),/private|secret/)
 assert.equal(inspectAddress('http://127.0.0.1').host,'127.0.0.1')
 assert.match(inspectAddress('測試.example').host,/^xn--/)
 for(const s of ['javascript:alert(1)','file:///example.org','data:text/html,test','網址','https://'])assert.equal(inspectAddress(s),null)
 assert.deepEqual(extractAddresses('請到 https://example.org/path，或 telegram.org。'),['https://example.org/path','telegram.org'])
})

test('highlight inserted, substituted and missing letters without rewriting the input',()=>{
 const diff=spellingDiff('whactapps','whatsapp')
 assert.equal(diff.map(p=>p.actual).join(''),'whactapps')
 assert.deepEqual(diff.filter(p=>p.changed).map(p=>[p.actual,p.expected]),[['c',''],['','s'],['s','']])
 assert.equal(spellingDiff('paypa1','paypal').filter(p=>p.changed)[0].actual,'1')
})
