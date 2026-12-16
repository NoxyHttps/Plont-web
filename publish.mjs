import {readFileSync,writeFileSync,mkdirSync,cpSync} from "node:fs";
const env=process.env;
let domain=env.SITE_URL||env.VERCEL_PROJECT_PRODUCTION_URL||env.URL||env.VERCEL_URL||env.DEPLOY_PRIME_URL;
if(!domain)throw Error("Definí SITE_URL con la dirección HTTPS del sitio.");
const base=new URL((domain.includes("://")?"":"https://")+domain);
if(base.protocol!=="https:"||base.username||base.password||base.search||base.hash)throw Error("Dirección del sitio inválida.");
if(!base.pathname.endsWith("/"))base.pathname+="/";
const out="public";
mkdirSync(out,{recursive:true});
for(const name of ["style.css","site.js","assets","downloads","demo","versions.js"])cpSync(name,out+"/"+name,{recursive:true});
const html=readFileSync("index.html","utf8")
 .replace('property="og:url" content="./"','property="og:url" content="'+base.href+'"')
 .replaceAll('content="assets/panel-7.png"','content="'+new URL('assets/panel-7.png',base).href+'"')
 .replace('</head>','<link rel="canonical" href="'+base.href+'"></head>');
writeFileSync(out+"/index.html",html);

