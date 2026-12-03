import express from 'express'
import cors from 'cors'
import fs from 'node:fs'
import path from 'node:path'
import {fileURLToPath} from 'node:url'
const app=express();app.use(cors());app.use(express.json())
const dir=path.dirname(fileURLToPath(import.meta.url)),dataFile=path.join(dir,'data','books.json')
fs.mkdirSync(path.dirname(dataFile),{recursive:true})
const seed=[
{id:1,title:'星河长明',author:'林见白',category:'科幻',color:'linear-gradient(135deg,#6b8096,#d5a98c)',description:'在星际文明的废墟中，少女守护着最后一盏能够照亮航路的灯。',chapters:[{id:1,title:'第一章 短暂的黎明',content:['深蓝色的星辰在舷窗外缓缓旋转，舰桥内只剩下应急灯发出的低沉嗡鸣。','许久没有人说话，直到苏岚将那枚古老的星图推到了桌面中央。','“星河不会永远沉睡，”她轻声说，“黎明只会比我们想象得更慢。”']},{id:2,title:'第二章 未知航线',content:['第三号航道在扫描仪上呈现出一道细长的裂痕，像是夜空中被无形之手划开的伤口。','舰长没有立即下令，而是望向舷窗外无边的黑暗。','苏岚知道，这条航线将决定他们能否抵达下一颗恒星。']}]},
{id:2,title:'月下有春',author:'顾栖',category:'仙侠',color:'linear-gradient(135deg,#9e4e48,#d3b4a2)',description:'山门之外，桃花仍在。门内之外，一场宿命正悄然展开。',chapters:[{id:1,title:'第一章 桃花坠雪',content:['桃花落在青石阶上时，山脚下传来第一声钟鸣。','顾晚从未想过，一封没有署名的书信，会让她踏上数百年的仙途。','夜色尚深，远处那座悬在云中的山门，忽然亮起了灯。']}]},
{id:3,title:'重返九零',author:'南城旧事',category:'都市',color:'linear-gradient(135deg,#bb6d45,#e1b66c)',description:'醒来后回到十九岁的盛夏，重新选择，也重新生活。',chapters:[{id:1,title:'第一章 盛夏十九岁',content:['闹钟响了三遍，赵辰才在一片纸张和书本中睁开眼睛。','桌上那台没有智能屏幕的旧手机，让他愣了足足一分钟。','原来，所有没有来得及说出口的话，还能再说一次。']}]},
{id:4,title:'大唐碎金局',author:'墨客',category:'历史',color:'linear-gradient(135deg,#8b6d43,#c9ad76)',description:'在金银与权谋交织的长安街头，一个会计师开始改写朝堂。',chapters:[{id:1,title:'第一章 一纸账簿',content:['账簿翻到最后一页时，李如意发现了一个微小的错误。','正是这个错误，牵出了一笔足以震动长安的巨额银钱。','他合上账簿，抬头望向城楼上的朱红大门。']}]},
{id:5,title:'云海之外',author:'林深',category:'玄幻',color:'linear-gradient(135deg,#537b68,#aab79a)',description:'失去名字的少年携青铜剑，踏入云海尽头的未知世界。',chapters:[{id:1,title:'第一章 青铜剑鸣',content:['当剑鸣穿过云海，整个谷地陷入了一阵诡异的寂静。','少年握紧剑柄，直到掌心传来的疼痛让他确信自己还活着。','山巅之上，有人正在等他。']}]}
]
if(!fs.existsSync(dataFile))fs.writeFileSync(dataFile,JSON.stringify(seed,null,2))
const read=()=>JSON.parse(fs.readFileSync(dataFile,'utf8')),write=items=>fs.writeFileSync(dataFile,JSON.stringify(items,null,2))
app.get('/api/books',(req,res)=>res.json(read()))
app.get('/api/search',(req,res)=>{const q=String(req.query.q||'').trim().toLowerCase();res.json(read().filter(b=>b.title.toLowerCase().includes(q)||b.author.toLowerCase().includes(q)))})
app.get('/api/books/:id',(req,res)=>{const book=read().find(b=>b.id===Number(req.params.id));book?res.json(book):res.status(404).json({message:'作品不存在'})})
app.post('/api/admin/books',(req,res)=>{const list=read(),book={id:Date.now(),title:req.body.title||'未命名作品',author:req.body.author||'佚名',category:req.body.category||'玄幻',color:'linear-gradient(135deg,#666,#bbb)',description:req.body.description||'',chapters:[{id:1,title:'第一章 开始',content:['一段等待续写的故事。']}]};list.push(book);write(list);res.status(201).json(book)})
app.delete('/api/admin/books/:id',(req,res)=>{const id=Number(req.params.id),list=read(),next=list.filter(b=>b.id!==id);if(next.length===list.length)return res.status(404).json({message:'作品不存在'});write(next);res.json({ok:true})})
const client=path.resolve(dir,'../client/dist');if(fs.existsSync(client)){app.use(express.static(client));app.get('*',(req,res)=>res.sendFile(path.join(client,'index.html')))}
const port=process.env.PORT||3000;app.listen(port,()=>console.log(`Readweb API running at http://localhost:${port}`))
