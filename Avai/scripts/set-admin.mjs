// Run only in a trusted terminal with a credential authorized for your own project.
import {initializeApp, applicationDefault} from 'firebase-admin/app';
import {getAuth} from 'firebase-admin/auth';
const [projectId, uid, action]=process.argv.slice(2);
if(!projectId||!uid||!['grant','revoke'].includes(action)||! /^[a-z][a-z0-9-]{3,29}$/.test(projectId)){
  console.error('Usage: node scripts/set-admin.mjs PROJECT_ID UID grant|revoke');
  process.exit(1);
}
initializeApp({credential:applicationDefault(),projectId});
const auth=getAuth(), user=await auth.getUser(uid), claims={...(user.customClaims||{})};
if(action==='grant')claims.admin=true;else delete claims.admin;
await auth.setCustomUserClaims(uid,claims);
console.log('Admin claim '+(action==='grant'?'granted':'removed')+' for UID '+uid+' in '+projectId+'. Sign out and sign in to refresh.');
