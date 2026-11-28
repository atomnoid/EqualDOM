import test from 'node:test';
import assert from 'node:assert/strict';
import { siteInput,workspaceInput } from '../apps/web/lib/validation.ts';

test('registration stores only the normalized origin and requires explicit consent',()=>{
  const fields={workspaceId:'00000000-0000-4000-9000-000000000001',name:'Example',authorizationConfirmed:true};
  assert.equal(siteInput.parse({...fields,url:'HTTPS://ExAmPlE.COM:443/a?key=value#tab'}).url,'https://example.com');
  for(const url of ['ftp://example.com','http://user:pw@example.com','http://example.com:1000','http://localhost','/relative']) {
    assert.equal(siteInput.safeParse({...fields,url}).success,false);
  }
  assert.equal(siteInput.safeParse({...fields,url:'https://example.com',authorizationConfirmed:false}).success,false);
});
test('workspace addresses cannot be paths or use surrounding hyphens',()=>{
  for(const slug of ['../admin','Capital','-team','team-','a'.repeat(49)]) {
    assert.equal(workspaceInput.safeParse({name:'Team',slug}).success,false);
  }
  assert.deepEqual(workspaceInput.parse({name:' Team ',slug:'team-2'}),{name:'Team',slug:'team-2'});
});
