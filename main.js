/* ===================================================
   Prompt Gallery — Main JavaScript
   XSS対策: textContentを使用、innerHTMLは直接代入しない
   =================================================== */

(function () {
  'use strict';

  // --- DOM要素 ---
  const galleryGrid = document.getElementById('galleryGrid');
  const filterBar = document.getElementById('filterBar');
  const filterInner = filterBar.querySelector('.filter-inner');
  const emptyMessage = document.getElementById('emptyMessage');
  const modalOverlay = document.getElementById('modalOverlay');
  const modalContent = document.getElementById('modalContent');
  const modalClose = document.getElementById('modalClose');
  const modalImage = document.getElementById('modalImage');
  const modalTitle = document.getElementById('modalTitle');
  const modalCategory = document.getElementById('modalCategory');
  const modalTool = document.getElementById('modalTool');
  const modalDate = document.getElementById('modalDate');
  const modalTags = document.getElementById('modalTags');
  const modalPrompt = document.getElementById('modalPrompt');
  const copyBtn = document.getElementById('copyBtn');

  let allPrompts = [];
  let activeCategory = 'all';

  // --- データ読み込み ---
  async function loadData() {
    try {
      const response = await fetch('data/prompts.json');
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      allPrompts = data.prompts || [];
      buildFilterButtons();
      renderCards(allPrompts);
    } catch (err) {
      console.error('データ読み込みエラー:', err);
      galleryGrid.textContent = '';
      const errorEl = document.createElement('p');
      errorEl.className = 'empty-message';
      errorEl.textContent = 'データの読み込みに失敗しました';
      errorEl.style.display = 'block';
      galleryGrid.appendChild(errorEl);
    }
  }

  // --- フィルターボタン生成 ---
  function buildFilterButtons() {
    // カテゴリ一覧を抽出（重複排除）
    const categories = [...new Set(allPrompts.map(p => p.category))];

    categories.forEach(cat => {
      const btn = document.createElement('button');
      btn.className = 'filter-tag';
      btn.dataset.category = cat;
      btn.textContent = cat;
      btn.addEventListener('click', () => handleFilter(cat, btn));
      filterInner.appendChild(btn);
    });
  }

  // --- フィルター処理 ---
  function handleFilter(category, clickedBtn) {
    activeCategory = category;

    // ボタンのactive状態を更新
    filterInner.querySelectorAll('.filter-tag').forEach(btn => {
      btn.classList.remove('active');
    });
    clickedBtn.classList.add('active');

    // フィルタリング
    const filtered = category === 'all'
      ? allPrompts
      : allPrompts.filter(p => p.category === category);

    renderCards(filtered);
  }

  // 「すべて」ボタンのクリックイベント
  const allBtn = filterInner.querySelector('[data-category="all"]');
  if (allBtn) {
    allBtn.addEventListener('click', () => handleFilter('all', allBtn));
  }

  // --- カード描画 ---
  function renderCards(prompts) {
    galleryGrid.textContent = '';

    if (prompts.length === 0) {
      emptyMessage.style.display = 'block';
      return;
    }

    emptyMessage.style.display = 'none';

    prompts.forEach((item, index) => {
      const card = document.createElement('div');
      card.className = 'gallery-card';
      card.style.animationDelay = `${index * 0.08}s`;
      card.addEventListener('click', () => openModal(item));

      // 画像
      const imgWrapper = document.createElement('div');
      imgWrapper.className = 'card-image-wrapper';
      const img = document.createElement('img');
      img.className = 'card-image';
      img.src = item.image;
      img.alt = item.title;
      img.loading = 'lazy';
      imgWrapper.appendChild(img);

      // カードボディ
      const body = document.createElement('div');
      body.className = 'card-body';

      const title = document.createElement('h3');
      title.className = 'card-title';
      title.textContent = item.title;

      const tagsDiv = document.createElement('div');
      tagsDiv.className = 'card-tags';
      item.tags.forEach(tag => {
        const badge = document.createElement('span');
        badge.className = 'card-tag-badge';
        badge.textContent = tag;
        tagsDiv.appendChild(badge);
      });

      body.appendChild(title);
      body.appendChild(tagsDiv);

      card.appendChild(imgWrapper);
      card.appendChild(body);

      galleryGrid.appendChild(card);
    });
  }

  // --- モーダル ---
  function openModal(item) {
    modalImage.src = item.image;
    modalImage.alt = item.title;
    modalTitle.textContent = item.title;
    modalCategory.textContent = item.category;
    modalTool.textContent = item.tool || '';
    modalDate.textContent = item.date || '';
    modalPrompt.textContent = item.prompt;

    // タグバッジ
    modalTags.textContent = '';
    item.tags.forEach(tag => {
      const badge = document.createElement('span');
      badge.className = 'modal-tag-badge';
      badge.textContent = tag;
      modalTags.appendChild(badge);
    });

    // コピーボタンをリセット
    resetCopyBtn();

    // モーダル表示
    modalOverlay.classList.add('visible');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    modalOverlay.classList.remove('visible');
    document.body.style.overflow = '';
  }

  // 閉じるボタン
  modalClose.addEventListener('click', closeModal);

  // オーバーレイクリックで閉じる
  modalOverlay.addEventListener('click', (e) => {
    if (e.target === modalOverlay) {
      closeModal();
    }
  });

  // ESCキーで閉じる
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modalOverlay.classList.contains('visible')) {
      closeModal();
    }
  });

  // --- コピー機能 ---
  copyBtn.addEventListener('click', async (e) => {
    e.stopPropagation();
    const text = modalPrompt.textContent;

    try {
      await navigator.clipboard.writeText(text);
      copyBtn.classList.add('copied');
      copyBtn.querySelector('.copy-icon').textContent = '✅';
      copyBtn.querySelector('.copy-text').textContent = 'コピーしました！';

      setTimeout(resetCopyBtn, 2000);
    } catch (err) {
      // fallback
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);

      copyBtn.classList.add('copied');
      copyBtn.querySelector('.copy-icon').textContent = '✅';
      copyBtn.querySelector('.copy-text').textContent = 'コピーしました！';

      setTimeout(resetCopyBtn, 2000);
    }
  });

  function resetCopyBtn() {
    copyBtn.classList.remove('copied');
    copyBtn.querySelector('.copy-icon').textContent = '📋';
    copyBtn.querySelector('.copy-text').textContent = 'コピー';
  }

  // --- 初期化 ---
  loadData();
})();
