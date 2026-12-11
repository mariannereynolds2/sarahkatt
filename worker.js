const recipient='sarah.kat@halcyonliterary.com';
const json=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
const limits={name:150,email:254,book:250,booklink:1000,genre:150,stage:100,service:150,message:5000,date:10,time:150,website:200};
export default {async fetch(request,env){
 const url=new URL(request.url);
 if(url.pathname!=='/api/forms')return env.ASSETS.fetch(request);
 if(request.method!=='POST')return json({error:'Method not allowed'},405);
 if(request.headers.get('Origin')!==url.origin)return json({error:'Invalid origin'},403);
 if(!request.headers.get('Content-Type')?.toLowerCase().startsWith('application/json'))return json({error:'Invalid request'},415);
 let data;
 try{const reader=request.body.getReader();let total=0;const decoder=new TextDecoder();let raw='';while(true){const {done,value}=await reader.read();if(done)break;total+=value.byteLength;if(total>24000){await reader.cancel();return json({error:'Request too large'},413);}raw+=decoder.decode(value,{stream:true});}raw+=decoder.decode();data=JSON.parse(raw);}catch{return json({error:'Invalid request'},400);}
 if(!data||typeof data!=='object'||!['booking','enquiry'].includes(data.kind))return json({error:'Invalid form'},400);
 const fields={};for(const [key,max] of Object.entries(limits)){const value=data[key]??'';if(typeof value!=='string'||value.length>max)return json({error:'Invalid field'},400);fields[key]=value.trim();}
 if(fields.website)return json({error:'Invalid request'},400);
 if(!fields.name||!fields.message||! /^[^\s@<>(),;:"\\]+@[^\s@<>(),;:"\\]+\.[^\s@<>(),;:"\\]+$/.test(fields.email))return json({error:'Please complete the required fields'},400);
 if(data.kind==='booking'&&(!/^\d{4}-\d{2}-\d{2}$/.test(fields.date)||!fields.time))return json({error:'Please provide a date and time'},400);
 if(fields.booklink){try{if(!['https:','http:'].includes(new URL(fields.booklink).protocol))throw Error();}catch{return json({error:'Invalid book link'},400);}}
 if(!env.RESEND_API_KEY)return json({error:'Email service unavailable'},503);
 const booking=data.kind==='booking';
 const subject=booking?'New Sarah Kat consultation request':fields.service==='Book Marketing Assessment'?'New Sarah Kat assessment request':'New Sarah Kat website enquiry';
 const lines=['New submission from sarahkat.halcyonliterary.com','', 'Name: '+fields.name,'Email: '+fields.email];
 if(booking)lines.push('Preferred date: '+fields.date,'Time and time zone: '+fields.time);else lines.push('Book: '+fields.book,'Book link: '+fields.booklink,'Genre: '+fields.genre,'Publishing stage: '+fields.stage,'Service: '+fields.service);
 lines.push('','Message:',fields.message);
 try{const response=await fetch('https://api.resend.com/emails',{method:'POST',headers:{Authorization:'Bearer '+env.RESEND_API_KEY,'Content-Type':'application/json'},body:JSON.stringify({from:'Sarah Kat Website <notifications@halcyonliterary.com>',to:[recipient],reply_to:fields.email,subject,text:lines.join('\n')})});if(!response.ok){console.error('Resend request failed',response.status);return json({error:'Email service unavailable'},502);}const sent=await response.json();if(!sent.id)return json({error:'Email service unavailable'},502);return json({ok:true});}catch{return json({error:'Email service unavailable'},502);}
}};
