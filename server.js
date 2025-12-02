// DeepL API 프록시 서버
// 사용법: node server.js

const express = require('express');
const cors = require('cors');
// Node.js 18+는 내장 fetch를 지원하므로 node-fetch 불필요
const path = require('path');
const app = express();

// CORS 허용
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 정적 파일 제공 (index.html 등)
app.use(express.static(__dirname));

// DeepL API 프록시 엔드포인트
app.post('/api/translate', async (req, res) => {
    try {
        const { text, source_lang, target_lang } = req.body;
        
        // API 키는 환경 변수나 config 파일에서 가져오는 것을 권장
        const DEEPL_API_KEY = 'e63d00cf-02c8-4303-a483-dd4cb42a137e:fx';
        
        if (!text || !target_lang) {
            return res.status(400).json({ error: 'Missing required parameters' });
        }
        
        const formData = new URLSearchParams();
        formData.append('text', text);
        // source_lang을 명시적으로 설정 (EN 또는 KO)
        // source_lang이 제공되면 무조건 사용 (자동 감지보다 명시적 지정이 더 정확)
        if (source_lang && (source_lang === 'EN' || source_lang === 'KO')) {
            formData.append('source_lang', source_lang);
            console.log(`언어 명시: ${source_lang}`);
        } else {
            console.log('언어 자동 감지 모드');
        }
        formData.append('target_lang', target_lang);
        
        console.log(`번역 요청: "${text.substring(0, 50)}" (${source_lang || 'auto'} → ${target_lang})`);
        
        const response = await fetch('https://api-free.deepl.com/v2/translate', {
            method: 'POST',
            headers: {
                'Authorization': `DeepL-Auth-Key ${DEEPL_API_KEY}`,
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            body: formData
        });
        
        if (!response.ok) {
            const errorText = await response.text();
            console.error('DeepL API Error:', response.status, errorText);
            return res.status(response.status).json({ error: errorText });
        }
        
        const data = await response.json();
        const translatedText = data.translations?.[0]?.text || '';
        console.log(`번역 성공: "${text.substring(0, 30)}" → "${translatedText.substring(0, 30)}"`);
        res.json(data);
    } catch (error) {
        console.error('Translation error:', error);
        res.status(500).json({ error: error.message || 'Internal server error' });
    }
});

// 문법 교정 API 엔드포인트
app.post('/api/polish', async (req, res) => {
    try {
        const { text, mode = 'grammar' } = req.body; // mode: 'grammar' 또는 'literary'
        
        if (!text) {
            return res.status(400).json({ error: 'Missing text parameter' });
        }
        
        // AI 기반 문법 교정 함수 (LanguageTool API 사용 - 보조)
        async function polishTextWithAI(text) {
            // 먼저 강력한 규칙 기반 교정 적용
            let correctedText = polishText(text);
            
            // LanguageTool API는 보조로만 사용 (타임아웃 3초)
            try {
                const controller = new AbortController();
                const timeoutId = setTimeout(() => controller.abort(), 3000);
                
                const response = await fetch('https://api.languagetool.org/v2/check', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/x-www-form-urlencoded',
                    },
                    body: new URLSearchParams({
                        text: correctedText,
                        language: 'en-US',
                        enabledOnly: 'false'
                    }),
                    signal: controller.signal
                });
                
                clearTimeout(timeoutId);
                
                if (response.ok) {
                    const data = await response.json();
                    const matches = data.matches || [];
                    
                    // 오류를 역순으로 정렬하여 뒤에서부터 수정
                    const sortedMatches = matches.sort((a, b) => b.offset - a.offset);
                    
                    for (const match of sortedMatches) {
                        const offset = match.offset;
                        const length = match.length;
                        const replacements = match.replacements || [];
                        
                        if (replacements.length > 0) {
                            const replacement = replacements[0].value;
                            const before = correctedText.substring(0, offset);
                            const after = correctedText.substring(offset + length);
                            correctedText = before + replacement + after;
                        }
                    }
                }
            } catch (error) {
                // API 실패해도 규칙 기반 교정 결과 반환
                console.log('LanguageTool API 사용 불가, 규칙 기반 교정 결과 사용');
            }
            
            return correctedText;
        }
        
        // 기본적인 문법 교정 함수 (메인)
        function polishText(text) {
            if (!text || typeof text !== 'string') {
                return text;
            }
            
            let polished = text;
            console.log('원본 텍스트:', polished);
            
            // 0. 여러 공백을 하나로 (먼저 처리)
            polished = polished.replace(/\s+/g, ' ');
            polished = polished.trim();
            
            // 1. "I"는 항상 대문자 (먼저 처리)
            polished = polished.replace(/\bi\b/g, 'I');
            console.log('I 대문자 교정 후:', polished);
            
            // 2. 수일치(subject-verb agreement) 교정 - 가장 중요!
            // don't/doesn't 교정을 가장 먼저 처리 (가장 흔한 오류)
            const beforeDont = polished;
            polished = polished.replace(/\b(he|she|it)\s+don'?t\b/gi, "$1 doesn't");
            polished = polished.replace(/\b(he|she|it)\s+dont\b/gi, "$1 doesn't");
            polished = polished.replace(/(he|she|it)\s+don'?t/gi, "$1 doesn't");
            polished = polished.replace(/(he|she|it)\s+dont/gi, "$1 doesn't");
            if (beforeDont !== polished) {
                console.log(`don't 교정: "${beforeDont}" → "${polished}"`);
            }
            
            const subjectVerbAgreement = [
                // I + be 동사
                { pattern: /\bI\s+is\b/gi, replacement: 'I am' },
                { pattern: /\bI\s+are\b/gi, replacement: 'I am' },
                { pattern: /\bI\s+were\b/gi, replacement: 'I was' },
                
                // he/she/it + be 동사
                { pattern: /\b(he|she|it)\s+am\b/gi, replacement: '$1 is' },
                { pattern: /\b(he|she|it)\s+are\b/gi, replacement: '$1 is' },
                { pattern: /\b(he|she|it)\s+were\b/gi, replacement: '$1 was' },
                
                // you + be 동사
                { pattern: /\byou\s+is\b/gi, replacement: 'you are' },
                { pattern: /\byou\s+am\b/gi, replacement: 'you are' },
                { pattern: /\byou\s+was\b/gi, replacement: 'you were' },
                
                // we/they + be 동사
                { pattern: /\b(we|they)\s+is\b/gi, replacement: '$1 are' },
                { pattern: /\b(we|they)\s+am\b/gi, replacement: '$1 are' },
                { pattern: /\b(we|they)\s+was\b/gi, replacement: '$1 were' },
                
                // 단수 주어 + 복수 동사
                { pattern: /\b(he|she|it)\s+have\b/gi, replacement: '$1 has' },
                { pattern: /\b(he|she|it)\s+do\b/gi, replacement: '$1 does' },
                { pattern: /\b(he|she|it)\s+go\b/gi, replacement: '$1 goes' },
                { pattern: /\b(he|she|it)\s+goes\b/gi, replacement: '$1 goes' }, // 이미 맞으면 유지
                
                // 3인칭 단수 동사 변화 (일반 동사 + s/es)
                { pattern: /\b(he|she|it)\s+(like|want|need|love|hate|know|think|see|hear|feel|get|make|take|give|come|go|work|play|study|learn|teach|help|start|stop|finish|begin|end|open|close|read|write|speak|talk|walk|run|sit|stand|sleep|eat|drink|buy|sell|find|look|watch|listen|sing|dance|jump|fly|swim|climb|fall|break|fix|clean|wash|cook|drive|ride|wear|use|try|call|ask|answer|tell|show|meet|leave|stay|move|change|turn|grow|become|seem|appear|disappear|happen|exist|live|die|win|lose|beat|hit|kick|throw|catch|push|pull|lift|carry|hold|drop|pick|put|place|set|build|create|destroy|save|spend|pay|cost|earn|win|choose|decide|plan|prepare|practice|remember|forget|understand|believe|hope|wish|expect|wait|stay|arrive|reach|return|visit|travel|explore|discover|invent|design|develop|improve|solve|fix|repair|check|test|prove|accept|refuse|agree|disagree|allow|forbid|permit|promise|warn|advise|suggest|recommend|invite|welcome|greet|thank|apologize|forgive|excuse|blame|praise|criticize|complain|argue|discuss|explain|describe|introduce|present|offer|provide|supply|deliver|send|receive|collect|gather|organize|arrange|manage|control|operate|handle|deal|treat|serve|protect|defend|attack|fight|battle|compete|race|challenge|encourage|support|help|assist|guide|lead|follow|join|participate|attend|miss|skip|avoid|prevent|protect|save|rescue|escape|survive|succeed|fail|achieve|accomplish|complete|finish|continue|keep|maintain|preserve|protect|defend|guard|watch|observe|notice|recognize|identify|name|call|label|mark|sign|signal|indicate|point|aim|target|focus|concentrate|pay|attention|notice|realize|understand|comprehend|grasp|catch|get|obtain|acquire|gain|earn|win|achieve|accomplish|succeed|complete|finish|end|stop|quit|give|up|abandon|leave|depart|go|away|move|travel|journey|trip|tour|visit|explore|discover|find|locate|search|look|for|seek|hunt|chase|pursue|follow|track|trace|trail|path|way|route|direction|guide|lead|show|direct|point|indicate|signal|sign|mark|label|name|call|title|heading|headline|subject|topic|theme|idea|concept|thought|opinion|view|perspective|angle|aspect|side|part|piece|section|portion|fraction|percentage|ratio|proportion|amount|quantity|number|count|total|sum|whole|entire|complete|full|empty|vacant|free|available|ready|prepared|set|fixed|arranged|organized|planned|scheduled|timed|dated|dated|timed|scheduled|planned|arranged|organized|fixed|set|prepared|ready|available|free|vacant|empty|full|complete|entire|whole|sum|total|count|number|quantity|amount|proportion|ratio|percentage|fraction|portion|section|piece|part|side|aspect|angle|perspective|view|opinion|thought|concept|idea|theme|topic|subject|headline|heading|title|call|name|label|mark|sign|signal|indicate|point|direct|show|lead|guide|direction|route|way|path|trail|trace|track|follow|pursue|chase|hunt|seek|look|for|find|locate|discover|explore|visit|tour|trip|journey|travel|move|away|go|depart|leave|abandon|up|give|quit|stop|end|finish|complete|accomplish|achieve|succeed|fail|survive|escape|rescue|save|protect|prevent|avoid|skip|miss|attend|participate|join|follow|lead|guide|assist|help|support|encourage|challenge|race|compete|battle|fight|attack|defend|protect|serve|treat|deal|handle|operate|control|manage|arrange|organize|gather|collect|receive|send|deliver|supply|provide|offer|present|introduce|describe|explain|discuss|argue|complain|criticize|praise|blame|excuse|forgive|apologize|thank|greet|welcome|invite|recommend|suggest|advise|warn|promise|permit|forbid|allow|disagree|agree|refuse|accept|prove|test|check|repair|fix|solve|improve|develop|design|invent|discover|explore|travel|visit|return|reach|arrive|stay|wait|expect|wish|hope|believe|understand|forget|remember|practice|prepare|plan|decide|choose|earn|cost|pay|spend|save|destroy|create|build|place|put|pick|drop|hold|carry|lift|pull|push|catch|throw|kick|hit|beat|lose|win|die|live|exist|happen|disappear|appear|seem|become|grow|turn|change|move|stay|leave|meet|tell|show|answer|ask|call|try|use|wear|ride|drive|cook|wash|clean|fix|break|fall|climb|swim|fly|jump|dance|sing|listen|watch|look|find|sell|buy|drink|eat|sleep|stand|sit|run|walk|talk|speak|write|read|close|open|end|begin|finish|stop|start|help|teach|learn|study|play|work|go|come|give|take|make|get|feel|hear|see|think|know|hate|love|need|want|like)\b(?!\s+(to|a|an|the|this|that|these|those|my|your|his|her|its|our|their|me|you|him|her|it|us|them|I|we|they|he|she|it))/gi, replacement: '$1 $2s' },
                
                // 복수 주어 + 단수 동사
                { pattern: /\b(we|they|you)\s+has\b/gi, replacement: '$1 have' },
                { pattern: /\b(we|they|you)\s+does\b/gi, replacement: '$1 do' },
                { pattern: /\b(we|they|you)\s+doesn't\b/gi, replacement: "$1 don't" },
                { pattern: /\b(we|they|you)\s+doesnt\b/gi, replacement: "$1 don't" },
                { pattern: /\b(we|they|you)\s+goes\b/gi, replacement: '$1 go' },
            ];
            
            // 수일치 교정을 여러 번 반복 (패턴이 겹칠 수 있으므로)
            let previousText = '';
            let iterations = 0;
            while (previousText !== polished && iterations < 5) {
                previousText = polished;
                subjectVerbAgreement.forEach(({ pattern, replacement }) => {
                    const before = polished;
                    polished = polished.replace(pattern, replacement);
                    if (before !== polished) {
                        console.log(`수일치 교정: "${before}" → "${polished}"`);
                        console.log(`  패턴: ${pattern}, 교체: ${replacement}`);
                    }
                });
                iterations++;
            }
            console.log('수일치 교정 후:', polished);
            
            // 추가: "she don't" 같은 패턴을 더 확실하게 교정
            polished = polished.replace(/\b(she|he|it)\s+don'?t\b/gi, "$1 doesn't");
            polished = polished.replace(/\b(she|he|it)\s+dont\b/gi, "$1 doesn't");
            console.log('don\'t → doesn\'t 추가 교정 후:', polished);
            
            // 3. 일반적인 띄어쓰기 오류 수정
            const commonContractions = [
                // 기본 be 동사
                { pattern: /\bIam\b/gi, replacement: 'I am' },
                { pattern: /\bi am\b/gi, replacement: 'I am' },
                { pattern: /\byouare\b/gi, replacement: 'you are' },
                { pattern: /\bweare\b/gi, replacement: 'we are' },
                { pattern: /\btheyare\b/gi, replacement: 'they are' },
                { pattern: /\bheis\b/gi, replacement: 'he is' },
                { pattern: /\bsheis\b/gi, replacement: 'she is' },
                { pattern: /\bitis\b/gi, replacement: 'it is' },
                
                // 부정형
                { pattern: /\bIdon't\b/gi, replacement: "I don't" },
                { pattern: /\bIdont\b/gi, replacement: "I don't" },
                { pattern: /\bidont\b/gi, replacement: "I don't" },
                { pattern: /\bIcant\b/gi, replacement: "I can't" },
                { pattern: /\bicant\b/gi, replacement: "I can't" },
                { pattern: /\bIwont\b/gi, replacement: "I won't" },
                { pattern: /\biwont\b/gi, replacement: "I won't" },
                { pattern: /\bIwill\b/gi, replacement: 'I will' },
                { pattern: /\biwill\b/gi, replacement: 'I will' },
                
                // 일반 동사
                { pattern: /\bIdid\b/gi, replacement: 'I did' },
                { pattern: /\bidid\b/gi, replacement: 'I did' },
                { pattern: /\bIhave\b/gi, replacement: 'I have' },
                { pattern: /\bihave\b/gi, replacement: 'I have' },
                { pattern: /\bIhad\b/gi, replacement: 'I had' },
                { pattern: /\bihad\b/gi, replacement: 'I had' },
                { pattern: /\bIwas\b/gi, replacement: 'I was' },
                { pattern: /\biwas\b/gi, replacement: 'I was' },
                { pattern: /\bIwere\b/gi, replacement: 'I was' },
                { pattern: /\biwere\b/gi, replacement: 'I was' },
                
                // 일반적인 오류
                { pattern: /\bdont\b/gi, replacement: "don't" },
                { pattern: /\bcant\b/gi, replacement: "can't" },
                { pattern: /\bwont\b/gi, replacement: "won't" },
                { pattern: /\bisnt\b/gi, replacement: "isn't" },
                { pattern: /\baren't\b/gi, replacement: "aren't" },
                { pattern: /\bwasnt\b/gi, replacement: "wasn't" },
                { pattern: /\bwerent\b/gi, replacement: "weren't" },
                { pattern: /\bhavent\b/gi, replacement: "haven't" },
                { pattern: /\bhasnt\b/gi, replacement: "hasn't" },
                { pattern: /\bhadnt\b/gi, replacement: "hadn't" },
                { pattern: /\bdidnt\b/gi, replacement: "didn't" },
                { pattern: /\bdoesnt\b/gi, replacement: "doesn't" },
                { pattern: /\bwouldnt\b/gi, replacement: "wouldn't" },
                { pattern: /\bcouldnt\b/gi, replacement: "couldn't" },
                { pattern: /\bshouldnt\b/gi, replacement: "shouldn't" },
            ];
            
            commonContractions.forEach(({ pattern, replacement }) => {
                const before = polished;
                polished = polished.replace(pattern, replacement);
                if (before !== polished) {
                    console.log(`띄어쓰기 교정: "${before}" → "${polished}"`);
                }
            });
            console.log('띄어쓰기 교정 후:', polished);
            
            // 4. 과거형/과거분사 오류
            const verbTense = [
                { pattern: /\bgoed\b/gi, replacement: 'went' },
                { pattern: /\bwented\b/gi, replacement: 'went' },
                { pattern: /\bcomed\b/gi, replacement: 'came' },
                { pattern: /\brunned\b/gi, replacement: 'ran' },
                { pattern: /\bswimmed\b/gi, replacement: 'swam' },
                { pattern: /\bdrinked\b/gi, replacement: 'drank' },
                { pattern: /\beat\b/gi, replacement: 'ate' }, // "eat"의 과거형은 "ate"이지만 이미 맞으면 유지
                { pattern: /\bfinded\b/gi, replacement: 'found' },
                { pattern: /\bthinked\b/gi, replacement: 'thought' },
                { pattern: /\bbringed\b/gi, replacement: 'brought' },
                { pattern: /\bbuyed\b/gi, replacement: 'bought' },
                { pattern: /\bteached\b/gi, replacement: 'taught' },
                { pattern: /\bcatched\b/gi, replacement: 'caught' },
            ];
            
            verbTense.forEach(({ pattern, replacement }) => {
                polished = polished.replace(pattern, replacement);
            });
            
            // 5. 관사 오류 수정 (a/an)
            polished = polished.replace(/\ba ([aeiouAEIOU][a-z]+)/g, 'an $1');
            polished = polished.replace(/\ban ([bcdfghjklmnpqrstvwxyzBCDFGHJKLMNPQRSTVWXYZ][a-z]+)/g, 'a $1');
            
            // 6. 소유격 오류
            polished = polished.replace(/\bits\b/gi, (match, offset, string) => {
                // "it's"가 아니라 "its"인 경우만 (맥락 파악은 어려우므로 기본 규칙만)
                const before = string.substring(Math.max(0, offset - 10), offset);
                const after = string.substring(offset + match.length, offset + match.length + 5);
                // "it's"가 아닌 경우만 처리
                if (!before.includes("it's") && !after.startsWith("'")) {
                    return match; // 그대로 유지
                }
                return match;
            });
            
            // 7. 구두점 앞뒤 띄어쓰기 정리
            polished = polished.replace(/\s+([,.!?;:])/g, '$1'); // 앞 공백 제거
            polished = polished.replace(/([,.!?])([^\s])/g, '$1 $2'); // 뒤 공백 추가 (없으면)
            
            // 8. 문장 구분 후 대문자로 시작
            polished = polished.replace(/([.!?]\s+)([a-z])/g, (match, p1, p2) => {
                return p1 + p2.toUpperCase();
            });
            
            // 9. 문장 시작 대문자 보장
            const sentences = polished.split(/([.!?]\s+)/);
            polished = sentences.map((part, index) => {
                if (index > 0 && /[.!?]\s+$/.test(sentences[index - 1] || '')) {
                    if (part.length > 0 && /^[a-z]/.test(part)) {
                        return part.charAt(0).toUpperCase() + part.slice(1);
                    }
                } else if (index === 0 && part.length > 0 && /^[a-z]/.test(part)) {
                    return part.charAt(0).toUpperCase() + part.slice(1);
                }
                return part;
            }).join('');
            
            // 10. 문장 끝에 온점이 없으면 추가
            polished = polished.trim();
            if (polished && !/[.!?]$/.test(polished)) {
                polished += '.';
            }
            
            // 11. 마지막 정리: 앞뒤 공백 제거 및 여러 공백 정리
            polished = polished.replace(/\s+/g, ' ');
            polished = polished.trim();
            
            console.log('최종 교정 결과:', polished);
            console.log('원본과 비교:', text, '→', polished);
            
            return polished;
        }
        
        // 문학적 개선 함수
        function enhanceLiterary(text) {
            let enhanced = text;
            
            // 일반적인 단어를 더 문학적인 표현으로 변경
            const literaryReplacements = [
                // 감정 표현
                { pattern: /\bvery happy\b/gi, replacement: 'ecstatic' },
                { pattern: /\bvery sad\b/gi, replacement: 'melancholic' },
                { pattern: /\bvery angry\b/gi, replacement: 'furious' },
                { pattern: /\bvery tired\b/gi, replacement: 'exhausted' },
                { pattern: /\bvery good\b/gi, replacement: 'excellent' },
                { pattern: /\bvery bad\b/gi, replacement: 'dreadful' },
                { pattern: /\bvery nice\b/gi, replacement: 'delightful' },
                
                // 동사 개선
                { pattern: /\bgo\b/gi, replacement: 'proceed' },
                { pattern: /\bwent\b/gi, replacement: 'ventured' },
                { pattern: /\bget\b/gi, replacement: 'obtain' },
                { pattern: /\bgot\b/gi, replacement: 'acquired' },
                { pattern: /\bsee\b/gi, replacement: 'perceive' },
                { pattern: /\bsaw\b/gi, replacement: 'witnessed' },
                { pattern: /\bfeel\b/gi, replacement: 'experience' },
                { pattern: /\bfelt\b/gi, replacement: 'sensed' },
                { pattern: /\bthink\b/gi, replacement: 'contemplate' },
                { pattern: /\bthought\b/gi, replacement: 'pondered' },
                { pattern: /\bsay\b/gi, replacement: 'utter' },
                { pattern: /\bsaid\b/gi, replacement: 'expressed' },
                { pattern: /\bmake\b/gi, replacement: 'create' },
                { pattern: /\bmade\b/gi, replacement: 'crafted' },
                { pattern: /\bdo\b/gi, replacement: 'accomplish' },
                { pattern: /\bdid\b/gi, replacement: 'performed' },
                
                // 형용사 개선
                { pattern: /\bbig\b/gi, replacement: 'substantial' },
                { pattern: /\bsmall\b/gi, replacement: 'diminutive' },
                { pattern: /\bimportant\b/gi, replacement: 'significant' },
                { pattern: /\bbeautiful\b/gi, replacement: 'breathtaking' },
                { pattern: /\bpretty\b/gi, replacement: 'elegant' },
                { pattern: /\binteresting\b/gi, replacement: 'captivating' },
                { pattern: /\bamazing\b/gi, replacement: 'remarkable' },
                
                // 부사 개선
                { pattern: /\bquickly\b/gi, replacement: 'swiftly' },
                { pattern: /\bslowly\b/gi, replacement: 'gradually' },
                { pattern: /\bcarefully\b/gi, replacement: 'meticulously' },
                { pattern: /\bquietly\b/gi, replacement: 'silently' },
                
                // 구문 개선
                { pattern: /\ba lot of\b/gi, replacement: 'numerous' },
                { pattern: /\blots of\b/gi, replacement: 'abundant' },
                { pattern: /\ba lot\b/gi, replacement: 'considerably' },
                { pattern: /\bkind of\b/gi, replacement: 'somewhat' },
                { pattern: /\bsort of\b/gi, replacement: 'rather' },
            ];
            
            literaryReplacements.forEach(({ pattern, replacement }) => {
                enhanced = enhanced.replace(pattern, replacement);
            });
            
            // 문장 구조 개선: "I am" -> "I find myself", "I feel" -> "I sense"
            enhanced = enhanced.replace(/\bI am\b/gi, 'I find myself');
            enhanced = enhanced.replace(/\bI feel\b/gi, 'I sense');
            enhanced = enhanced.replace(/\bI think\b/gi, 'I believe');
            enhanced = enhanced.replace(/\bI see\b/gi, 'I perceive');
            
            return enhanced;
        }
        
        // AI 기반 문법 교정 사용
        let polishedText = await polishTextWithAI(text);
        
        // 문학적 모드면 추가 개선
        if (mode === 'literary') {
            polishedText = enhanceLiterary(polishedText);
            console.log(`문학적 개선: "${text.substring(0, 50)}" → "${polishedText.substring(0, 50)}"`);
        } else {
            console.log(`AI 문법 교정: "${text.substring(0, 50)}" → "${polishedText.substring(0, 50)}"`);
        }
        
        res.json({ 
            original: text,
            polished: polishedText 
        });
    } catch (error) {
        console.error('Polish error:', error);
        res.status(500).json({ error: error.message || 'Internal server error' });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📄 Open http://localhost:${PORT}/index.html in your browser`);
});


