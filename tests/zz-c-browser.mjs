import {launch} from './cdp-support.mjs';
const b=await launch(800,600,'about:blank');
try{await b.page.eval("document.body.innerHTML='<h1>direct Chrome</h1>'");throw Error('cdp failure');}finally{await b.close();}
