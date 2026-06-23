import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;
    const eventId = formData.get('eventId') as string;
    const guestId = formData.get('guestId') as string;

    if (!file || !eventId || !guestId) {
      return NextResponse.json({ error: 'File, eventId, and guestId are required' }, { status: 400 });
    }

    const event = await prisma.event.findUnique({ where: { id: eventId } });
    if (!event) {
      return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    }

    // Check upload limits
    const uploadCount = await prisma.media.count({
      where: { eventId, guestId },
    });

    if (uploadCount >= event.maxPhotosPerGuest) {
      return NextResponse.json({ error: 'Upload limit reached' }, { status: 403 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Ensure upload directory exists
    const uploadDir = join(process.cwd(), 'public', 'uploads');
    try {
      await mkdir(uploadDir, { recursive: true });
    } catch (e) {
      // Ignore if directory exists
    }

    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const filename = `${uniqueSuffix}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
    const filepath = join(uploadDir, filename);

    await writeFile(filepath, buffer);

    const type = file.type.startsWith('video/') ? 'VIDEO' : 'IMAGE';
    const publicUrl = `/uploads/${filename}`;

    const media = await prisma.media.create({
      data: {
        eventId,
        guestId,
        url: publicUrl,
        type,
        // Optional: auto-approve or require admin approval
        isApproved: false, 
      },
    });

    return NextResponse.json(media);
  } catch (error) {
    console.error('Error uploading file:', error);
    return NextResponse.json({ error: 'Failed to upload file' }, { status: 500 });
  }
}
