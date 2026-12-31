
(function(){
  "use strict";

  /* 移动端导航折叠 */
  var navToggle=document.getElementById('navToggle');
  var navLinks=document.getElementById('navLinks');
  if(navToggle&&navLinks){
    navToggle.addEventListener('click',function(){
      var expanded=navToggle.getAttribute('aria-expanded')==='true';
      navToggle.setAttribute('aria-expanded',String(!expanded));
      navLinks.classList.toggle('open',!expanded);
    });
    navLinks.addEventListener('click',function(e){
      if(e.target.tagName==='A'&&window.innerWidth<860){
        navLinks.classList.remove('open');
        navToggle.setAttribute('aria-expanded','false');
      }
    });
  }

  /* Toast */
  var toast=document.getElementById('toast');
  var toastTimer=null;
  function showToast(msg){
    if(!toast)return;
    toast.textContent=msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer=setTimeout(function(){toast.classList.remove('show');},2200);
  }

  /* 弹窗 */
  var modal=document.getElementById('modal');
  var modalTitle=document.getElementById('modalTitle');
  var modalText=document.getElementById('modalText');
  function openModal(title,text){
    if(!modal)return;
    modalTitle.textContent=title;
    modalText.textContent=text;
    modal.classList.add('open');
    document.getElementById('modalClose').focus();
  }
  function closeModal(){
    if(modal)modal.classList.remove('open');
  }
  if(modal){
    document.getElementById('modalClose').addEventListener('click',closeModal);
    document.getElementById('modalOk').addEventListener('click',closeModal);
    modal.addEventListener('click',function(e){if(e.target===modal)closeModal();});
    document.addEventListener('keydown',function(e){
      if(e.key==='Escape'&&modal.classList.contains('open'))closeModal();
    });
  }

  /* 片单数据与筛选 */
  var grid=document.getElementById('filmGrid');
  var cards=Array.prototype.slice.call(grid.querySelectorAll('.film-card'));
  var searchInput=document.getElementById('searchInput');
  var searchForm=document.getElementById('searchForm');
  var tagRow=document.getElementById('tagRow');
  var filterNote=document.getElementById('filterNote');
  var emptyEl=null;
  var activeTag='全部';

  function applyFilter(){
    var kw=(searchInput.value||'').trim().toLowerCase();
    var shown=0;
    cards.forEach(function(card){
      var title=(card.getAttribute('data-title')||'').toLowerCase();
      var tags=(card.getAttribute('data-tags')||'').toLowerCase();
      var text=title+' '+tags;
      var matchKw=!kw||text.indexOf(kw)>-1;
      var matchTag=activeTag==='全部'||tags.indexOf(activeTag.toLowerCase())>-1;
      var ok=matchKw&&matchTag;
      card.style.display=ok?'':'none';
      if(ok)shown++;
    });
    if(emptyEl){emptyEl.parentNode&&emptyEl.parentNode.removeChild(emptyEl);emptyEl=null;}
    if(shown===0){
      emptyEl=document.createElement('div');
      emptyEl.className='empty';
      emptyEl.textContent='没有匹配的片目，试试更换关键词或点击“全部”重置筛选。';
      grid.appendChild(emptyEl);
    }
    if(filterNote){
      filterNote.textContent='共 '+shown+' 部片目'+(kw?' · 关键词“'+searchInput.value.trim()+'”':'');
    }
  }

  if(searchForm){
    searchForm.addEventListener('submit',function(e){
      e.preventDefault();
      applyFilter();
      if(filterNote)showToast(filterNote.textContent);
    });
  }
  if(searchInput){
    searchInput.addEventListener('input',applyFilter);
  }
  if(tagRow){
    tagRow.addEventListener('click',function(e){
      var btn=e.target.closest('.tag');
      if(!btn)return;
      Array.prototype.forEach.call(tagRow.querySelectorAll('.tag'),function(b){
        b.setAttribute('aria-pressed',b===btn?'true':'false');
      });
      activeTag=btn.getAttribute('data-tag')||'全部';
      applyFilter();
    });
  }

  /* 在架片单数量动画 */
  var statCount=document.getElementById('statCount');
  if(statCount){
    var target=cards.length;
    var cur=0;
    var timer=setInterval(function(){
      cur++;
      statCount.textContent=cur;
      if(cur>=target)clearInterval(timer);
    },90);
  }

  /* 点赞 */
  grid.addEventListener('click',function(e){
    var likeBtn=e.target.closest('.like-btn');
    if(likeBtn){
      var liked=likeBtn.classList.toggle('liked');
      var num=likeBtn.querySelector('.like-num');
      var base=parseInt(num.textContent,10);
      num.textContent=liked?base+1:base-1;
      showToast(liked?'已记录你的喜好':'已取消赞');
      return;
    }
    var saveBtn=e.target.closest('.save-btn');
    if(saveBtn){
      var pressed=saveBtn.getAttribute('aria-pressed')==='true';
      saveBtn.setAttribute('aria-pressed',String(!pressed));
      saveBtn.classList.toggle('saved',!pressed);
      saveBtn.textContent=pressed?'想看':'已想看';
      showToast(pressed?'已从想看中移除':'已加入想看列表');
      return;
    }
    var copyBtn=e.target.closest('.copy-btn');
    if(copyBtn){
      var t=copyBtn.getAttribute('data-title')||'片目';
      var url=location.href.split('#')[0]+'#films';
      var msg='已复制《'+t+'》的片单链接';
      if(navigator.clipboard&&navigator.clipboard.writeText){
        navigator.clipboard.writeText(url).then(function(){showToast(msg);},function(){
          openModal('片单链接','《'+t+'》的片单地址：'+url+'。你可以复制后分享给朋友。');
        });
      }else{
        openModal('片单链接','《'+t+'》的片单地址：'+url+'。你可以复制后分享给朋友。');
      }
    }
  });

  /* FAQ 折叠 */
  var faqList=document.querySelector('.faq-list');
  if(faqList){
    faqList.addEventListener('click',function(e){
      var btn=e.target.closest('.faq-q');
      if(!btn)return;
      var item=btn.closest('.faq-item');
      var open=item.classList.toggle('open');
      btn.setAttribute('aria-expanded',String(open));
    });
  }

  /* 回到顶部 */
  var toTop=document.getElementById('toTop');
  if(toTop){
    window.addEventListener('scroll',function(){
      if(window.scrollY>420){toTop.classList.add('show');}
      else{toTop.classList.remove('show');}
    },{passive:true});
    toTop.addEventListener('click',function(){
      window.scrollTo({top:0,behavior:'smooth'});
    });
  }

  /* 初始筛选与键盘可访问性 */
  applyFilter();
})();
