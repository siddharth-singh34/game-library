import {mkdir,cp} from "node:fs/promises";
await mkdir("dist",{recursive:true});
for(const path of ["assets","index.html","profile-login.js","sync.js","Pokemon Website"]){
 await cp(path,"dist/"+path,{recursive:true,filter:src=>!/(?:Old Versions|profile-(?:package|recovery)\.js|\.(?:sav|dsv|bak)$)/i.test(src)});
}
