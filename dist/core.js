export const round = n => Math.round((Number(n) + Number.EPSILON) * 100) / 100;
export const quantityRound = n => Math.round(Number(n)*1000000)/1000000;
export function convertQuantity(qty,from,to){const units={kg:['mass',1000],g:['mass',1],ltr:['volume',1000],ml:['volume',1],pcs:['count',1],dozen:['count',12]};if(!from||!to||from===to)return Number(qty);const a=units[from],b=units[to];if(!a||!b||a[0]!==b[0])throw new Error(`Cannot convert ${from} to ${to}. Choose the item's unit.`);return quantityRound(Number(qty)*a[1]/b[1]);}
export const uid = () => globalThis.crypto?.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2);
export const money = n => new Intl.NumberFormat('en-IN', {style:'currency',currency:'INR',maximumFractionDigits:2}).format(Number(n) || 0);
export const dayKey = (d = new Date()) => { d = new Date(d); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; };
export const CATEGORIES = [
  ['Fruits & Vegetables','Grocery & Staples',0,0],['Atta & Flours','Grocery & Staples',1,0],['Rice & Poha','Grocery & Staples',2,0],['Dals & Pulses','Grocery & Staples',3,0],
  ['Oil & Ghee','Grocery & Staples',0,1],['Masala & Spices','Grocery & Staples',1,1],['Sugar, Salt & Jaggery','Grocery & Staples',2,1],['Dry Fruits & Nuts','Grocery & Staples',3,1],
  ['Milk, Curd & Paneer','Dairy & Breakfast',0,2],['Bread & Bakery','Dairy & Breakfast',1,2],['Tea & Coffee','Dairy & Breakfast',2,2],['Breakfast Cereals','Dairy & Breakfast',3,2],
  ['Snacks & Biscuits','Other items',0,1],['Beverages','Other items',2,2],['Personal Care','Other items',3,2],['Household','Other items',2,1],['Other','Other items',1,0]
];
export const LANGUAGES = [
 ['en','English','English','en-IN'],['hi','हिन्दी','Hindi','hi-IN'],['as','অসমীয়া','Assamese','as-IN'],['bn','বাংলা','Bengali','bn-IN'],['bho','भोजपुरी','Bhojpuri','hi-IN'],['gu','ગુજરાતી','Gujarati','gu-IN'],['kn','ಕನ್ನಡ','Kannada','kn-IN'],['mai','मैथिली','Maithili','hi-IN'],['ml','മലയാളം','Malayalam','ml-IN'],['mr','मराठी','Marathi','mr-IN'],['or','ଓଡ଼ିଆ','Odia','or-IN'],['pa','ਪੰਜਾਬੀ','Punjabi','pa-IN'],['raj','राजस्थानी','Rajasthani','hi-IN'],['ta','தமிழ்','Tamil','ta-IN'],['te','తెలుగు','Telugu','te-IN']
];
export function emptyState() { return {version:1,onboarded:false,phone:'',languages:['en','hi'],billLanguage:'en',profile:{name:'',address:'',upi:'',gst:'',location:null},items:[],bills:[],staff:[],ledger:[],nextBill:1,draft:null}; }
export function calculate(lines,discount=0,tax=0) {
 const subtotal=round(lines.reduce((s,l)=>s+round(Number(l.qty)*Number(l.rate)),0));
 const discountAmount=Math.max(0,Math.min(subtotal,round(discount)));
 const taxable=round(subtotal-discountAmount);const taxAmount=round(taxable*Math.max(0,Math.min(100,Number(tax)||0))/100);
 return {subtotal,discount:discountAmount,tax:taxAmount,total:round(taxable+taxAmount)};
}
export function validateDraft(draft,{stored=false}={}) {
 if(!draft.lines?.length) throw new Error('Add at least one item to the bill.');
 for(const l of draft.lines) {if(!String(l.name||'').trim())throw new Error('Enter an item name.'); if(l.qty===null||l.qty===''||!Number.isFinite(Number(l.qty))||Number(l.qty)<=0||Number(l.qty)>1000000) throw new Error('Enter a quantity greater than zero for every item.'); if(l.rate===null||l.rate===''||!Number.isFinite(Number(l.rate))||Number(l.rate)<0||Number(l.rate)>100000000)throw new Error('Enter a price per unit for every item.'); if(l.needsReview&&!l.reviewConfirmed)throw new Error('Check the item names, quantities and prices, then confirm the spoken items.');}
 if(!Number.isFinite(Number(draft.discount)) || Number(draft.discount)<0)throw new Error('Enter a valid discount.');
 if(!stored&&Number(draft.discount)>calculate(draft.lines).subtotal)throw new Error('Discount cannot exceed the subtotal.');
 if(!Number.isFinite(Number(draft.tax)) || Number(draft.tax)<0 || Number(draft.tax)>100)throw new Error('Tax must be between 0 and 100%.');
 const total=calculate(draft.lines,draft.discount,draft.tax).total;
 if(!Number.isFinite(Number(draft.paid)) || Number(draft.paid)<0 || Number(draft.paid)>total)throw new Error('Paid amount must be between zero and the bill total.');
 if(round(total-Number(draft.paid))>0 && !draft.customer.trim())throw new Error('Enter a customer or supplier name for a credit bill.');
 return total;
}
export function saveBill(state,draft,hold=false) {
 const total=validateDraft(hold?{...draft,customer:draft.customer||'Walk-in customer'}:draft);const now=new Date().toISOString();
 const existing=state.bills.find(b=>b.id===draft.id);
 if(existing && existing.status!=='hold')throw new Error('This bill has already been saved.');
 if(!hold)for(const line of draft.lines){const item=state.items.find(i=>i.id===line.itemId);if(item&&item.stock!==null&&item.stock!=='')convertQuantity(line.qty,line.unit,item.unit);}
 const bill={...structuredClone(draft),id:existing?.id||uid(),number:existing?.number||state.nextBill++,status:hold?'hold':'saved',createdAt:existing?.createdAt||now,updatedAt:now,total,paid:round(draft.paid),discount:round(draft.discount),tax:Number(draft.tax),customer:draft.customer.trim()|| (draft.type==='purchase'?'Walk-in supplier':'Walk-in customer')};
 state.bills=state.bills.filter(b=>b.id!==bill.id);state.bills.unshift(bill);
 if(!hold){
  for(const line of bill.lines){const item=state.items.find(i=>i.id===line.itemId);if(item && item.stock!==null && item.stock!=='')item.stock=quantityRound(Number(item.stock)+(bill.type==='purchase'?1:-1)*convertQuantity(line.qty,line.unit,item.unit));}
  const due=round(total-bill.paid);if(due>0)state.ledger.push({id:uid(),name:bill.customer,phone:bill.phone||'',amount:due,direction:bill.type==='purchase'?'out':'in',note:`${bill.type==='purchase'?'Purchase':'Bill'} #${bill.number}`,date:now,billId:bill.id});
 }
 state.draft=null;return bill;
}
export function updateBill(state,draft){
 const total=validateDraft(draft);const previous=state.bills.find(b=>b.id===draft.id&&b.status==='saved');if(!previous)throw new Error('The saved bill could not be found.');
 const allocated=round(state.ledger.reduce((sum,e)=>sum+(e.paymentAllocations||[]).filter(a=>a.billId===previous.id).reduce((n,a)=>n+a.amount,0),0));
 if(allocated&&(draft.customer.trim().toLowerCase()!==previous.customer.trim().toLowerCase()||draft.type!==previous.type))throw new Error('Reverse the recorded repayments before changing this bill’s customer or type.');
 if(Number(draft.paid)<allocated)throw new Error('Paid amount cannot be lower than the repayments already recorded for this bill.');
 const next=structuredClone(state);const bill={...structuredClone(draft),id:previous.id,number:previous.number,createdAt:previous.createdAt,updatedAt:new Date().toISOString(),status:'saved',total,paid:round(draft.paid),discount:round(draft.discount),tax:Number(draft.tax),customer:draft.customer.trim()||'Walk-in customer'};delete bill.editingSaved;
 for(const [record,direction]of [[previous,-1],[bill,1]])for(const l of record.lines){const item=next.items.find(i=>i.id===l.itemId);if(item&&item.stock!==null&&item.stock!=='')item.stock=quantityRound(Number(item.stock)+direction*(record.type==='purchase'?1:-1)*convertQuantity(l.qty,l.unit,item.unit));}
 const credit=round(total-bill.paid+allocated);const original=next.ledger.find(e=>e.billId===bill.id);next.ledger=next.ledger.filter(e=>e.billId!==bill.id);
 if(credit>0)next.ledger.push({id:original?.id||uid(),name:bill.customer,phone:bill.phone||'',amount:credit,direction:bill.type==='purchase'?'out':'in',note:`${bill.type==='purchase'?'Purchase':'Bill'} #${bill.number}`,date:previous.createdAt,billId:bill.id});
 next.bills=next.bills.map(b=>b.id===bill.id?bill:b);next.draft=null;Object.assign(state,next);return state.bills.find(b=>b.id===bill.id);
}
export function deleteBill(state,id) {
 const bill=state.bills.find(b=>b.id===id);if(!bill)return;
 if(bill.status==='saved')for(const l of bill.lines){const item=state.items.find(i=>i.id===l.itemId);if(item && item.stock!==null && item.stock!=='')item.stock=quantityRound(Number(item.stock)+(bill.type==='purchase'?-1:1)*convertQuantity(l.qty,l.unit,item.unit));}
 state.ledger=state.ledger.filter(e=>e.billId!==id);state.bills=state.bills.filter(b=>b.id!==id);
}
export function balances(ledger) {const map=new Map();for(const e of ledger){const key=e.name.trim().toLocaleLowerCase();const b=map.get(key)||{name:e.name,phone:e.phone||'',balance:0,entries:[]};b.balance=round(b.balance+(e.direction==='in'?1:-1)*e.amount);b.entries.push(e);map.set(key,b);}return [...map.values()];}
export function recordEntry(state,entry,onlyBillId=null){
 const e={...entry,id:entry.id||uid(),amount:round(entry.amount),paymentAllocations:[]};
 if(!e.name?.trim()||!Number.isFinite(e.amount)||e.amount<=0||!['in','out'].includes(e.direction))throw new Error('Enter a name, entry type and a valid positive amount.');
 let remaining=e.amount;
 const type=e.direction==='out'?'sale':'purchase';
 const bills=state.bills.filter(b=>b.status==='saved'&&b.type===type&&b.customer.toLowerCase()===e.name.toLowerCase()&&b.total>b.paid&&(!onlyBillId||b.id===onlyBillId)).sort((a,b)=>new Date(a.createdAt)-new Date(b.createdAt)||a.number-b.number);
 for(const b of bills){const amount=round(Math.min(remaining,b.total-b.paid));if(amount<=0)break;b.paid=round(b.paid+amount);e.paymentAllocations.push({billId:b.id,amount});remaining=round(remaining-amount);}
 state.ledger.push(e);return e;
}
export function deleteEntry(state,id){const e=state.ledger.find(e=>e.id===id);if(!e||e.billId)return;for(const a of e.paymentAllocations||[]){const b=state.bills.find(b=>b.id===a.billId);if(b)b.paid=round(Math.max(0,b.paid-a.amount));}state.ledger=state.ledger.filter(e=>e.id!==id);}
export {parseSpeech} from './speech.js';
export function receiptText(bill,profile) {
 const c=calculate(bill.lines,bill.discount,bill.tax);
 const rate=n=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',minimumFractionDigits:2,maximumFractionDigits:6}).format(Number(n));
 return `${profile.name||'EZY PARCHI'}\n${profile.address||''}\nPhone: ${profile.phone||''}\n${profile.gst?'GSTIN: '+profile.gst+'\n':''}----------------------------\n${bill.type==='purchase'?'Purchase':'Bill'} #${bill.number} · ${new Date(bill.createdAt).toLocaleString('en-IN')}\n${bill.type==='purchase'?'Supplier':'Customer'}: ${bill.customer}\n----------------------------\n${bill.lines.map(l=>`${l.name}\n  ${l.qty} ${l.unit} × ${rate(l.rate)}  ${money(l.qty*l.rate)}`).join('\n')}\n----------------------------\nSubtotal: ${money(c.subtotal)}\nDiscount: ${money(c.discount)}\nTax: ${money(c.tax)}\nTOTAL: ${money(c.total)}\nPaid: ${money(bill.paid)}\nBalance: ${money(c.total-bill.paid)}\n${bill.note||''}\nThank you! Visit again.`;
}
export function validateBackup(data) {
 if(!data || data.version!==1)throw new Error('This is not a supported Ezy Parchi backup.');
 for(const key of ['items','bills','staff','ledger'])if(!Array.isArray(data[key]))throw new Error('The backup is missing '+key+'.');
 if(!data.profile||typeof data.profile!=='object'||!Array.isArray(data.languages))throw new Error('The backup has invalid settings.');
 if(!Number.isInteger(data.nextBill)||data.nextBill<1)throw new Error('The backup has an invalid bill counter.');
 for(const i of data.items)if(typeof i.id!=='string'||typeof i.name!=='string'||!Number.isFinite(i.price)||i.price<0||!(i.stock===null||Number.isFinite(i.stock)))throw new Error('The backup has an invalid item.');
 const ids=new Set();for(const b of data.bills){if(typeof b.id!=='string'||ids.has(b.id)||!['saved','hold'].includes(b.status)||!['sale','purchase'].includes(b.type)||typeof b.createdAt!=='string'||Number.isNaN(Date.parse(b.createdAt)))throw new Error('The backup has an invalid bill.');ids.add(b.id);validateDraft(b,{stored:true});}
 for(const e of data.ledger)if(typeof e.name!=='string'||!Number.isFinite(e.amount)||e.amount<=0||!['in','out'].includes(e.direction))throw new Error('The backup has an invalid Khata entry.');
 for(const s of data.staff)if(typeof s.id!=='string'||typeof s.name!=='string')throw new Error('The backup has an invalid staff member.');
 return {...emptyState(),...data,draft:null};
}
