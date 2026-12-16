const DATA_URL='data/food_catalog.json', CONTENT_URL='data/v13_content.json';
let data=null, content=null, selectedMeal=null, selectedCategory=null, lastFood=null, kruegerMode=false;
const $=id=>document.getElementById(id);
const escapeHtml=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
async function init(){
  const [catalog,extra]=await Promise.all([fetch(DATA_URL).then(r=>r.json()),fetch(CONTENT_URL).then(r=>r.json())]);
  data=catalog;content=extra;renderMeals();renderCategories();bind();
}
function bind(){
  $('enterMenu').onclick=()=>{if(!selectedMeal||(!selectedCategory&&!kruegerMode))return;showResultPage();drawNext();};
  $('kruegerPick').onclick=()=>{if(!selectedMeal)return;kruegerMode=true;selectedCategory=null;renderCategories();showResultPage();drawNext();};
  $('redrawButton').onclick=drawNext;
  $('backButton').onclick=()=>{ $('resultPage').hidden=true;$('resultPage').classList.remove('active');$('selectionPage').hidden=false;$('selectionPage').classList.add('active');window.scrollTo({top:0,behavior:'smooth'});};
}
function renderMeals(){
  $('mealButtons').innerHTML=data.meals.map(m=>`<button class="choice ${selectedMeal===m.id?'active':''}" data-meal="${m.id}">${escapeHtml(m.name)}</button>`).join('');
  document.querySelectorAll('[data-meal]').forEach(b=>b.onclick=()=>{
    selectedMeal=b.dataset.meal;selectedCategory=null;kruegerMode=false;lastFood=null;
    renderMeals();renderCategories();updateCategoryComment();
  });
}
function availableCategories(){
  return data.categories.filter(c=>(c.meals||[]).includes(selectedMeal)&&(!c.character_only||c.character_only==='sebastian')&&data.foods.some(f=>f.category===c.id&&f.enabled));
}
function renderCategories(){
  if(!selectedMeal){$('categoryButtons').innerHTML='<p class="muted">请先选择用餐时间。</p>';return;}
  const cats=availableCategories();
  $('categoryButtons').innerHTML=cats.map(c=>`<button class="choice ${selectedCategory===c.id&&!kruegerMode?'active':''}" data-cat="${c.id}">${escapeHtml(c.name)}</button>`).join('');
  document.querySelectorAll('[data-cat]').forEach(b=>b.onclick=()=>{
    selectedCategory=b.dataset.cat;kruegerMode=false;lastFood=null;renderCategories();updateCategoryComment();
  });
  $('enterMenu').disabled=!selectedCategory&&!kruegerMode;
  $('kruegerPick').disabled=!cats.length;
}
function updateCategoryComment(){
  let entry=selectedCategory?content.category_comments[selectedCategory]:null;
  if(!entry){$('categoryComment').textContent=selectedMeal?'选好类别，或者把选择交给我。':'先选好用餐时间和类别。我再发表意见。';return;}
  $('categoryComment').innerHTML=`<span class="comment-en">“${escapeHtml(entry.english)}”</span><span class="comment-zh">${escapeHtml(entry.chinese)}</span>`;
}
function showResultPage(){
  $('selectionPage').hidden=true;$('selectionPage').classList.remove('active');
  $('resultPage').hidden=false;$('resultPage').classList.add('active');
  $('selectedMealLabel').textContent=data.meals.find(m=>m.id===selectedMeal)?.name||'';
  $('selectedCategoryLabel').textContent=kruegerMode?'Krueger 挑选':(data.categories.find(c=>c.id===selectedCategory)?.name||'');
  window.scrollTo({top:0,behavior:'smooth'});
}
function pool(catId){return data.foods.filter(f=>f.enabled&&f.category===catId);}
function drawNext(){
  let catId=selectedCategory;
  if(kruegerMode){
    const cats=availableCategories().filter(c=>pool(c.id).length);
    if(!cats.length)return;
    const possible=cats.filter(c=>!lastFood||c.id!==lastFood.category||pool(c.id).length>1);
    const chosen=(possible.length?possible:cats)[Math.floor(Math.random()*(possible.length?possible:cats).length)];
    catId=chosen.id;
  }
  let choices=pool(catId);if(!choices.length)return;
  if(choices.length>1&&lastFood)choices=choices.filter(f=>f.name!==lastFood.name);
  const food=choices[Math.floor(Math.random()*choices.length)];lastFood=food;
  const category=data.categories.find(c=>c.id===food.category);
  $('foodResult').textContent=food.name;$('foodCategory').textContent=category?.name||'';
  const image=$('foodImage');image.innerHTML='';
  if(food.image){
    const img=document.createElement('img');img.src=food.image;img.alt=food.name;img.onerror=()=>{image.innerHTML=placeholder();};image.appendChild(img);
  }else image.innerHTML=placeholder();
  $('selectedCategoryLabel').textContent=kruegerMode?'Krueger 挑选':(category?.name||'');
  $('dishComment').innerHTML=renderDishComment(food,category?.id);
}
function placeholder(){return '<div class="image-placeholder"><span>♜</span><small>THE CHEF\\'S SELECTION</small><em>菜品图片待补充</em></div>';}
function renderDishComment(food,catId){
  const key=food.comment_key, dish=key?content.dish_comments[key]:null;
  if(dish){
    const entry=dish.replacement||dish.original;
    return `<span class="comment-en">“${escapeHtml(entry.english)}”</span><span class="comment-zh">${escapeHtml(entry.chinese)}</span>`;
  }
  const category=content.category_comments[catId];
  if(category)return `<span class="comment-en">“${escapeHtml(category.english)}”</span><span class="comment-zh">${escapeHtml(category.chinese)}</span>`;
  return '<span class="comment-en">“Eat first. We can discuss the details later.”</span><span class="comment-zh">先吃饭。其他事情之后再讨论。</span>';
}
init().catch(err=>{console.error(err);document.querySelector('.shell').insertAdjacentHTML('beforeend','<p class="load-error">菜单加载失败，请确认上传了完整文件夹。</p>');});
