<template>
  <div class="app" :class="{ night: nightMode }">
    <header class="topbar">
      <button class="brand" @click="view='home'"><span class="brand-mark">阅</span><span>云上阅文</span></button>
      <nav><button :class="{active:view==='home'}" @click="view='home'">首页</button><button :class="{active:view==='shelf'}" @click="view='shelf'">我的书架</button><button :class="{active:view==='admin'}" @click="view='admin'">后台管理</button></nav>
      <div class="search"><input v-model="query" @input="search" placeholder="搜索书名或作者"/><span>⌕</span></div>
    </header>
    <main v-if="view==='home'">
      <section class="hero"><div><p class="eyebrow">精选好书 · 每日更新</p><h1>在字里行间，<br/>遇见另一个世界</h1><p>漫游于奇幻、都市、历史与科幻之间。</p></div><div class="hero-card" v-if="featured"><div class="cover large" :style="{background:featured.color}">{{featured.title.slice(0,1)}}</div><div><small>编辑推荐</small><h2>{{featured.title}}</h2><p>{{featured.author}}</p><button @click="openBook(featured)">开始阅读</button></div></div></section>
      <section class="section"><div class="section-head"><h2>热门作品</h2><div class="categories"><button v-for="c in ['全部',...categories]" :key="c" :class="{active:category===c}" @click="category=c">{{c}}</button></div></div><div class="book-grid"><article v-for="book in filteredBooks" :key="book.id" class="book-card" @click="openBook(book)"><div class="cover" :style="{background:book.color}">{{book.title.slice(0,1)}}</div><div><h3>{{book.title}}</h3><p>{{book.author}}</p><small>{{book.category}}</small></div></article></div><div v-if="!filteredBooks.length" class="empty">没有找到相关作品。</div></section>
    </main>
    <main v-else-if="view==='reader'" class="reader-layout"><aside class="chapter-list"><h3>目录</h3><button v-for="(chapter,i) in currentBook?.chapters" :key="chapter.id" :class="{active:chapterIndex===i}" @click="chapterIndex=i">{{chapter.title}}</button></aside><article class="reader" :style="{fontSize:fontSize+'px'}"><div class="reader-head"><button @click="view='home'">← 返回</button><h2>{{currentChapter?.title}}</h2><button @click="toggleBookmark">{{isBookmarked?'★ 已收藏章节':'☆ 收藏章节'}}</button></div><div class="reader-tools"><button @click="nightMode=!nightMode">◐ 夜间</button><button @click="fontSize=Math.max(16,fontSize-2)">A-</button><button @click="fontSize=Math.min(28,fontSize+2)">A+</button><button @click="listen">◉ 听书</button></div><p v-for="(line,i) in currentChapter?.content" :key="i">{{line}}</p><div class="pager"><button :disabled="chapterIndex===0" @click="chapterIndex--">上一章</button><button :disabled="!currentBook||chapterIndex>=currentBook.chapters.length-1" @click="chapterIndex++">下一章</button></div></article></main>
    <main v-else-if="view==='shelf'" class="section"><div class="section-head"><h2>我的书架</h2></div><div v-if="shelf.length" class="book-grid"><article v-for="book in shelf" :key="book.id" class="book-card" @click="openBook(book)"><div class="cover" :style="{background:book.color}">{{book.title.slice(0,1)}}</div><div><h3>{{book.title}}</h3><p>{{book.author}}</p></div></article></div><div v-else class="empty">你的书架还是空的，去首页发现一本好书吧。</div></main>
    <main v-else-if="view==='admin'" class="admin"><h1>内容管理</h1><form @submit.prevent="addBook"><h2>添加作品</h2><label>书名<input v-model="draft.title" required/></label><label>作者<input v-model="draft.author" required/></label><label>分类<select v-model="draft.category"><option v-for="c in categories" :key="c">{{c}}</option></select></label><label>简介<textarea v-model="draft.description"></textarea></label><button type="submit">保存作品</button></form><div class="admin-list"><h2>作品列表</h2><div v-for="book in books" :key="book.id"><span><b>{{book.title}}</b> · {{book.author}}</span><button @click="deleteBook(book.id)">删除</button></div></div></main>
  </div>
</template>
<script setup>
import {computed,reactive,ref} from 'vue'
const API='/api',view=ref('home'),query=ref(''),category=ref('全部'),books=ref([]),categories=ref(['玄幻','仙侠','都市','科幻','历史'])
const featured=computed(()=>books.value[0]),filteredBooks=computed(()=>books.value.filter(b=>(category.value==='全部'||b.category===category.value)&&(!query.value||[b.title,b.author].join(' ').includes(query.value))))
const currentBook=ref(null),chapterIndex=ref(0),fontSize=ref(19),nightMode=ref(false),bookmarks=ref(JSON.parse(localStorage.getItem('readweb-bookmarks')||'[]')),shelf=ref(JSON.parse(localStorage.getItem('readweb-shelf')||'[]'))
const draft=reactive({title:'',author:'',category:'玄幻',description:''})
async function load(){try{const r=await fetch(API+'/books');books.value=await r.json()}catch(e){console.error('无法加载作品',e)}}
async function search(){if(!query.value){load();return}try{const r=await fetch(API+'/search?q='+encodeURIComponent(query.value));books.value=await r.json()}catch(e){console.error(e)}}
async function openBook(book){try{const r=await fetch(API+'/books/'+book.id);currentBook.value=r.ok?await r.json():book}catch{currentBook.value=book}chapterIndex.value=0;view.value='reader';if(!shelf.value.some(b=>b.id===book.id)){shelf.value=[...shelf.value,book];localStorage.setItem('readweb-shelf',JSON.stringify(shelf.value))}}
const currentChapter=computed(()=>currentBook.value?.chapters?.[chapterIndex.value]),isBookmarked=computed(()=>bookmarks.value.includes(currentBook.value?.id+'-'+chapterIndex.value))
function toggleBookmark(){const k=currentBook.value.id+'-'+chapterIndex.value;bookmarks.value=isBookmarked.value?bookmarks.value.filter(x=>x!==k):[...bookmarks.value,k];localStorage.setItem('readweb-bookmarks',JSON.stringify(bookmarks.value))}
function listen(){if(!('speechSynthesis'in window))return alert('当前浏览器不支持语音朗读');speechSynthesis.cancel();const u=new SpeechSynthesisUtterance((currentChapter.value?.title||'')+'。'+(currentChapter.value?.content||[]).join(' '));u.lang='zh-CN';speechSynthesis.speak(u)}
async function addBook(){await fetch(API+'/admin/books',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(draft)});Object.assign(draft,{title:'',author:'',category:'玄幻',description:''});await load()}
async function deleteBook(id){await fetch(API+'/admin/books/'+id,{method:'DELETE'});await load()}
load()
</script>
