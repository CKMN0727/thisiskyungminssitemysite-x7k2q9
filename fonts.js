// 고를 수 있는 글씨체 목록 (사이트와 편집 페이지가 함께 사용)
const FONTS = {
  // 영문은 Hanken Grotesk, 한글은 Pretendard(style.css에서 불러옴)로 이어져요.
  "Hanken Grotesk (+ 한글 Pretendard)": { family: "Hanken Grotesk", css: "https://fonts.googleapis.com/css2?family=Hanken+Grotesk:wght@300;400;500;600;700&display=swap" },
  // 레퍼런스(Aktiv Grotesk, 유료)와 비슷한 무료 글씨체. 영문은 Inter, 한글은 Inter 기반인 Pretendard로 자연스럽게 이어져요.
  "Grotesk 스타일 (Inter + Pretendard)": { family: "Inter", css: "https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" },
  "Pretendard (기본)": { family: "Pretendard", css: "https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/static/pretendard.min.css" },
  "Noto Sans KR": { family: "Noto Sans KR", css: "https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@300;400;500;600;700;800&display=swap" },
  "IBM Plex Sans KR": { family: "IBM Plex Sans KR", css: "https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+KR:wght@300;400;500;600;700&display=swap" },
  "Nanum Gothic (나눔고딕)": { family: "Nanum Gothic", css: "https://fonts.googleapis.com/css2?family=Nanum+Gothic:wght@400;700;800&display=swap" },
  "Gothic A1": { family: "Gothic A1", css: "https://fonts.googleapis.com/css2?family=Gothic+A1:wght@300;400;500;600;700;800&display=swap" },
  "Gowun Dodum (고운돋움)": { family: "Gowun Dodum", css: "https://fonts.googleapis.com/css2?family=Gowun+Dodum&display=swap" },
  "Noto Serif KR (명조)": { family: "Noto Serif KR", css: "https://fonts.googleapis.com/css2?family=Noto+Serif+KR:wght@300;400;500;600;700;800&display=swap" },
  "Nanum Myeongjo (나눔명조)": { family: "Nanum Myeongjo", css: "https://fonts.googleapis.com/css2?family=Nanum+Myeongjo:wght@400;700;800&display=swap" },
  "Inter (영문)": { family: "Inter", css: "https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap" },
  "Montserrat (영문)": { family: "Montserrat", css: "https://fonts.googleapis.com/css2?family=Montserrat:wght@300;400;500;600;700;800&display=swap" }
};

// 글씨 설정 항목: [이름, 기본 크기(px), 기본 굵기, 미리보기 문장]
const TEXT_PARTS = {
  logo:      ["로고 (진한 글씨 부분 굵기)", 22, 700, "KM. WIP"],
  nav:       ["상단 메뉴", 14, 500, "PROJECTS  ABOUT  CONTACT"],
  filter:    ["카테고리 필터 · ALL PROJECTS", 12, 500, "ALL  ARCHITECTURE  INTERIOR"],
  cardCode:  ["목록 – 프로젝트 이름 (사진 아래)", 14, 600, "MARGIN SEONGSU"],
  cardTitle: ["목록 – 카테고리 (이름 위 작은 글씨)", 11, 400, "ARCHITECTURE"],
  title:     ["큰 제목 (ABOUT/CONTACT 제목)", 30, 500, "ABOUT US"],
  subtitle:  ["상세 – 프로젝트 이름", 30, 500, "MARGIN SEONGSU"],
  info:      ["정보표 · 연락처", 14, 500, "대지위치   서울특별시 성동구"],
  pager:     ["상세 – 맨 아래 이전/다음 프로젝트", 13, 500, "PREV  RESONANCE OF VOID"],
  body:      ["본문 (설명 · 소개글)", 15, 300, "프로젝트 설명 문장이 이렇게 보여요."]
};

function applyTextStyle(style, root = document.documentElement) {
  style = style || {};
  const f = FONTS[style.font] || FONTS["Pretendard (기본)"];
  let link = document.getElementById("font-link");
  if (!link) { link = document.createElement("link"); link.id = "font-link"; link.rel = "stylesheet"; document.head.appendChild(link); }
  if (link.href !== f.css) link.href = f.css;
  // PC 크기는 기본, 휴대폰(767px 이하)에서는 모바일 크기 (비어 있으면 PC 크기와 같음)
  let pc = `--font:"${f.family}";`, mo = "";
  for (const k in TEXT_PARTS) {
    const s = (style.parts || {})[k] || {};
    const size = s.size || TEXT_PARTS[k][1];
    pc += `--fs-${k}:${size}px;--fw-${k}:${s.weight || TEXT_PARTS[k][2]};`;
    if (s.mSize) mo += `--fs-${k}:${s.mSize}px;`;
  }
  let st = document.getElementById("text-style");
  if (!st) { st = document.createElement("style"); st.id = "text-style"; document.head.appendChild(st); }
  st.textContent = `:root{${pc}}` + (mo ? `@media (max-width:767px){:root{${mo}}}` : "");
}
