// =========================================================
// 설정값 (README에도 명시할 것)
// =========================================================
const NAV_SCROLL_THRESHOLD = 60;        // 이 값 이상 스크롤하면 네비 배경이 바뀐다 (px)
const SCROLL_TOP_THRESHOLD = 300;       // 이 값 이상 스크롤하면 스크롤 탑 버튼이 나타난다 (px)
const REVEAL_THRESHOLD = 0.2;           // 요소가 20% 보이면 나타나는 애니메이션 시작 (Intersection Observer)
const THEME_STORAGE_KEY = 'theme';      // localStorage에 저장할 때 쓰는 이름
const TYPING_SPEED_MS = 90;             // Hero 문구가 한 글자씩 나타나는 간격 (ms)

// =========================================================
// DOM 요소 선택 (querySelector / querySelectorAll)
// =========================================================
const header = document.querySelector('#header');
const hamburger = document.querySelector('#hamburger');
const navMenu = document.querySelector('#nav-menu');
const navLinks = document.querySelectorAll('.nav__link');
const scrollTopBtn = document.querySelector('#scroll-top');
const themeToggle = document.querySelector('#theme-toggle');

// =========================================================
// 테마 초기값: 저장된 값 → (없으면) 시스템 설정 → (없으면) 라이트
// =========================================================
const getInitialTheme = () => {
  const saved = localStorage.getItem(THEME_STORAGE_KEY);
  if (saved === 'light' || saved === 'dark') return saved;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
};

// =========================================================
// 상태 (State): 화면이 "지금 어떤 모습이어야 하는지"를 값으로만 기록한다
// =========================================================
const state = {
  theme: getInitialTheme(),   // 'light' | 'dark'
  isMenuOpen: false,      // 모바일 메뉴가 열려 있는가
  isScrolled: false,      // 네비 배경을 바꿀 만큼 스크롤했는가
  showScrollTop: false,   // 스크롤 탑 버튼을 보여줄까
};

// =========================================================
// 렌더링 (Render): 상태 → 화면. DOM을 건드리는 코드는 여기에만 모은다
// =========================================================
const render = () => {
  // 테마: <html data-theme="dark"> 속성만 바꾸면 CSS 변수가 통째로 교체된다
  document.documentElement.dataset.theme = state.theme;
  const isDark = state.theme === 'dark';
  themeToggle.textContent = isDark ? '☀️' : '🌙';
  themeToggle.setAttribute('aria-label', isDark ? '라이트 모드로 전환' : '다크 모드로 전환');

  navMenu.classList.toggle('active', state.isMenuOpen);
  hamburger.classList.toggle('active', state.isMenuOpen);
  hamburger.setAttribute('aria-expanded', String(state.isMenuOpen));
  hamburger.setAttribute('aria-label', state.isMenuOpen ? '메뉴 닫기' : '메뉴 열기');

  header.classList.toggle('scrolled', state.isScrolled);
  scrollTopBtn.hidden = !state.showScrollTop;
};

// 상태를 바꾸는 유일한 통로: 값을 갱신하고 → 다시 그린다
// "바꿀 값만" 객체로 받아서 기존 state에 덮어쓴다 (Object.assign)
const setState = (changes) => {
  Object.assign(state, changes);
  render();
};

// =========================================================
// 이벤트 → 상태 변경 (각 핸들러는 setState만 호출한다)
// =========================================================

// 1) 햄버거 메뉴 토글
hamburger.addEventListener('click', () => {
  setState({ isMenuOpen: !state.isMenuOpen });
});

// 다크 모드 토글: 클릭 → theme 상태 변경 → render가 화면 반영, 그리고 저장
themeToggle.addEventListener('click', () => {
  const nextTheme = state.theme === 'dark' ? 'light' : 'dark';
  localStorage.setItem(THEME_STORAGE_KEY, nextTheme);   // 새로고침해도 유지되도록 저장
  setState({ theme: nextTheme });
});

// 2) 부드러운 스크롤: 메뉴 링크를 누르면 해당 섹션으로 이동하고 메뉴를 닫는다
navLinks.forEach((link) => {
  link.addEventListener('click', (event) => {
    event.preventDefault();                                  // 기본 점프 이동을 막고
    const target = document.querySelector(link.getAttribute('href'));
    target?.scrollIntoView({ behavior: 'smooth' });          // 부드럽게 이동
    setState({ isMenuOpen: false });
  });
});

// 로고(#hero)와 Hero의 버튼들도 같은 방식으로 처리
document.querySelectorAll('a[href^="#"]:not(.nav__link)').forEach((link) => {
  const hash = link.getAttribute('href');
  if (hash === '#') return;                                  // 주소가 없는 빈 링크(#)는 제외
  link.addEventListener('click', (event) => {
    event.preventDefault();
    document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' });
    setState({ isMenuOpen: false });
  });
});

// 3) + 4) 스크롤 위치에 따라 상태 갱신 (네비 스타일 / 스크롤 탑 버튼)
const handleScroll = () => {
  const { scrollY } = window;                                // 구조분해 할당
  setState({
    isScrolled: scrollY >= NAV_SCROLL_THRESHOLD,
    showScrollTop: scrollY >= SCROLL_TOP_THRESHOLD,
  });
};
window.addEventListener('scroll', handleScroll, { passive: true });

// 스크롤 탑 버튼 클릭 → 맨 위로
scrollTopBtn.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

// 화면 크기가 데스크톱으로 커지면 열려 있던 모바일 메뉴 상태를 초기화
window.addEventListener('resize', () => {
  if (window.innerWidth >= 768 && state.isMenuOpen) {
    setState({ isMenuOpen: false });
  }
});

// =========================================================
// 스크롤 애니메이션 (Intersection Observer)
// "요소가 화면에 들어왔는가?"를 브라우저가 알려주는 API. scroll 이벤트를 직접 계산하는 것보다 효율적
// =========================================================
const revealObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach(({ isIntersecting, target }) => {      // 구조분해 할당
    if (!isIntersecting) return;
    target.classList.add('visible');
    observer.unobserve(target);                          // 한 번 나타나면 더 이상 관찰하지 않음
  });
}, { threshold: REVEAL_THRESHOLD });

// 나중에 JS로 만든 요소(프로젝트 카드)에도 쓸 수 있게 함수로 분리
const observeReveal = (elements) => {
  elements.forEach((el) => {
    el.classList.add('reveal');
    revealObserver.observe(el);
  });
};
observeReveal(document.querySelectorAll('.section__title, .about__photo, .about__text, .skill-card, .form'));

// =========================================================
// 타이핑 효과 (보너스): 글자 수 상태(visibleCount) → 화면에 그만큼만 표시
// HTML에는 문구 전체가 들어 있으므로 JS가 꺼져 있어도 읽힌다
// =========================================================
const typingTarget = document.querySelector('#hero-typing');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

if (typingTarget && !prefersReducedMotion) {
  const fullText = typingTarget.textContent.trim();
  const typingState = { visibleCount: 0 };

  typingTarget.setAttribute('aria-label', fullText);       // 스크린 리더는 타이핑 중에도 전체 문구를 읽는다
  typingTarget.classList.add('typing');                    // 깜박이는 커서 표시

  const renderTyping = () => {
    typingTarget.textContent = fullText.slice(0, typingState.visibleCount);
  };

  const typeNext = () => {
    typingState.visibleCount += 1;                         // 이벤트(타이머) → 상태 변경
    renderTyping();                                        // 상태 → 화면 갱신
    if (typingState.visibleCount < fullText.length) {
      setTimeout(typeNext, TYPING_SPEED_MS);
    } else {
      typingTarget.classList.remove('typing');             // 다 쓰면 커서 제거
    }
  };

  renderTyping();
  setTimeout(typeNext, TYPING_SPEED_MS);
}

// =========================================================
// 폼 유효성 검사: 입력 → 유효성 상태(errors) → 에러 메시지 표시/숨김
// =========================================================
const contactForm = document.querySelector('#contact-form');
const formSuccess = document.querySelector('#form-success');
const FIELD_NAMES = ['name', 'email', 'message'];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;   // 공백 없이 "무언가@무언가.무언가"

// 필드별 검증 규칙: 에러 메시지를 돌려주고, 문제가 없으면 빈 문자열
const validators = {
  name: (value) => (value.trim() ? '' : '이름을 입력해주세요.'),
  email: (value) => {
    if (!value.trim()) return '이메일을 입력해주세요.';
    return EMAIL_PATTERN.test(value.trim()) ? '' : '올바른 이메일 형식이 아닙니다. (예: name@example.com)';
  },
  message: (value) => {
    if (!value.trim()) return '메시지를 입력해주세요.';
    return value.trim().length >= 10 ? '' : '메시지는 10자 이상 입력해주세요.';
  },
};

// 폼의 상태. (전역 state와 분리한 이유: 스크롤마다 폼을 다시 그릴 필요가 없어서)
const formState = {
  errors: { name: '', email: '', message: '' },   // 필드별 에러 메시지 ('' = 문제 없음)
  isSubmitted: false,                              // 제출을 한 번이라도 시도했는가
  isSuccess: false,                                // 성공 메시지를 보여줄까
};

// 폼 렌더링: formState → 화면
const renderForm = () => {
  FIELD_NAMES.forEach((field) => {
    const input = contactForm.elements[field];
    const errorEl = document.querySelector(`#${field}-error`);
    const message = formState.errors[field];

    errorEl.textContent = message;                          // 에러 문구 표시/비움
    input.classList.toggle('invalid', Boolean(message));    // 빨간 테두리
    input.setAttribute('aria-invalid', String(Boolean(message)));
    input.setAttribute('aria-describedby', `${field}-error`);
  });
  formSuccess.hidden = !formState.isSuccess;
};

const setFormState = (changes) => {
  Object.assign(formState, changes);
  renderForm();
};

// input 이벤트: 제출을 시도한 뒤에는 타이핑하는 즉시 해당 필드만 다시 검사
contactForm.addEventListener('input', (event) => {
  const { name, value } = event.target;                    // 구조분해 할당
  if (!FIELD_NAMES.includes(name)) return;

  const errors = { ...formState.errors };
  if (formState.isSubmitted) errors[name] = validators[name](value);
  setFormState({ errors, isSuccess: false });
});

// submit 이벤트: 전체 검사 → 에러가 없으면 성공
contactForm.addEventListener('submit', (event) => {
  event.preventDefault();                                  // 페이지 새로고침(기본 제출) 막기

  const errors = Object.fromEntries(
    FIELD_NAMES.map((field) => [field, validators[field](contactForm.elements[field].value)])
  );
  const hasError = Object.values(errors).some(Boolean);

  setFormState({ errors, isSubmitted: true, isSuccess: !hasError });

  if (hasError) {
    // 첫 번째 에러 필드로 커서 이동
    const firstInvalid = FIELD_NAMES.find((field) => errors[field]);
    contactForm.elements[firstInvalid].focus();
  } else {
    contactForm.reset();                                   // 입력칸 비우기
    setFormState({ isSubmitted: false });                  // 다음 입력은 처음부터 다시 시작
  }
});

renderForm();

// =========================================================
// Projects: GitHub API 연동 (로딩 / 성공 / 에러 / 빈 상태 + 언어 필터)
// =========================================================
const GITHUB_USERNAME = 'seaofjuly';    // 본인 GitHub 사용자명 (여기만 바꾸면 된다)
const HIDDEN_REPOS = ['-', 'python_exemple'];   // Projects 카드에서 숨길 저장소 이름 (저장소는 그대로 공개)

// GitHub 저장소에 설명이 없을 때 대신 보여줄 설명 (각 저장소 README 내용 기준)
// GitHub에 설명을 적으면 그쪽이 우선한다
const FALLBACK_DESCRIPTIONS = {
  'mini-npu-simulator': 'MAC 연산으로 십자가와 X 패턴을 판정하는 Python 프로그램',
  'python-study': '클래스와 JSON 저장을 활용한 Python 터미널 퀴즈 게임',
  'my-mission': 'Docker와 Nginx로 웹 페이지를 띄운 개발 환경 구축 프로젝트',
  'docker-practice': 'Docker 컨테이너 실행과 관리, Git/GitHub 버전 관리 실습 기록',
};
const REPOS_URL = `https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=100`;

const projectsLoading = document.querySelector('#projects-loading');
const projectsError = document.querySelector('#projects-error');
const projectsEmpty = document.querySelector('#projects-empty');
const projectsGrid = document.querySelector('#projects-grid');
const projectFilters = document.querySelector('#project-filters');
const retryBtn = document.querySelector('#retry-btn');

// 상태: status는 'idle' | 'loading' | 'success' | 'error' 중 하나
const projectsState = {
  status: 'idle',
  repos: [],          // API로 받아온 저장소 목록
  filter: 'all',      // 선택된 언어 필터
};

// HTML에 데이터를 끼워 넣을 때 특수문자를 안전하게 바꾼다 (저장소 설명에 < > 가 있어도 깨지지 않게)
const escapeHtml = (text = '') =>
  String(text).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

const getLanguage = ({ language }) => language ?? 'Other';

// 저장소 1개 → 카드 HTML (구조분해 할당 + 템플릿 리터럴)
const createProjectCard = ({ name, html_url, description, language, stargazers_count, updated_at }) => `
  <article class="project-card">
    <h3><a href="${html_url}" target="_blank" rel="noopener noreferrer">${escapeHtml(name)}</a></h3>
    <p>${description ? escapeHtml(description) : '설명이 없습니다.'}</p>
    <div class="project-card__meta">
      <span class="project-card__lang">${escapeHtml(language ?? 'Other')}</span>
      <span>★ ${stargazers_count}</span>
      <span>${new Date(updated_at).toLocaleDateString('ko-KR')}</span>
    </div>
  </article>
`;

// 필터 버튼 HTML: 'All' + 저장소들이 가진 언어 (중복 제거)
const createFilterButtons = (repos, currentFilter) => {
  const languages = ['all', ...new Set(repos.map(getLanguage))];
  return languages
    .map((lang) => `
      <button type="button" class="filter-btn ${lang === currentFilter ? 'active' : ''}" data-filter="${escapeHtml(lang)}">
        ${lang === 'all' ? '전체' : escapeHtml(lang)}
      </button>`)
    .join('');
};

// 렌더링: projectsState → 화면. 네 가지 화면 중 해당하는 것만 보여준다
const renderProjects = () => {
  const { status, repos, filter } = projectsState;
  const isEmpty = status === 'success' && repos.length === 0;

  projectsLoading.hidden = status !== 'loading';
  projectsError.hidden = status !== 'error';
  projectsEmpty.hidden = !isEmpty;
  projectsGrid.hidden = !(status === 'success' && !isEmpty);
  projectFilters.hidden = !(status === 'success' && !isEmpty);

  if (status !== 'success' || isEmpty) {
    projectsGrid.innerHTML = '';
    return;
  }

  // filter: 선택된 언어의 저장소만 남긴다 / map: 저장소 → 카드 HTML
  const visibleRepos = filter === 'all' ? repos : repos.filter((repo) => getLanguage(repo) === filter);
  projectFilters.innerHTML = createFilterButtons(repos, filter);
  projectsGrid.innerHTML = visibleRepos.map(createProjectCard).join('');
  observeReveal(projectsGrid.querySelectorAll('.project-card'));   // 4단계의 스크롤 애니메이션 재사용
};

const setProjectsState = (changes) => {
  Object.assign(projectsState, changes);
  renderProjects();
};

// 데이터 가져오기: 요청 시작 → 로딩, 성공 → success, 실패 → error
const loadProjects = async () => {
  setProjectsState({ status: 'loading' });
  try {
    const response = await fetch(REPOS_URL);
    if (!response.ok) {
      // 403(레이트 리밋), 404(없는 사용자) 등은 fetch가 에러를 던지지 않으므로 직접 던진다
      throw new Error(`GitHub API 응답 오류: ${response.status}`);
    }
    const repos = await response.json();
    setProjectsState({
      status: 'success',
      // 포크한 저장소와 숨기기로 한 저장소는 제외하고, 설명이 비어 있으면 대체 설명을 채운다
      repos: repos
        .filter(({ fork, name }) => !fork && !HIDDEN_REPOS.includes(name))
        .map((repo) => ({ ...repo, description: repo.description || FALLBACK_DESCRIPTIONS[repo.name] || '' })),
      filter: 'all',
    });
  } catch (error) {
    console.error(error);
    setProjectsState({ status: 'error', repos: [] });
  }
};

// 이벤트: 필터 버튼(이벤트 위임), 다시 시도 버튼
projectFilters.addEventListener('click', (event) => {
  const button = event.target.closest('.filter-btn');
  if (!button) return;
  setProjectsState({ filter: button.dataset.filter });
});
retryBtn.addEventListener('click', loadProjects);

loadProjects();

// 첫 화면 그리기 (새로고침 시 이미 스크롤된 상태일 수도 있으므로 한 번 실행)
render();
handleScroll();
