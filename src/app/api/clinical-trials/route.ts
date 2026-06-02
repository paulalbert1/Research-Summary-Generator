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
  const cwid = searchParams.get('cwid');
  
  if (!cwid) {
    return NextResponse.json({ error: 'Missing cwid parameter' }, { status: 400 });
  }

  try {
    const connection = await mysql.createConnection(dbConfig);
    
    const [rows] = await connection.execute(
      `SELECT
        cwid,
        title,
        protocolType,
        c.nctNumber,
        overallCurrentStatus,
        phases,
        briefSummary
      FROM clinical_trials c
      LEFT JOIN clinical_trials_details d
        ON c.nctNumber COLLATE utf8mb4_general_ci = d.nctNumber
      WHERE cwid = ?`,
      [cwid]
    );

    await connection.end();

    return NextResponse.json(rows);
  } catch (error) {
    console.error('Error fetching clinical trials:', error);
    return NextResponse.json({ error: 'Failed to fetch clinical trials' }, { status: 500 });
  }
} 