import { NextRequest, NextResponse } from 'next/server';
import { readFile, writeFile, mkdir } from 'fs/promises';
import { join } from 'path';

const JSONLAR_DIR = join(process.cwd(), 'jsonlar');

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ filename: string }> }
) {
  try {
    const { filename } = await params;
    if (!filename.endsWith('.json')) {
      return NextResponse.json(
        { error: 'Geçersiz dosya formatı' },
        { status: 400 }
      );
    }

    const filePath = join(JSONLAR_DIR, filename);
    const fileContent = await readFile(filePath, 'utf-8');
    const jsonData = JSON.parse(fileContent);

    return NextResponse.json(jsonData);
  } catch (error) {
    console.error('Dosya okuma hatası:', error);
    return NextResponse.json(
      { error: 'Dosya okunamadı' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ filename: string }> }
) {
  try {
    const { filename } = await params;
    const content = await request.json();

    if (!filename.endsWith('.json')) {
      return NextResponse.json(
        { error: 'Geçersiz dosya formatı' },
        { status: 400 }
      );
    }

    // Klasör yoksa oluştur
    await mkdir(JSONLAR_DIR, { recursive: true });

    const filePath = join(JSONLAR_DIR, filename);
    await writeFile(filePath, JSON.stringify(content, null, 2), 'utf-8');

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Dosya güncelleme hatası:', error);
    return NextResponse.json(
      { error: 'Dosya güncellenemedi' },
      { status: 500 }
    );
  }
}

