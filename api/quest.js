import Anthropic from '@anthropic-ai/sdk';

// 카카오 5대 핵심 가치
const kakaoValues = [
  "Go to the Basic!",
  "Stay Humble",
  "Think Different",
  "Better Together",
  "Great People"
];

export default async function handler(req, res) {
  // CORS 헤더 설정
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // OPTIONS 요청 처리 (preflight)
  if (req.method === 'OPTIONS') {
    res.status(200).end();
    return;
  }

  // API 키 확인
  if (!process.env.ANTHROPIC_API_KEY) {
    return res.status(500).json({
      error: 'API key not configured',
      fallback: {
        value: "Go to the Basic!",
        title: "오늘 동료 3명에게\n먼저 인사하기",
        description: "기본에 충실한 것이 가장 중요합니다. 따뜻한 인사로 하루를 시작해보세요!"
      }
    });
  }

  try {
    const anthropic = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY,
    });

    // 랜덤 가치 선택
    const selectedValue = kakaoValues[Math.floor(Math.random() * kakaoValues.length)];

    // Claude API 호출
    const message = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 300,
      messages: [{
        role: 'user',
        content: `카카오의 핵심 가치 "${selectedValue}"를 바탕으로 신입 사원이 오늘 실천할 수 있는 간단하고 구체적인 퀘스트를 하나 만들어주세요.

다음 형식으로 작성해주세요:
제목: [20자 이내의 짧은 행동 지향적 제목]
설명: [40자 이내의 따뜻하고 동기부여가 되는 한 줄 설명]

예시:
제목: 오늘 동료 3명에게 먼저 인사하기
설명: 기본에 충실한 것이 가장 중요합니다. 따뜻한 인사로 하루를 시작해보세요!

중요: 제목과 설명만 작성하고, 다른 설명이나 추가 텍스트는 넣지 마세요.`
      }]
    });

    // 응답 파싱
    const responseText = message.content[0].text;
    const lines = responseText.trim().split('\n').filter(line => line.trim());

    let title = "오늘의 퀘스트";
    let description = "새로운 도전을 시작해보세요!";

    // 제목과 설명 추출
    for (const line of lines) {
      if (line.includes('제목:')) {
        title = line.replace('제목:', '').trim();
      } else if (line.includes('설명:')) {
        description = line.replace('설명:', '').trim();
      }
    }

    // 응답 반환
    res.status(200).json({
      value: selectedValue,
      title: title,
      description: description,
      generated: true
    });

  } catch (error) {
    console.error('Error calling Claude API:', error);

    // 에러 시 기본 퀘스트 반환
    const fallbackQuests = [
      {
        value: "Go to the Basic!",
        title: "오늘 동료 3명에게\n먼저 인사하기",
        description: "기본에 충실한 것이 가장 중요합니다. 따뜻한 인사로 하루를 시작해보세요!"
      },
      {
        value: "Stay Humble",
        title: "동료의 좋은 점\n3가지 찾아 칭찬하기",
        description: "겸손한 마음으로 다른 사람의 장점을 발견하고 인정해주세요."
      },
      {
        value: "Think Different",
        title: "익숙한 업무를\n새로운 방식으로 해결하기",
        description: "오늘 하나의 업무를 평소와 다른 창의적인 방법으로 접근해보세요."
      }
    ];

    const fallback = fallbackQuests[Math.floor(Math.random() * fallbackQuests.length)];

    res.status(200).json({
      ...fallback,
      generated: false,
      error: 'Using fallback quest'
    });
  }
}
