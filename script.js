const navItems = document.querySelectorAll('.nav-item');
const pages = document.querySelectorAll('.page');
const previewTitle = document.getElementById('preview-title');
const previewBody = document.getElementById('preview-body');
const previewTags = document.getElementById('preview-tags');
const previewPlatform = document.getElementById('preview-platform');
const titleInput = document.getElementById('post-title');
const bodyInput = document.getElementById('post-body');
const tagsInput = document.getElementById('post-tags');
const platformSelect = document.getElementById('post-platform');
const promptInput = document.getElementById('post-prompt');
const imageInput = document.getElementById('post-image');
const videoInput = document.getElementById('post-video');
const previewAttachments = document.getElementById('preview-attachments');
const generateAiButton = document.getElementById('generate-ai');
const updatePreviewButton = document.getElementById('update-preview');
const addScheduleButton = document.getElementById('add-schedule');
const scheduleList = document.getElementById('schedule-list');
const scheduleTitle = document.getElementById('schedule-title');
const scheduleDatetime = document.getElementById('schedule-datetime');
const comparePostASelect = document.getElementById('compare-post-a');
const comparePostBSelect = document.getElementById('compare-post-b');
const comparePostsButton = document.getElementById('compare-posts');
const compareResult = document.getElementById('compare-result');
let currentImageUrl = null;
let currentVideoUrl = null;

const samplePosts = [
  {
    id: 1,
    title: '佐渡の夏祭り開催',
    platform: 'Instagram',
    datetime: '2026-06-03 18:00',
    likes: 890,
    reach: 12400,
    saves: 78,
    clicks: 210,
    result: '再生 12.4k / いいね 890'
  },
  {
    id: 2,
    title: '雪国温泉宿の特集',
    platform: 'X',
    datetime: '2026-06-02 20:30',
    likes: 432,
    reach: 5200,
    saves: 22,
    clicks: 75,
    result: 'いいね 432 / リプ 53'
  },
  {
    id: 3,
    title: '柏崎の夕日の絶景紹介',
    platform: 'TikTok',
    datetime: '2026-06-01 12:00',
    likes: 580,
    reach: 8600,
    saves: 58,
    clicks: 120,
    result: '再生 45.1k / 保存 58'
  }
];

function switchPage(targetId) {
  pages.forEach((page) => {
    page.classList.toggle('hidden', page.id !== targetId);
  });
  navItems.forEach((item) => {
    item.classList.toggle('active', item.dataset.target === targetId);
  });
}

navItems.forEach((item) => {
  item.addEventListener('click', () => {
    switchPage(item.dataset.target);
  });
});

function updatePreview() {
  const title = titleInput.value.trim() || 'タイトルを入力してください';
  const body = bodyInput.value.trim() || 'ここに投稿本文が表示されます。';
  const tags = tagsInput.value.trim() || '#タグ #ここに #表示';
  const platform = platformSelect.value;

  previewTitle.textContent = title;
  previewBody.textContent = body;
  previewTags.textContent = tags;
  previewPlatform.textContent = `プラットフォーム：${platform}`;
  updateAttachmentPreview();
}

function updateAttachmentPreview() {
  previewAttachments.innerHTML = '';

  if (currentImageUrl) {
    const imageCard = document.createElement('div');
    imageCard.className = 'attachment-card image-card';
    imageCard.innerHTML = `<img src="${currentImageUrl}" alt="投稿画像プレビュー">`;
    previewAttachments.appendChild(imageCard);
  }

  if (currentVideoUrl) {
    const videoCard = document.createElement('div');
    videoCard.className = 'attachment-card video-card';
    videoCard.innerHTML = `
      <video controls>
        <source src="${currentVideoUrl}">
        このブラウザでは動画を再生できません。
      </video>
    `;
    previewAttachments.appendChild(videoCard);
  }
}

function clearAttachmentPreview() {
  if (currentImageUrl) {
    URL.revokeObjectURL(currentImageUrl);
    currentImageUrl = null;
  }
  if (currentVideoUrl) {
    URL.revokeObjectURL(currentVideoUrl);
    currentVideoUrl = null;
  }
  previewAttachments.innerHTML = '';
}

function renderCompareOptions() {
  comparePostASelect.innerHTML = samplePosts.map((post) => `<option value="${post.id}">${post.title} (${post.platform})</option>`).join('');
  comparePostBSelect.innerHTML = samplePosts.map((post) => `<option value="${post.id}">${post.title} (${post.platform})</option>`).join('');
}

function renderHistoryTable() {
  const historyList = document.getElementById('history-list');
  historyList.innerHTML = samplePosts.map((post) => `
    <tr>
      <td>${post.datetime}</td>
      <td>${post.title}</td>
      <td>${post.platform}</td>
      <td>${post.result}</td>
    </tr>
  `).join('');
}

function comparePosts() {
  const aId = Number(comparePostASelect.value);
  const bId = Number(comparePostBSelect.value);
  if (!aId || !bId || aId === bId) {
    compareResult.innerHTML = '<p>異なる2つの投稿を選択してください。</p>';
    return;
  }

  const postA = samplePosts.find((post) => post.id === aId);
  const postB = samplePosts.find((post) => post.id === bId);
  if (!postA || !postB) {
    compareResult.innerHTML = '<p>投稿の比較に失敗しました。</p>';
    return;
  }

  const metrics = [
    { key: 'likes', label: 'いいね' },
    { key: 'reach', label: 'リーチ' },
    { key: 'saves', label: '保存' },
    { key: 'clicks', label: 'クリック数' }
  ];

  const rows = metrics.map(({ key, label }) => {
    const aValue = postA[key];
    const bValue = postB[key];
    const diff = bValue - aValue;
    const arrow = diff > 0 ? '↑' : diff < 0 ? '↓' : '→';
    return `<tr><td>${label}</td><td>${aValue.toLocaleString()}</td><td>${bValue.toLocaleString()}</td><td>${arrow} ${Math.abs(diff).toLocaleString()}</td></tr>`;
  }).join('');

  const improvedCount = metrics.filter(({ key }) => postB[key] > postA[key]).length;
  const message = improvedCount > 0
    ? `投稿Bは投稿Aより${improvedCount}項目改善しています。` 
    : '投稿Bには投稿Aに対して改善が見られません。';

  compareResult.innerHTML = `
    <div class="compare-summary">
      <p>${message}</p>
      <table class="history-table compare-table">
        <thead>
          <tr><th>指標</th><th>投稿A</th><th>投稿B</th><th>差分</th></tr>
        </thead>
        <tbody>
          ${rows}
        </tbody>
      </table>
    </div>
  `;
}

function generatePostContent() {
  const prompt = promptInput.value.trim();
  const tags = tagsInput.value.trim();
  const platform = platformSelect.value;

  const baseTopic = prompt || tags || '新しいお知らせ';
  const title = createTitle(platform, baseTopic);
  const body = createCaption(platform, baseTopic, tags);

  titleInput.value = title;
  bodyInput.value = body;
  updatePreview();
}

function createTitle(platform, topic) {
  const cleanTopic = topic.replace(/#|\s{2,}/g, ' ').trim();
  const templates = {
    X: [`${cleanTopic} の最新情報！`, `${cleanTopic} を今すぐチェック`, `今週の ${cleanTopic} ニュース`],
    Instagram: [`${cleanTopic} の魅力をお届け`, `今すぐ見たい ${cleanTopic}`, `${cleanTopic} の新作公開`],
    TikTok: [`${cleanTopic} でバズる予感`, `${cleanTopic} が話題！`, `見逃せない ${cleanTopic}`],
    'YouTube Shorts': [`${cleanTopic} のショート動画`, `短時間でわかる ${cleanTopic}`, `${cleanTopic} の見どころ`]  
  };
  const options = templates[platform] || templates['X'];
  return options[Math.floor(Math.random() * options.length)];
}

function createCaption(platform, topic, tags) {
  const cleanTopic = topic.replace(/#|\s{2,}/g, ' ').trim();
  const tagLine = tags ? ` ${tags}` : '';
  const base = {
    X: `最新の${cleanTopic}情報を今すぐチェック！${tagLine}`,
    Instagram: `色鮮やかな${cleanTopic}を紹介します。${tagLine}`,
    TikTok: `短い動画で楽しむ${cleanTopic}！${tagLine}`,
    'YouTube Shorts': `ショートで分かる${cleanTopic}の魅力。${tagLine}`
  };
  return base[platform] || base['X'];
}

function addSchedule() {
  const title = scheduleTitle.value.trim();
  const datetime = scheduleDatetime.value;
  const platforms = Array.from(document.querySelectorAll('#schedule .checkbox-row input:checked')).map((input) => input.value);

  if (!title || !datetime || platforms.length === 0) {
    alert('タイトル・日時・プラットフォームをすべて入力してください。');
    return;
  }

  const newRow = document.createElement('tr');
  newRow.innerHTML = `
    <td>${title}</td>
    <td>${new Date(datetime).toLocaleString('ja-JP')}</td>
    <td>${platforms.join(', ')}</td>
    <td>予約済み</td>
  `;

  const emptyRow = scheduleList.querySelector('.empty');
  if (emptyRow) {
    scheduleList.innerHTML = '';
  }
  scheduleList.appendChild(newRow);
  scheduleTitle.value = '';
  scheduleDatetime.value = '';
  document.querySelectorAll('#schedule .checkbox-row input').forEach((input) => {
    input.checked = input.value === 'X' || input.value === 'Instagram';
  });
}

generateAiButton.addEventListener('click', generatePostContent);
updatePreviewButton.addEventListener('click', updatePreview);
addScheduleButton.addEventListener('click', addSchedule);
comparePostsButton.addEventListener('click', comparePosts);

imageInput.addEventListener('change', () => {
  if (imageInput.files && imageInput.files[0]) {
    if (currentImageUrl) {
      URL.revokeObjectURL(currentImageUrl);
    }
    currentImageUrl = URL.createObjectURL(imageInput.files[0]);
  } else {
    currentImageUrl = null;
  }
  updateAttachmentPreview();
});

videoInput.addEventListener('change', () => {
  if (videoInput.files && videoInput.files[0]) {
    if (currentVideoUrl) {
      URL.revokeObjectURL(currentVideoUrl);
    }
    currentVideoUrl = URL.createObjectURL(videoInput.files[0]);
  } else {
    currentVideoUrl = null;
  }
  updateAttachmentPreview();
});

// 初期表示
renderCompareOptions();
renderHistoryTable();
updatePreview();
switchPage('home');
