import puppeteer from 'puppeteer-core';
import { chromePath } from './chrome.mjs';
const [url,out,w,h]=process.argv.slice(2);
const b=await puppeteer.launch({executablePath: chromePath(),args:['--no-sandbox']});
const p=await b.newPage(); await p.setViewport({width:+w,height:+h,deviceScaleFactor:1});
const errs=[]; p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
await p.goto(url,{waitUntil:'networkidle0'}); await new Promise(r=>setTimeout(r,500));
await p.screenshot({path:out}); if(errs.length)console.log(errs.join('\n')); await b.close();
