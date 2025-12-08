import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const { keyword } = await request.json();

    if (!keyword) {
      return NextResponse.json(
        { error: 'Keyword gerekli' },
        { status: 400 }
      );
    }

    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: 'OpenAI API key bulunamadı' },
        { status: 500 }
      );
    }

    const prompt = `You are a content creator assistant for a dental clinic. Based on the given keyword, create content in the following JSON format. All content must be in English and related to dental health and dental treatments.

Keyword: ${keyword}

Create content in the following JSON format (only the content fields, not the full structure):
{
  "siteTitle": "Site title (based on keyword)",
  "heroTitle": "Hero section title (attractive and relevant to keyword)",
  "heroDescription": "Hero section description (2-3 sentences, based on keyword)",
  "dentalImplantsTitle": "Dental implants title",
  "dentalImplantsText": "Detailed description about dental implants (3-4 sentences)",
  "beforeAfterTitle": "Before After title",
  "beforeAfterDescription": "Before After description (2-3 sentences)",
  "faqs": [
    {
      "question": "First frequently asked question",
      "answer": "Answer to the first question"
    },
    {
      "question": "Second frequently asked question",
      "answer": "Answer to the second question"
    },
    {
      "question": "Third frequently asked question",
      "answer": "Answer to the third question"
    },
    {
      "question": "Fourth frequently asked question",
      "answer": "Answer to the fourth question"
    },
    {
      "question": "Fifth frequently asked question",
      "answer": "Answer to the fifth question"
    }
  ]
}

Respond only in JSON format, do not add any other explanation.`;

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'You are an expert content creator assistant for a dental clinic. All content must be in English and related to dental health and dental treatments.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 2000,
      }),
    });

    if (!response.ok) {
      const errorData = await response.text();
      return NextResponse.json(
        { error: `OpenAI API hatası: ${errorData}` },
        { status: response.status }
      );
    }

    const data = await response.json();
    const content = data.choices[0]?.message?.content;

    if (!content) {
      return NextResponse.json(
        { error: 'AI yanıtı alınamadı' },
        { status: 500 }
      );
    }

    // JSON'u parse et
    let parsedContent;
    try {
      // Eğer içerik markdown code block içindeyse temizle
      const cleanedContent = content.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      parsedContent = JSON.parse(cleanedContent);
    } catch (parseError) {
      return NextResponse.json(
        { error: 'AI yanıtı parse edilemedi', rawContent: content },
        { status: 500 }
      );
    }

    return NextResponse.json(parsedContent);
  } catch (error) {
    console.error('API hatası:', error);
    return NextResponse.json(
      { error: 'Sunucu hatası', details: error instanceof Error ? error.message : 'Bilinmeyen hata' },
      { status: 500 }
    );
  }
}

