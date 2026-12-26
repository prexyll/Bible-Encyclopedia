import {chromium,launchOptions} from './browser-support.mjs';
const b=await chromium.launch(launchOptions),c=await b.newContext(),p=await c.newPage();await p.setContent('<h1>crash, never closed</h1>');
await p.locator('#nothing').waitFor({timeout:500});
