const $=id=>document.getElementById(id);
let data=null, legacyComments=null, v13=null, selectedMeal=null, selectedCategory=null, lastFood=null, pendingPick=false;
const escapeHtml=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function init(){
 const [catalog,legacy,content]=await Promise.all([
  fetch('data/food_catalog.json').then(r=>{if(!r.ok)throw Error('food_catalog.json');return r.json()}),
  fetch('characters/sebastian/comments.json').then(r=>{if(!r.ok)throw Error('comments.json');return r.json()}),
  fetch('data/v13_content.json').then(r=>{if(!r.ok)throw Error('v13_content.json');return r.json()})
 ]);
 data=catalog;legacyComments=legacy;v13=content;
 renderMeals();renderCategories();$('kruegerPick').disabled=true;
}
function renderMeals(){
 $('mealButtons').innerHTML=data.meals.map(m=>`<button type="button" class="choice ${selectedMeal===m.id?'active':''}" data-meal="${escapeHtml(m.id)}">${escapeHtml(m.name)}</button>`).join('');
 document.querySelectorAll('[data-meal]').forEach(b=>b.addEventListener('click',()=>{
  selectedMeal=b.dataset.meal;selectedCategory=null;lastFood=null;
  renderMeals();renderCategories();$('enterButton').disabled=true;$('kruegerPick').disabled=false;
  $('categoryComment').innerHTML='<span class="comment-kicker">A WORD FROM KRUEGER</span><p>再选一个类别。别让我替你做所有决定。</p>';
 }));
}
function availableCategories(){
 return data.categories.filter(c=>c.meals.includes(selectedMeal)&&(!c.character_only||c.character_only==='sebastian')&&data.foods.some(f=>f.enabled&&f.category===c.id));
}
function renderCategories(){
 const wrap=$('categoryButtons');
 if(!selectedMeal){wrap.innerHTML='<p class="muted">请先选择用餐时间。</p>';return;}
 const cats=availableCategories();
 wrap.innerHTML=cats.map(c=>`<button type="button" class="choice ${selectedCategory===c.id?'active':''}" data-cat="${escapeHtml(c.id)}">${escapeHtml(c.name)}</button>`).join('');
 document.querySelectorAll('[data-cat]').forEach(b=>b.addEventListener('click',()=>{
  selectedCategory=b.dataset.cat;lastFood=null;renderCategories();$('enterButton').disabled=false;
  const entries=v13.category_reviews?.[selectedCategory]||[];
  const entry=entries.length?entries[Math.floor(Math.random()*entries.length)]:null;
  $('categoryComment').innerHTML=`<span class="comment-kicker">A WORD FROM KRUEGER</span><p>${entry?escapeHtml(entry.english)+'<br>'+escapeHtml(entry.chinese):'选择已确认。Krueger 暂时没有补充意见。'}</p>`;
 }));
}
function pool(catId){return data.foods.filter(f=>f.enabled&&f.category===catId);}
function mealName(){return data.meals.find(m=>m.id===selectedMeal)?.name||'';}
function categoryName(id){return data.categories.find(c=>c.id===id)?.name||'';}
function openResultPage(){
 $('summaryMeal').textContent=mealName();$('summaryCategory').textContent=categoryName(selectedCategory);
 $('pageOne').hidden=true;$('pageOne').classList.remove('active');
 $('pageTwo').hidden=false;$('pageTwo').classList.add('active');
 window.scrollTo({top:0,behavior:'smooth'});
 draw(selectedCategory);
}
function randomEntry(entries){return entries?.length?entries[Math.floor(Math.random()*entries.length)]:null;}
function renderComment(entry){
 if(!entry){$('commentText').textContent='';return;}
 $('commentText').innerHTML=`<span class="comment-en">${escapeHtml(entry.english)}</span><span class="comment-zh">${escapeHtml(entry.chinese)}</span>`;
}
function draw(catId){
 const choices=pool(catId);if(!choices.length)return;
 let candidates=choices;
 if(choices.length>1&&lastFood)candidates=choices.filter(f=>f.name!==lastFood.name);
 const picked=candidates[Math.floor(Math.random()*candidates.length)];
 lastFood=picked;
 $('foodResult').textContent=picked.name;$('resultCategory').textContent=categoryName(catId);
 $('foodResult').classList.remove('pop-in');void $('foodResult').offsetWidth;$('foodResult').classList.add('pop-in');
 const imageUrl=picked.image||v13.dish_images?.[picked.name]||null;
 if(imageUrl){$('foodImage').src=imageUrl;$('foodImage').alt=picked.name;$('foodImageFrame').hidden=false;}
 else{$('foodImage').removeAttribute('src');$('foodImageFrame').hidden=true;}
 const specific=v13.dish_reviews?.[picked.name];
 const review=specific?.length?randomEntry(specific):randomEntry(legacyComments?.categories?.[picked.category]);
 renderComment(review);
}
$('enterButton').addEventListener('click',()=>{if(selectedMeal&&selectedCategory)openResultPage();});
$('kruegerPick').addEventListener('click',()=>{
 const cats=availableCategories().filter(c=>pool(c.id).length);
 if(!cats.length)return;
 selectedCategory=cats[Math.floor(Math.random()*cats.length)].id;
 openResultPage();
});
$('redrawButton').addEventListener('click',()=>{if(selectedCategory)draw(selectedCategory);});
$('backButton').addEventListener('click',()=>{
 $('pageTwo').hidden=true;$('pageTwo').classList.remove('active');
 $('pageOne').hidden=false;$('pageOne').classList.add('active');
 $('enterButton').disabled=!selectedCategory;
 window.scrollTo({top:0,behavior:'smooth'});
});
init().catch(err=>{
 console.error('V1.3 init failed:',err);
 $('categoryButtons').innerHTML='<p class="muted">菜单加载失败，请刷新页面或检查文件上传是否完整。</p>';
 $('categoryComment').textContent='页面初始化失败。';
});
