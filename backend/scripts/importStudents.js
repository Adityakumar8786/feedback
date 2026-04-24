/**
 * CSV Import Script for Students
 * Usage: node scripts/importStudents.js <path-to-csv>
 *
 * CSV Format (with header row):
 * userId,name,email,password,department,semester
 *
 * Example CSV:
 * userId,name,email,password,department,semester
 * STU100,John Doe,john@student.com,pass123,CSE,3
 */

const mongoose = require('mongoose');
const dotenv = require('dotenv');
const fs = require('fs');
const path = require('path');
const { parse } = require('csv-parse/sync');

dotenv.config({ path: path.join(__dirname, '../.env') });

const User = require('../models/User');
const Department = require('../models/Department');

const importStudents = async () => {
  const csvPath = process.argv[2];

  if (!csvPath) {
    console.error('Usage: node scripts/importStudents.js <path-to-csv>');
    console.error('Example: node scripts/importStudents.js ./students.csv');
    process.exit(1);
  }

  if (!fs.existsSync(csvPath)) {
    console.error(`File not found: ${csvPath}`);
    process.exit(1);
  }

  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    const fileContent = fs.readFileSync(csvPath, 'utf8');
    const records = parse(fileContent, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
    });

    console.log(`Found ${records.length} records in CSV`);

    let imported = 0;
    let skipped = 0;
    const errors = [];

    for (const record of records) {
      try {
        const { userId, name, email, password, department: deptCode, semester } = record;

        if (!name || !email || !password) {
          errors.push({ record, error: 'Missing required fields: name, email, or password' });
          skipped++;
          continue;
        }

        // Find department by code if provided
        let departmentId;
        if (deptCode) {
          const dept = await Department.findOne({ code: deptCode.toUpperCase() });
          if (dept) departmentId = dept._id;
          else console.warn(`  Department code '${deptCode}' not found for ${email}`);
        }

        const exists = await User.findOne({ email: email.toLowerCase() });
        if (exists) {
          console.warn(`  Skipping: ${email} already exists`);
          skipped++;
          continue;
        }

        await User.create({
          userId: userId || undefined,
          name: name.trim(),
          email: email.trim().toLowerCase(),
          password: password.trim(),
          role: 'student',
          department: departmentId,
          semester: semester ? parseInt(semester) : undefined,
        });

        console.log(`  ✅ Imported: ${name} (${email})`);
        imported++;
      } catch (err) {
        errors.push({ record, error: err.message });
        skipped++;
      }
    }

    console.log('\n========================================');
    console.log(`Import Complete:`);
    console.log(`  ✅ Imported: ${imported}`);
    console.log(`  ⚠️  Skipped:  ${skipped}`);
    if (errors.length > 0) {
      console.log(`\nErrors:`);
      errors.forEach((e) => console.log(`  - ${e.record.email || 'unknown'}: ${e.error}`));
    }
    console.log('========================================');

    process.exit(0);
  } catch (error) {
    console.error('Import failed:', error.message);
    process.exit(1);
  }
};

importStudents();
