import { NextRequest, NextResponse } from 'next/server';
import mysql from 'mysql2/promise';

const dbConfig = {
  host: process.env.RECITERDB_HOST,
  user: process.env.RECITERDB_USER,
  password: process.env.RECITERDB_PASSWORD,
  database: process.env.RECITERDB_NAME,
};

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const query = searchParams.get('query') || '';
  if (!query || query.length < 1) {
    return NextResponse.json([]);
  }
  try {
    const connection = await mysql.createConnection(dbConfig);
    const [rows] = await connection.execute(
      `SELECT cwid, surname, givenName FROM identity WHERE fullTimeFaculty = 'yes' AND (surname LIKE ? OR givenName LIKE ? OR cwid LIKE ?) LIMIT 20`,
      [`${query}%`, `${query}%`, `${query}%`]
    );
    await connection.end();
    return NextResponse.json(rows);
  } catch (error) {
    console.error('DB error:', error);
    return NextResponse.json({ error: 'Database error' }, { status: 500 });
  }
} 