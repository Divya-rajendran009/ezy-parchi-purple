// Context-based, local parsing. Missing quantities/prices remain unknown, never invented.
const numberWords = new Map();
function words(value, ...names) { for (const name of names) numberWords.set(name, value); }
const enSmall = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' ');
enSmall.forEach((w,n)=>words(n,w));
['twenty','thirty','forty','fifty','sixty','seventy','eighty','ninety'].forEach((w,i)=>words((i+2)*10,w));
words(.5,'half','आधा','आधी','அரை'); words(.25,'quarter','क्वार्टर','கால்'); words(.75,'முக்கால்');
words(1.5,'डेढ़','ஒன்றரை','ஒண்ணரை'); words(2.5,'ढाई','இரண்டரை','ரெண்டரை'); words(3.5,'மூன்றரை','மூணரை');
const hi=['शून्य','एक','दो','तीन','चार','पांच','छह','सात','आठ','नौ','दस','ग्यारह','बारह','तेरह','चौदह','पंद्रह','सोलह','सत्रह','अठारह','उन्नीस','बीस'];
hi.forEach((w,n)=>words(n,w)); words(5,'पाँच');words(25,'पच्चीस');words(30,'तीस');words(40,'चालीस');words(45,'पैंतालीस');words(50,'पचास');words(60,'साठ');words(70,'सत्तर');words(80,'अस्सी');words(90,'नब्बे');
const ta=[['பூஜ்ஜியம்'],['ஒரு','ஒன்று','ஒன்னு','ஒண்ணு'],['இரண்டு','ரெண்டு'],['மூன்று','மூணு'],['நான்கு','நாலு'],['ஐந்து','அஞ்சு'],['ஆறு'],['ஏழு'],['எட்டு'],['ஒன்பது'],['பத்து'],['பதினொன்று'],['பன்னிரண்டு'],['பதின்மூன்று'],['பதினான்கு'],['பதினைந்து'],['பதினாறு'],['பதினேழு'],['பதினெட்டு'],['பத்தொன்பது']];
ta.forEach((aliases,n)=>words(n,...aliases));
const taTens=[['இருபது','இருபத்து','இருபத்தி'],['முப்பது','முப்பத்து','முப்பத்தி'],['நாற்பது','நாற்பத்து','நாற்பத்தி'],['ஐம்பது','ஐம்பத்து','ஐம்பத்தி'],['அறுபது','அறுபத்து','அறுபத்தி'],['எழுபது','எழுபத்து','எழுபத்தி'],['எண்பது','எண்பத்து','எண்பத்தி'],['தொண்ணூறு','தொண்ணூற்று','தொண்ணூற்றி']];
taTens.forEach((aliases,i)=>{const n=(i+2)*10;words(n,...aliases);for(const prefix of aliases.slice(1))for(let j=1;j<10;j++)for(const suffix of ta[j])words(n+j,prefix+suffix);});
words(25,'இருபத்தைந்து');words(35,'முப்பத்தைந்து');words(45,'நாற்பத்தைந்து');words(55,'ஐம்பத்தைந்து');words(65,'அறுபத்தைந்து');words(75,'எழுபத்தைந்து');words(85,'எண்பத்தைந்து');words(95,'தொண்ணூற்றைந்து');
words(100,'hundred','सौ','நூறு','நூற்று','நூற்றி');
[['இருநூறு','இருநூற்று'],['முந்நூறு','முந்நூற்று'],['நானூறு','நானூற்று'],['ஐந்நூறு','ஐந்நூற்று'],['அறுநூறு','அறுநூற்று'],['எழுநூறு','எழுநூற்று'],['எண்ணூறு','எண்ணூற்று'],['தொள்ளாயிரம்']].forEach((a,i)=>words((i+2)*100,...a));
const scales=new Map([['thousand',1000],['हजार',1000],['हज़ार',1000],['ஆயிரம்',1000],['ஆயிரத்து',1000],['lakh',100000],['लाख',100000],['லட்சம்',100000]]);
const units=new Map();
function unit(code,...aliases){for(const a of aliases)units.set(a,code);}
unit('kg','kg','kgs','kilogram','kilograms','kilo','kilos','கிலோ','கிலோகிராம்','கிலோகிராம்கள்','கிலோவுக்கு','किलो','किलोग्राम');
unit('g','g','gram','grams','கிராம்','கிராம்கள்','ग्राम');
unit('ltr','l','ltr','litre','litres','liter','liters','லிட்டர்','லிட்டருக்கு','லிட்டர','लीटर');
unit('ml','ml','millilitre','millilitres','மில்லி','மில்லிலிட்டர்','மில்லி லிட்டர்');
unit('pcs','pcs','pc','piece','pieces','egg','eggs','எண்ணிக்கை','எண்ணம்','பீஸ்','பீசு','नग','पीस');
// Product words such as "egg" are handled as names rather than unit suffixes.
units.delete('egg');units.delete('eggs');
unit('pack','pack','packs','packet','packets','பாக்கெட்','பாக்கெட்டுகள்','पैकेट');unit('box','box','boxes','பெட்டி');unit('dozen','dozen','dozens','டஜன்','दर्जन');
const currency=new Set(['₹','rs','rupee','rupees','रुपया','रुपये','रुपए','ரூ','ரூபா','ரூபாய்','ரூபாய்க்கு','ரூபாயில்']);
const rateMarkers=new Set(['@','at','rate','each','per','தலா','விலை','दर','प्रति']);
const totalMarkers=new Set(['for','total','மொத்தம்','மொத்த','कुल']);
const joins=new Set(['and','और','மற்றும்','அடுத்து','அப்புறம்','பிறகு']);
const ignored=new Set(['a','an','the','of','please','add','give','me','வேண்டும்','வேணும்','கொடுங்க','சேர்க்கவும்','எனக்கு','வாங்க','மட்டும்','எடுத்து','போடுங்க']);
const commonProducts=[
 ['egg','eggs','முட்டை','முட்டைகள்','अंडा','अंडे'],['rice','அரிசி','चावल'],['curry leaf','curry leaves','கருவேப்பிலை','கறிவேப்பிலை','கறிவேப்பில','கருவேப்பில','कड़ी पत्ता'],
 ['coriander','coriander leaves','கொத்தமல்லி','கொத்தமல்லி இலை','धनिया'],['milk','doodh','பால்','दूध'],['sugar','cheeni','சர்க்கரை','சீனி','चीनी'],['salt','உப்பு','नमक'],
 ['oil','எண்ணெய்','तेल'],['cashew','kaaju','முந்திரி','काजू'],['onion','onions','வெங்காயம்','प्याज'],['tomato','tomatoes','தக்காளி','टमाटर'],['potato','potatoes','உருளைக்கிழங்கு','आलू'],
 ['wheat','கோதுமை','गेहूं'],['dal','lentils','பருப்பு','दाल'],['tea','தேயிலை','चाय'],['coffee','காபி','कॉफी'],['bread','பிரெட்','रोटी'],['banana','bananas','வாழைப்பழம்','केला'],['apple','apples','ஆப்பிள்','सेब']
];
function tokenize(text){
 const bases=[0x966,0xbe6,0xae6,0xce6,0xd66,0xc66,0x9e6,0xb66,0x660,0x6f0];
 let normalized=String(text).normalize('NFKC').toLowerCase().replace(/[०-९௦-௯૦-૯೦-೯൦-൯౦-౯০-৯୦-୯٠-٩۰-۹]/g,c=>{const code=c.codePointAt(0),base=bases.find(b=>code>=b&&code<=b+9);return base===undefined?c:String(code-base);});
 normalized=normalized.replace(/\b\d{1,3}(?:,\d{3})+(?:\.\d+)?\b/g,n=>n.replaceAll(',',''));
 return normalized.match(/\d+(?:\.\d+)?|[\p{L}\p{M}]+|[@₹,;:\n.!]/gu)||[];
}
function numberAt(tokens,start){
 if(/^\d/.test(tokens[start]||''))return {value:Number(tokens[start]),end:start+1};
 if(!numberWords.has(tokens[start])&&!scales.has(tokens[start]))return null;
 let current=0,total=0,end=start,previous=null;
 while(end<tokens.length){let w=tokens[end];
  if(w==='and'&&tokens[end+1]==='a'&&['half','quarter'].includes(tokens[end+2])){end+=2;w=tokens[end];}
  if((w==='and'||w==='a')&&['half','quarter'].includes(tokens[end+1])){end++;w=tokens[end];}
  if(w==='and'&&end>start&&(numberWords.has(tokens[end+1])||scales.has(tokens[end+1]))&&current>=100){end++;continue;}
  if(scales.has(w)){total+=(current||1)*scales.get(w);current=0;previous=null;end++;continue;}
  if(!numberWords.has(w))break;
  const value=numberWords.get(w);
  if(previous!==null&&previous<20&&value<20&&value>=1)break;
  if(value===100)current=(current||1)*100;else current+=value;
  previous=value;end++;
 }
 return {value:total+current,end};
}
function normalizeTokens(raw){const out=[];for(let i=0;i<raw.length;){const num=numberAt(raw,i);if(num){out.push({text:raw.slice(i,num.end).join(' '),number:num.value});i=num.end;}else{out.push({text:raw[i]});i++;}}return out;}
const word=t=>t?.text;
const numeric=t=>typeof t?.number==='number';
function phraseTokens(text){return tokenize(text).map(t=>t.toLowerCase());}
function aliases(items){
 const result=[];
 for(const item of items){const names=[item.name,...Object.values(item.translations||{})].filter(Boolean);for(const group of commonProducts)if(names.some(n=>group.includes(n.toLowerCase())))names.push(...group);for(const name of new Set(names))result.push({tokens:phraseTokens(name),item});}
 for(const group of commonProducts)for(const name of group)result.push({tokens:phraseTokens(name),item:null,canonical:group[0]});
 return result.sort((a,b)=>b.tokens.length-a.tokens.length||Number(!!b.item)-Number(!!a.item));
}
function anchors(tokens,catalogue){const found=[];for(let i=0;i<tokens.length;){const alias=catalogue.find(a=>a.tokens.every((w,n)=>word(tokens[i+n])===w));if(alias){found.push({start:i,end:i+alias.tokens.length,...alias});i+=alias.tokens.length;}else i++;}return found;}
function segments(tokens,catalogue){
 const chunks=[];let part=[];
 for(const t of tokens){if(/^[,;\n.!]$/.test(t.text)||joins.has(t.text)){if(part.length)chunks.push(part);part=[];}else part.push(t);}if(part.length)chunks.push(part);
 const output=[];
 for(const chunk of chunks){
  const starts=new Set([0]);const names=anchors(chunk,catalogue);
  for(let n=1;n<names.length;n++){
   let boundary=names[n].start;const previous=names[n-1];
   if(units.has(word(chunk[boundary-1]))&&numeric(chunk[boundary-2])&&boundary-2>=previous.end)boundary-=2;
   else if(numeric(chunk[boundary-1])&&boundary-1>previous.end&&chunk.slice(previous.start,boundary-1).some(t=>currency.has(t.text)||rateMarkers.has(t.text)))boundary--;
   starts.add(boundary);
  }
  // Also split unknown products at a new quantity + unit after a completed price.
  for(let i=1;i<chunk.length-1;i++)if(numeric(chunk[i])&&units.has(word(chunk[i+1]))){
   const latest=Math.max(...[...starts].filter(n=>n<i));const before=chunk.slice(latest,i);if(before.some(t=>currency.has(t.text)||rateMarkers.has(t.text))&&before.some(t=>!numeric(t)&&!units.has(t.text)&&!rateMarkers.has(t.text)&&!currency.has(t.text)))starts.add(i);
  }
  const indices=[...starts].sort((a,b)=>a-b);for(let i=0;i<indices.length;i++){const part=chunk.slice(indices[i],indices[i+1]??chunk.length);if(part.length)output.push(part);}
 }
 return output;
}
function parseItem(tokens,catalogue){
 const found=anchors(tokens,catalogue).find(a=>a.item)||anchors(tokens,catalogue)[0];
 const numbers=tokens.map((t,i)=>numeric(t)?i:-1).filter(i=>i>=0);
 const used=new Set();const issues=[];let qty=null,rate=null,qtyIndex=-1,priceIndex=-1,unit=found?.item?.unit||'pcs';
 for(let i=0;i<tokens.length-1;i++)if(numeric(tokens[i])&&units.has(word(tokens[i+1]))){
  if(i>0&&(rateMarkers.has(word(tokens[i-1]))||currency.has(word(tokens[i-1]))))continue;
  qty=tokens[i].number;qtyIndex=i;unit=units.get(tokens[i+1].text);used.add(i);used.add(i+1);break;
 }
 const isTotal=tokens.some(t=>totalMarkers.has(t.text));
 for(let i=0;i<tokens.length;i++)if(currency.has(word(tokens[i]))||rateMarkers.has(word(tokens[i]))||totalMarkers.has(word(tokens[i]))){
  const next=numeric(tokens[i+1])&&!used.has(i+1)?i+1:-1;
  const prev=numeric(tokens[i-1])&&!used.has(i-1)?i-1:-1;
  const at=currency.has(word(tokens[i]))?(prev>=0?prev:next):(next>=0?next:prev);
  if(at>=0){priceIndex=at;rate=tokens[at].number;used.add(at);break;}
 }
 const unbound=numbers.filter(i=>!used.has(i));
 if(qty===null&&unbound.length){qtyIndex=unbound[0];qty=tokens[qtyIndex].number;used.add(qtyIndex);}
 const remaining=numbers.filter(i=>!used.has(i));
 if(rate===null&&remaining.length===1){priceIndex=remaining[0];rate=tokens[priceIndex].number;used.add(priceIndex);issues.push('Check that the last number is the rate per unit.');}
 if(rate===null&&found?.item){rate=Number(found.item.price);const size={kg:['mass',1000],g:['mass',1],ltr:['volume',1000],ml:['volume',1],pcs:['count',1],dozen:['count',12]};if(unit!==found.item.unit){const a=size[unit],b=size[found.item.unit];if(a&&b&&a[0]===b[0])rate*=a[1]/b[1];else{rate=null;issues.push('Choose a unit compatible with this catalogue item.');}}}
 if(isTotal&&rate!==null){if(qty>0)rate=rate/qty;else{rate=null;issues.push('Enter the quantity to divide the spoken total.');}}
 if(numbers.filter(i=>!used.has(i)).length)issues.push('More numbers were heard than could be assigned.');
 if(qty===null)issues.push('Enter the quantity.');if(rate===null)issues.push('Enter the price per unit.');
 const name=found?.item?.name||tokens.filter((t,i)=>!numeric(t)&&!units.has(t.text)&&!currency.has(t.text)&&!rateMarkers.has(t.text)&&!totalMarkers.has(t.text)&&!ignored.has(t.text)).map(t=>t.text).join(' ').trim();
 const qtyUnit={kg:'kg',g:'g',ltr:'ltr',ml:'ml',pcs:'pcs',pack:'pack',box:'box',dozen:'dozen'};
 if(!name)issues.push('Enter the item name.');
 if(rate!==null&&qty>1&&priceIndex>=0&&tokens.some(t=>currency.has(t.text))&&!isTotal&&!tokens.some(t=>rateMarkers.has(t.text)))issues.push('Confirm whether the spoken price is per unit or a total.');
 return {id:globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2),itemId:found?.item?.id||null,name,qty,rate,unit:qtyUnit[unit]||'pcs',sourceText:tokens.map(t=>t.text).join(' '),needsReview:true,reviewConfirmed:false,issues};
}
export function parseSpeech(text,items=[]){const catalogue=aliases(items);return segments(normalizeTokens(tokenize(text)),catalogue).map(tokens=>parseItem(tokens,catalogue));}
