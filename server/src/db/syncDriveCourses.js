import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { closeAllPools, getPool, sql } from './connection.js';
import { initDb } from './initDb.js';

const execFileAsync = promisify(execFile);

const DRIVE_ACCOUNT = '0352396759asd@gmail.com';
const FOLDER_MIME = 'application/vnd.google-apps.folder';

const COURSES_TO_SYNC = [
  {
    slug: '48-ngay-lay-goc-tieng-anh-co-mai-phuong',
    title: '48 Ngày Lấy Gốc Tiếng Anh Toàn Diện',
    instructor: 'Cô Vũ Thị Mai Phương',
    category: 'English',
    level: 'A1-B1',
    description:
      'Lộ trình 48 ngày xây nền tảng ngữ âm, từ vựng, thì động từ và luyện nghe giao tiếp từ mất gốc cùng Cô Mai Phương (kèm bài giảng, PDF bài tập & đáp án).',
    driveFolderId: '1GqdVdM_wDRUK0TSHXG4B2-4bByIXFfQD',
    sortOrder: 1
  },
  {
    slug: 'combo-tieng-anh-co-pham-lieu',
    title: 'Combo Khóa Học Tiếng Anh Cô Phạm Liễu',
    instructor: 'Cô Phạm Liễu',
    category: 'English',
    level: 'A1-B2',
    description:
      'Bộ 3 khóa trọng tâm: Basic Listening (5 Levels), English Course For Beginners (Grammar & Vocab Focus), và TOEIC Listening & Reading.',
    driveFolderId: '1DtRAP-6AX5bS5q64lnKxUq0F_e6HPyuD',
    sortOrder: 2
  },
  {
    slug: 'google-antigravity-ai-agent-vibe-coding',
    title: 'Google Antigravity: Xây dựng AI Agent, AI App & Vibe Coding',
    instructor: 'Google Antigravity',
    category: 'Tech & AI',
    level: 'Beginner-Pro',
    description:
      'Làm chủ Antigravity từ nền tảng Model, Rules, Workflows, Skills, Prompt & Context Engineering, Multi-Agent, MCP đến dự án Vibe Coding thực tế.',
    driveFolderId: '1IfF1ojgx6_H8LefPPjeA7ewtE4PRXuzp',
    sortOrder: 3
  },
  {
    slug: 'combo-3-khoa-tran-dong-mr-gold',
    title: 'Combo 3 Khóa Học Senior .NET, RabbitMQ & MassTransit',
    instructor: 'Trần Đồng (Mr.Gold)',
    category: 'Tech & AI',
    level: 'Senior',
    description:
      'Trọn bộ 3 khóa chuyên sâu kiến trúc hệ thống thực chiến: Senior .NET, Distributed System với RabbitMQ (YARP, Outbox, MongoDB, Nginx) và MassTransit.',
    driveFolderId: '1Oa-2vvbxvz71MsXlzmS8lgpWC_s14d1P',
    sortOrder: 4
  }
];

function naturalCompare(a, b) {
  return String(a || '').localeCompare(String(b || ''), 'vi', {
    numeric: true,
    sensitivity: 'base'
  });
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function listDriveFolder(folderId) {
  if (!/^[A-Za-z0-9_-]+$/.test(folderId)) {
    throw new Error(`Invalid Drive folder ID: ${folderId}`);
  }
  const backoff = [2500, 5000, 9000, 15000];
  for (let attempt = 0; attempt <= backoff.length; attempt += 1) {
    try {
      const { stdout } = await execFileAsync(
        'gdrive',
        ['readonly', 'ls', folderId, '--max', '0', '--json'],
        {
          shell: true,
          maxBuffer: 25 * 1024 * 1024,
          env: { ...process.env, AGY_ACCOUNT: DRIVE_ACCOUNT }
        }
      );
      const trimmed = String(stdout || '').trim();
      if (!trimmed) return [];
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) return parsed;
      return parsed.files || parsed.items || [];
    } catch (err) {
      const msg = `${err?.message || ''} ${err?.stderr || ''}`;
      const isRateLimit =
        msg.includes('RATE_LIMIT_EXCEEDED') ||
        msg.includes('403') ||
        msg.includes('429') ||
        msg.includes('Quota exceeded');
      if (isRateLimit && attempt < backoff.length) {
        const waitMs = backoff[attempt];
        console.error(`[RateLimit] Folder ${folderId}, retrying in ${waitMs}ms...`);
        await sleep(waitMs);
        continue;
      }
      throw err;
    }
  }
  return [];
}

function classifyResource(mimeType, name) {
  const mime = String(mimeType || '').toLowerCase();
  const lower = String(name || '').toLowerCase();
  if (mime.startsWith('video/') || /\.(mp4|mkv|mov|avi|webm)$/i.test(lower)) return 'video';
  if (mime === 'application/pdf' || /\.pdf$/i.test(lower)) return 'pdf';
  if (
    mime.includes('zip') ||
    mime.includes('rar') ||
    mime.includes('compressed') ||
    /\.(zip|rar|7z|tar|gz)$/i.test(lower)
  ) {
    return 'archive';
  }
  if (
    mime.includes('document') ||
    mime.includes('spreadsheet') ||
    mime.includes('presentation') ||
    mime.startsWith('text/') ||
    /\.(docx?|xlsx?|pptx?|txt|md)$/i.test(lower)
  ) {
    return 'doc';
  }
  return 'other';
}

function cleanLessonTitle(originalName) {
  let title = String(originalName || '').trim();
  title = title.replace(/\s*\(khoahocnhanh\.com[^)]*\)/gi, '');
  title = title.replace(/\s*\(zalo[^)]*\)/gi, '');
  title = title.replace(/\.(mp4|mkv|mov|avi|webm|pdf|xlsx|xls|docx|doc|pptx|ppt|zip|rar|txt)$/i, '');
  return title.replace(/\s+/g, ' ').trim() || originalName;
}

function resourceSortWeight(type) {
  if (type === 'video') return 0;
  if (type === 'pdf') return 1;
  if (type === 'doc') return 2;
  if (type === 'archive') return 3;
  return 4;
}

async function crawlCourseTree(course) {
  const modules = [];
  const queue = [{ folderId: course.driveFolderId, title: '', ancestors: [], isRoot: true }];

  async function processEntry(entry) {
    await sleep(110);
    const items = await listDriveFolder(entry.folderId);
    const folders = items
      .filter((i) => i.mimeType === FOLDER_MIME)
      .sort((a, b) => naturalCompare(a.name, b.name));
    const files = items
      .filter((i) => {
        if (i.mimeType === FOLDER_MIME) return false;
        const lower = String(i.name || '').trim().toLowerCase();
        if (lower === 'nên đọc.txt' || lower === 'nen doc.txt') return false;
        return true;
      })
      .sort((a, b) => {
        const typeA = classifyResource(a.mimeType, a.name);
        const typeB = classifyResource(b.mimeType, b.name);
        const w = resourceSortWeight(typeA) - resourceSortWeight(typeB);
        if (w !== 0) return w;
        return naturalCompare(a.name, b.name);
      });

    if (files.length > 0) {
      if (entry.isRoot) {
        modules.push({
          driveFolderId: `${course.driveFolderId}__root`,
          sectionLabel: '',
          title: '00. Tài liệu tổng quan khóa học',
          sortPath: ['00'],
          files
        });
      } else {
        const sectionLabel = entry.ancestors.join(' / ');
        modules.push({
          driveFolderId: entry.folderId,
          sectionLabel,
          title: entry.title,
          sortPath: [...entry.ancestors, entry.title],
          files
        });
      }
    }

    for (const f of folders) {
      queue.push({
        folderId: f.id,
        title: f.name,
        ancestors: entry.isRoot ? [] : [...entry.ancestors, entry.title],
        isRoot: false
      });
    }
  }

  // Polite worker queue (concurrency = 3)
  while (queue.length > 0) {
    const batch = queue.splice(0, 3);
    await Promise.all(batch.map((item) => processEntry(item)));
  }

  // Sort modules naturally by full hierarchical path
  modules.sort((a, b) => {
    const len = Math.max(a.sortPath.length, b.sortPath.length);
    for (let i = 0; i < len; i += 1) {
      const segA = a.sortPath[i] || '';
      const segB = b.sortPath[i] || '';
      if (segA !== segB) return naturalCompare(segA, segB);
    }
    return 0;
  });

  return modules;
}

async function upsertCourseIntoDb(courseDef, modules) {
  const pool = await getPool();

  await pool
    .request()
    .input('Slug', sql.NVarChar(140), courseDef.slug)
    .input('Title', sql.NVarChar(250), courseDef.title)
    .input('Instructor', sql.NVarChar(160), courseDef.instructor)
    .input('Category', sql.NVarChar(80), courseDef.category)
    .input('Level', sql.NVarChar(60), courseDef.level)
    .input('Description', sql.NVarChar(600), courseDef.description)
    .input('DriveFolderId', sql.NVarChar(120), courseDef.driveFolderId)
    .input('DriveAccount', sql.NVarChar(160), DRIVE_ACCOUNT)
    .input('SortOrder', sql.Int, courseDef.sortOrder).query(`
      IF EXISTS (SELECT 1 FROM dbo.Courses WHERE Slug = @Slug)
      BEGIN
        UPDATE dbo.Courses
        SET Title = @Title,
            Instructor = @Instructor,
            Category = @Category,
            Level = @Level,
            Description = @Description,
            DriveFolderId = @DriveFolderId,
            DriveAccount = @DriveAccount,
            SortOrder = @SortOrder,
            UpdatedAt = SYSUTCDATETIME()
        WHERE Slug = @Slug;
      END
      ELSE
      BEGIN
        INSERT INTO dbo.Courses (
          Slug, Title, Instructor, Category, Level, Description, DriveFolderId, DriveAccount, SortOrder
        )
        VALUES (
          @Slug, @Title, @Instructor, @Category, @Level, @Description, @DriveFolderId, @DriveAccount, @SortOrder
        );
      END
    `);

  const courseRow = (
    await pool
      .request()
      .input('Slug', sql.NVarChar(140), courseDef.slug)
      .query('SELECT TOP 1 Id FROM dbo.Courses WHERE Slug = @Slug;')
  ).recordset[0];
  const courseId = courseRow.Id;

  let videoCount = 0;
  let docCount = 0;

  for (let mIdx = 0; mIdx < modules.length; mIdx += 1) {
    const mod = modules[mIdx];
    await pool
      .request()
      .input('CourseId', sql.Int, courseId)
      .input('DriveFolderId', sql.NVarChar(120), mod.driveFolderId)
      .input('SectionLabel', sql.NVarChar(250), mod.sectionLabel || '')
      .input('Title', sql.NVarChar(250), mod.title)
      .input('SortOrder', sql.Int, mIdx + 1).query(`
        IF EXISTS (SELECT 1 FROM dbo.CourseModules WHERE CourseId = @CourseId AND DriveFolderId = @DriveFolderId)
        BEGIN
          UPDATE dbo.CourseModules
          SET SectionLabel = @SectionLabel,
              Title = @Title,
              SortOrder = @SortOrder
          WHERE CourseId = @CourseId AND DriveFolderId = @DriveFolderId;
        END
        ELSE
        BEGIN
          INSERT INTO dbo.CourseModules (CourseId, DriveFolderId, SectionLabel, Title, SortOrder)
          VALUES (@CourseId, @DriveFolderId, @SectionLabel, @Title, @SortOrder);
        END
      `);

    const modRow = (
      await pool
        .request()
        .input('CourseId', sql.Int, courseId)
        .input('DriveFolderId', sql.NVarChar(120), mod.driveFolderId)
        .query('SELECT TOP 1 Id FROM dbo.CourseModules WHERE CourseId = @CourseId AND DriveFolderId = @DriveFolderId;')
    ).recordset[0];
    const moduleId = modRow.Id;

    for (let lIdx = 0; lIdx < mod.files.length; lIdx += 1) {
      const f = mod.files[lIdx];
      const resourceType = classifyResource(f.mimeType, f.name);
      if (resourceType === 'video') videoCount += 1;
      else docCount += 1;

      const sizeNum = Number(f.size || 0);
      await pool
        .request()
        .input('ModuleId', sql.Int, moduleId)
        .input('CourseId', sql.Int, courseId)
        .input('DriveFileId', sql.NVarChar(120), f.id)
        .input('Title', sql.NVarChar(300), cleanLessonTitle(f.name))
        .input('OriginalName', sql.NVarChar(300), f.name)
        .input('MimeType', sql.NVarChar(150), f.mimeType || 'application/octet-stream')
        .input('ResourceType', sql.NVarChar(32), resourceType)
        .input('FileSizeBytes', sql.BigInt, Number.isFinite(sizeNum) ? sizeNum : 0)
        .input('SortOrder', sql.Int, lIdx + 1).query(`
          IF EXISTS (SELECT 1 FROM dbo.CourseLessons WHERE CourseId = @CourseId AND DriveFileId = @DriveFileId)
          BEGIN
            UPDATE dbo.CourseLessons
            SET ModuleId = @ModuleId,
                Title = @Title,
                OriginalName = @OriginalName,
                MimeType = @MimeType,
                ResourceType = @ResourceType,
                FileSizeBytes = @FileSizeBytes,
                SortOrder = @SortOrder
            WHERE CourseId = @CourseId AND DriveFileId = @DriveFileId;
          END
          ELSE
          BEGIN
            INSERT INTO dbo.CourseLessons (
              ModuleId, CourseId, DriveFileId, Title, OriginalName, MimeType, ResourceType, FileSizeBytes, SortOrder
            )
            VALUES (
              @ModuleId, @CourseId, @DriveFileId, @Title, @OriginalName, @MimeType, @ResourceType, @FileSizeBytes, @SortOrder
            );
          END
        `);
    }
  }

  return { modules: modules.length, videos: videoCount, docs: docCount };
}

async function main() {
  await initDb();
  for (const course of COURSES_TO_SYNC) {
    console.error(`Syncing course: ${course.title} (${course.driveFolderId})...`);
    const modules = await crawlCourseTree(course);
    const stats = await upsertCourseIntoDb(course, modules);
    console.error(
      `  -> Synced ${stats.modules} modules, ${stats.videos} videos, ${stats.docs} docs/files.`
    );
  }
  await closeAllPools();
}

main().catch(async (err) => {
  console.error('Failed to sync Google Drive courses:', err);
  await closeAllPools();
  process.exit(1);
});
