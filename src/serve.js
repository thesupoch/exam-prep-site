const http=require('http'),fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..','docs');
http.createServer((q,r)=>{const f=path.join(root,q.url.split('?')[0]==='/'?'index.html':q.url.split('?')[0]);
 fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end('nf');return;}r.writeHead(200,{'Content-Type':f.endsWith('.html')?'text/html; charset=utf-8':'application/octet-stream'});r.end(d);});
}).listen(5173,()=>console.log('http://localhost:5173'));
