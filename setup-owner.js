const fs=require('fs');const path=require('path');const crypto=require('crypto');const readline=require('readline');
const DB=path.join(__dirname,'data','db.json');
const rl=readline.createInterface({input:process.stdin,output:process.stdout});
const ask=q=>new Promise(r=>rl.question(q,r));
const hash=p=>{const salt=crypto.randomBytes(16).toString('hex');return 'scrypt$'+salt+'$'+crypto.scryptSync(p,salt,64).toString('hex')};
(async()=>{const db=JSON.parse(fs.readFileSync(DB,'utf8'));db.users=db.users||[];const existing=db.users.find(x=>x.role==='ADMIN');if(existing){console.log('ADMIN already exists:',existing.username||existing.email);rl.close();return}
const username=(await ask('Owner username: ')).trim();const email=(await ask('Owner email: ')).trim().toLowerCase();const password=await ask('Owner password (8+ chars): ');if(username.length<3||!email.includes('@')||password.length<8){console.log('Invalid data.');rl.close();process.exit(1)}
db.users.push({id:'user-'+crypto.randomUUID(),username,email,passwordHash:hash(password),role:'ADMIN',steamId64:'',faceitId:'',faceitNickname:'',createdAt:new Date().toISOString()});db.betaSettings=db.betaSettings||{};if(!db.betaSettings.controlPath)db.betaSettings.controlPath='/control-'+crypto.randomBytes(10).toString('hex');fs.writeFileSync(DB,JSON.stringify(db,null,2));console.log('\nOwner created. Hidden control path:',process.env.STTV_CONTROL_PATH||db.betaSettings.controlPath);rl.close()})().catch(e=>{console.error(e);rl.close();process.exit(1)});
