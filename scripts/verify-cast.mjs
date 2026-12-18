import { readFile } from 'node:fs/promises'
const data = JSON.parse(await readFile(new URL('../server/data/additional-cast.json',import.meta.url),'utf8'))
const original = await readFile(new URL('../server/data/cast.ts',import.meta.url),'utf8')
const names = Object.fromEntries([...original.matchAll(/^  \['([^']+)', '[^']+', '([^']+)'/gm)].map(([,id,name])=>[id,name]))
for (const [id,,name] of data.actors) names[id]=name
const pages = ['Interstellar_(film)','Dune:_Part_Two','Inception','The_Grand_Budapest_Hotel','Spirited_Away','Parasite_(2019_film)','Whiplash_(2014_film)','The_Dark_Knight','Arrival_(film)','Fight_Club','Dune_(2021_film)','Blade_Runner_2049','La_La_Land','Oppenheimer_(film)','The_Prestige_(film)','The_Matrix','Alien_(film)','Pulp_Fiction','The_Lord_of_the_Rings:_The_Fellowship_of_the_Ring','Forrest_Gump','The_Shawshank_Redemption','Mad_Max:_Fury_Road','WALL-E','The_Truman_Show',"Howl's_Moving_Castle_(film)"]
const normalize = text => text.normalize('NFKD').replace(/\p{M}/gu,'').replace(/[^a-z0-9]/gi,'').toLowerCase()
for (const [[film,credits],page] of Object.entries(data.credits).map((entry,index)=>[entry,pages[index]])) {
 const response=await fetch('https://en.wikipedia.org/wiki/'+encodeURIComponent(page),{signal:AbortSignal.timeout(25000)})
 if (!response.ok) throw new Error(film+': HTTP '+response.status)
 const html=normalize((await response.text()).replace(/<[^>]*>/g,''))
 const missing=credits.filter(([id])=>!html.includes(normalize(names[id])))
 console.log(film+': '+(missing.length?'CHECK '+missing.map(([id])=>names[id]).join(', '):'cast verified'))
}
