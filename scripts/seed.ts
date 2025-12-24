import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { UsersService } from '../src/users/users.service';
import { ResumesService } from '../src/resumes/resumes.service';
import { VacanciesService } from '../src/vacancies/vacancies.service';
import { ApplicationsService } from '../src/applications/applications.service';
import * as bcrypt from 'bcryptjs';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  
  const usersService = app.get(UsersService);
  const resumesService = app.get(ResumesService);
  const vacanciesService = app.get(VacanciesService);
  const applicationsService = app.get(ApplicationsService);

  console.log('🌱 Starting seed...');

  // Create Admin
  const adminPassword = await bcrypt.hash('admin123', 10);
  const admin = await usersService.create({
    email: 'admin@jobbar.com',
    password: adminPassword,
    role: 'admin',
    fullName: 'Admin User',
    phone: '+1234567890',
  });
  await usersService.update((admin as any)._id.toString(), { isVerified: true });
  console.log('✅ Admin created:', admin.email);

  // Create Employers
  const employer1Password = await bcrypt.hash('employer123', 10);
  const employer1 = await usersService.create({
    email: 'employer1@jobbar.com',
    password: employer1Password,
    role: 'employer',
    fullName: 'Tech Corp',
    phone: '+1234567891',
  });
  await usersService.update((employer1 as any)._id.toString(), { isVerified: true });

  const employer2Password = await bcrypt.hash('employer123', 10);
  const employer2 = await usersService.create({
    email: 'employer2@jobbar.com',
    password: employer2Password,
    role: 'employer',
    fullName: 'Startup Inc',
    phone: '+1234567892',
  });
  await usersService.update((employer2 as any)._id.toString(), { isVerified: true });
  console.log('✅ Employers created');

  // Create Jobseekers
  const jobseeker1Password = await bcrypt.hash('jobseeker123', 10);
  const jobseeker1 = await usersService.create({
    email: 'jobseeker1@jobbar.com',
    password: jobseeker1Password,
    role: 'jobseeker',
    fullName: 'John Doe',
    phone: '+1234567893',
  });
  await usersService.update((jobseeker1 as any)._id.toString(), { isVerified: true });

  const jobseeker2Password = await bcrypt.hash('jobseeker123', 10);
  const jobseeker2 = await usersService.create({
    email: 'jobseeker2@jobbar.com',
    password: jobseeker2Password,
    role: 'jobseeker',
    fullName: 'Jane Smith',
    phone: '+1234567894',
  });
  await usersService.update((jobseeker2 as any)._id.toString(), { isVerified: true });
  console.log('✅ Jobseekers created');

  // Create Resumes
  const resume1 = await resumesService.create({
    title: 'Senior Full Stack Developer',
    salary: 120000,
    experience: 5,
    skills: ['Node.js', 'React', 'TypeScript', 'MongoDB', 'GraphQL'],
    education: 'Bachelor in Computer Science',
    location: 'New York, NY',
    isActive: true,
  }, (jobseeker1 as any)._id.toString());

  const resume2 = await resumesService.create({
    title: 'Frontend Developer',
    salary: 80000,
    experience: 2,
    skills: ['React', 'Vue.js', 'JavaScript', 'CSS'],
    education: 'Bachelor in Software Engineering',
    location: 'San Francisco, CA',
    isActive: true,
  }, (jobseeker2 as any)._id.toString());
  console.log('✅ Resumes created');

  // Create Vacancies
  const vacancy1 = await vacanciesService.create({
    title: 'Senior Full Stack Developer',
    description: 'We are looking for an experienced full stack developer to join our team.',
    salary: { from: 100000, to: 150000 },
    experience: '5+ years',
    location: 'New York, NY',
    employmentType: 'full-time',
    skills: ['Node.js', 'React', 'TypeScript', 'MongoDB'],
  }, (employer1 as any)._id.toString());

  const vacancy2 = await vacanciesService.create({
    title: 'Frontend Developer',
    description: 'Join our frontend team and help build amazing user experiences.',
    salary: { from: 70000, to: 100000 },
    experience: '2+ years',
    location: 'San Francisco, CA',
    employmentType: 'remote',
    skills: ['React', 'Vue.js', 'JavaScript'],
  }, (employer2 as any)._id.toString());

  const vacancy3 = await vacanciesService.create({
    title: 'Backend Developer',
    description: 'We need a backend developer to work on our API.',
    salary: { from: 90000, to: 120000 },
    experience: '3+ years',
    location: 'Remote',
    employmentType: 'remote',
    skills: ['Node.js', 'Python', 'PostgreSQL'],
  }, (employer1 as any)._id.toString());
  console.log('✅ Vacancies created');

  // Create Applications
  const application1 = await applicationsService.create({
    vacancyId: (vacancy1 as any)._id.toString(),
    resumeId: (resume1 as any)._id.toString(),
    coverLetter: 'I am very interested in this position and believe my experience matches your requirements.',
  }, (jobseeker1 as any)._id.toString());

  const application2 = await applicationsService.create({
    vacancyId: (vacancy2 as any)._id.toString(),
    resumeId: (resume2 as any)._id.toString(),
    coverLetter: 'I would love to join your team and contribute to your frontend development.',
  }, (jobseeker2 as any)._id.toString());
  console.log('✅ Applications created');

  console.log('\n📊 Seed Summary:');
  console.log('  - 1 Admin');
  console.log('  - 2 Employers');
  console.log('  - 2 Jobseekers');
  console.log('  - 2 Resumes');
  console.log('  - 3 Vacancies');
  console.log('  - 2 Applications');
  console.log('\n✨ Seed completed successfully!');

  await app.close();
}

bootstrap().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});

