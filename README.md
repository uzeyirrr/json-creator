Bu proje, diş hastanesi için JSON içerik oluşturucu bir uygulamadır. Keyword'e göre AI ile otomatik içerik üretir.

## Kurulum

1. Projeyi klonlayın veya indirin
2. Bağımlılıkları yükleyin:
```bash
npm install
```

3. `.env.local` dosyası oluşturun ve OpenAI API key'inizi ekleyin:
```
OPENAI_API_KEY=your_openai_api_key_here
```

## Kullanım

Geliştirme sunucusunu başlatın:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Tarayıcınızda [http://localhost:3000](http://localhost:3000) adresini açın.

## Özellikler

- Keyword'e göre AI ile otomatik içerik oluşturma
- Site title, hero title/description, dental implants, before after ve FAQ içerikleri
- Dark mode desteği
- JSON dosyası olarak indirme
- Diş hastanesi için özelleştirilmiş içerik üretimi

## AI ile İçerik Oluşturma

1. Keyword alanına bir keyword girin (örn: "dental-implants-istanbul")
2. "AI ile Doldur" butonuna tıklayın
3. AI, keyword'e göre tüm form alanlarını otomatik olarak dolduracaktır
4. İsterseniz içerikleri düzenleyebilirsiniz
5. "JSON Dosyası Oluştur" butonu ile JSON dosyasını indirin

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
