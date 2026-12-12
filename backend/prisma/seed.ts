import {
  PrismaClient,
  Role,
  TicketStatus,
  TransactionStatus,
} from '@prisma/client';
import bcrypt from 'bcryptjs';
import fs from 'node:fs/promises';
import path from 'node:path';

const prisma = new PrismaClient();

async function main() {
  // 1) Categories (الأسماء زي الـ user stories بالظبط)
  // لو الأسماء القديمة موجودة من seed قديم، نعمل لها rename بدل ما نضيف جديد
  await prisma.ticketCategory.updateMany({
    where: { name: 'Academic' },
    data: { name: 'Academic Registration' },
  });
  await prisma.ticketCategory.updateMany({
    where: { name: 'General' },
    data: { name: 'General Inquiry' },
  });

  const categoryNames = [
    'Financial',
    'Academic Registration',
    'Technical Support',
    'General Inquiry',
  ];
  const cat: Record<string, number> = {};
  for (const name of categoryNames) {
    const c = await prisma.ticketCategory.upsert({
      where: { name },
      update: {},
      create: { name },
    });
    cat[name] = c.id;
  }

  // 2) Fake test users, until real auth exists. Not real national IDs.
  const passwordHash = await bcrypt.hash('Test@12345', 10);

const student = await prisma.user.upsert({
    where: { email: 'student@test.local' },
    update: {
      studentProfile: {
        update: {
          faculty: 'Faculty of Computers and Information',
          department: 'Computer Science (CS)',
        },
      },
    },
    create: {
      name: 'Test Student',
      email: 'student@test.local',
      passwordHash,
      role: Role.STUDENT,
      studentProfile: {
        create: {
          nationalId: '29801011812345',
          studentCode: '20230001',
          faculty: 'Faculty of Computers and Information',
          department: 'Computer Science (CS)',
        },
      },
    },
  });

  // --- الطلاب الجداد بأقسام CS و IT و IS ---
  const extraStudents = [
    {
      name: 'Sara Hakeem',
      email: 'sara@university.edu.eg',
      nationalId: '30305151801234',
      studentCode: '20230002',
      faculty: 'Faculty of Computers and Information',
      department: 'Information Technology (IT)',
    },
    {
      name: 'Omar Khaled',
      email: 'omar@university.edu.eg',
      nationalId: '30211201805678',
      studentCode: '20230003',
      faculty: 'Faculty of Computers and Information',
      department: 'Information Systems (IS)',
    },
  ];

  for (const s of extraStudents) {
    await prisma.user.upsert({
      where: { email: s.email },
      update: {
        studentProfile: {
          update: {
            faculty: s.faculty,
            department: s.department,
          },
        },
      },
      create: {
        name: s.name,
        email: s.email,
        passwordHash,
        role: Role.STUDENT,
        studentProfile: {
          create: {
            nationalId: s.nationalId,
            studentCode: s.studentCode,
            faculty: s.faculty,
            department: s.department,
          },
        },
      },
    });
  }
  // Create test staff
  const staff = await prisma.user.upsert({
    where: { email: 'staff@test.local' },
    update: {},
    create: {
      name: 'Test Staff',
      email: 'staff@test.local',
      passwordHash,
      role: Role.STAFF,
      staffProfile: { create: { department: 'Student Affairs' } },
    },
  });


  // Create or update the main Admin account

  const adminName = process.env.ADMIN_NAME;
  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminName || !adminEmail || !adminPassword) {
    throw new Error('Admin environment variables are missing.');
  }

  const adminPasswordHash = await bcrypt.hash(adminPassword, 10);

  // Check whether the old test admin already exists
  const existingAdmin = await prisma.user.findUnique({
    where: { email: 'admin@test.local' },
  });

  let admin;

  if (existingAdmin) {
    // Update the existing account and preserve its ID
    admin = await prisma.user.update({
      where: { id: existingAdmin.id },
      data: {
        name: adminName,
        email: adminEmail,
        passwordHash: adminPasswordHash,
        role: Role.ADMIN,
      },
    });
  } else {
    // Create the admin if it does not exist
    admin = await prisma.user.upsert({
      where: { email: adminEmail },
      update: {
        name: adminName,
        passwordHash: adminPasswordHash,
        role: Role.ADMIN,
      },
      create: {
        name: adminName,
        email: adminEmail,
        passwordHash: adminPasswordHash,
        role: Role.ADMIN,
      },
    });
  }


  // 2.1) Import original regulation pages into Knowledge Base
  const pagesDir = path.resolve(process.cwd(), '..', 'agent', 'data', 'pages');

  const pageFiles = (await fs.readdir(pagesDir))
    .filter((file) => file.endsWith('.md'))
    .sort();

  for (const file of pageFiles) {
    const content = await fs.readFile(path.join(pagesDir, file), 'utf-8');

    const pageNumber = file.match(/\d+/)?.[0];
    const title = `Regulation Page ${pageNumber}`;

    const existingArticle = await prisma.knowledgeArticle.findFirst({
      where: { title },
    });

    if (!existingArticle) {
      await prisma.knowledgeArticle.create({
        data: {
          title,
          content,
          createdById: admin.id,
        },
      });

      console.log(`Imported ${title}`);
    }
  }

  // 3) Mock of the external Financial DB (US-08)
  // TXN-999 مقصود إنها مش موجودة هنا (سيناريو forged)
  const transactions = [
    { transactionId: 'TXN-123', status: TransactionStatus.UNUSED },
    { transactionId: 'TXN-456', status: TransactionStatus.USED },
  ];
  for (const t of transactions) {
    await prisma.financialTransaction.upsert({
      where: { transactionId: t.transactionId },
      update: {},
      create: t,
    });
  }

  // 4) Demo tickets: 3 payment cases + 2 normal
  const tickets = [
    {
      code: 'TKT-0001',
      category: 'Financial',
      status: TicketStatus.IN_PROGRESS,
      txn: 'TXN-123', // valid + unused
      title: 'Fees paid but locked',
      description: 'I paid fees via Fawry but enrollment still shows locked',
    },
    {
      code: 'TKT-0002',
      category: 'Financial',
      status: TicketStatus.IN_PROGRESS,
      txn: 'TXN-999', // not found
      title: 'Payment not reflected',
      description:
        'I paid the fees yesterday and nothing changed on my account',
    },
    {
      code: 'TKT-0003',
      category: 'Financial',
      status: TicketStatus.IN_PROGRESS,
      txn: 'TXN-456', // already used
      title: 'Receipt problem',
      description: 'My receipt was uploaded but the payment is not confirmed',
    },
    {
      code: 'TKT-0004',
      category: 'Academic Registration',
      status: TicketStatus.OPEN,
      title: 'Course missing',
      description: 'Course CS301 is not appearing in my registration form',
    },
    {
      code: 'TKT-0005',
      category: 'General Inquiry',
      status: TicketStatus.OPEN,
      needsClarification: true,
      title: 'Help',
      description: 'Help me please, I need some help',
    },
  ];

  for (const t of tickets) {
    const ticket = await prisma.ticket.upsert({
      where: { trackingCode: t.code },
      update: {},
      create: {
        trackingCode: t.code,
        title: t.title,
        description: t.description,
        status: t.status,
        needsClarification: t.needsClarification ?? false,
        studentId: student.id,
        categoryId: cat[t.category],
        ...(t.txn && {
          attachments: {
            create: {
              fileName: `${t.txn}.jpg`,
              filePath: `uploads/${t.txn}.jpg`,
              fileType: 'image/jpeg',
              fileSize: 1024,
              paymentReceipt: { create: { transactionId: t.txn } },
            },
          },
        }),
      },
    });

    const existingHistory = await prisma.ticketHistory.findFirst({
      where: {
        ticketId: ticket.id,
      },
    });

    if (!existingHistory) {
      await prisma.ticketHistory.create({
        data: {
          oldStatus: t.status,
          newStatus: t.status,
          changedById: staff.id,
          ticketId: ticket.id,
          changedAt: ticket.createdAt,
        },
      });
    }
  }

  console.log('Seed done ✅');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());