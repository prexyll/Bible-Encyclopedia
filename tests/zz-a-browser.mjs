import {chromium,launchOptions} from './browser-support.mjs';
const b=await chromium.launch(launchOptions);
try{const p=await b.newPage();await p.setContent('<h1>assert inside try</h1>');throw Error('failed with finally');}finally{await b.close();}
