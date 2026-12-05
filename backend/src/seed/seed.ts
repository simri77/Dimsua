import bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/db.js';
import { logger } from '../config/logger.js';
import { Organization } from '../models/Organization.js';
import { Question } from '../models/Question.js';
import { User } from '../models/User.js';

async function seed() {
  const connected = await connectDatabase();
  if (!connected) {
    logger.error('Cannot run seed without a reachable MongoDB instance.');
    process.exit(1);
  }

  const adminPasswordHash = await bcrypt.hash('AdminPass123!', 12);
  const orgAdminPasswordHash = await bcrypt.hash('OrgAdminPass123!', 12);

  // 1. Seed 1 platform admin
  await User.findOneAndUpdate(
    { email: 'admin@hervoice.local' },
    {
      name: 'Platform Moderator',
      email: 'admin@hervoice.local',
      passwordHash: adminPasswordHash,
      role: 'admin',
      isActive: true,
    },
    { upsert: true, new: true },
  );

  // 2. Seed 2 sample verified organizations
  const org1 = await Organization.findOneAndUpdate(
    { name: 'Tana Women & Girls Support Center' },
    {
      name: 'Tana Women & Girls Support Center',
      description:
        'Community-based confidential counseling, safety planning, and health referral services for women and girls in Amhara.',
      services: ['counseling', 'health', 'safety', 'information'],
      location: {
        region: 'Amhara',
        city: 'Bahir Dar',
        address: 'Kebele 04, Main Clinic Road',
        point: {
          type: 'Point',
          coordinates: [37.3908, 11.5742],
        },
      },
      operatingHours: 'Mon-Sat 08:30 - 17:30',
      contacts: {
        phone: '+251-58-000-0101',
        hotline: '8040',
        email: 'support@tanacenter.example.org',
      },
      verificationDocs: ['regional-bureau-reg-2024.pdf'],
      status: 'verified',
      lastCheckedAt: new Date(),
    },
    { upsert: true, new: true },
  );

  await Organization.findOneAndUpdate(
    { name: 'Oromia Legal & Safe Shelter Initiative' },
    {
      name: 'Oromia Legal & Safe Shelter Initiative',
      description:
        'Free legal guidance, emergency shelter coordination, and psychosocial support for girls across East Shewa.',
      services: ['legal', 'safety', 'counseling', 'police'],
      location: {
        region: 'Oromia',
        city: 'Adama',
        address: 'Bole Sub-City, Near Central Hospital',
        point: {
          type: 'Point',
          coordinates: [39.2667, 8.54],
        },
      },
      operatingHours: 'Mon-Fri 08:00 - 18:00 (24/7 hotline)',
      contacts: {
        phone: '+251-22-000-0202',
        hotline: '7711',
        email: 'intake@oromialegal.example.org',
      },
      verificationDocs: ['ministry-charter-2024.pdf'],
      status: 'verified',
      lastCheckedAt: new Date(),
    },
    { upsert: true, new: true },
  );

  // 3. Seed 1 org_admin linked to first verified organization
  await User.findOneAndUpdate(
    { email: 'orgadmin@tanacenter.example.org' },
    {
      name: 'Tana Case Coordinator',
      email: 'orgadmin@tanacenter.example.org',
      passwordHash: orgAdminPasswordHash,
      role: 'org_admin',
      organizationId: org1._id,
      isActive: true,
    },
    { upsert: true, new: true },
  );

  // 4. Seed sample answered questions in Amharic, Afaan Oromo, and English
  const sampleQuestions = [
    {
      text: 'Do I need to create an account or give my real name to ask for help?',
      language: 'en',
      status: 'answered',
      answer:
        'No. You never need an account or your real name. When you send a support request, you receive a private reference code to check updates safely.',
      isGeneralInfoLabel: true,
    },
    {
      text: 'እርዳታ ለመጠየቅ ስሜን ወይም ስልኬን መስጠት አለብኝ?',
      language: 'am',
      status: 'answered',
      answer:
        'አይደለም። መለያ መክፈት ወይም እውነተኛ ስምዎን መስጠት አያስፈልግዎትም። ጥያቄዎን በሚስጥር መላክ እና በሚስጥር ኮድ ሁኔታውን መከታተል ይችላሉ።',
      isGeneralInfoLabel: true,
    },
    {
      text: 'Deeggarsa argachuuf maqaa koo dhugaa kennuun dirqama dhaa?',
      language: 'om',
      status: 'answered',
      answer:
        'Lakki. Herrega banuun yookiin maqaa keessan dhugaa kennuun hin barbaachisu. Koodii iccitii fayyadamuun haala gaaffii keessanii hordofuu dandeessu.',
      isGeneralInfoLabel: true,
    },
  ];

  for (const item of sampleQuestions) {
    await Question.findOneAndUpdate({ text: item.text }, item, { upsert: true, new: true });
  }

  logger.info('Seed completed successfully');
  await mongoose.disconnect();
}

void seed();
