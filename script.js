// 전역 변수
let apiKey = '';
let currentSuggestions = [];
let selectedSuggestionIndex = -1;

// DOM 요소들
const apiKeyInput = document.getElementById('apiKey');
const saveApiKeyBtn = document.getElementById('saveApiKey');
const wordInput = document.getElementById('wordInput');
const searchBtn = document.getElementById('searchBtn');
const suggestionsDiv = document.getElementById('suggestions');
const loadingDiv = document.getElementById('loading');
const wordResultDiv = document.getElementById('wordResult');
const errorDiv = document.getElementById('error');

// 페이지 로드 시 실행
document.addEventListener('DOMContentLoaded', function() {
    loadApiKey();
    setupEventListeners();
});

// 이벤트 리스너 설정
function setupEventListeners() {
    // API 키 저장 버튼
    saveApiKeyBtn.addEventListener('click', saveApiKey);
    
    // 단어 검색 버튼
    searchBtn.addEventListener('click', searchWord);
    
    // 단어 입력 시 자동완성
    wordInput.addEventListener('input', handleWordInput);
    
    // 키보드 이벤트 처리
    wordInput.addEventListener('keydown', function(e) {
        if (e.key === 'Enter') {
            if (selectedSuggestionIndex >= 0 && currentSuggestions[selectedSuggestionIndex]) {
                wordInput.value = currentSuggestions[selectedSuggestionIndex];
                hideSuggestions();
                searchWord();
            } else {
                searchWord();
            }
        } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (currentSuggestions.length > 0) {
                selectedSuggestionIndex = Math.min(selectedSuggestionIndex + 1, currentSuggestions.length - 1);
                updateSuggestionSelection();
            }
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (currentSuggestions.length > 0) {
                selectedSuggestionIndex = Math.max(selectedSuggestionIndex - 1, -1);
                updateSuggestionSelection();
            }
        } else if (e.key === 'Escape') {
            hideSuggestions();
        }
    });
    
    // API 키 입력 시 Enter 키
    apiKeyInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            saveApiKey();
        }
    });
}

// API 키 로드 (로컬스토리지에서)
function loadApiKey() {
    const savedApiKey = localStorage.getItem('geminiApiKey');
    if (savedApiKey) {
        apiKey = savedApiKey;
        apiKeyInput.value = savedApiKey;
    }
}

// API 키 저장
function saveApiKey() {
    const key = apiKeyInput.value.trim();
    if (!key) {
        showError('API 키를 입력해주세요.');
        return;
    }
    
    apiKey = key;
    localStorage.setItem('geminiApiKey', key);
    
    // 저장 성공 메시지
    const originalText = saveApiKeyBtn.textContent;
    saveApiKeyBtn.textContent = '저장됨!';
    saveApiKeyBtn.style.background = 'linear-gradient(45deg, #48bb78, #68d391)';
    
    setTimeout(() => {
        saveApiKeyBtn.textContent = originalText;
        saveApiKeyBtn.style.background = 'linear-gradient(45deg, #a78bfa, #c084fc)';
    }, 2000);
}

// 단어 입력 처리 (자동완성)
async function handleWordInput(e) {
    const input = e.target.value.trim();
    
    // 선택 인덱스 초기화
    selectedSuggestionIndex = -1;
    
    // 빈 입력이거나 2글자 미만이면 제안 숨기기
    if (input.length < 2) {
        hideSuggestions();
        return;
    }
    
    try {
        const suggestions = await getWordSuggestions(input);
        if (suggestions && suggestions.length > 0) {
            showSuggestions(suggestions);
        } else {
            hideSuggestions();
        }
    } catch (error) {
        console.error('자동완성 오류:', error);
        hideSuggestions();
    }
}

// 단어 제안 가져오기
async function getWordSuggestions(input) {
    // 확장된 영어 단어 데이터베이스
    const commonWords = [
        // V로 시작하는 단어들
        'vulnerable', 'vulnerability', 'vulgar', 'vulture', 'vulcanize', 'vulgarity',
        'vault', 'vaulting', 'vector', 'vegetable', 'vegetation', 'vehicle', 'veil',
        'vein', 'velocity', 'vendor', 'venture', 'venue', 'verb', 'verbal', 'verdict',
        'verify', 'version', 'versus', 'vertical', 'very', 'vessel', 'veteran',
        'veto', 'via', 'vibrant', 'vice', 'victim', 'victory', 'video', 'view',
        'viewer', 'village', 'villain', 'vine', 'violence', 'violent', 'violin',
        'virtual', 'virus', 'visa', 'visible', 'vision', 'visit', 'visitor', 'visual',
        'vital', 'vitamin', 'vivid', 'vocabulary', 'vocal', 'voice', 'volume',
        'volunteer', 'vote', 'voter', 'voting', 'vow', 'voyage',
        
        // A로 시작하는 단어들
        'abandon', 'ability', 'able', 'about', 'above', 'absence', 'absolute',
        'absorb', 'abstract', 'abundant', 'abuse', 'academic', 'accept', 'access',
        'accident', 'accompany', 'accomplish', 'according', 'account', 'accurate',
        'achieve', 'acid', 'acknowledge', 'acquire', 'across', 'act', 'action',
        'active', 'activity', 'actor', 'actual', 'adapt', 'add', 'addition',
        'address', 'adequate', 'adjust', 'administration', 'admit', 'adopt', 'adult',
        'advance', 'advantage', 'adventure', 'advertise', 'advertisement', 'advice',
        'advise', 'affair', 'affect', 'afford', 'afraid', 'after', 'afternoon',
        'again', 'against', 'age', 'agency', 'agent', 'ago', 'agree', 'agriculture',
        'ahead', 'aid', 'aim', 'air', 'aircraft', 'airline', 'airport', 'alarm',
        'album', 'alcohol', 'alert', 'alien', 'align', 'alike', 'alive', 'all',
        'allow', 'almost', 'alone', 'along', 'already', 'also', 'alter', 'always',
        'amazing', 'ambition', 'ambulance', 'among', 'amount', 'analysis', 'analyze',
        'ancient', 'anger', 'angle', 'angry', 'animal', 'anniversary', 'announce',
        'annual', 'another', 'answer', 'anticipate', 'anxiety', 'any', 'anybody',
        'anymore', 'anyone', 'anything', 'anyway', 'anywhere', 'apart', 'apartment',
        'apparent', 'appeal', 'appear', 'apple', 'application', 'apply', 'appoint',
        'appreciate', 'approach', 'appropriate', 'approve', 'approximately', 'area',
        'argue', 'argument', 'arise', 'arm', 'army', 'around', 'arrange', 'arrest',
        'arrival', 'arrive', 'art', 'article', 'artist', 'as', 'ash', 'aside',
        'ask', 'asleep', 'aspect', 'assault', 'assert', 'assess', 'asset', 'assign',
        'assist', 'associate', 'association', 'assume', 'assure', 'astonish', 'at',
        'athlete', 'atmosphere', 'atom', 'attach', 'attack', 'attempt', 'attend',
        'attention', 'attitude', 'attorney', 'attract', 'attractive', 'attribute',
        'auction', 'audience', 'author', 'authority', 'automatic', 'automobile',
        'autumn', 'available', 'average', 'avoid', 'awake', 'award', 'aware',
        'away', 'awful',
        
        // B로 시작하는 단어들
        'baby', 'back', 'background', 'backward', 'bacteria', 'bad', 'badly',
        'bag', 'balance', 'ball', 'ban', 'band', 'bank', 'bar', 'bare', 'bargain',
        'barrier', 'base', 'basic', 'basis', 'basket', 'bath', 'bathroom', 'battery',
        'battle', 'be', 'beach', 'bean', 'bear', 'beard', 'beast', 'beat',
        'beautiful', 'beauty', 'because', 'become', 'bed', 'bedroom', 'bee', 'beef',
        'beer', 'before', 'begin', 'behalf', 'behave', 'behavior', 'behind', 'being',
        'belief', 'believe', 'bell', 'belong', 'below', 'belt', 'bench', 'bend',
        'beneath', 'benefit', 'beside', 'best', 'bet', 'better', 'between', 'beyond',
        'bicycle', 'bid', 'big', 'bike', 'bill', 'billion', 'bind', 'biology',
        'bird', 'birth', 'birthday', 'bit', 'bite', 'bitter', 'black', 'blade',
        'blame', 'blank', 'blanket', 'blind', 'block', 'blood', 'blow', 'blue',
        'board', 'boat', 'body', 'boil', 'bold', 'bomb', 'bond', 'bone', 'book',
        'boom', 'boost', 'boot', 'border', 'bore', 'born', 'borrow', 'boss', 'both',
        'bother', 'bottle', 'bottom', 'bound', 'bow', 'bowl', 'box', 'boy', 'brain',
        'branch', 'brand', 'brave', 'bread', 'break', 'breakfast', 'breast', 'breath',
        'breathe', 'breed', 'brick', 'bridge', 'brief', 'bright', 'brilliant', 'bring',
        'broad', 'broadcast', 'broken', 'brother', 'brown', 'brush', 'budget', 'build',
        'building', 'bullet', 'bunch', 'burden', 'burn', 'burst', 'bury', 'bus',
        'business', 'busy', 'but', 'butter', 'button', 'buy',
        
        // C로 시작하는 단어들
        'cabinet', 'cable', 'cake', 'calculate', 'call', 'calm', 'camera', 'camp',
        'campaign', 'campus', 'can', 'cancel', 'cancer', 'candidate', 'cap', 'capable',
        'capacity', 'capital', 'captain', 'capture', 'car', 'card', 'care', 'career',
        'careful', 'carefully', 'carry', 'case', 'cash', 'cast', 'cat', 'catch',
        'category', 'cause', 'ceiling', 'celebrate', 'cell', 'center', 'central',
        'century', 'ceremony', 'certain', 'certainly', 'chain', 'chair', 'chairman',
        'challenge', 'chamber', 'chance', 'change', 'channel', 'chapter', 'character',
        'charge', 'charity', 'chart', 'chase', 'cheap', 'check', 'cheese', 'chemical',
        'chest', 'chicken', 'chief', 'child', 'childhood', 'choice', 'choose',
        'church', 'cigarette', 'circle', 'citizen', 'city', 'civil', 'claim', 'class',
        'classic', 'classroom', 'clean', 'clear', 'clearly', 'client', 'climate',
        'climb', 'clock', 'close', 'closely', 'clothes', 'cloud', 'club', 'coach',
        'coal', 'coast', 'coat', 'code', 'coffee', 'coin', 'cold', 'collapse',
        'collect', 'collection', 'college', 'color', 'column', 'combination', 'combine',
        'come', 'comfort', 'comfortable', 'command', 'comment', 'commercial', 'commission',
        'commit', 'committee', 'common', 'communicate', 'communication', 'community',
        'company', 'compare', 'comparison', 'compete', 'competition', 'competitive',
        'complain', 'complete', 'completely', 'complex', 'computer', 'concept',
        'concern', 'concert', 'conclude', 'conclusion', 'condition', 'conduct',
        'conference', 'confidence', 'confident', 'confirm', 'conflict', 'confuse',
        'connect', 'connection', 'conscious', 'consequence', 'conservative', 'consider',
        'considerable', 'consideration', 'consist', 'consistent', 'constant', 'construct',
        'construction', 'consult', 'consumer', 'contact', 'contain', 'content',
        'contest', 'context', 'continue', 'continuous', 'contract', 'contrast',
        'contribute', 'contribution', 'control', 'conversation', 'convert', 'convince',
        'cook', 'cool', 'cooperation', 'cope', 'copy', 'core', 'corn', 'corner',
        'corporate', 'corporation', 'correct', 'cost', 'cotton', 'couch', 'could',
        'council', 'count', 'counter', 'country', 'county', 'couple', 'courage',
        'course', 'court', 'cousin', 'cover', 'coverage', 'cow', 'crack', 'craft',
        'crash', 'crazy', 'cream', 'create', 'creation', 'creative', 'creature',
        'credit', 'crew', 'crime', 'criminal', 'crisis', 'criteria', 'critic',
        'critical', 'criticism', 'criticize', 'crop', 'cross', 'crowd', 'crucial',
        'cry', 'cultural', 'culture', 'cup', 'curious', 'current', 'currently',
        'curriculum', 'curve', 'custom', 'customer', 'cut', 'cycle'
    ];
    
    // 입력된 텍스트로 시작하는 단어들 필터링 (대소문자 구분 없이)
    const filtered = commonWords.filter(word => 
        word.toLowerCase().startsWith(input.toLowerCase())
    );
    
    // 알파벳 순으로 정렬
    filtered.sort();
    
    // 최대 10개까지만 반환
    return filtered.slice(0, 10);
}

// 제안 표시
function showSuggestions(suggestions) {
    if (!suggestions || suggestions.length === 0) {
        hideSuggestions();
        return;
    }
    
    currentSuggestions = suggestions;
    suggestionsDiv.innerHTML = '';
    
    suggestions.forEach((suggestion, index) => {
        const item = document.createElement('div');
        item.className = 'suggestion-item';
        item.textContent = suggestion;
        item.addEventListener('click', () => {
            wordInput.value = suggestion;
            hideSuggestions();
            searchWord();
        });
        suggestionsDiv.appendChild(item);
    });
    
    suggestionsDiv.style.display = 'block';
    updateSuggestionSelection();
}

// 제안 선택 상태 업데이트
function updateSuggestionSelection() {
    const items = suggestionsDiv.querySelectorAll('.suggestion-item');
    items.forEach((item, index) => {
        if (index === selectedSuggestionIndex) {
            item.style.backgroundColor = '#e2e8f0';
            item.style.fontWeight = '600';
        } else {
            item.style.backgroundColor = '';
            item.style.fontWeight = '';
        }
    });
}

// 제안 숨기기
function hideSuggestions() {
    suggestionsDiv.style.display = 'none';
    suggestionsDiv.innerHTML = '';
    currentSuggestions = [];
    selectedSuggestionIndex = -1;
}

// 단어 검색
async function searchWord() {
    const word = wordInput.value.trim().toLowerCase();
    
    if (!word) {
        showError('단어를 입력해주세요.');
        return;
    }
    
    if (!apiKey) {
        showError('API 키를 먼저 설정해주세요.');
        return;
    }
    
    hideSuggestions();
    showLoading();
    hideError();
    hideResult();
    
    try {
        const wordData = await fetchWordData(word);
        displayWordResult(wordData);
    } catch (error) {
        console.error('검색 오류:', error);
        showError('단어 정보를 가져오는 중 오류가 발생했습니다. API 키를 확인해주세요.');
    } finally {
        hideLoading();
    }
}

// Gemini API를 통한 단어 데이터 가져오기
async function fetchWordData(word) {
    const prompt = `
    다음 영어 단어 "${word}"에 대한 상세한 정보를 JSON 형식으로 제공해주세요:
    
    {
        "word": "단어",
        "phonetic": "발음기호",
        "definitions": [
            {
                "partOfSpeech": "품사 (영어 약어)",
                "meaning": "뜻",
                "examples": ["예문1", "예문2"]
            }
        ],
        "englishDefinition": "영어로 된 정의",
        "synonyms": ["유사어1", "유사어2", "유사어3"],
        "antonyms": ["반의어1", "반의어2", "반의어3"],
        "examples": [
            {
                "english": "영어 예문",
                "korean": "한국어 번역"
            }
        ]
    }
    
    품사는 다음 약어를 사용해주세요: n.(명사), v.(동사), adj.(형용사), adv.(부사), prep.(전치사), conj.(접속사), pron.(대명사), int.(감탄사)
    `;
    
    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            contents: [{
                parts: [{
                    text: prompt
                }]
            }]
        })
    });
    
    if (!response.ok) {
        throw new Error(`API 요청 실패: ${response.status}`);
    }
    
    const data = await response.json();
    
    if (!data.candidates || !data.candidates[0] || !data.candidates[0].content) {
        throw new Error('API 응답 형식이 올바르지 않습니다.');
    }
    
    const responseText = data.candidates[0].content.parts[0].text;
    
    // JSON 부분만 추출
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
        throw new Error('JSON 형식의 응답을 찾을 수 없습니다.');
    }
    
    return JSON.parse(jsonMatch[0]);
}

// 단어 결과 표시
function displayWordResult(data) {
    // 단어 제목과 발음기호
    document.getElementById('wordTitle').textContent = data.word;
    document.getElementById('phonetic').textContent = data.phonetic || '';
    
    // 정의 표시
    const definitionsList = document.getElementById('definitionsList');
    definitionsList.innerHTML = '';
    
    data.definitions.forEach(def => {
        const defItem = document.createElement('div');
        defItem.className = 'definition-item';
        defItem.innerHTML = `
            <span class="part-of-speech">${def.partOfSpeech}</span>
            <div class="definition-text">${def.meaning}</div>
        `;
        definitionsList.appendChild(defItem);
    });
    
    // 영영풀이
    document.getElementById('englishDef').textContent = data.englishDefinition || '';
    
    // 유사어
    const synonymsList = document.getElementById('synonymsList');
    synonymsList.innerHTML = '';
    data.synonyms.forEach(synonym => {
        const tag = document.createElement('span');
        tag.className = 'word-tag';
        tag.textContent = synonym;
        tag.addEventListener('click', () => {
            wordInput.value = synonym;
            searchWord();
        });
        synonymsList.appendChild(tag);
    });
    
    // 반의어
    const antonymsList = document.getElementById('antonymsList');
    antonymsList.innerHTML = '';
    data.antonyms.forEach(antonym => {
        const tag = document.createElement('span');
        tag.className = 'word-tag';
        tag.textContent = antonym;
        tag.addEventListener('click', () => {
            wordInput.value = antonym;
            searchWord();
        });
        antonymsList.appendChild(tag);
    });
    
    // 예문
    const examplesList = document.getElementById('examplesList');
    examplesList.innerHTML = '';
    data.examples.forEach(example => {
        const exampleItem = document.createElement('div');
        exampleItem.className = 'example-item';
        exampleItem.innerHTML = `
            <div class="example-english">"${example.english}"</div>
            <div class="example-korean">${example.korean}</div>
        `;
        examplesList.appendChild(exampleItem);
    });
    
    showResult();
}

// UI 상태 관리 함수들
function showLoading() {
    loadingDiv.classList.remove('hidden');
}

function hideLoading() {
    loadingDiv.classList.add('hidden');
}

function showResult() {
    wordResultDiv.classList.remove('hidden');
}

function hideResult() {
    wordResultDiv.classList.add('hidden');
}

function showError(message) {
    document.getElementById('errorMessage').textContent = message;
    errorDiv.classList.remove('hidden');
}

function hideError() {
    errorDiv.classList.add('hidden');
}

// 클릭 시 제안 숨기기
document.addEventListener('click', function(e) {
    if (!wordInput.contains(e.target) && !suggestionsDiv.contains(e.target)) {
        hideSuggestions();
    }
});
