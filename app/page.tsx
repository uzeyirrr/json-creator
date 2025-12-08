'use client';

import { useState, useEffect } from 'react';

interface FAQ {
  question: string;
  answer: string;
}

interface FileItem {
  name: string;
  keyword: string;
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
  const [files, setFiles] = useState<FileItem[]>([]);
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [isLoadingFiles, setIsLoadingFiles] = useState(false);
  const [sectionOrder, setSectionOrder] = useState<string[]>([
    "smile",
    "smile-with-lema",
    "dental-implant-turkey",
    "treatments",
    "patient-stories",
    "before-after",
    "faq",
    "testimonials",
    "partners",
    "ready-experience"
  ]);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  useEffect(() => {
    const isDark = localStorage.getItem('darkMode') === 'true';
    setDarkMode(isDark);
    if (isDark) {
      document.documentElement.classList.add('dark');
    }
    loadFiles();
  }, []);

  const loadFiles = async () => {
    setIsLoadingFiles(true);
    try {
      const response = await fetch('/api/files');
      if (response.ok) {
        const data = await response.json();
        setFiles(data);
      }
    } catch (error) {
      console.error('Dosyalar yüklenemedi:', error);
    } finally {
      setIsLoadingFiles(false);
    }
  };

  const loadFile = async (filename: string) => {
    try {
      const response = await fetch(`/api/files/${filename}`);
      if (!response.ok) {
        alert('Dosya yüklenemedi');
        return;
      }
      const data = await response.json();

      // Form alanlarını doldur
      if (data.keyword) setKeyword(data.keyword);
      
      // Yeni yapı (locales.en) veya eski yapı desteği
      const localeData = data.locales?.en || data;
      
      if (data.sectionOrder && Array.isArray(data.sectionOrder)) {
        setSectionOrder(data.sectionOrder);
      }
      
      if (localeData.siteTitle) setSiteTitle(localeData.siteTitle);
      if (localeData.hero?.title) setHeroTitle(localeData.hero.title);
      if (localeData.hero?.description) setHeroDescription(localeData.hero.description);
      if (localeData.dentalImplants?.title) setDentalImplantsTitle(localeData.dentalImplants.title);
      if (localeData.dentalImplants?.text) setDentalImplantsText(localeData.dentalImplants.text);
      if (localeData.beforeAfter?.title) setBeforeAfterTitle(localeData.beforeAfter.title);
      if (localeData.beforeAfter?.description) setBeforeAfterDescription(localeData.beforeAfter.description);
      if (localeData.faq && Array.isArray(localeData.faq) && localeData.faq.length > 0) {
        setFaqs(localeData.faq);
      } else {
        setFaqs([{ question: '', answer: '' }]);
      }

      setSelectedFile(filename);
    } catch (error) {
      console.error('Dosya yükleme hatası:', error);
      alert('Dosya yüklenirken bir hata oluştu');
    }
  };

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
      } else if (data.faq && Array.isArray(data.faq) && data.faq.length > 0) {
        setFaqs(data.faq);
      }
    } catch (error) {
      console.error('AI içerik oluşturma hatası:', error);
      alert('İçerik oluşturulurken bir hata oluştu');
    } finally {
      setIsGenerating(false);
    }
  };

  const generateJSON = async () => {
    if (!keyword.trim()) {
      alert('Lütfen keyword giriniz');
      return;
    }

    const slug = keyword.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');

    const jsonData = {
      sectionOrder: sectionOrder,
      keyword: keyword,
      slug: slug,
      defaultLocale: "en",
      locales: {
        en: {
          siteTitle: siteTitle,
          iframes: {
            consultationForm: "",
            whatsapp: ""
          },
          hero: {
            title: heroTitle,
            description: heroDescription,
            videoSrc: "",
            images: []
          },
          videos: {
            smileWithLema: [],
            patientStories: []
          },
          images: {
            celebrity: {
              mobile: "",
              desktop: ""
            },
            beforeAfter: []
          },
          dentalImplants: {
            title: dentalImplantsTitle,
            text: dentalImplantsText
          },
          beforeAfter: {
            title: beforeAfterTitle,
            description: beforeAfterDescription
          },
          sections: {
            smileWithLema: {
              title: ""
            },
            treatments: {
              title: ""
            },
            patientStories: {
              title: "",
              subtitle: ""
            },
            readyExperience: {
              title: "",
              subtitle: "",
              yesButton: "",
              noButton: "",
              confirmTitle: "",
              confirmMessage: ""
            }
          },
          faq: faqs.filter(item => item.question.trim() || item.answer.trim())
        }
      }
    };

    const filename = `${keyword.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')}.json`;

    // Dosyayı kaydet
    try {
      const saveResponse = await fetch('/api/files', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ filename, content: jsonData }),
      });

      if (saveResponse.ok) {
        await loadFiles();
        setSelectedFile(filename);
      }
    } catch (error) {
      console.error('Dosya kaydetme hatası:', error);
    }

    // Dosyayı indir
    const jsonString = JSON.stringify(jsonData, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const saveFile = async () => {
    if (!selectedFile) {
      alert('Lütfen önce bir dosya seçin veya yeni bir keyword girin');
      return;
    }

    const slug = keyword.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');

    // Mevcut dosyayı yükle ve yapıyı koru
    let existingData: any = {};
    try {
      const loadResponse = await fetch(`/api/files/${selectedFile}`);
      if (loadResponse.ok) {
        existingData = await loadResponse.json();
      }
    } catch (error) {
      console.error('Mevcut dosya yüklenemedi:', error);
    }

    // Yeni yapıya göre güncelle
    const jsonData = {
      sectionOrder: sectionOrder,
      keyword: keyword,
      slug: slug,
      defaultLocale: existingData.defaultLocale || "en",
      locales: {
        ...existingData.locales,
        en: {
          ...existingData.locales?.en,
          siteTitle: siteTitle,
          hero: {
            ...existingData.locales?.en?.hero,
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
        }
      }
    };

    try {
      const response = await fetch(`/api/files/${selectedFile}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(jsonData),
      });

      if (response.ok) {
        alert('Dosya kaydedildi');
        await loadFiles();
      } else {
        alert('Dosya kaydedilemedi');
      }
    } catch (error) {
      console.error('Dosya kaydetme hatası:', error);
      alert('Dosya kaydedilirken bir hata oluştu');
    }
  };

  const clearForm = () => {
    setKeyword('');
    setSiteTitle('');
    setHeroTitle('');
    setHeroDescription('');
    setDentalImplantsTitle('');
    setDentalImplantsText('');
    setBeforeAfterTitle('');
    setBeforeAfterDescription('');
    setFaqs([{ question: '', answer: '' }]);
    setSelectedFile(null);
    setSectionOrder([
      "smile",
      "smile-with-lema",
      "dental-implant-turkey",
      "treatments",
      "patient-stories",
      "before-after",
      "faq",
      "testimonials",
      "partners",
      "ready-experience"
    ]);
  };

  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    if (draggedIndex === null) return;

    const newOrder = [...sectionOrder];
    const draggedItem = newOrder[draggedIndex];
    newOrder.splice(draggedIndex, 1);
    newOrder.splice(dropIndex, 0, draggedItem);

    setSectionOrder(newOrder);
    setDraggedIndex(null);
  };

  const getSectionLabel = (section: string) => {
    const labels: { [key: string]: string } = {
      "smile": "Smile",
      "smile-with-lema": "Smile with Lema",
      "dental-implant-turkey": "Dental Implant Turkey",
      "treatments": "Treatments",
      "patient-stories": "Patient Stories",
      "before-after": "Before After",
      "faq": "FAQ",
      "testimonials": "Testimonials",
      "partners": "Partners",
      "ready-experience": "Ready Experience"
    };
    return labels[section] || section;
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex">
      {/* Sidebar */}
      <div className="w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 p-4 overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white">JSON Dosyaları</h2>
          <button
            onClick={loadFiles}
            className="text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200"
            title="Yenile"
          >
            ↻
          </button>
        </div>
        {isLoadingFiles ? (
          <div className="text-gray-500 dark:text-gray-400 text-sm">Yükleniyor...</div>
        ) : files.length === 0 ? (
          <div className="text-gray-500 dark:text-gray-400 text-sm">Henüz dosya yok</div>
        ) : (
          <div className="space-y-2">
            {files.map((file) => (
              <button
                key={file.name}
                onClick={() => loadFile(file.name)}
                className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors ${
                  selectedFile === file.name
                    ? 'bg-blue-100 dark:bg-blue-900 text-blue-900 dark:text-blue-100'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }`}
              >
                {file.keyword}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Main Content */}
      <div className="flex-1 py-12 px-4 sm:px-6 lg:px-8 overflow-y-auto">
        <div className="max-w-4xl mx-auto">
          <div className="flex justify-between items-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">JSON Oluşturucu</h1>
            <div className="flex gap-2">
              {selectedFile && (
                <button
                  onClick={saveFile}
                  className="px-4 py-2 bg-yellow-600 text-white font-medium rounded-md hover:bg-yellow-700 transition-colors"
                >
                  Kaydet
                </button>
              )}
              <button
                onClick={clearForm}
                className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white rounded-md hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
              >
                Temizle
              </button>
              <button
                onClick={toggleDarkMode}
                className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white rounded-md hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
              >
                {darkMode ? 'Açık Mod' : 'Koyu Mod'}
              </button>
            </div>
          </div>
          
          <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-6 space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Section Order (Sürükle-Bırak ile Düzenle)
              </label>
              <div className="space-y-2 border border-gray-200 dark:border-gray-700 rounded-md p-4 bg-gray-50 dark:bg-gray-900">
                {sectionOrder.map((section, index) => (
                  <div
                    key={section}
                    draggable
                    onDragStart={() => handleDragStart(index)}
                    onDragOver={(e) => handleDragOver(e, index)}
                    onDrop={(e) => handleDrop(e, index)}
                    className={`flex items-center gap-2 p-3 rounded-md cursor-move transition-colors ${
                      draggedIndex === index
                        ? 'bg-blue-200 dark:bg-blue-800 opacity-50'
                        : 'bg-white dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-600'
                    }`}
                  >
                    <span className="text-gray-400 dark:text-gray-500">☰</span>
                    <span className="flex-1 text-sm font-medium text-gray-700 dark:text-gray-300">
                      {getSectionLabel(section)}
                    </span>
                    <span className="text-xs text-gray-500 dark:text-gray-400">{section}</span>
                  </div>
                ))}
              </div>
            </div>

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
    </div>
  );
}
