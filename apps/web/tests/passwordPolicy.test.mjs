import {test} from "node:test";
import assert from "node:assert/strict";
import {passwordVersion,validPasswordSession,validNewPassword} from "../../api/src/passwordPolicy.ts";
test("password change requires matching, different password of valid length",()=>{
 assert.equal(validNewPassword("old password","longer password","longer password"),true);
 assert.equal(validNewPassword("old password","old password","old password"),false);
 assert.equal(validNewPassword("old password","short","short"),false);
 assert.equal(validNewPassword("old password","new password","different password"),false);
 assert.equal(validNewPassword("old password","a".repeat(129),"a".repeat(129)),false);
});
test("password version changes invalidate all old JWTs, including legacy tokens",()=>{
 const old=passwordVersion("old-hash","secret");
 assert.equal(validPasswordSession("old-hash",old,"secret"),true);
 assert.equal(validPasswordSession("new-hash",old,"secret"),false);
 assert.equal(validPasswordSession("old-hash",undefined,"secret"),false);
 assert.equal(validPasswordSession("old-hash","oops","secret"),false);
 assert.equal(validPasswordSession(null,undefined,"secret"),true);
});
