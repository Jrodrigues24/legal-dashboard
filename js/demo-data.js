// Fictional demo data. Every name, person and case number is invented.
function demoDay(offset){ const d=new Date(); d.setHours(0,0,0,0); d.setDate(d.getDate()+offset);
  const p=n=>String(n).padStart(2,'0'); return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate()); }
function demoAt(offset,hhmm){ return demoDay(offset)+'T'+hhmm+':00'; }

const DEMO_MATTERS=[
  {id:1, name:'R v Harper', surname:'Harper', caseNum:'2025/00412873', court:'District Court – Parramatta', type:'trial', nextDate:demoDay(-3), custody:false, stage:'Hearing — subpoena returns', currentTask:'Trial book index and subpoena returns', nextStep:'Confirm witness availability for the 3-day hearing', officeDate:demoDay(0), officeLabel:'Prepare trial book index', flagged:true, lastAccess:Date.now()-10*60000, stageOverride:null, earlyFinalised:false, earlyLabel:''},
  {id:2, name:'R v Okafor', surname:'Okafor', caseNum:'', court:'District Court – Sydney', type:'dc_sentence', nextDate:demoDay(-1), custody:true, stage:'Sentence — obtain psych report', currentTask:'Sentence submissions for DC hearing', nextStep:'Sign and file sentence submissions', officeDate:demoDay(0), officeLabel:'Sign sentence submissions', flagged:false, lastAccess:Date.now()-45*60000, stageOverride:null, earlyFinalised:false, earlyLabel:''},
  {id:3, name:'R v Delaney', surname:'Delaney', caseNum:'2026/00057120', court:'District Court – Campbelltown', type:'dc_sentence', nextDate:demoDay(0), custody:false, stage:'Sentence — VIS objection', currentTask:'Sentence hearing listed today; victim impact objection', nextStep:'Confirm Crown tenders the VIS and press objection', officeDate:null, officeLabel:'', flagged:false, lastAccess:Date.now()-120*60000, stageOverride:null, earlyFinalised:false, earlyLabel:''},
  {id:4, name:'R v Thornbury', surname:'Thornbury', caseNum:'', court:'Local Court – Downing Centre', type:'bail', nextDate:demoDay(2), custody:true, stage:'Bail variation — reporting conditions', currentTask:'Surety paperwork and reporting condition change', nextStep:'Lodge variation application with registry', officeDate:demoDay(1), officeLabel:'Surety paperwork at registry', flagged:false, lastAccess:Date.now()-310*60000, stageOverride:null, earlyFinalised:false, earlyLabel:''},
  {id:5, name:'R v Kowalski', surname:'Kowalski', caseNum:'2025/00398211', court:'Local Court – Blacktown', type:'lc_sentence', nextDate:null, custody:false, stage:'Committal for sentence', currentTask:'Committal for sentence papers requested', nextStep:'Obtain court file from registry', officeDate:null, officeLabel:'', flagged:false, lastAccess:Date.now()-1440*60000, stageOverride:null, earlyFinalised:false, earlyLabel:''},
  {id:6, name:'R v Haddad', surname:'Haddad', caseNum:'2025/00451036', court:'Supreme Court', type:'trial', nextDate:null, custody:true, stage:'Brief served — awaiting CCTV', currentTask:'Reviewing Crown brief and CCTV index', nextStep:'Request outstanding CCTV from DPP', officeDate:demoDay(2), officeLabel:'Review Crown brief for witness list', flagged:false, lastAccess:Date.now()-2880*60000, stageOverride:null, earlyFinalised:false, earlyLabel:''},
  {id:7, name:'R v Fitzgerald', surname:'Fitzgerald', caseNum:'', court:'Local Court – Newcastle', type:'lc_sentence', nextDate:null, custody:false, stage:'First mention — plea to be entered', currentTask:'Plea strategy and facts sheet', nextStep:'Client conference on plea of guilty options', officeDate:null, officeLabel:'', flagged:false, lastAccess:Date.now()-4320*60000, stageOverride:null, earlyFinalised:false, earlyLabel:''},
  {id:8, name:'R v Nakamura', surname:'Nakamura', caseNum:'2026/00011604', court:'District Court – Parramatta', type:'dc_sentence', nextDate:demoDay(14), custody:false, stage:'Case conference', currentTask:'Case conference minutes and sentence timetable', nextStep:'Circulate timetable to client', officeDate:null, officeLabel:'', flagged:false, lastAccess:Date.now()-7200*60000, stageOverride:null, earlyFinalised:false, earlyLabel:''},
  {id:9, name:'R v Moreno', surname:'Moreno', caseNum:'', court:'Local Court – Blacktown', type:'lc_sentence', nextDate:demoDay(21), custody:false, stage:'Section 32 application', currentTask:'Section 32 application re: late tendency notice', nextStep:'File application before next mention', officeDate:null, officeLabel:'', flagged:true, lastAccess:Date.now()-10080*60000, stageOverride:null, earlyFinalised:false, earlyLabel:''},
  {id:10, name:'R v Petrovic', surname:'Petrovic', caseNum:'2026/00033918', court:'District Court – Sydney', type:'dc_sentence', nextDate:demoDay(28), custody:false, stage:'Draft s.10A written submissions', currentTask:'Draft s.10A written submissions on mental health', nextStep:'Finalise draft and send to counsel', officeDate:null, officeLabel:'', flagged:false, lastAccess:Date.now()-17280*60000, stageOverride:null, earlyFinalised:false, earlyLabel:''},
  {id:11, name:'R v Singh', surname:'Singh', caseNum:'', court:'District Court – Campbelltown', type:'trial', nextDate:demoDay(4), custody:false, stage:'Charge certificate due', currentTask:'Charge certificate and indictment check', nextStep:'Confirm DPP files charge certificate', officeDate:null, officeLabel:'', flagged:false, lastAccess:Date.now()-25*60000, stageOverride:null, earlyFinalised:false, earlyLabel:''},
  {id:12, name:"R v O'Brien", surname:"O'Brien", caseNum:'2025/00477260', court:'District Court – Sydney', type:'dc_sentence', nextDate:demoDay(74), custody:false, stage:'Appeal — notice of intention lodged', currentTask:'Appeal against sentence; transcript ordered', nextStep:'Prepare grounds of appeal for filing', officeDate:null, officeLabel:'', flagged:false, lastAccess:Date.now()-90*60000, stageOverride:null, earlyFinalised:false, earlyLabel:''},
  {id:13, name:'R v Castillo', surname:'Castillo', caseNum:'', court:'District Court – Parramatta', type:'trial', nextDate:demoDay(6), custody:true, stage:'Hearing — pre-trial voir dire', currentTask:'Voir dire on record of interview', nextStep:'Finalise voir dire submissions', officeDate:null, officeLabel:'', flagged:false, lastAccess:Date.now()-600*60000, stageOverride:null, earlyFinalised:false, earlyLabel:''},
  {id:14, name:'R v Lindqvist', surname:'Lindqvist', caseNum:'2026/00068345', court:'District Court – Campbelltown', type:'dc_sentence', nextDate:demoDay(9), custody:false, stage:'Plea — agreed facts negotiated', currentTask:'Plea of guilty entered; agreed facts being settled', nextStep:'Send agreed facts to DPP for signature', officeDate:null, officeLabel:'', flagged:false, lastAccess:Date.now()-3600*60000, stageOverride:null, earlyFinalised:false, earlyLabel:''},
  {id:15, name:'R v Abboud', surname:'Abboud', caseNum:'', court:'Local Court – Newcastle', type:'lc_sentence', nextDate:demoDay(38), custody:false, stage:'Charge negotiation — withdrawal of count', currentTask:'Negotiating withdrawal of resist police count', nextStep:'Send police representations to prosecutor', officeDate:null, officeLabel:'', flagged:false, lastAccess:Date.now()-5000*60000, stageOverride:null, earlyFinalised:false, earlyLabel:''},
  {id:16, name:'R v Whitfield', surname:'Whitfield', caseNum:'', court:'Local Court – Downing Centre', type:'bail', nextDate:demoDay(55), custody:false, stage:'Bail — surety hearing', currentTask:'Bail application with surety attending', nextStep:'Confirm surety attendance on hearing date', officeDate:null, officeLabel:'', flagged:false, lastAccess:Date.now()-14400*60000, stageOverride:null, earlyFinalised:false, earlyLabel:''}
];

const DEMO_ASSISTED=[
  {name:'R v Gallagher', court:'Local Court – Newcastle', stage:'Finalised'},
  {name:'R v Osei', court:'District Court – Sydney', stage:'Finalised — charges withdrawn'},
  {name:'R v Ferreira', court:'Local Court – Blacktown', stage:'Finalised'},
  {name:'R v Dimitriou', court:'District Court – Parramatta', stage:'Committal mention — 12 Dec'},
  {name:'R v Hartley', court:'Local Court – Downing Centre', stage:'Plea — agreed facts negotiated'},
  {name:'R v Yilmaz', court:'District Court – Campbelltown', stage:'Case conference'},
  {name:'R v Novak', court:'Local Court – Blacktown', stage:'Brief served — awaiting CCTV'},
  {name:'R v Rahman', court:'Supreme Court', stage:'Hearing — subpoena returns'},
  {name:'R v Brennan', court:'Local Court – Newcastle', stage:'Committal for sentence'},
  {name:'R v Sato', court:'District Court – Sydney', stage:'Sentence — obtain psych report'},
  {name:'R v Kaur', court:'Local Court – Downing Centre', stage:'Bail variation — reporting conditions'},
  {name:'R v Mendoza', court:'District Court – Parramatta', stage:'Charge certificate due'}
];

const DEMO_ENTRIES={
  1: [
    {id:'d1e1', type:'court', note:'First mention in the District Court. Accused pleaded not guilty; matter to be listed for a case conference.', staff:'AM', date:demoAt(-42,'09:30'), fileName:null, fileData:null},
    {id:'d1e2', type:'doc', note:'Brief served by the DPP: 214 pages of statements plus the CCTV index. Reviewing identification evidence.', staff:'AM', date:demoAt(-33,'14:10'), fileName:null, fileData:null},
    {id:'d1e3', type:'client', note:'Conference with client at Parramatta. Instructions taken on identification; he maintains he was not present at the address.', staff:'JR', date:demoAt(-21,'10:00'), fileName:null, fileData:null},
    {id:'d1e4', type:'task', note:'Prepare subpoenas to the phone carrier and venue for cell-site and CCTV returns before the hearing.', staff:'SK', date:demoAt(-10,'16:45'), fileName:null, fileData:null},
    {id:'d1e5', type:'court', note:'Case conference held before the judge. Three-day hearing confirmed; Crown to provide subpoena returns by Friday.', staff:'JR', date:demoAt(-2,'11:20'), fileName:null, fileData:null}
  ],
  3: [
    {id:'d3e1', type:'court', note:'Plea of guilty entered at arraignment. Sentence hearing to be listed once agreed facts are settled.', staff:'AM', date:demoAt(-38,'09:15'), fileName:null, fileData:null},
    {id:'d3e2', type:'task', note:'Obtain psych report from the treating GP and forensic psychologist; take instructions on the rehabilitation program.', staff:'SK', date:demoAt(-30,'13:00'), fileName:null, fileData:null},
    {id:'d3e3', type:'corr', note:'Letter to DPP on agreed facts paragraph 7. Victim impact statement received; objecting to two paragraphs before the sentence hearing.', staff:'JR', date:demoAt(-15,'15:40'), fileName:null, fileData:null},
    {id:'d3e4', type:'court', note:'Mention before the judge. Crown confirmed the victim impact statement will be tendered; we will press the objection at sentence.', staff:'JR', date:demoAt(-1,'11:05'), fileName:null, fileData:null}
  ],
  4: [
    {id:'d4e1', type:'court', note:'First mention at Downing Centre. Bail application listed; client on conditional bail and reporting to police weekly.', staff:'AM', date:demoAt(-25,'10:30'), fileName:null, fileData:null},
    {id:'d4e2', type:'note', note:'Surety interview completed. Surety confirmed property and understands her obligations.', staff:'SK', date:demoAt(-12,'14:20'), fileName:null, fileData:null},
    {id:'d4e3', type:'task', note:'Bail variation: seek reporting conditions reduced to fortnightly. Draft application and affidavit for the surety.', staff:'AM', date:demoAt(-4,'09:50'), fileName:null, fileData:null},
    {id:'d4e4', type:'court', note:'Hearing listed in two days. Registry to confirm surety paperwork has been lodged.', staff:'AM', date:demoAt(-1,'10:10'), fileName:null, fileData:null}
  ],
  7: [
    {id:'d7e1', type:'court', note:'First mention at Local Court Newcastle. Matter to be dealt with summarily; committal not required.', staff:'JR', date:demoAt(-30,'09:00'), fileName:null, fileData:null},
    {id:'d7e2', type:'doc', note:'Brief served by police prosecutor. Reviewed the facts sheet and the client record of interview.', staff:'SK', date:demoAt(-18,'11:30'), fileName:null, fileData:null},
    {id:'d7e3', type:'client', note:'Client conference: plea of guilty to the common assault charge discussed. Client wants to plead at the next hearing.', staff:'JR', date:demoAt(-7,'15:15'), fileName:null, fileData:null},
    {id:'d7e4', type:'note', note:'Sentence submissions to be prepared ahead of the hearing. Plea of guilty to be entered by written notice.', staff:'SK', date:demoAt(-1,'12:00'), fileName:null, fileData:null}
  ],
  9: [
    {id:'d9e1', type:'court', note:'First mention at Blacktown. Accused pleaded not guilty to the assault occasioning actual bodily harm charge.', staff:'AM', date:demoAt(-55,'09:40'), fileName:null, fileData:null},
    {id:'d9e2', type:'doc', note:'Brief served; body-worn camera footage and medical records reviewed.', staff:'AM', date:demoAt(-44,'13:25'), fileName:null, fileData:null},
    {id:'d9e3', type:'corr', note:'Letter to police prosecutor seeking withdrawal of the second count. No response received yet.', staff:'SK', date:demoAt(-28,'10:15'), fileName:null, fileData:null},
    {id:'d9e4', type:'note', note:'Case conference held in chambers. Crown agreed to amend the facts; committal not required at this level.', staff:'JR', date:demoAt(-14,'16:00'), fileName:null, fileData:null},
    {id:'d9e5', type:'task', note:'Section 32 application drafted re: late-served tendency notice. To be filed before the next hearing.', staff:'AM', date:demoAt(-3,'09:20'), fileName:null, fileData:null}
  ],
  12: [
    {id:'d12e1', type:'court', note:'Sentence delivered in the District Court. Appeal against sentence to be considered within the 28-day period.', staff:'SK', date:demoAt(-60,'10:00'), fileName:null, fileData:null},
    {id:'d12e2', type:'note', note:'Appeal advice given to client on prospects. Notice of intention to appeal to be lodged with the registry.', staff:'AM', date:demoAt(-40,'15:30'), fileName:null, fileData:null},
    {id:'d12e3', type:'task', note:'Appeal grounds in draft; transcript ordered from the court reporter. Hearing to be listed in the Court of Criminal Appeal.', staff:'JR', date:demoAt(-12,'09:45'), fileName:null, fileData:null}
  ],
  15: [
    {id:'d15e1', type:'court', note:'First mention in the Local Court at Newcastle. Client elected to have the matter heard summarily.', staff:'JR', date:demoAt(-50,'09:10'), fileName:null, fileData:null},
    {id:'d15e2', type:'doc', note:'Brief served by police. Facts sheet and two statements reviewed; offence is common assault.', staff:'SK', date:demoAt(-41,'14:00'), fileName:null, fileData:null},
    {id:'d15e3', type:'corr', note:'Letter to DPP seeking withdrawal of the resist police count. Response awaited.', staff:'AM', date:demoAt(-31,'11:20'), fileName:null, fileData:null},
    {id:'d15e4', type:'client', note:'Client conference. Instructions taken on plea; he is willing to plead guilty to the remaining count.', staff:'JR', date:demoAt(-20,'10:40'), fileName:null, fileData:null},
    {id:'d15e5', type:'note', note:'Committal for sentence not required. Sentence submissions in preparation; hearing listed on the date noted.', staff:'AM', date:demoAt(-9,'15:05'), fileName:null, fileData:null},
    {id:'d15e6', type:'task', note:'Obtain character references and employment letter for the sentence hearing; follow up by email.', staff:'SK', date:demoAt(-2,'09:30'), fileName:null, fileData:null}
  ]
};
