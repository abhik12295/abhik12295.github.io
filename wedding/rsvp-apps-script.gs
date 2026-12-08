// Copy this file into Extensions > Apps Script in the Wedding RSVP workbook.
// Run setupWeddingRsvp once from the editor, then deploy as a web app.
const RSVP_TAB = "RSVP Responses";
const RSVP_ZONE = "America/Detroit";
const SITE = "https://abhik12295.github.io/wedding/";
const EVENTS = ["Ring Ceremony","Haldi","Mehendi","Sangeet","Shaadi"];
const HEADERS = ["Response ID","Received local (Michigan)","Received UTC","Guest name","Attendance","Total guests","Ring Ceremony","Haldi","Mehendi","Sangeet","Shaadi","Selected celebrations","Message","Source"];
function setupWeddingRsvp() {
  const ss=SpreadsheetApp.getActiveSpreadsheet();
  if(!ss) throw new Error("Open this script from the Wedding RSVP workbook.");
  PropertiesService.getScriptProperties().setProperty("RSVP_WORKBOOK_ID",ss.getId());
  ensureSheet_(ss);
}
function ensureSheet_(ss) {
  let sh=ss.getSheetByName(RSVP_TAB);
  if(!sh) sh=ss.insertSheet(RSVP_TAB);
  if(sh.getLastRow()===0){
    sh.getRange(1,1,1,HEADERS.length).setValues([HEADERS]).setBackground("#29283d").setFontColor("#ffffff").setFontWeight("bold");
    sh.setFrozenRows(1);
    sh.getRange("A:C").setNumberFormat("@");
    sh.getRange("D:E").setNumberFormat("@");
    sh.getRange("L:N").setNumberFormat("@");
    sh.setColumnWidth(1,265);sh.setColumnWidth(2,205);sh.setColumnWidth(3,220);sh.setColumnWidth(4,190);sh.setColumnWidth(5,165);sh.setColumnWidth(13,320);
  }else{
    const existing=sh.getRange(1,1,1,HEADERS.length).getValues()[0];
    if(existing.some((x,i)=>x!==HEADERS[i]))throw new Error("Existing RSVP tab has different headers; no data overwritten.");
  }
  return sh;
}
function safeText_(s){return /^[\s]*[=+\-@]/.test(s)?"'"+s:s}
function page_(ok,message){
  const title=ok?"Thank you!":"RSVP not saved";
  // message is always a fixed server-authored string, not user content.
  return HtmlService.createHtmlOutput('<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><base target="_top"><style>body{margin:0;background:#fcf6ef;font:16px/1.6 Georgia,serif;color:#352a35;display:grid;min-height:100vh;place-items:center}.card{max-width:460px;text-align:center;padding:40px 28px;margin:20px;background:#fffdfa;border:1px solid #e2d2c2;border-radius:16px}h1{color:#81394f;font-size:36px;font-weight:400}a{display:inline-block;background:#81394f;color:white;padding:12px 20px;text-decoration:none;border-radius:5px}</style></head><body><main class="card"><p>ABHISHEK &amp; NAMITA · 14 MARCH 2027</p><h1>'+title+'</h1><p>'+message+'</p><a href="'+SITE+'#rsvp">Return to the wedding website</a></main></body></html>').setTitle(title);
}
function doGet(){return page_(false,"Please submit your response through our wedding invitation.")}
function doPost(e){
  let lock;
  try{
    const p=e&&e.parameter||{}, all=e&&e.parameters||{};
    const id=String(p.request_id||""), name=String(p.name||"").trim(), attendance=String(p.attendance||""), message=String(p.message||"").trim();
    const accepted=attendance==="Joyfully accepts", declined=attendance==="Regretfully declines";
    const guests=accepted?Number(p.guests):0;
    const selected=Array.from(new Set(all.events||[]));
    if(String(p.website||"")||!/^([a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12})$/i.test(id)||!name||name.length>120||message.length>500||(!accepted&&!declined)||!Number.isInteger(guests)||guests<0||guests>20||(accepted&&guests<1)||selected.some(x=>!EVENTS.includes(x))||(declined&&selected.length)) return page_(false,"Please return to the invitation and check your response.");
    const workbookId=PropertiesService.getScriptProperties().getProperty("RSVP_WORKBOOK_ID");
    if(!workbookId)return page_(false,"RSVP collection is not configured yet. Please contact the couple.");
    lock=LockService.getScriptLock();
    if(!lock.tryLock(10000))return page_(false,"The service is busy. Please try again.");
    const sh=ensureSheet_(SpreadsheetApp.openById(workbookId));
    const last=sh.getLastRow();
    if(last>1&&sh.getRange(2,1,last-1,1).createTextFinder(id).matchEntireCell(true).findNext())return page_(true,"Your response has already been received. We look forward to celebrating with you.");
    const now=new Date();
    const local=Utilities.formatDate(now,RSVP_ZONE,"yyyy-MM-dd HH:mm:ss z");
    const row=[id,local,now.toISOString(),safeText_(name),attendance,guests,...EVENTS.map(x=>selected.includes(x)?"Yes":"No"),selected.join(", "),safeText_(message),"Wedding website"];
    sh.getRange(last+1,1,1,HEADERS.length).setValues([row]);
    SpreadsheetApp.flush();
    return page_(true,accepted?"Your RSVP has been saved. We cannot wait to celebrate with you!":"Your response has been saved. Thank you for letting us know.");
  }catch(err){return page_(false,"We could not confirm your response. Please return to the invitation and try again or contact the couple.")}
  finally{if(lock&&lock.hasLock())lock.releaseLock()}
}
