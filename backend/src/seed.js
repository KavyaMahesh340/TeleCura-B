const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding TeleCura v2.0 database...');

  // Clear v2.0 tables first
  await prisma.chatbotSession.deleteMany();
  await prisma.chatbotFAQ.deleteMany();
  await prisma.paymentQRConfig.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.pharmacyMedicine.deleteMany();
  await prisma.pharmacyStore.deleteMany();
  await prisma.portalAccount.deleteMany();

  // Clear existing data
  await prisma.notification.deleteMany();
  await prisma.vaccinationRecord.deleteMany();
  await prisma.vaccination.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.medicineOrder.deleteMany();
  await prisma.medicine.deleteMany();
  await prisma.labBooking.deleteMany();
  await prisma.labTest.deleteMany();
  await prisma.diagnosticCenter.deleteMany();
  await prisma.videoSession.deleteMany();
  await prisma.appointment.deleteMany();
  await prisma.doctor.deleteMany();
  await prisma.hospital.deleteMany();
  await prisma.user.deleteMany();

  // Create admin and test patient
  const hashedPassword = await bcrypt.hash('password123', 12);

  const adminUser = await prisma.user.create({
    data: {
      name: 'Admin User', email: 'admin@telecura.com', password: hashedPassword,
      phone: '9999999999', role: 'ADMIN', gender: 'Male'
    }
  });

  const patientUser = await prisma.user.create({
    data: {
      name: 'Rahul Sharma', email: 'rahul@telecura.com', password: hashedPassword,
      phone: '9876543210', role: 'PATIENT', gender: 'Male', dob: '1990-05-15',
      address: '42, MG Road, Bangalore'
    }
  });

  const patientUser2 = await prisma.user.create({
    data: {
      name: 'Priya Patel', email: 'priya@telecura.com', password: hashedPassword,
      phone: '9876543211', role: 'PATIENT', gender: 'Female', dob: '1995-08-20',
      address: '15, Park Street, Mumbai'
    }
  });

  // Create doctor users
  const doctorUserData = [
    { name: 'Dr. Ananya Krishnan', email: 'ananya@telecura.com', gender: 'Female' },
    { name: 'Dr. Suresh Mehta', email: 'suresh@telecura.com', gender: 'Male' },
    { name: 'Dr. Priyanka Reddy', email: 'priyanka@telecura.com', gender: 'Female' },
    { name: 'Dr. Arjun Nair', email: 'arjun@telecura.com', gender: 'Male' },
    { name: 'Dr. Kavitha Iyer', email: 'kavitha@telecura.com', gender: 'Female' },
    { name: 'Dr. Rohit Gupta', email: 'rohit@telecura.com', gender: 'Male' },
  ];
  const doctorUsers = [];
  for (const d of doctorUserData) {
    const user = await prisma.user.create({ data: { ...d, password: hashedPassword, role: 'DOCTOR', phone: '9000000000' } });
    doctorUsers.push(user);
  }

  // Create hospitals
  const hospitals = await Promise.all([
    prisma.hospital.create({ data: { name: 'Apollo Hospitals', address: '154, Bannerghatta Road', city: 'Bangalore', phone: '080-26941000', email: 'contact@apollo.com', rating: 4.7, specialties: 'Cardiology,Neurology,Oncology,Orthopedics,Pediatrics', beds: 350, established: 1988, image: 'https://images.unsplash.com/photo-1586773860418-d37222d8fce3?w=600&q=80' } }),
    prisma.hospital.create({ data: { name: 'Fortis Healthcare', address: '14, Cunningham Road', city: 'Bangalore', phone: '080-46744444', email: 'info@fortis.com', rating: 4.5, specialties: 'Cardiology,Gastroenterology,Dermatology,ENT,Ophthalmology', beds: 250, established: 2001, image: 'https://images.unsplash.com/photo-1519494026892-80bbd2d6fd0d?w=600&q=80' } }),
    prisma.hospital.create({ data: { name: 'AIIMS Delhi', address: 'Sri Aurobindo Marg', city: 'New Delhi', phone: '011-26588500', email: 'admin@aiims.edu', rating: 4.8, specialties: 'All Specialties', beds: 2000, established: 1956, image: 'https://images.unsplash.com/photo-1538108149393-fbbd81895907?w=600&q=80' } }),
    prisma.hospital.create({ data: { name: 'Lilavati Hospital', address: 'A-791, Bandra Reclamation', city: 'Mumbai', phone: '022-26568000', email: 'info@lilavati.com', rating: 4.6, specialties: 'Cardiology,Neurology,Orthopedics,Gynecology', beds: 320, established: 1978, image: 'https://images.unsplash.com/photo-1632833239869-a37e3a5806d2?w=600&q=80' } }),
  ]);

  // Time slots
  const slots = JSON.stringify(['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '14:00', '14:30', '15:00', '15:30', '16:00', '16:30']);

  // Create doctors
  const doctorData = [
    { userId: doctorUsers[0].id, hospitalId: hospitals[0].id, specialty: 'Cardiologist', qualification: 'MD, DM Cardiology', experience: 12, fee: 800, rating: 4.8, bio: 'Expert in interventional cardiology with 12+ years of experience at Apollo.' },
    { userId: doctorUsers[1].id, hospitalId: hospitals[0].id, specialty: 'Neurologist', qualification: 'MD, DM Neurology', experience: 10, fee: 750, rating: 4.6, bio: 'Specialist in stroke management and epilepsy treatment.' },
    { userId: doctorUsers[2].id, hospitalId: hospitals[1].id, specialty: 'Dermatologist', qualification: 'MBBS, MD Dermatology', experience: 8, fee: 600, rating: 4.5, bio: 'Expert in skin disorders, cosmetology, and hair treatments.' },
    { userId: doctorUsers[3].id, hospitalId: hospitals[2].id, specialty: 'Pediatrician', qualification: 'MBBS, MD Pediatrics', experience: 15, fee: 700, rating: 4.9, bio: 'Dedicated to child healthcare with expertise in neonatal care.' },
    { userId: doctorUsers[4].id, hospitalId: hospitals[3].id, specialty: 'Gynecologist', qualification: 'MBBS, MD Obstetrics', experience: 18, fee: 900, rating: 4.7, bio: 'Senior gynecologist specializing in high-risk pregnancies.' },
    { userId: doctorUsers[5].id, hospitalId: hospitals[1].id, specialty: 'Orthopedic', qualification: 'MBBS, MS Orthopedics', experience: 11, fee: 800, rating: 4.6, bio: 'Specialist in joint replacement and sports injuries.' },
  ];
  const doctors = [];
  for (const d of doctorData) {
    const doc = await prisma.doctor.create({ data: { ...d, availableSlots: slots, totalReviews: Math.floor(Math.random() * 200 + 50) } });
    doctors.push(doc);
  }

  // Create diagnostic centers
  const centers = await Promise.all([
    prisma.diagnosticCenter.create({ data: { name: 'Bonzer Labs', address: '#12, Residency Road', city: 'Bangalore', phone: '080-22201234', email: 'info@bonzerlabs.com', rating: 4.6, openTime: '06:00', closeTime: '22:00', image: 'https://images.unsplash.com/photo-1579154204601-01588f351e67?w=600&q=80' } }),
    prisma.diagnosticCenter.create({ data: { name: 'SRL Diagnostics', address: '45, MG Road', city: 'Mumbai', phone: '022-66444000', email: 'info@srl.com', rating: 4.4, openTime: '07:00', closeTime: '21:00', image: 'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=600&q=80' } }),
    prisma.diagnosticCenter.create({ data: { name: 'Metropolis Healthcare', address: '90, Linking Road', city: 'Mumbai', phone: '022-67006700', email: 'info@metropolis.com', rating: 4.5, openTime: '07:00', closeTime: '21:00', image: 'https://images.unsplash.com/photo-1530497610245-94d3c16cda28?w=600&q=80' } }),
  ]);

  // Create lab tests
  const labTestsData = [
    { centerId: centers[0].id, name: 'Complete Blood Count (CBC)', category: 'Blood', price: 350, duration: '6 hours', description: 'Measures different types of blood cells', preparation: 'No fasting required' },
    { centerId: centers[0].id, name: 'Lipid Profile', category: 'Blood', price: 550, duration: '12 hours', description: 'Measures cholesterol and triglycerides', preparation: 'Fast for 12 hours before test' },
    { centerId: centers[0].id, name: 'Thyroid Function Test (TFT)', category: 'Hormones', price: 650, duration: '24 hours', description: 'Tests TSH, T3, T4 levels', preparation: 'Morning collection preferred' },
    { centerId: centers[0].id, name: 'HbA1c (Glycated Hemoglobin)', category: 'Diabetes', price: 450, duration: '6 hours', description: 'Average blood glucose over 3 months', preparation: 'No fasting required' },
    { centerId: centers[0].id, name: 'COVID-19 RT-PCR', category: 'Infection', price: 800, duration: '24 hours', description: 'Detects SARS-CoV-2 virus', preparation: 'No food/drink 30 min before' },
    { centerId: centers[1].id, name: 'Liver Function Test (LFT)', category: 'Organ Function', price: 500, duration: '12 hours', description: 'Checks liver health markers', preparation: 'Fast for 8 hours' },
    { centerId: centers[1].id, name: 'Kidney Function Test (KFT)', category: 'Organ Function', price: 500, duration: '12 hours', description: 'Tests creatinine, urea and more', preparation: 'Normal hydration' },
    { centerId: centers[1].id, name: 'X-Ray Chest (PA view)', category: 'Imaging', price: 300, duration: '1 hour', description: 'Chest examination', preparation: 'Remove metallic objects' },
    { centerId: centers[2].id, name: 'Urine Routine Examination', category: 'Urine', price: 200, duration: '6 hours', description: 'Complete urine analysis', preparation: 'Midstream sample' },
    { centerId: centers[2].id, name: 'Vitamin D3 Test', category: 'Vitamins', price: 700, duration: '24 hours', description: 'Measures Vitamin D levels', preparation: 'No fasting required' },
    { centerId: centers[2].id, name: 'Dengue NS1 Antigen', category: 'Infection', price: 600, duration: '8 hours', description: 'Dengue rapid detection', preparation: 'No preparation needed' },
  ];
  for (const test of labTestsData) { await prisma.labTest.create({ data: test }); }

  // Create medicines
  const medicinesData = [
    { name: 'Paracetamol 500mg', brand: 'Crocin', price: 25, category: 'Pain Relief', prescription: false, description: 'Fever and pain relief', dosage: '1 tablet every 6 hours', stock: 500 },
    { name: 'Amoxicillin 500mg', brand: 'Mox', price: 85, category: 'Antibiotics', prescription: true, description: 'Broad spectrum antibiotic', dosage: '1 tablet 3 times daily for 5-7 days', stock: 200 },
    { name: 'Omeprazole 20mg', brand: 'Omez', price: 45, category: 'Gastric', prescription: false, description: 'Reduces stomach acid', dosage: '1 capsule before meals', stock: 300 },
    { name: 'Cetirizine 10mg', brand: 'Cetzine', price: 30, category: 'Allergy', prescription: false, description: 'Antihistamine for allergies', dosage: '1 tablet at night', stock: 400 },
    { name: 'Metformin 500mg', brand: 'Glycomet', price: 35, category: 'Diabetes', prescription: true, description: 'Blood sugar control', dosage: '1 tablet twice daily with meals', stock: 250 },
    { name: 'Atorvastatin 10mg', brand: 'Atorva', price: 55, category: 'Cardiac', prescription: true, description: 'Cholesterol management', dosage: '1 tablet at night', stock: 200 },
    { name: 'Vitamin C 500mg', brand: 'Limcee', price: 20, category: 'Vitamins', prescription: false, description: 'Immunity booster', dosage: '1 tablet daily', stock: 600 },
    { name: 'Calcium + D3', brand: 'Shelcal', price: 65, category: 'Vitamins', prescription: false, description: 'Bone health supplement', dosage: '1 tablet twice daily', stock: 350 },
    { name: 'Azithromycin 500mg', brand: 'Azithral', price: 75, category: 'Antibiotics', prescription: true, description: 'Infections treatment', dosage: '1 tablet daily for 3 days', stock: 150 },
    { name: 'Losartan 50mg', brand: 'Losar', price: 60, category: 'Cardiac', prescription: true, description: 'Blood pressure control', dosage: '1 tablet daily', stock: 200 },
    { name: 'Pantoprazole 40mg', brand: 'Pantocid', price: 40, category: 'Gastric', prescription: false, description: 'Acidity and GERD', dosage: '1 tablet before breakfast', stock: 300 },
    { name: 'Ibuprofen 400mg', brand: 'Brufen', price: 28, category: 'Pain Relief', prescription: false, description: 'Anti-inflammatory painkiller', dosage: '1 tablet every 8 hours with food', stock: 450 },
  ];
  for (const med of medicinesData) { await prisma.medicine.create({ data: med }); }

  // Create vaccinations
  const vaccinationData = [
    { name: 'BCG (Tuberculosis)', ageMonths: 0, description: 'Given at birth. Prevents tuberculosis.', doses: 1 },
    { name: 'Hepatitis B (Birth dose)', ageMonths: 0, description: 'Given at birth. Prevents Hepatitis B.', doses: 1 },
    { name: 'OPV (Oral Polio Vaccine) - Dose 1', ageMonths: 1.5, description: 'First dose of oral polio vaccine.', doses: 1 },
    { name: 'DPT - Dose 1', ageMonths: 1.5, description: 'Diphtheria, Pertussis, Tetanus — first dose.', doses: 1 },
    { name: 'Hepatitis B - Dose 2', ageMonths: 1.5, description: 'Second dose of Hepatitis B vaccine.', doses: 1 },
    { name: 'Hib - Pentavalent Dose 1', ageMonths: 1.5, description: 'Haemophilus influenzae type B — dose 1.', doses: 1 },
    { name: 'OPV - Dose 2', ageMonths: 3.5, description: 'Second dose of oral polio vaccine.', doses: 1 },
    { name: 'DPT - Dose 2', ageMonths: 3.5, description: 'Second dose — Diphtheria, Pertussis, Tetanus.', doses: 1 },
    { name: 'MMR (Measles, Mumps, Rubella)', ageMonths: 9, description: 'Protects against measles, mumps, and rubella.', doses: 2 },
    { name: 'Typhoid Conjugate Vaccine', ageMonths: 9, description: 'Prevents typhoid fever.', doses: 1 },
    { name: 'DPT Booster', ageMonths: 18, description: 'Booster dose of DPT vaccine.', doses: 1 },
    { name: 'OPV Booster', ageMonths: 18, description: 'Booster dose of oral polio vaccine.', doses: 1 },
    { name: 'Varicella (Chickenpox)', ageMonths: 15, description: 'Protects against chickenpox.', doses: 2 },
    { name: 'Hepatitis A', ageMonths: 12, description: 'Prevents Hepatitis A infection.', doses: 2 },
    { name: 'Influenza (Annual)', ageMonths: 6, description: 'Annual flu vaccine.', doses: 1 },
  ];
  for (const vac of vaccinationData) { await prisma.vaccination.create({ data: vac }); }

  // Create sample appointments for patientUser
  await prisma.appointment.create({
    data: {
      patientId: patientUser.id, doctorId: doctors[0].id, hospitalId: hospitals[0].id,
      date: '2026-03-25', time: '10:00', type: 'IN_PERSON', status: 'CONFIRMED', reason: 'Chest pain and shortness of breath'
    }
  });
  await prisma.appointment.create({
    data: {
      patientId: patientUser.id, doctorId: doctors[2].id, hospitalId: hospitals[1].id,
      date: '2026-03-28', time: '11:30', type: 'VIDEO', status: 'CONFIRMED', reason: 'Skin rash consultation'
    }
  });

  // Notifications for patient
  await prisma.notification.createMany({
    data: [
      { userId: patientUser.id, title: 'Welcome to TeleCura!', message: 'Your healthcare companion is ready. Book your first appointment today.', type: 'INFO' },
      { userId: patientUser.id, title: 'Appointment Confirmed', message: 'Appointment with Dr. Ananya Krishnan on March 25 at 10:00 AM is confirmed.', type: 'APPOINTMENT', read: true },
      { userId: patientUser.id, title: 'Vaccination Reminder', message: 'Upcoming vaccination schedule for your child this month.', type: 'VACCINATION' },
    ]
  });

  // === v2.0: Portal Accounts ===
  const portalPwd = await bcrypt.hash('TeleCura@123', 12);

  // Super Admin
  await prisma.portalAccount.create({
    data: { email: 'superadmin@telecura.com', password: portalPwd, name: 'Super Admin', phone: '9000000001', role: 'SUPER_ADMIN', isApproved: true }
  });

  // Hospital Admins (one per hospital)
  await prisma.portalAccount.create({
    data: { email: 'admin@apollo.com', password: portalPwd, name: 'Apollo Admin', phone: '9000000002', role: 'HOSPITAL_ADMIN', entityId: hospitals[0].id, entityName: hospitals[0].name, isApproved: true }
  });
  await prisma.portalAccount.create({
    data: { email: 'admin@fortis.com', password: portalPwd, name: 'Fortis Admin', phone: '9000000003', role: 'HOSPITAL_ADMIN', entityId: hospitals[1].id, entityName: hospitals[1].name, isApproved: true }
  });

  // Bonzer Labs Admin
  await prisma.portalAccount.create({
    data: { email: 'admin@bonzerlabs.com', password: portalPwd, name: 'Bonzer Labs Admin', phone: '9000000004', role: 'LAB_ADMIN', entityId: centers[0].id, entityName: centers[0].name, isApproved: true }
  });

  // === v2.0: Pharmacy Stores ===
  const pharmacy1 = await prisma.pharmacyStore.create({
    data: { name: 'MedPlus Pharmacy', address: '23, Brigade Road', city: 'Bangalore', phone: '080-41234567', email: 'medplus.bn@telecura.com', rating: 4.5, openTime: '08:00', closeTime: '22:00', deliveryRadius: 8, isApproved: true, image: 'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=600&q=80' }
  });
  const pharmacy2 = await prisma.pharmacyStore.create({
    data: { name: 'Apollo Pharmacy', address: '7, MG Road', city: 'Bangalore', phone: '080-42345678', email: 'apollo.ph@telecura.com', rating: 4.6, openTime: '07:00', closeTime: '23:00', deliveryRadius: 10, isApproved: true, image: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=600&q=80' }
  });

  // Pharmacy portal accounts
  await prisma.portalAccount.create({
    data: { email: 'admin@medplus.com', password: portalPwd, name: 'MedPlus Admin', phone: '9000000005', role: 'PHARMACY_ADMIN', entityId: pharmacy1.id, entityName: pharmacy1.name, isApproved: true }
  });
  await prisma.portalAccount.create({
    data: { email: 'admin@apolloph.com', password: portalPwd, name: 'Apollo Pharmacy Admin', phone: '9000000006', role: 'PHARMACY_ADMIN', entityId: pharmacy2.id, entityName: pharmacy2.name, isApproved: true }
  });

  // Pharmacy medicines
  const pharmacyMeds = [
    { name: 'Paracetamol 500mg', brand: 'Crocin', price: 25, category: 'Pain Relief', prescription: false, dosage: '1 tab every 6h', stock: 500 },
    { name: 'Amoxicillin 500mg', brand: 'Mox', price: 85, category: 'Antibiotics', prescription: true, dosage: '1 tab 3x daily', stock: 200 },
    { name: 'Cetirizine 10mg', brand: 'Cetzine', price: 30, category: 'Allergy', prescription: false, dosage: '1 tab at night', stock: 300 },
    { name: 'Omeprazole 20mg', brand: 'Omez', price: 45, category: 'Gastric', prescription: false, dosage: '1 cap before meals', stock: 400 },
    { name: 'Vitamin C 500mg', brand: 'Limcee', price: 20, category: 'Vitamins', prescription: false, dosage: '1 tab daily', stock: 600 },
    { name: 'Metformin 500mg', brand: 'Glycomet', price: 35, category: 'Diabetes', prescription: true, dosage: '1 tab with meals', stock: 250 },
  ];
  for (const med of pharmacyMeds) {
    await prisma.pharmacyMedicine.create({ data: { pharmacyId: pharmacy1.id, ...med } });
    await prisma.pharmacyMedicine.create({ data: { pharmacyId: pharmacy2.id, ...med, stock: Math.floor(med.stock * 0.7) } });
  }

  // === v2.0: Chatbot FAQs ===
  const chatbotFAQs = [
    { keywords: 'book,appointment,doctor,consult,schedule', question: 'How do I book an appointment?', answer: '📅 Booking an appointment is easy!\n1. Go to **Doctors** from the menu\n2. Select your preferred doctor\n3. Choose a date and time slot\n4. Confirm your booking\n5. Pay via GPay when prompted\n\nYou can also go to **Hospitals** → select a hospital → view their doctors.', quickReplies: 'Find Doctors,My Appointments,Video Consult', sortOrder: 1 },
    { keywords: 'medicine,order,pharmacy,drug,buy,tablet,capsule', question: 'How do I order medicines?', answer: '💊 Ordering medicines is simple!\n1. Click on **Pharmacy** in the menu\n2. Search for your medicine by name or category\n3. Add to cart\n4. Upload prescription if required\n5. Enter delivery address\n6. Pay via GPay\n\nDelivery typically takes 2-4 hours within the city.', quickReplies: 'Go to Pharmacy,My Orders,Upload Prescription', sortOrder: 2 },
    { keywords: 'video,call,consult,online,virtual,remote', question: 'How does video consultation work?', answer: '📹 Video consultation connects you with doctors online!\n1. Book an appointment with **Video** type\n2. At the scheduled time, open your appointment\n3. Click **Join Video Call**\n4. Allow camera and microphone access\n5. Your doctor will join from their side\n\nFeatures include: Mute/Unmute, Camera toggle, Screen share, In-call chat.', quickReplies: 'Book Video Call,My Appointments', sortOrder: 3 },
    { keywords: 'pay,payment,gpay,upi,qr,scanner,money', question: 'How do I pay using GPay?', answer: '💳 Payments on TeleCura are via GPay UPI!\n1. After booking/ordering, you are redirected to the Payment page\n2. A GPay QR code is displayed on screen\n3. Open GPay/PhonePe/any UPI app\n4. Scan the QR code\n5. Enter the amount shown and pay\n6. Come back and enter your UPI Transaction ID\n7. Upload screenshot for confirmation\n\nAdmin will verify your payment within a few hours.', quickReplies: 'Go to Payments,Contact Support', sortOrder: 4 },
    { keywords: 'lab,test,diagnostic,blood,report,bonzer,sample', question: 'How do I book a lab test?', answer: '🔬 Booking a lab test at Bonzer Labs:\n1. Go to **Diagnostics** in the menu\n2. Select Bonzer Labs or another diagnostic center\n3. Choose your test from the catalog\n4. Pick a date and time\n5. Select Home Collection or Walk-in\n6. Pay via GPay\n\nYour report will be uploaded by the lab directly to your profile.', quickReplies: 'Go to Diagnostics,My Lab Bookings', sortOrder: 5 },
    { keywords: 'doctor,specialty,specialist,find,search', question: 'How do I find a specialist doctor?', answer: '🩺 Finding the right doctor:\n1. Go to **Doctors** from the menu\n2. Use the search bar to type a specialty (e.g., "Cardiologist")\n3. Filter by hospital or location\n4. View doctor profiles, ratings, and fees\n5. Click **Book Appointment**\n\nTop specialties: Cardiologist, Neurologist, Dermatologist, Pediatrician, Gynecologist, Orthopedic.', quickReplies: 'Find Doctors,Go to Hospitals', sortOrder: 6 },
    { keywords: 'hospital,nearby,location,find,search,list', question: 'How do I find hospitals?', answer: '🏥 Discovering hospitals near you:\n1. Go to **Hospitals** from the menu\n2. View all listed hospitals with ratings\n3. Filter by city or specialty\n4. Click on any hospital to see their doctors\n\nCurrently listed: Apollo, Fortis, AIIMS, Lilavati Hospital.', quickReplies: 'Go to Hospitals,Find Doctors', sortOrder: 7 },
    { keywords: 'vaccination,vaccine,immunization,child,schedule,record', question: 'How do I manage vaccination records?', answer: '💉 Managing vaccinations for your child:\n1. Go to **Vaccinations** from the menu\n2. Add your child\'s name and date of birth\n3. See the full vaccination schedule\n4. Mark vaccinations as completed\n5. Get reminders for upcoming doses\n\nOur schedule follows the Indian National Immunization Program (NIP).', quickReplies: 'Go to Vaccinations', sortOrder: 8 },
    { keywords: 'account,profile,update,edit,name,phone,address', question: 'How do I update my profile?', answer: '👤 Updating your profile:\n1. Click on your avatar/name in the top right\n2. Go to **Profile**\n3. Edit your name, phone, address, date of birth\n4. Click **Save Changes**\n\nYour profile helps doctors know your health history better.', quickReplies: 'Go to Profile', sortOrder: 9 },
    { keywords: 'cancel,cancellation,appointment,refund', question: 'Can I cancel an appointment?', answer: '❌ To cancel an appointment:\n1. Go to **My Appointments**\n2. Find the appointment you want to cancel\n3. Click **Cancel Appointment**\n4. Confirm cancellation\n\nFor refunds, please contact our support team. Cancellations made 24 hours before the appointment time are eligible for a full refund.', quickReplies: 'My Appointments,Contact Support', sortOrder: 10 },
    { keywords: 'hospital admin,hospital login,portal,manage doctors,manage hospital', question: 'How do hospitals manage their doctors?', answer: '🏥 Hospital Admin Portal:\n1. Go to **Portal Login** from the homepage\n2. Choose **Hospital Admin**\n3. Login with your hospital credentials\n4. Dashboard: Add/Edit/Delete doctors\n5. Manage appointments: Approve or cancel bookings\n6. Update hospital profile\n\nContact admin@telecura.com to register your hospital.', quickReplies: 'Portal Login', sortOrder: 11 },
    { keywords: 'pharmacy admin,pharmacy login,manage medicines,add medicine', question: 'How do pharmacies manage their inventory?', answer: '💊 Pharmacy Admin Portal:\n1. Go to **Portal Login** from the homepage\n2. Choose **Pharmacy**\n3. Login with pharmacy credentials\n4. Add/Edit/Delete medicines with prices and stock\n5. Manage incoming orders\n6. Update delivery radius and store profile\n\nContact admin@telecura.com to register your pharmacy.', quickReplies: 'Portal Login', sortOrder: 12 },
    { keywords: 'notification,alert,reminder,message', question: 'How do I view my notifications?', answer: '🔔 Viewing notifications:\n1. Click the bell icon 🔔 in the top navigation bar\n2. View all your alerts: appointments, lab reports, order updates\n3. Mark as read by clicking on them\n\nNotifications are sent for: Appointment confirmation, Lab reports ready, Order dispatch, Vaccination reminders.', quickReplies: 'View Notifications', sortOrder: 13 },
    { keywords: 'password,forgot,reset,login,credential', question: 'I forgot my password, what do I do?', answer: '🔑 For password issues:\n1. Click **Login** on the homepage\n2. Use your registered email and if you remember, try your password\n3. For password reset, contact our support team\n4. Email: support@telecura.com\n5. We will reset it within a few hours\n\nTip: Use a password manager to remember your credentials!', quickReplies: 'Contact Support', sortOrder: 14 },
    { keywords: 'hello,hi,hey,start,help,assist,guide', question: 'Hello! How can I help you?', answer: '👋 Hello! I\'m **Cura**, your TeleCura health assistant!\n\nHere\'s what I can help you with:\n📅 Book doctor appointments\n💊 Order medicines\n📹 Video consultations\n🔬 Book lab tests\n💉 Vaccination schedules\n💳 Payment guidance\n\nWhat would you like to do today?', quickReplies: 'Book Appointment,Order Medicines,Video Consult,Lab Tests,Payment Help', sortOrder: 0 },
    { keywords: 'support,contact,email,phone,complaint,issue,problem', question: 'How do I contact TeleCura support?', answer: '📞 TeleCura Support:\n\n📧 Email: support@telecura.com\n📱 Phone: 1800-TELECURA (toll-free)\n🕐 Hours: 9 AM – 9 PM, Monday to Saturday\n\nFor urgent medical emergencies, please call **112** or go to the nearest hospital.\n\nWe typically respond within 2-4 hours.', quickReplies: 'Book Appointment', sortOrder: 15 },
    { keywords: 'order status,track order,delivery,shipped,dispatch', question: 'How do I track my medicine order?', answer: '📦 Tracking your medicine order:\n1. Go to **My Orders** from the menu\n2. See the status: Pending → Processing → Shipped → Delivered\n3. Each status update sends you a notification\n\nTypical delivery time: 2-4 hours (within city).', quickReplies: 'My Orders', sortOrder: 16 },
    { keywords: 'prescription,upload,rx,doctor note', question: 'How do I upload a prescription?', answer: '📋 Uploading a prescription:\n1. When ordering prescription medicines, you\'ll see an **Upload Prescription** option\n2. Click it and select your prescription image/PDF\n3. Our pharmacist will verify before processing the order\n\nAlternatively:\n- Your recent doctor\'s notes from TeleCura appointments can be used directly\n- Digital prescriptions from video consultations are auto-attached.', quickReplies: 'Go to Pharmacy', sortOrder: 17 },
    { keywords: 'register,signup,account,create,new user', question: 'How do I create an account on TeleCura?', answer: '✅ Creating your TeleCura account:\n1. Click **Get Started** or **Register** on the homepage\n2. Enter your name, email, phone, and password\n3. Verify your email\n4. Complete your profile (optional but helpful)\n5. Start using all TeleCura services!\n\nRegistration is free. No hidden charges.', quickReplies: 'Register Now', sortOrder: 18 },
    { keywords: 'fee,cost,price,charge,consultation fee,doctor fee', question: 'What are the consultation fees?', answer: '💰 Consultation fees on TeleCura:\n\n👨‍⚕️ Doctor fees vary by specialist:\n- General Physician: ₹300 – ₹500\n- Specialist (Cardiologist, Neurologist): ₹600 – ₹1000\n- Super Specialists: ₹800 – ₹1500\n\nFees are clearly shown on each doctor\'s profile before booking.\n\nAll payments are via GPay UPI — secure and instant.', quickReplies: 'Find Doctors,Book Appointment', sortOrder: 19 },
    { keywords: 'privacy,data,secure,safe,information', question: 'Is my health data safe on TeleCura?', answer: '🔒 Your data security is our top priority:\n\n✅ All data is encrypted with AES-256\n✅ HIPAA-compliant data practices\n✅ Doctor-patient confidentiality maintained\n✅ You control who sees your records\n✅ No data sold to third parties\n\nYour health records are visible only to you and the doctors you consult.', quickReplies: 'Book Appointment', sortOrder: 20 },
  ];

  for (const faq of chatbotFAQs) {
    await prisma.chatbotFAQ.create({ data: faq });
  }

  // === v2.0: Default Payment QR Configs (placeholder UPI) ===
  const qrTypes = [
    { paymentType: 'APPOINTMENT', upiId: 'telecura.appointments@upi', accountName: 'TeleCura Appointments' },
    { paymentType: 'ORDER', upiId: 'telecura.pharmacy@upi', accountName: 'TeleCura Pharmacy' },
    { paymentType: 'LAB_BOOKING', upiId: 'telecura.labs@upi', accountName: 'TeleCura Diagnostics' },
  ];
  for (const qr of qrTypes) {
    await prisma.paymentQRConfig.upsert({
      where: { paymentType: qr.paymentType },
      update: { upiId: qr.upiId, accountName: qr.accountName, qrImageUrl: '/uploads/qr/default_qr.png' },
      create: { paymentType: qr.paymentType, qrImageUrl: '/uploads/qr/default_qr.png', upiId: qr.upiId, accountName: qr.accountName }
    });
  }

  console.log('✅ Seed completed successfully!');
  console.log('\n📋 Test Credentials:');
  console.log('   Patient: rahul@telecura.com / password123');
  console.log('   Admin:   admin@telecura.com / password123');
}

main()
  .catch((e) => { console.error('❌ Seed failed:', e); process.exit(1); })
  .finally(async () => { await prisma.$disconnect(); });
