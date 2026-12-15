const DATA_URL='data/food_catalog.json';
let data=null, comments=null, selectedMeal=null, selectedCategory=null, lastFood=null, currentCharacter='sebastian';
const $=id=>document.getElementById(id);

async function init(){
 const [catalog,registry,profile,commentData]=await Promise.all([
  fetch(DATA_URL).then(r=>r.json()),
  fetch('characters/registry.json').then(r=>r.json()),
  fetch('characters/sebastian/profile.json').then(r=>r.json()),
  fetch('characters/sebastian/comments.json').then(r=>r.json())
 ]);
 data=catalog; comments=commentData;
 $('characterName').textContent=profile.full_name;
 renderMeals(); renderCategories();
}
function renderMeals(){
 $('mealButtons').innerHTML=data.meals.map(m=>`<button class="choice ${selectedMeal===m.id?'active':''}" data-meal="${m.id}">${m.name}</button>`).join('');
 document.querySelectorAll('[data-meal]').forEach(b=>b.onclick=()=>{
  selectedMeal=b.dataset.meal;selectedCategory=null;lastFood=null;
  renderMeals();renderCategories();resetResult();
 });
}
function availableCategories(){
 return data.categories.filter(c=>c.meals.includes(selectedMeal)&&(!c.character_only||c.character_only===currentCharacter)&&data.foods.some(f=>f.category===c.id&&f.enabled));
}
function renderCategories(){
 const wrap=$('categoryButtons');
 if(!selectedMeal){wrap.innerHTML='<p class="muted">请先选择用餐时间。</p>';$('kruegerPick').disabled=true;return;}
 const cats=availableCategories();
 wrap.innerHTML=cats.length?cats.map(c=>`<button class="choice ${selectedCategory===c.id?'active':''}" data-cat="${c.id}">${c.name}</button>`).join(''):'<p class="muted">这个餐次暂时没有可抽取的类别。</p>';
 document.querySelectorAll('[data-cat]').forEach(b=>b.onclick=()=>{
  selectedCategory=b.dataset.cat;lastFood=null;renderCategories();
  $('drawButton').disabled=false;$('redrawButton').disabled=true;$('kruegerPick').disabled=false;
  $('resultCategory').textContent='已选类别：'+data.categories.find(c=>c.id===selectedCategory).name;
 });
 $('kruegerPick').disabled=!cats.length;
}
function pool(catId){return data.foods.filter(f=>f.enabled&&f.category===catId);}
function showComment(categoryId){
 const entries=(comments?.categories?.[categoryId]||[]);
 if(!entries.length){$('commentText').textContent='No comment available. 暂无该类别评论。';return;}
 const entry=entries[Math.floor(Math.random()*entries.length)];
 $('commentText').innerHTML=`<span class="comment-en">${escapeHtml(entry.english)}</span><span class="comment-zh">${escapeHtml(entry.chinese)}</span><small class="comment-type">${escapeHtml(entry.type)}</small>`;
}
function escapeHtml(value){return String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function draw(catId){
 const choices=pool(catId);if(!choices.length)return;
 let candidates=choices;
 if(choices.length>1&&lastFood)candidates=choices.filter(x=>x.name!==lastFood.name);
 const picked=candidates[Math.floor(Math.random()*candidates.length)];
 lastFood=picked;
 const cat=data.categories.find(c=>c.id===catId);
 $('foodResult').classList.remove('pop-in');void $('foodResult').offsetWidth;$('foodResult').classList.add('pop-in');
 $('foodResult').textContent=picked.name;$('resultCategory').textContent=cat.name;
 $('drawButton').disabled=false;$('redrawButton').disabled=false;
 showComment(catId);
}
$('kruegerPick').onclick=()=>{
 const cats=availableCategories().filter(c=>pool(c.id).length);
 if(!cats.length)return;
 const cat=cats[Math.floor(Math.random()*cats.length)];
 selectedCategory=cat.id;renderCategories();draw(cat.id);
};
$('drawButton').onclick=()=>{if(selectedCategory)draw(selectedCategory);};
$('redrawButton').onclick=()=>{if(selectedCategory)draw(selectedCategory);};
function resetResult(){
 $('foodResult').textContent='等待抽取';$('resultCategory').textContent='选择餐次与类别后开始';
 $('drawButton').disabled=true;$('redrawButton').disabled=true;
 $('commentText').textContent='选择食物后，Krueger 才会发表意见。';
 $('kruegerPick').disabled=!selectedMeal;
}
init().catch(err=>{console.error(err);$('foodResult').textContent='菜单加载失败，请检查文件是否完整上传。';});
