(() => {
  const tracks = [
    [
      {label:"企业提出技能需求",detail:"门店经办人写清工作任务、培养方向和期望周期。",role:"企业端 · 定向培训",title:"门店新员工接待实训",sub:"示例场景 · 美业门店",fields:[["培养目标","能独立完成接待、需求询问与服务交接"],["培养周期","两周"],["需求标签","门店接待　服务沟通"]]},
      {label:"培训机构提交方案",detail:"课程负责人按培训方向找到需求，给出课程安排、教师与考核方式。",role:"机构端 · 响应方案",title:"把接待流程拆成三次练习",sub:"示例方案 · 情景实训",fields:[["课程安排","问候与引导、需求询问、交接演练"],["教学方式","教师示范，小组分角色练习"],["考核方式","完成一段完整的模拟接待"]]},
      {label:"双方确认合作安排",detail:"围绕同一条需求沟通，调整方案，并记录本轮合作进展。",role:"企业与机构 · 合作跟进",title:"确认第一堂实训的安排",sub:"示例沟通 · 门店接待项目",fields:[["企业反馈","希望加入预约变更时的接待练习"],["机构调整","第二次练习增加情景对话"],["本次记录","双方已核对课程内容，待排课"]]},
      {label:"教师组织班级教学",detail:"机构把约定内容落实到班级，教师在工作台查看课表、发放资料和布置练习。",image:"teacher",title:"教师工作台",detailView:"一次接待演练可以落到一节课、一次作业和一条反馈。教师在班级内完成日常记录。"}
    ],
    [
      {label:"发现课程与机构",detail:"按学习方向浏览课程、师资和课堂内容，先找到愿意深入了解的机构。",image:"discover",title:"从课堂内容认识机构",detailView:"学员可以从经验分享、课堂内容和课程方向进入机构主页，再决定是否咨询。"},
      {label:"咨询并核对报名",detail:"查看课程信息、师资和口碑，向机构咨询并核对报名内容。",image:"school",title:"在报名前多看一眼",detailView:"课程、机构介绍和咨询入口放在一起。进入报名流程后，双方核对约定内容。"},
      {label:"按课表参加学习",detail:"学员在自己的学习页查看班级、上课安排、资料和老师布置的作业。",image:"learning",title:"打开自己的学习页",detailView:"从同一门课进入课表和学习资料，学员能跟上教师安排，机构也能接续跟进。"},
      {label:"确认结课并评价",detail:"双方核对结课记录，学员评价本次学习，帮助下一位学员作出选择。",role:"学员端 · 结课评价",title:"为这一次学习留下反馈",sub:"示例记录 · 门店接待实训",fields:[["关联记录","已核对的报名与结课信息"],["评价内容","课堂练习是否覆盖实际接待场景"],["机构回应","可回复学员对本次课程的评价"]]}
    ]
  ];
  const trackButtons=[...document.querySelectorAll("[data-track]")],stepList=document.querySelector("#steps"),sample=document.querySelector("#sample");
  let track=0;
  function showStep(index){
    const data=tracks[track][index];
    [...stepList.children].forEach((button,i)=>button.setAttribute("aria-pressed",String(i===index)));
    if(data.image){
      sample.innerHTML='<div class="sample-screen"><div class="phone"><img alt=""></div><div class="screen-info"><small>小程序原型 · 示例界面</small><h3></h3><p></p></div></div>';
      const img=sample.querySelector("img");img.src=window.projectScreens[data.image];img.alt=data.title+"小程序界面";
      sample.querySelector("h3").textContent=data.title;sample.querySelector("p").textContent=data.detailView;
    }else{
      sample.innerHTML='<article class="sheet"><div class="sheet-top"><span></span><span>流程示例</span></div><h3></h3><p class="sheet-sub"></p><dl></dl></article>';
      sample.querySelector(".sheet-top span").textContent=data.role;
      sample.querySelector("h3").textContent=data.title;sample.querySelector("p").textContent=data.sub;
      const dl=sample.querySelector("dl");
      data.fields.forEach(([key,value])=>{const row=document.createElement("div"),dt=document.createElement("dt"),dd=document.createElement("dd");dt.textContent=key;dd.textContent=value;row.append(dt,dd);dl.append(row);});
    }
  }
  function setTrack(index){
    track=index;
    trackButtons.forEach((b,i)=>b.setAttribute("aria-pressed",String(i===index)));
    stepList.replaceChildren();
    tracks[index].forEach((step,i)=>{
      const btn=document.createElement("button");btn.className="step";
      btn.innerHTML='<span class="num"></span><span><b></b><small></small></span><i class="dot"></i>';
      btn.querySelector(".num").textContent=String(i+1).padStart(2,"0");btn.querySelector("b").textContent=step.label;btn.querySelector("small").textContent=step.detail;
      btn.addEventListener("click",()=>showStep(i));stepList.append(btn);
    });
    showStep(0);
  }
  trackButtons.forEach((b,i)=>b.addEventListener("click",()=>setTrack(i)));setTrack(0);
  const scenes=[...document.querySelectorAll(".scene")],nav=[...document.querySelectorAll(".mainnav a")];
  const navHeight=()=>document.querySelector(".topbar").offsetHeight;
  let current=0,scrollFrame=0;
  function setCurrent(index){
    current=Math.max(0,Math.min(scenes.length-1,index));
    scenes.forEach((s,i)=>s.classList.toggle("current",i===current));
    document.querySelector(".topbar").classList.toggle("over-dark",scenes[current].id === "vision");
    const group=["overview","overview","platform","platform","business","partners","partners"][current];
    nav.forEach(a=>{if(a.hash==="#"+group)a.setAttribute("aria-current","location");else a.removeAttribute("aria-current");});
  }
  function detectScroll(){
    scrollFrame=0;
    let index=0;const target=navHeight()+Math.min(160,innerHeight*.25);
    scenes.forEach((s,i)=>{if(s.getBoundingClientRect().top<=target)index=i;});
    if(innerHeight+scrollY>=document.documentElement.scrollHeight-3)index=scenes.length-1;
    setCurrent(index);
  }
  addEventListener("scroll",()=>{if(!scrollFrame)scrollFrame=requestAnimationFrame(detectScroll);},{passive:true});
  function hashFor(index){try{history.replaceState(null,"","#"+scenes[index].id);}catch{}}
  function go(index, instant=false){
    if(!scenes[index])return;
    setCurrent(index);
    hashFor(index);
    scenes[index].scrollIntoView({block:"start",behavior:instant || matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"});
  }
  document.addEventListener("recordfile",()=>go(scenes.indexOf(document.getElementById("market")),true));
  const overview = scenes[0];
  let wheelTotal = 0, wheelStamp = -Infinity, wheelTurned = false;
  window.addEventListener("wheel", event => {
    if (event.ctrlKey || event.shiftKey || event.deltaY <= 0 || Math.abs(event.deltaX) >= event.deltaY * .8 ||
        document.querySelector("dialog[open]")) return;
    const now = performance.now();
    if (now - wheelStamp > 210) { wheelTotal = 0; wheelTurned = false; }
    wheelStamp = now;
    if (!wheelTurned && (current !== 0 || !overview.contains(event.target))) return;
    event.preventDefault();
    if (wheelTurned) return;
    wheelTotal += event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1);
    if (wheelTotal >= 24) { wheelTurned = true; go(1); }
  }, {passive:false});
  let touchStart = null;
  overview.addEventListener("touchstart", event => {
    const point = event.touches[0];
    touchStart = current === 0 && event.touches.length === 1 ? {x:point.clientX, y:point.clientY} : null;
  }, {passive:true});
  overview.addEventListener("touchmove", event => {
    if (!touchStart || event.touches.length !== 1) { touchStart = null; return; }
    const point = event.touches[0], dx = Math.abs(point.clientX-touchStart.x), dy = touchStart.y-point.clientY;
    if (dx > 12 && dx > Math.abs(dy)) { touchStart = null; return; }
    if (dy < 5 || dy <= dx * 1.35) return;
    if (event.cancelable) event.preventDefault();
    if (dy >= 38) { touchStart = null; go(1); }
  }, {passive:false});
  document.addEventListener("keydown", event => {
    if (current !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey ||
        document.querySelector("dialog[open]") || event.target.closest("input,textarea,select,[contenteditable=true]")) return;
    if (event.key === " " && event.target.closest("a,button")) return;
    if (["ArrowDown","PageDown"," "].includes(event.key)) { event.preventDefault(); go(1); }
  });
  document.addEventListener("click",event=>{
    const link=event.target.closest('a[href^="#"]');if(!link)return;
    const index=scenes.findIndex(s=>"#"+s.id===link.hash);if(index<0)return;
    event.preventDefault();go(index);
  });

  const main = document.querySelector("main");
  const localControls = "#record-stage, input, textarea, select, [contenteditable=true]";
  let swipe = null;
  let draggedFrom = null;
  function beginSwipe(target, x, y) {
    if (target.closest(localControls)) return null;
    return {x, y, index: current, target};
  }
  function completeSwipe(x, y) {
    const start = swipe;
    swipe = null;
    if (!start || start.index !== current) return false;
    const dx = x - start.x, dy = y - start.y;
    if (Math.abs(dx) < Math.max(48, Math.abs(dy) * 1.45)) return false;
    const index = start.index - Math.sign(dx);
    if (!scenes[index]) return false;
    go(index);
    return true;
  }
  main.addEventListener("touchstart", event => {
    const point = event.touches[0];
    swipe = event.touches.length === 1 ? beginSwipe(event.target, point.clientX, point.clientY) : null;
  }, {passive:true});
  main.addEventListener("touchcancel", () => { swipe = null; }, {passive:true});
  main.addEventListener("touchend", event => {
    const point = event.changedTouches[0];
    if (point && !event.touches.length && completeSwipe(point.clientX, point.clientY)) event.preventDefault();
  }, {passive:false});

  main.addEventListener("pointerdown", event => {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    draggedFrom = null;
    swipe = beginSwipe(event.target, event.clientX, event.clientY);
  });
  window.addEventListener("pointerup", event => {
    if (event.pointerType !== "mouse" || !swipe) return;
    const target = swipe.target;
    if (completeSwipe(event.clientX, event.clientY)) draggedFrom = target;
  });
  main.addEventListener("pointercancel", event => { if (event.pointerType === "mouse") swipe = null; });
  window.addEventListener("blur", () => { swipe = null; draggedFrom = null; });
  main.addEventListener("dragstart", event => {
    if (swipe && event.target.closest(".gallery-card")) event.preventDefault();
  });
  main.addEventListener("click", event => {
    if (draggedFrom && event.detail && (event.target.contains(draggedFrom) || draggedFrom.contains(event.target))) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
    draggedFrom = null;
  }, true);

  // Keep the momentum events from one trackpad swipe on the same chapter.
  let wheelTime = -Infinity, wheelDistance = 0, wheelUsed = false, wheelStart = null;
  main.addEventListener("wheel", event => {
    if (event.ctrlKey || event.target.closest(localControls)) return;
    const now = performance.now();
    if (now - wheelTime > 190) {
      wheelDistance = 0;
      wheelUsed = false;
      wheelStart = beginSwipe(event.target, 0, 0);
    }
    wheelTime = now;
    if (!wheelStart) return;
    const horizontal = event.shiftKey || Math.abs(event.deltaX) > Math.abs(event.deltaY) * 1.4;
    if (!horizontal) return;
    const delta = event.deltaX || event.deltaY;
    event.preventDefault();
    if (wheelUsed) return;
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1;
    wheelDistance += delta * unit;
    if (Math.abs(wheelDistance) < 46) return;
    wheelUsed = true;
    go(wheelStart.index + Math.sign(wheelDistance));
  }, {passive:false});
  addEventListener("hashchange",()=>{const index=scenes.findIndex(s=>"#"+s.id===location.hash);if(index>=0)go(index);});
  if("IntersectionObserver" in window){
    const entrance=new IntersectionObserver(entries=>{
      entries.forEach(({isIntersecting,target})=>{if(isIntersecting){target.classList.add("visited");entrance.unobserve(target);}});
    },{threshold:.09});
    scenes.slice(1).forEach(scene=>entrance.observe(scene));
  }
  detectScroll();
})();
