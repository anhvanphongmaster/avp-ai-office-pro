import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.PORT || 4173);
const apiKey = process.env.OPENAI_API_KEY;
const model = process.env.OPENAI_MODEL || 'gpt-6.3-astra';
const mime = {'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.png':'image/png','.svg':'image/svg+xml'};

function send(res,status,data,type='application/json; charset=utf-8') {
  res.writeHead(status, {'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
  res.end(type.startsWith('application/json') ? JSON.stringify(data) : data);
}
const server = http.createServer(async (req,res) => {
  const url = new URL(req.url,'http://127.0.0.1');
  if (req.method === 'GET' && url.pathname === '/api/health') {
    return send(res,200,{ok:true,configured:Boolean(apiKey),model});
  }
  if (req.method === 'POST' && url.pathname === '/api/chat') {
    if (!apiKey) return send(res,503,{error:'Chưa cấu hình OPENAI_API_KEY trong máy chạy AVP AI OFFICE.'});
    try {
      let raw='';
      for await (const chunk of req) { raw += chunk; if (raw.length > 100_000) return send(res,413,{error:'Tin nhắn quá dài.'}); }
      const body=JSON.parse(raw || '{}');
      const message=String(body.message || '').trim();
      if (!message) return send(res,400,{error:'Hãy nhập câu hỏi.'});
      const response=await fetch('https://api.openai.com/v1/responses',{
        method:'POST',
        headers:{'Authorization':'Bearer '+apiKey,'Content-Type':'application/json'},
        body:JSON.stringify({model,instructions:'Bạn là trợ lý AI trong AVP AI OFFICE. Trả lời trực tiếp, rõ ràng bằng tiếng Việt trừ khi người dùng yêu cầu ngôn ngữ khác. Không tuyên bố đã làm việc gì nếu chưa thực sự làm.',input:message})
      });
      const data=await response.json();
      if (!response.ok) return send(res,response.status,{error:data.error?.message || 'OpenAI API trả về lỗi.'});
      const answer=(data.output || []).flatMap(item => item.content || []).filter(item => item.type==='output_text').map(item => item.text).join('\n').trim();
      return send(res,200,{ok:true,answer:answer || 'API đã phản hồi nhưng không có nội dung văn bản.',model:data.model || model,requestId:data.id || null});
    } catch (error) {
      return send(res,500,{error:error.message || 'Không thể xử lý yêu cầu.'});
    }
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') return send(res,405,{error:'Method not allowed'});
  let pathname=decodeURIComponent(url.pathname === '/' ? '/index.html' : url.pathname);
  const file=path.resolve(root,'.'+pathname);
  if (!file.startsWith(root + path.sep) && file !== path.join(root,'index.html')) return send(res,403,{error:'Forbidden'});
  fs.readFile(file,(error,content)=>{
    if (error) return send(res,404,{error:'Không tìm thấy file: '+pathname});
    res.writeHead(200,{'Content-Type':mime[path.extname(file)] || 'application/octet-stream','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'});
    res.end(req.method==='HEAD' ? undefined : content);
  });
});
server.listen(port,'127.0.0.1',()=>console.log('AVP AI OFFICE local: http://127.0.0.1:'+port+' | model='+model));
