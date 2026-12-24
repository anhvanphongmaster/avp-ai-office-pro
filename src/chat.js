const root=document.createElement('div');
root.id='avp-chat-root';
root.innerHTML=`
<button class="avp-chat-launch" type="button" aria-haspopup="dialog" aria-controls="avp-chat-panel"><span>✦</span> Hỏi AI</button>
<section class="avp-chat-panel" id="avp-chat-panel" role="dialog" aria-modal="false" aria-label="Chat với AI" hidden>
 <header class="avp-chat-head"><div><strong>AVP AI</strong><small id="avp-chat-state">Đang kiểm tra kết nối...</small></div><button type="button" data-chat-close aria-label="Đóng">×</button></header>
 <div class="avp-chat-messages" id="avp-chat-messages"><div class="avp-chat-welcome">Chào mày. Hỏi thử tao một câu để kiểm tra kết nối AI.</div></div>
 <form class="avp-chat-form" id="avp-chat-form"><textarea id="avp-chat-input" rows="2" maxlength="8000" placeholder="Nhập câu hỏi..." required></textarea><button type="submit" id="avp-chat-send">Gửi</button></form>
 <footer class="avp-chat-foot">Kết nối OpenAI API qua máy chủ local · API key không nằm trong trình duyệt</footer>
</section>`;
document.body.append(root);
const panel=root.querySelector('#avp-chat-panel');
const messages=root.querySelector('#avp-chat-messages');
const input=root.querySelector('#avp-chat-input');
const send=root.querySelector('#avp-chat-send');
const state=root.querySelector('#avp-chat-state');
let busy=false;
function bubble(text,kind){const node=document.createElement('div');node.className='avp-chat-bubble '+kind;node.textContent=text;messages.append(node);messages.scrollTop=messages.scrollHeight;return node}
async function health(){try{const r=await fetch('/api/health');if(!r.ok)throw Error();const d=await r.json();state.textContent=d.configured?'Đã kết nối · '+d.model:'Thiếu API key trên máy chủ';state.dataset.ok=String(d.configured)}catch{state.textContent='Chưa có local backend';state.dataset.ok='false'}}
root.querySelector('.avp-chat-launch').addEventListener('click',()=>{panel.hidden=false;input.focus();health()});
root.querySelectorAll('[data-chat-close]').forEach(b=>b.addEventListener('click',()=>panel.hidden=true));
async function ask(message){
 if(busy)return;busy=true;send.disabled=true;input.disabled=true;
 bubble(message,'user');
 const pending=bubble('Đang chờ AI trả lời...','assistant pending');
 try{
  const response=await fetch('/api/chat',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({message})});
  const data=await response.json();
  if(!response.ok)throw Error(data.error || 'Yêu cầu thất bại.');
  pending.textContent=data.answer || '(Không có nội dung trả lời)';
  state.textContent='Đã nhận phản hồi · '+data.model;state.dataset.ok='true';
 }catch(error){
  pending.textContent='LỖI KẾT NỐI: '+error.message;
  state.textContent='Chưa nhận được phản hồi';state.dataset.ok='false';
 }
 pending.classList.remove('pending');messages.scrollTop=messages.scrollHeight;
 busy=false;send.disabled=false;input.disabled=false;input.focus();
}
root.querySelector('#avp-chat-form').addEventListener('submit',event=>{event.preventDefault();const message=input.value.trim();if(!message)return;input.value='';ask(message)});
input.addEventListener('keydown',event=>{if(event.key==='Enter'&&!event.shiftKey){event.preventDefault();root.querySelector('#avp-chat-form').requestSubmit()}});
health();
