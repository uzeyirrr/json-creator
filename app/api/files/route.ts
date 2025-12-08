import { NextRequest, NextResponse } from 'next/server';
import { readdir, readFile, writeFile, mkdir } from 'fs/promises';
import { join } from 'path';

const JSONLAR_DIR = join(process.cwd(), 'jsonlar');

export async function GET() {
  try {
    // Klasör yoksa oluştur
    try {
      await mkdir(JSONLAR_DIR, { recursive: true });
    } catch (error) {
      // Klasör zaten varsa hata vermez
    }

    const files = await readdir(JSONLAR_DIR);
    const jsonFiles = files
      .filter(file => file.endsWith('.json'))
      .map(file => ({
        name: file,
        keyword: file.replace('.json', '')
      }))
      .sort((a, b) => b.name.localeCompare(a.name));

    return NextResponse.json(jsonFiles);
  } catch (error) {
    console.error('Dosya listesi okuma hatası:', error);
    return NextResponse.json(
      { error: 'Dosyalar okunamadı' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const { filename, content } = await request.json();

    if (!filename || !content) {
      return NextResponse.json(
        { error: 'Dosya adı ve içerik gerekli' },
        { status: 400 }
      );
    }

    // Klasör yoksa oluştur
    await mkdir(JSONLAR_DIR, { recursive: true });

    const filePath = join(JSONLAR_DIR, filename.endsWith('.json') ? filename : `${filename}.json`);
    await writeFile(filePath, JSON.stringify(content, null, 2), 'utf-8');

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Dosya kaydetme hatası:', error);
    return NextResponse.json(
      { error: 'Dosya kaydedilemedi' },
      { status: 500 }
    );
  }
}

