'use client';

import { useState, useEffect } from 'react';

interface FAQ {
  question: string;
  answer: string;
}

export default function Home() {
  const [darkMode, setDarkMode] = useState(false);
  const [keyword, setKeyword] = useState('');
  const [siteTitle, setSiteTitle] = useState('');
  const [heroTitle, setHeroTitle] = useState('');
  const [heroDescription, setHeroDescription] = useState('');
  const [dentalImplantsTitle, setDentalImplantsTitle] = useState('');
  const [dentalImplantsText, setDentalImplantsText] = useState('');
  const [beforeAfterTitle, setBeforeAfterTitle] = useState('');
  const [beforeAfterDescription, setBeforeAfterDescription] = useState('');
  const [faqs, setFaqs] = useState<FAQ[]>([{ question: '', answer: '' }]);
  const [isGenerating, setIsGenerating] = useState(false);

  useEffect(() => {
    const isDark = localStorage.getItem('darkMode') === 'true';
    setDarkMode(isDark);
    if (isDark) {
      document.documentElement.classList.add('dark');
    }
  }, []);

  const toggleDarkMode = () => {
    const newDarkMode = !darkMode;
    setDarkMode(newDarkMode);
    localStorage.setItem('darkMode', String(newDarkMode));
    if (newDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const addFAQ = () => {
    setFaqs([...faqs, { question: '', answer: '' }]);
  };

  const removeFAQ = (index: number) => {
    setFaqs(faqs.filter((_, i) => i !== index));
  };

  const updateFAQ = (index: number, field: 'question' | 'answer', value: string) => {
    const updated = [...faqs];
    updated[index][field] = value;
    setFaqs(updated);
  };

  const generateWithAI = async () => {
    if (!keyword.trim()) {
      alert('Lütfen önce keyword giriniz');
      return;
    }

    setIsGenerating(true);
    try {
      const response = await fetch('/api/generate-content', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ keyword }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        alert(`Hata: ${errorData.error || 'İçerik oluşturulamadı'}`);
        setIsGenerating(false);
        return;
      }

      const data = await response.json();

      // Form alanlarını doldur
      if (data.siteTitle) setSiteTitle(data.siteTitle);
      if (data.heroTitle) setHeroTitle(data.heroTitle);
      if (data.heroDescription) setHeroDescription(data.heroDescription);
      if (data.dentalImplantsTitle) setDentalImplantsTitle(data.dentalImplantsTitle);
      if (data.dentalImplantsText) setDentalImplantsText(data.dentalImplantsText);
      if (data.beforeAfterTitle) setBeforeAfterTitle(data.beforeAfterTitle);
      if (data.beforeAfterDescription) setBeforeAfterDescription(data.beforeAfterDescription);
      if (data.faqs && Array.isArray(data.faqs) && data.faqs.length > 0) {
        setFaqs(data.faqs);
      }
    } catch (error) {
      console.error('AI içerik oluşturma hatası:', error);
      alert('İçerik oluşturulurken bir hata oluştu');
    } finally {
      setIsGenerating(false);
    }
  };

  const generateJSON = () => {
    if (!keyword.trim()) {
      alert('Lütfen keyword giriniz');
      return;
    }

    const jsonData = {
      keyword: keyword,
      slug: keyword.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''),
      siteTitle: siteTitle,
      hero: {
        title: heroTitle,
        description: heroDescription
      },
      dentalImplants: {
        title: dentalImplantsTitle,
        text: dentalImplantsText
      },
      beforeAfter: {
        title: beforeAfterTitle,
        description: beforeAfterDescription
      },
      faq: faqs.filter(item => item.question.trim() || item.answer.trim())
    };

    const jsonString = JSON.stringify(jsonData, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${keyword.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">JSON Oluşturucu</h1>
          <button
            onClick={toggleDarkMode}
            className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white rounded-md hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
          >
            {darkMode ? 'Açık Mod' : 'Koyu Mod'}
          </button>
        </div>
        
        <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Keyword (Slug)
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                placeholder="Örn: dental-implants-istanbul"
              />
              <button
                onClick={generateWithAI}
                disabled={isGenerating || !keyword.trim()}
                className="px-6 py-2 bg-green-600 text-white font-medium rounded-md hover:bg-green-700 transition-colors focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                {isGenerating ? 'Oluşturuluyor...' : 'AI ile Doldur'}
              </button>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Site Title
            </label>
            <input
              type="text"
              value={siteTitle}
              onChange={(e) => setSiteTitle(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
              placeholder="Site başlığı"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Hero Title
            </label>
            <input
              type="text"
              value={heroTitle}
              onChange={(e) => setHeroTitle(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent mb-3 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
              placeholder="Hero başlığı"
            />
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Hero Description
            </label>
            <textarea
              value={heroDescription}
              onChange={(e) => setHeroDescription(e.target.value)}
              rows={4}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
              placeholder="Hero açıklaması"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Dental Implants Title
            </label>
            <input
              type="text"
              value={dentalImplantsTitle}
              onChange={(e) => setDentalImplantsTitle(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent mb-3 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
              placeholder="Dental implants başlığı"
            />
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Dental Implants Metin
            </label>
            <textarea
              value={dentalImplantsText}
              onChange={(e) => setDentalImplantsText(e.target.value)}
              rows={4}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
              placeholder="Dental implants metni"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Before After Title
            </label>
            <input
              type="text"
              value={beforeAfterTitle}
              onChange={(e) => setBeforeAfterTitle(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent mb-3 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
              placeholder="Before after başlığı"
            />
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Before After Açıklama
            </label>
            <textarea
              value={beforeAfterDescription}
              onChange={(e) => setBeforeAfterDescription(e.target.value)}
              rows={4}
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
              placeholder="Açıklama"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              FAQ Sorular ve Cevaplar
            </label>
            <div className="space-y-4">
              {faqs.map((item, index) => (
                <div key={index} className="border border-gray-200 dark:border-gray-700 rounded-md p-4">
                  <div className="flex justify-between items-center mb-3">
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">FAQ {index + 1}</span>
                    {faqs.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeFAQ(index)}
                        className="text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 text-sm font-medium"
                      >
                        Sil
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={item.question}
                    onChange={(e) => updateFAQ(index, 'question', e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent mb-3 bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                    placeholder="Soru"
                  />
                  <textarea
                    value={item.answer}
                    onChange={(e) => updateFAQ(index, 'answer', e.target.value)}
                    rows={3}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                    placeholder="Cevap"
                  />
                </div>
              ))}
              <button
                type="button"
                onClick={addFAQ}
                className="w-full py-2 px-4 border border-gray-300 dark:border-gray-600 rounded-md text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                + FAQ Ekle
              </button>
            </div>
          </div>

          <button
            onClick={generateJSON}
            className="w-full py-3 px-4 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-700 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          >
            JSON Dosyası Oluştur
          </button>
        </div>
      </div>
    </div>
  );
}
