
(function(){
  "use strict";

  /* 1. 移动端导航折叠 */
  var navToggle = document.getElementById('navToggle');
  var siteNav = document.getElementById('siteNav');
  navToggle.addEventListener('click', function(){
    var open = siteNav.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    navToggle.textContent = open ? '✕' : '☰';
  });
  siteNav.addEventListener('click', function(e){
    if(e.target.tagName === 'A' && window.innerWidth < 1024){
      siteNav.classList.remove('open');
      navToggle.setAttribute('aria-expanded','false');
      navToggle.textContent = '☰';
    }
  });

  /* 2. 标签筛选 + 搜索过滤 */
  var grid = document.getElementById('routeGrid');
  var cards = Array.prototype.slice.call(grid.querySelectorAll('.card'));
  var chips = Array.prototype.slice.call(document.querySelectorAll('.chip'));
  var searchInput = document.getElementById('routeSearch');
  var resetBtn = document.getElementById('searchReset');
  var emptyTip = document.getElementById('emptyTip');
  var currentTag = '全部';

  function applyFilter(){
    var q = (searchInput.value || '').trim().toLowerCase();
    var visible = 0;
    cards.forEach(function(card){
      var tags = (card.getAttribute('data-tags') || '').toLowerCase();
      var text = (card.textContent || '').toLowerCase();
      var tagOK = (currentTag === '全部') || tags.indexOf(currentTag.toLowerCase()) !== -1;
      var searchOK = !q || tags.indexOf(q) !== -1 || text.indexOf(q) !== -1;
      var show = tagOK && searchOK;
      card.style.display = show ? '' : 'none';
      if(show) visible++;
    });
    emptyTip.classList.toggle('show', visible === 0);
  }

  chips.forEach(function(chip){
    chip.addEventListener('click', function(){
      chips.forEach(function(c){ c.setAttribute('aria-pressed','false'); });
      chip.setAttribute('aria-pressed','true');
      currentTag = chip.getAttribute('data-tag') || '全部';
      applyFilter();
    });
  });

  searchInput.addEventListener('input', applyFilter);
  resetBtn.addEventListener('click', function(){
    searchInput.value = '';
    currentTag = '全部';
    chips.forEach(function(c){
      c.setAttribute('aria-pressed', c.getAttribute('data-tag') === '全部' ? 'true' : 'false');
    });
    applyFilter();
  });

  /* 3. FAQ 展开折叠 */
  var faqItems = Array.prototype.slice.call(document.querySelectorAll('.faq-item'));
  faqItems.forEach(function(item){
    var btn = item.querySelector('.faq-q');
    btn.addEventListener('click', function(){
      var isOpen = item.classList.toggle('open');
      btn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      btn.querySelector('.sign').textContent = isOpen ? '+' : '+';
    });
  });

  /* 4. 点赞数字变化 */
  var likeBtn = document.getElementById('likeBtn');
  var likeCount = document.getElementById('likeCount');
  var liked = false;
  likeBtn.addEventListener('click', function(){
    liked = !liked;
    var n = parseInt(likeCount.textContent, 10) || 0;
    likeCount.textContent = liked ? n + 1 : n - 1;
    likeBtn.classList.toggle('active', liked);
    likeBtn.setAttribute('aria-pressed', liked ? 'true' : 'false');
  });

  /* 5. 收藏状态切换 */
  var favBtn = document.getElementById('favBtn');
  var favLabel = document.getElementById('favLabel');
  var faved = false;
  favBtn.addEventListener('click', function(){
    faved = !faved;
    favBtn.classList.toggle('active', faved);
    favLabel.textContent = faved ? '已收藏' : '收藏本页';
    favBtn.setAttribute('aria-pressed', faved ? 'true' : 'false');
    showToast(faved ? '已加入收藏，下次可快速找回本页' : '已取消收藏');
  });

  /* 6. 复制链接 + Toast */
  var toast = document.getElementById('toast');
  var toastTimer = null;
  function showToast(msg){
    toast.textContent = msg;
    toast.classList.add('show');
    if(toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function(){
      toast.classList.remove('show');
    }, 2400);
  }

  var copyBtn = document.getElementById('copyBtn');
  copyBtn.addEventListener('click', function(){
    var url = window.location.href;
    if(navigator.clipboard && navigator.clipboard.writeText){
      navigator.clipboard.writeText(url).then(function(){
        showToast('链接已复制，可分享给朋友');
      }).catch(function(){
        fallbackCopy(url);
      });
    } else {
      fallbackCopy(url);
    }
  });
  function fallbackCopy(text){
    try{
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly','');
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      showToast('链接已复制，可分享给朋友');
    }catch(err){
      showToast('复制失败，请手动复制地址栏链接');
    }
  }

  /* 7. 分享提示 */
  var shareBtn = document.getElementById('shareBtn');
  shareBtn.addEventListener('click', function(){
    var url = window.location.href;
    if(navigator.share){
      navigator.share({title: '灯草种尚电影在线观看完整版', url: url}).catch(function(){
        showToast('已取消分享，可改用复制链接');
      });
    } else {
      showToast('已生成分享提示，请复制地址栏链接发送给朋友');
    }
  });

  /* 8. 使用说明弹窗 */
  var infoBtn = document.getElementById('infoBtn');
  var modal = document.getElementById('infoModal');
  var modalClose = document.getElementById('modalClose');
  function openModal(){
    modal.classList.add('open');
    modalClose.focus();
  }
  function closeModal(){
    modal.classList.remove('open');
    infoBtn.focus();
  }
  infoBtn.addEventListener('click', openModal);
  modalClose.addEventListener('click', closeModal);
  modal.addEventListener('click', function(e){
    if(e.target === modal) closeModal();
  });
  document.addEventListener('keydown', function(e){
    if(e.key === 'Escape' && modal.classList.contains('open')) closeModal();
  });

  /* 9. 回到顶部 */
  var toTop = document.getElementById('toTop');
  var ticking = false;
  function onScroll(){
    if(ticking) return;
    ticking = true;
    window.requestAnimationFrame(function(){
      toTop.classList.toggle('show', window.scrollY > 420);
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, {passive:true});
  onScroll();
  toTop.addEventListener('click', function(){
    window.scrollTo({top:0, behavior:'smooth'});
  });
})();
