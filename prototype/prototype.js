(() => {
  const copy = {
    zh: {
      plansOverline:'本週 · 社群', plansTitle:'一起去吧', plansSubtitle:'看見社群正在約什麼',
      circlesOverline:'找到你的圈子', circlesTitle:'一起做喜歡的事', circlesSubtitle:'小而固定的社群，比陌生的大型活動更容易開始',
      calendarOverline:'你的行程表', calendarTitle:'這週的共同計畫', calendarSubtitle:'只顯示你有權限看見的活動',
      profileOverline:'個人設定', profileTitle:'你決定誰看見', profileSubtitle:'行程和同行意願預設只對你可見',
      thisWeek:'這週的同行計畫', seeAll:'查看全部', circleCount:'位社群朋友最近活躍', groupLabel:'社群計畫', eventLabel:'外部活動連結',
      going:'人同行', interested:'人找同行', spots:'個名額', imIn:'我參加', joined:'已加入', save:'收藏', saved:'已收藏',
      notJoined:'加入社群', joinedCommunity:'已加入', members:'位成員', groupPlans:'個計畫', findCompany:'找同行', intentShared:'已表達意願',
      privateLine:'活動出席名單只在你同意後，對指定社群成員顯示。', privateDescription:'只有你確定分享的計畫，才會出現在社群行程表。',
      myCircles:'我的社群', saturday:'週六', sunday:'週日', monday:'週一', tuesday:'週二', wednesday:'週三', thursday:'週四', friday:'週五',
      joinedToast:'已更新同行意願（僅限原型）', leftToast:'已取消同行意願（僅限原型）', intentToast:'已表達想找同行（僅限原型）', intentRemovedToast:'已取消找同行（僅限原型）',
      savedToast:'已更新私人收藏（僅限原型）', communityToast:'社群狀態已更新（僅限原型）', createToast:'已建立示意計畫；沒有資料送出本機。',
      calendarNote:'你的私人日程不會同步或公開。', week:'週', agenda:'清單',
      mon:'週一', tue:'週二', wed:'週三', thu:'週四', fri:'週五', sat:'週六', sun:'週日'
    },
    en: {
      plansOverline:'THIS WEEK · YOUR CIRCLES', plansTitle:'Let’s go together', plansSubtitle:'See what your communities are planning',
      circlesOverline:'FIND YOUR CIRCLES', circlesTitle:'Do something you love', circlesSubtitle:'Small, recurring circles can feel easier than a big event with strangers',
      calendarOverline:'YOUR SOCIAL CALENDAR', calendarTitle:'Shared plans this week', calendarSubtitle:'Only plans you have permission to see',
      profileOverline:'YOUR SETTINGS', profileTitle:'You choose who sees', profileSubtitle:'Schedules and intent are private by default',
      thisWeek:'Plans to go together', seeAll:'See all', circleCount:'people in your circles active lately', groupLabel:'COMMUNITY PLAN', eventLabel:'FROM AN EVENT LINK',
      going:'going', interested:'looking', spots:'spots', imIn:'I’m in', joined:'You’re in', save:'Save', saved:'Saved',
      notJoined:'Join circle', joinedCommunity:'Joined', members:'members', groupPlans:'plans', findCompany:'Looking', intentShared:'Intent set',
      privateLine:'Attendee names are shared only with your consent and the selected circle.', privateDescription:'Only plans you explicitly share can appear in a community calendar.',
      myCircles:'My circles', saturday:'SAT', sunday:'SUN', monday:'MON', tuesday:'TUE', wednesday:'WED', thursday:'THU', friday:'FRI',
      joinedToast:'Intent updated (prototype only)', leftToast:'Intent removed (prototype only)', intentToast:'Looking-for-company intent set (prototype only)', intentRemovedToast:'Looking intent removed (prototype only)',
      savedToast:'Private save updated (prototype only)', communityToast:'Circle status updated (prototype only)', createToast:'Demo plan created; nothing left this browser.',
      calendarNote:'Your private schedule is not synced or shared.', week:'Week', agenda:'Agenda',
      mon:'MON', tue:'TUE', wed:'WED', thu:'THU', fri:'FRI', sat:'SAT', sun:'SUN'
    }
  };

  const circles = [
    { id:'slow', icon:'☼', theme:'', name:{zh:'慢慢週末 Slow Sundays',en:'Slow Sundays'}, description:{zh:'散步、看展與咖啡',en:'Walks, exhibitions & coffee'}, members:38, plans:3, joined:true },
    { id:'board', icon:'♟', theme:'blue', name:{zh:'下班桌遊局',en:'After-work board games'}, description:{zh:'新手友善 · 小桌開始',en:'Beginner friendly · small tables'}, members:24, plans:2, joined:false },
    { id:'walk', icon:'↗', theme:'rose', name:{zh:'城市輕走團',en:'Easy city walks'}, description:{zh:'每週一次 · 不趕路',en:'Weekly · no rush'}, members:57, plans:4, joined:false }
  ];
  const plans = [
    { id:'walk-coffee', kind:'community', day:{zh:'週六',en:'SAT'}, time:'3:00 PM', title:{zh:'慢慢走一段，再去喝咖啡',en:'A slow city walk + coffee'}, source:{zh:'週六 · 15:00 · 集合點待公開',en:'Saturday · 3:00 PM · meeting point shared later'}, circle:{zh:'慢慢週末 Slow Sundays',en:'Slow Sundays'}, attendees:5, interested:2, capacity:8, faces:['M','L','J'], joined:false, intent:'none', saved:false, art:'green' },
    { id:'gallery-night', kind:'event', day:{zh:'週日',en:'SUN'}, time:'11:00 AM', title:{zh:'城市裡的微型展覽',en:'Small exhibitions around town'}, source:{zh:'外部活動連結 · 票務回原網站',en:'External event link · ticketing stays with source'}, circle:{zh:'慢慢週末 Slow Sundays',en:'Slow Sundays'}, attendees:2, interested:1, capacity:6, faces:['A','S'], joined:false, intent:'none', saved:false, art:'warm' },
    { id:'board-game', kind:'community', day:{zh:'週三',en:'WED'}, time:'7:00 PM', title:{zh:'第一次桌遊也沒關係',en:'First-time board games welcome'}, source:{zh:'週三 · 19:00 · 公共場地',en:'Wednesday · 7:00 PM · public venue'}, circle:{zh:'下班桌遊局',en:'After-work board games'}, attendees:3, interested:2, capacity:6, faces:['K','N','T'], joined:false, intent:'none', saved:false, art:'blue' }
  ];

  const state = { language:'zh', screen:'plans', selectedDay:'all', calendarView:'week', toastTimer:null };
  const screenContent = document.getElementById('screenContent');
  const screenTitle = document.getElementById('screenTitle');
  const screenSubtitle = document.getElementById('screenSubtitle');
  const screenOverline = document.getElementById('screenOverline');
  const dialog = document.getElementById('createDialog');
  const languageButton = document.getElementById('languageToggle');
  const toast = document.getElementById('toast');
  const t = (key) => copy[state.language][key];

  function translateStatic() {
    document.documentElement.lang = state.language === 'en' ? 'en' : 'zh-Hant';
    document.querySelectorAll('[data-en][data-zh]').forEach((node) => { node.textContent = node.dataset[state.language]; });
    const titleInput = document.getElementById('planTitle');
    if (titleInput) titleInput.placeholder = state.language === 'en' ? 'Saturday gallery walk' : '週六去看展';
    languageButton.textContent = state.language === 'en' ? '繁中' : 'EN';
    languageButton.setAttribute('aria-label', state.language === 'en' ? 'Switch to Traditional Chinese' : '切換為繁體中文');
    document.getElementById('profileShortcut').setAttribute('aria-label', state.language === 'en' ? 'Profile' : '個人設定');
    document.getElementById('createPlanButton').setAttribute('aria-label', state.language === 'en' ? 'Create a plan' : '發起計畫');
    document.getElementById('closeDialog').setAttribute('aria-label', state.language === 'en' ? 'Close dialog' : '關閉視窗');
    try { localStorage.setItem('meetugo-language', state.language); } catch (_) { /* optional preference */ }
  }

  function create(tag, className, value) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (value !== undefined && value !== null) node.textContent = value;
    return node;
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add('show');
    window.clearTimeout(state.toastTimer);
    state.toastTimer = window.setTimeout(() => toast.classList.remove('show'), 2600);
  }

  function avatarStack(faces) {
    const stack = create('div', 'attendee-stack');
    faces.forEach((face) => stack.appendChild(create('span', 'mini-avatar', face)));
    return stack;
  }

  function makePlanCard(plan) {
    const card = create('article', `plan-card ${plan.art === 'warm' ? 'secondary-plan' : ''}`);
    const art = create('div', `plan-art ${plan.art}`);
    const kind = create('span', 'plan-category', plan.kind === 'event' ? t('eventLabel') : t('groupLabel'));
    const date = create('span', 'plan-date');
    date.append(create('b', '', plan.day[state.language]), create('small', '', plan.time));
    art.append(kind, date);
    if (plan.kind === 'event') art.appendChild(create('span', 'plan-ribbon', state.language === 'zh' ? '活動來源 ↗' : 'SOURCE ↗'));

    const body = create('div', 'plan-card-body');
    const titleRow = create('div', 'plan-title-row');
    const titleBox = create('div');
    titleBox.append(create('h3', 'plan-title', plan.title[state.language]), create('p', 'plan-source', plan.source[state.language]));
    const save = create('button', `save-button ${plan.saved ? 'is-saved' : ''}`, plan.saved ? '♥' : '♡');
    save.type = 'button';
    save.setAttribute('aria-label', plan.saved ? t('saved') : t('save'));
    save.setAttribute('aria-pressed', plan.saved ? 'true' : 'false');
    save.addEventListener('click', () => {
      plan.saved = !plan.saved;
      showToast(t('savedToast'));
      render();
    });
    titleRow.append(titleBox, save);

    const community = create('div', 'plan-community');
    const circleLabel = plan.visibilityLabel ? plan.visibilityLabel[state.language] : plan.circle[state.language];
    community.append(create('span', 'mini-dot'), create('span', '', circleLabel));
    const meta = create('div', 'plan-meta');
    const social = create('div', 'attendance-summary');
    social.appendChild(avatarStack(plan.faces));
    const counts = create('div', 'attendance-counts');
    counts.append(
      create('span', 'attendee-count', `${plan.attendees} ${t('going')}`),
      create('span', 'interested-count', `${plan.interested} ${t('interested')}`),
      create('span', 'spots-count', `${Math.max(0, plan.capacity - plan.attendees)} ${t('spots')}`)
    );
    social.appendChild(counts);

    const actions = create('div', 'plan-intents');
    const looking = create('button', `looking-button ${plan.intent === 'looking' ? 'is-looking' : ''}`, plan.intent === 'looking' ? t('intentShared') : t('findCompany'));
    looking.type = 'button';
    looking.setAttribute('aria-pressed', plan.intent === 'looking' ? 'true' : 'false');
    looking.setAttribute('aria-label', plan.intent === 'looking' ? t('intentShared') : t('findCompany'));
    looking.addEventListener('click', () => {
      const removing = plan.intent === 'looking';
      if (!removing && plan.joined) {
        plan.joined = false;
        plan.attendees = Math.max(0, plan.attendees - 1);
      }
      plan.intent = removing ? 'none' : 'looking';
      plan.interested = Math.max(0, plan.interested + (removing ? -1 : 1));
      showToast(removing ? t('intentRemovedToast') : t('intentToast'));
      render();
    });

    const going = create('button', `intent-button ${plan.joined ? 'is-joined' : ''}`, plan.joined ? t('joined') : t('imIn'));
    going.type = 'button';
    going.setAttribute('aria-pressed', plan.joined ? 'true' : 'false');
    going.addEventListener('click', () => {
      plan.joined = !plan.joined;
      plan.attendees = Math.max(0, plan.attendees + (plan.joined ? 1 : -1));
      if (plan.joined && plan.intent === 'looking') {
        plan.intent = 'none';
        plan.interested = Math.max(0, plan.interested - 1);
      } else if (!plan.joined) {
        plan.intent = 'none';
      }
      showToast(plan.joined ? t('joinedToast') : t('leftToast'));
      render();
    });
    if (plan.visibility !== 'private') actions.append(looking, going);
    meta.append(social, ...(plan.visibility === 'private' ? [] : [actions]));
    body.append(titleRow, community, meta);
    card.append(art, body);
    return card;
  }

  function renderPlans() {
    screenOverline.textContent = t('plansOverline');
    screenTitle.textContent = t('plansTitle');
    screenSubtitle.textContent = t('plansSubtitle');
    const summary = create('div', 'week-summary');
    const summaryText = create('div');
    summaryText.append(create('strong', '', t('myCircles')), create('small', '', `12 ${t('circleCount')}`));
    summary.append(summaryText, create('div', 'week-bubbles'));
    const bubbles = summary.querySelector('.week-bubbles');
    ['M','J','A','N'].forEach((face) => bubbles.appendChild(create('span', '', face)));
    const section = create('div', 'section-label');
    section.appendChild(create('strong', '', t('thisWeek')));
    const seeAll = create('button', '', t('seeAll'));
    seeAll.type = 'button';
    seeAll.addEventListener('click', () => setScreen('calendar'));
    section.appendChild(seeAll);
    screenContent.append(summary, section);
    plans.forEach((plan) => screenContent.appendChild(makePlanCard(plan)));
  }

  function makeCommunityCard(circle) {
    const card = create('article', 'community-card');
    const top = create('div', 'community-card-top');
    top.appendChild(create('div', `community-avatar ${circle.theme}`, circle.icon));
    const info = create('div');
    info.append(create('h3', '', circle.name[state.language]), create('p', '', circle.description[state.language]));
    const join = create('button', 'join-small', circle.joined ? t('joinedCommunity') : t('notJoined'));
    join.type = 'button';
    join.setAttribute('aria-pressed', circle.joined ? 'true' : 'false');
    join.addEventListener('click', () => {
      circle.joined = !circle.joined;
      showToast(t('communityToast'));
      render();
    });
    top.append(info, join);
    const stats = create('div', 'community-stats');
    stats.append(create('span', '', `${circle.members} ${t('members')}`), create('span', '', `${circle.plans} ${t('groupPlans')}`));
    card.append(top, stats);
    return card;
  }

  function renderCommunities() {
    screenOverline.textContent = t('circlesOverline');
    screenTitle.textContent = t('circlesTitle');
    screenSubtitle.textContent = t('circlesSubtitle');
    const section = create('div', 'section-label');
    section.appendChild(create('strong', '', t('myCircles')));
    screenContent.appendChild(section);
    circles.forEach((circle) => screenContent.appendChild(makeCommunityCard(circle)));
    const note = create('div', 'privacy-card');
    note.append(create('span', 'privacy-icon', '✳'), create('p', '', t('privateLine')));
    screenContent.appendChild(note);
  }

  function renderCalendar() {
    screenOverline.textContent = t('calendarOverline');
    screenTitle.textContent = t('calendarTitle');
    screenSubtitle.textContent = t('calendarSubtitle');
    const switcher = create('div', 'calendar-switch');
    ['week','agenda'].forEach((view) => {
      const button = create('button', state.calendarView === view ? 'active' : '', t(view));
      button.type = 'button';
      button.setAttribute('aria-pressed', state.calendarView === view ? 'true' : 'false');
      button.addEventListener('click', () => { state.calendarView = view; render(); });
      switcher.appendChild(button);
    });
    screenContent.appendChild(switcher);
    if (state.calendarView === 'week') {
      const days = create('div', 'week-grid');
      [['mon','14'],['tue','15'],['wed','16'],['thu','17'],['fri','18'],['sat','19'],['sun','20']].forEach(([day, number]) => {
        const selected = state.selectedDay === day;
        const button = create('button', `day-chip ${selected ? 'active' : ''}`);
        button.type = 'button';
        button.setAttribute('aria-pressed', selected ? 'true' : 'false');
        button.append(create('span', '', t(day)), create('b', '', number));
        button.addEventListener('click', () => { state.selectedDay = selected ? 'all' : day; render(); });
        days.appendChild(button);
      });
      screenContent.appendChild(days);
    }
    const entries = [
      { time:'11:00', title:{zh:'城市裡的微型展覽',en:'Small exhibitions around town'}, meta:{zh:'週日 20 · 慢慢週末',en:'Sun 20 · Slow Sundays'}, color:'blue', day:'sun' },
      { time:'15:00', title:{zh:'慢慢走一段，再去喝咖啡',en:'A slow city walk + coffee'}, meta:{zh:'週六 19 · 5 人同行',en:'Sat 19 · 5 going'}, color:'green', day:'sat' },
      { time:'19:00', title:{zh:'第一次桌遊也沒關係',en:'First-time board games welcome'}, meta:{zh:'週三 16 · 下班桌遊局',en:'Wed 16 · After-work board games'}, color:'', day:'wed' }
    ];
    entries.filter((entry) => state.selectedDay === 'all' || entry.day === state.selectedDay).forEach((entry) => {
      const row = create('div', `calendar-event ${entry.color}`);
      row.appendChild(create('span', 'calendar-time', entry.time));
      const detail = create('div');
      detail.append(create('h3', '', entry.title[state.language]), create('p', '', entry.meta[state.language]));
      row.appendChild(detail);
      screenContent.appendChild(row);
    });
    const note = create('div', 'privacy-card');
    note.append(create('span', 'privacy-icon', '◉'), create('p', '', t('calendarNote')));
    screenContent.appendChild(note);
  }

  function renderProfile() {
    screenOverline.textContent = t('profileOverline');
    screenTitle.textContent = t('profileTitle');
    screenSubtitle.textContent = t('profileSubtitle');
    const profile = create('div', 'profile-card');
    profile.append(create('div', 'large-avatar', 'M'), create('h3', '', 'Mei Lin'), create('p', '', state.language === 'zh' ? '慢慢週末 · 社群成員' : 'Slow Sundays · community member'));
    screenContent.appendChild(profile);
    [
      [state.language === 'zh' ? '私人收藏' : 'Private saves', state.language === 'zh' ? '只有我' : 'Only me'],
      [state.language === 'zh' ? '同行意願' : 'Going intent', state.language === 'zh' ? '分享前確認' : 'Ask before sharing'],
      [state.language === 'zh' ? '行程分享' : 'Calendar sharing', state.language === 'zh' ? '依社群設定' : 'Per circle']
    ].forEach(([label, value]) => {
      const row = create('div', 'privacy-setting');
      row.append(create('span', '', label), create('span', '', value));
      screenContent.appendChild(row);
    });
    screenContent.appendChild(create('div', 'profile-note', t('privateDescription')));
  }

  function render() {
    screenContent.replaceChildren();
    document.querySelectorAll('.tab-button').forEach((button) => {
      const active = button.dataset.screen === state.screen;
      button.classList.toggle('is-active', active);
      button.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    if (state.screen === 'plans') renderPlans();
    if (state.screen === 'communities') renderCommunities();
    if (state.screen === 'calendar') renderCalendar();
    if (state.screen === 'profile') renderProfile();
  }

  function setScreen(screen) { state.screen = screen; render(); }

  document.querySelectorAll('.tab-button').forEach((button) => button.addEventListener('click', () => setScreen(button.dataset.screen)));
  document.getElementById('profileShortcut').addEventListener('click', () => setScreen('profile'));
  document.getElementById('createPlanButton').addEventListener('click', () => {
    document.getElementById('planForm').reset();
    dialog.showModal();
    document.getElementById('planTitle').focus();
  });
  document.getElementById('closeDialog').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
  document.getElementById('planForm').addEventListener('submit', (event) => {
    event.preventDefault();
    const titleInput = document.getElementById('planTitle');
    if (!titleInput.value.trim()) { titleInput.focus(); return; }
    const when = document.getElementById('planWhen').value;
    const visibility = document.getElementById('planVisibility').value;
    const dayMap = { sat:{zh:'週六',en:'SAT'}, sun:{zh:'週日',en:'SUN'}, weekday:{zh:'平日',en:'WEEKDAY'} };
    const visibilityLabels = {
      circle:{zh:'慢慢週末 Slow Sundays',en:'Slow Sundays'},
      invite:{zh:'持連結者 · 示意',en:'Link-only · demo'},
      private:{zh:'只有你可見',en:'Only you'}
    };
    const title = { zh:titleInput.value.trim(), en:titleInput.value.trim() };
    plans.unshift({
      id:`created-${Date.now()}`, kind:'community', day:dayMap[when], time:when === 'sat' ? '3:00 PM' : (when === 'sun' ? '10:00 AM' : '7:00 PM'), title,
      source:{zh:'由你發起 · 示意計畫',en:'Member-started · demo plan'}, circle:{zh:'慢慢週末 Slow Sundays',en:'Slow Sundays'}, visibilityLabel:visibilityLabels[visibility], visibility,
      attendees:1, interested:0, capacity:Number(document.getElementById('planSize').value), faces:['M'], joined:true, intent:'going', saved:false, art:'green'
    });
    dialog.close();
    setScreen('plans');
    showToast(t('createToast'));
  });
  languageButton.addEventListener('click', () => {
    state.language = state.language === 'en' ? 'zh' : 'en';
    translateStatic();
    render();
  });

  try { state.language = localStorage.getItem('meetugo-language') === 'en' ? 'en' : 'zh'; } catch (_) { state.language = 'zh'; }
  translateStatic();
  render();
})();
