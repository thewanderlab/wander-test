const http=require('http'),fs=require('fs'),path=require('path');
const port=process.env.PORT||5173;
http.createServer((req,res)=>{const f=path.join(__dirname,'index.html');res.writeHead(200,{'Content-Type':'text/html','Cache-Control':'no-store'});res.end(fs.readFileSync(f));}).listen(port,'127.0.0.1',()=>console.log('preview test on',port));
