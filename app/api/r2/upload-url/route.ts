import { NextRequest, NextResponse } from 'next/server';
import { S3Client, PutObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { createClient } from '@supabase/supabase-js';

export const runtime = 'nodejs';

export async function POST(request: NextRequest) {
  try {
    const authorization = request.headers.get('authorization') || '';
    const token = authorization.startsWith('Bearer ') ? authorization.slice(7) : '';
    if (!token) return NextResponse.json({ error: 'Sessão não informada.' }, { status: 401 });

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    const adminEmail = (process.env.NEXT_PUBLIC_ADMIN_EMAIL || 'maicomgs@gmail.com').toLowerCase();
    if (!supabaseUrl || !supabaseAnonKey) return NextResponse.json({ error: 'Supabase não configurado no servidor.' }, { status: 500 });

    const supabase = createClient(supabaseUrl, supabaseAnonKey, { auth: { persistSession: false } });
    const { data, error } = await supabase.auth.getUser(token);
    if (error || data.user?.email?.toLowerCase() !== adminEmail) {
      return NextResponse.json({ error: 'Acesso não autorizado.' }, { status: 403 });
    }

    const body = await request.json();
    const fileName = String(body.fileName || 'arquivo').slice(0, 180);
    const contentType = String(body.contentType || 'application/octet-stream');
    const size = Number(body.size || 0);
    if (!size || size > 200 * 1024 * 1024) return NextResponse.json({ error: 'O arquivo deve ter até 200 MB.' }, { status: 400 });

    const accountId = process.env.R2_ACCOUNT_ID;
    const accessKeyId = process.env.R2_ACCESS_KEY_ID;
    const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;
    const bucket = process.env.R2_BUCKET_NAME;
    const publicUrl = process.env.R2_PUBLIC_URL?.replace(/\/$/, '');
    if (!accountId || !accessKeyId || !secretAccessKey || !bucket || !publicUrl) {
      return NextResponse.json({ error: 'Configure R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY, R2_BUCKET_NAME e R2_PUBLIC_URL na Vercel.' }, { status: 500 });
    }

    const s3 = new S3Client({ region: 'auto', endpoint: `https://${accountId}.r2.cloudflarestorage.com`, credentials: { accessKeyId, secretAccessKey } });
    const safeName = fileName.replace(/[^a-zA-Z0-9._-]/g, '_');
    const key = `downloads/${crypto.randomUUID()}-${safeName}`;
    const command = new PutObjectCommand({ Bucket: bucket, Key: key, ContentType: contentType });
    const uploadUrl = await getSignedUrl(s3, command, { expiresIn: 900 });
    return NextResponse.json({ uploadUrl, key, fileUrl: `${publicUrl}/${key}` });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Falha ao preparar upload no R2.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
