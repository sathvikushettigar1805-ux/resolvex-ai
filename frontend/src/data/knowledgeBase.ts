import type { KnowledgeEntry, Category, Language } from '../types';

export const KNOWLEDGE_BASE: KnowledgeEntry[] = [
  {
    id: 'kb-001',
    title: 'Bonafide Certificate Application Process',
    category: 'Academic Services',
    content: `To apply for a bonafide certificate:
1. Visit the college office (Room 101, Admin Block) during working hours (9:30 AM - 4:00 PM, Monday to Friday)
2. Fill out the Bonafide Certificate Application Form
3. Submit the form along with a copy of your student ID card
4. Pay the processing fee of ₹50 at the accounts counter
5. Collect the certificate after 2 working days

Required documents:
- Student ID card (original and photocopy)
- Application form (available at the office or downloadable from the student portal)
- Fee receipt

Contact: Academic Section, Phone: 080-2222-3333, Email: academic@college.edu.in`,
    tags: ['bonafide', 'certificate', 'application', 'student', 'academic'],
    language: 'en',
  },
  {
    id: 'kb-002',
    title: 'Examination Schedule and Timetable',
    category: 'Academic Services',
    content: `Examination schedules are published on the student portal and notice boards:
- Mid-semester exams: Usually in the 8th week of each semester
- End-semester exams: Usually in the 16th week of each semester
- Practical exams: Scheduled separately by departments

To access your timetable:
1. Log in to the student portal (portal.college.edu.in)
2. Navigate to "Examinations" > "Timetable"
3. Download the PDF for your program and semester

Important:
- Hall tickets are released 1 week before exams
- Carry hall ticket and student ID to all exams
- Check for timetable clashes and report to exam section immediately

Contact: Examination Section, Phone: 080-2222-3334, Email: exams@college.edu.in`,
    tags: ['exam', 'schedule', 'timetable', 'hall ticket', 'mid-semester', 'end-semester'],
    language: 'en',
  },
  {
    id: 'kb-003',
    title: 'Fee Payment Procedures',
    category: 'Payment and Billing',
    content: `Fee payment can be made through multiple channels:

Online Payment (Recommended):
1. Log in to student portal
2. Go to "Fees" > "Pay Fees"
3. Select semester and payment type
4. Pay via Net Banking, UPI, Debit/Credit Card
5. Download receipt immediately

Offline Payment:
- Bank: State Bank of India, College Branch (Account: 1234567890, IFSC: SBIN0001234)
- College Accounts Counter: Room 105, Admin Block (9:30 AM - 3:00 PM)

Important Dates:
- Odd semester fees: Due by July 31
- Even semester fees: Due by January 31
- Late fee: ₹500 per month after due date

Installment options available on request to the Accounts Section.

Contact: Accounts Section, Phone: 080-2222-3335, Email: accounts@college.edu.in`,
    tags: ['fee', 'payment', 'tuition', 'online', 'bank', 'installment', 'late fee'],
    language: 'en',
  },
  {
    id: 'kb-004',
    title: 'Library Access and Book Borrowing',
    category: 'General Enquiry',
    content: `Central Library Hours:
- Monday to Friday: 8:00 AM - 8:00 PM
- Saturday: 9:00 AM - 4:00 PM
- Sunday: Closed

Borrowing Limits:
- Undergraduate students: 4 books for 14 days
- Postgraduate students: 6 books for 21 days
- Faculty: 10 books for 30 days

To borrow books:
1. Present your student ID at the circulation desk
2. Books are issued using the RFID system
3. Return books on or before due date to avoid fines

Fines: ₹5 per day per book after due date
Digital resources: Access e-books, journals via library portal (library.college.edu.in) using student credentials

Contact: Library, Phone: 080-2222-3336, Email: library@college.edu.in`,
    tags: ['library', 'books', 'borrowing', 'fines', 'digital', 'e-books', 'journals'],
    language: 'en',
  },
  {
    id: 'kb-005',
    title: 'College ID Card - New and Replacement',
    category: 'General Enquiry',
    content: `New ID Cards:
- Issued to all new students during orientation week
- Collect from Student Services Office (Room 201, Admin Block)
- Bring admission letter and passport-size photo

Replacement ID Cards (Lost/Damaged):
1. File a police report (for lost cards) - optional but recommended
2. Submit application at Student Services Office
3. Pay replacement fee: ₹200
4. New card issued within 3 working days

ID Card Uses:
- Library access and book borrowing
- Exam hall entry
- Hostel entry
- College transport
- Student discounts

Contact: Student Services, Phone: 080-2222-3337, Email: studentservices@college.edu.in`,
    tags: ['id card', 'identity', 'replacement', 'lost', 'student services'],
    language: 'en',
  },
  {
    id: 'kb-006',
    title: 'Password Reset - Student Portal',
    category: 'Technical Support',
    content: `To reset your student portal password:

Self-Service Reset (Recommended):
1. Go to portal.college.edu.in
2. Click "Forgot Password"
3. Enter your registered email or phone number
4. Receive OTP and set new password
5. Password must be 8+ characters with uppercase, lowercase, number, and special character

If Self-Service Fails:
1. Visit IT Support Center (Room 301, Tech Block)
2. Bring student ID card
3. Request password reset
4. New temporary password provided, must change on first login

Important:
- Do not share passwords with anyone
- IT staff will never ask for your password
- Change password every 90 days for security

Contact: IT Support, Phone: 080-2222-3338, Email: itsupport@college.edu.in`,
    tags: ['password', 'reset', 'portal', 'login', 'OTP', 'forgot password'],
    language: 'en',
  },
  {
    id: 'kb-007',
    title: 'Technical Support - Common Issues',
    category: 'Technical Support',
    content: `Common technical issues and solutions:

Portal Not Loading:
- Clear browser cache and cookies
- Try incognito/private mode
- Try different browser (Chrome, Firefox, Edge)
- Check internet connection
- If issue persists, contact IT Support

Email Not Working:
- Check spam/junk folder
- Verify email forwarding settings
- Ensure mailbox not full (quota: 5GB)
- Contact IT Support if unresolved

WiFi Connection:
- Connect to "College-Student" network
- Use student credentials (roll number as username)
- For "College-Guest", register at reception
- Report dead zones to IT Support

Software Access:
- Microsoft Office 365: Free for students, login with college email
- MATLAB, SPSS: Available in computer labs
- Specialized software: Request through department

Contact: IT Support Center, Room 301 Tech Block, Phone: 080-2222-3338, Email: itsupport@college.edu.in`,
    tags: ['technical', 'portal', 'email', 'wifi', 'software', 'IT support', 'troubleshooting'],
    language: 'en',
  },
  {
    id: 'kb-008',
    title: 'Attendance Enquiry and Rules',
    category: 'Academic Services',
    content: `Attendance Requirements:
- Minimum 75% attendance required per subject to appear for exams
- Medical leave: Submit medical certificate within 3 days of rejoining
- Duty leave (sports, cultural): Prior approval from HOD required

To Check Attendance:
1. Log in to student portal
2. Go to "Academics" > "Attendance"
3. View subject-wise percentage
4. Download attendance report

Shortage of Attendance:
- 65-74%: Condonation possible with valid reason and ₹1000 fee
- Below 65%: Not eligible for exams, must repeat semester

Apply for Condonation:
- Submit application to HOD with supporting documents
- Forwarded to Principal for approval
- Decision within 7 working days

Contact: Academic Section, Phone: 080-2222-3333, Email: academic@college.edu.in`,
    tags: ['attendance', 'percentage', 'medical leave', 'condonation', 'shortage', 'rules'],
    language: 'en',
  },
  {
    id: 'kb-009',
    title: 'Scholarship Information and Application',
    category: 'Academic Services',
    content: `Available Scholarships:

Government Scholarships:
- Post-Matric Scholarship (SC/ST/OBC): Apply via state portal
- Minority Scholarship: Apply via NSP (National Scholarship Portal)
- Merit-cum-Means: For economically weaker sections

College Scholarships:
- Merit Scholarship: Top 10% each semester, ₹10,000/year
- Sports Scholarship: State/National level players
- Cultural Scholarship: Outstanding cultural achievements
- Need-based Financial Aid: Family income below ₹2.5 lakh/year

Application Process:
1. Check eligibility on student portal (Scholarships section)
2. Download application form
3. Attach required documents (income certificate, caste certificate, marksheets)
4. Submit to Scholarship Section (Room 108, Admin Block)
5. Deadlines: Usually July 31 for odd semester, Jan 31 for even semester

Contact: Scholarship Section, Phone: 080-2222-3339, Email: scholarships@college.edu.in`,
    tags: ['scholarship', 'financial aid', 'merit', 'application', 'government', 'eligibility'],
    language: 'en',
  },
  {
    id: 'kb-010',
    title: 'Hostel Enquiries and Admission',
    category: 'General Enquiry',
    content: `Hostel Facilities:
- Separate blocks for boys and girls
- Room types: Single, Double, Triple occupancy
- Mess: Vegetarian and non-vegetarian options
- 24/7 security, WiFi, laundry, recreation room

Admission Process:
1. Apply online via student portal (Hostel section)
2. Merit-based allocation (distance from home, category)
3. Pay hostel fee: ₹45,000/semester (includes mess)
4. Security deposit: ₹5,000 (refundable)
5. Report to hostel office with parents/guardian for verification

Rules:
- Curfew: 10:00 PM (girls), 11:00 PM (boys)
- No overnight guests without warden permission
- Ragging strictly prohibited - zero tolerance
- Mess timings: Breakfast 7:30-9:00, Lunch 12:30-2:00, Dinner 7:30-9:30

Contact: Hostel Office, Phone: 080-2222-3340, Email: hostel@college.edu.in`,
    tags: ['hostel', 'accommodation', 'mess', 'admission', 'fee', 'rules', 'warden'],
    language: 'en',
  },
  {
    id: 'kb-011',
    title: 'Transportation - Bus Routes and Timings',
    category: 'General Enquiry',
    content: `College Bus Service:

Routes:
- Route 1: City Center → College (via MG Road, Brigade Road)
- Route 2: Railway Station → College (via JC Road)
- Route 3: Bus Stand → College (via Kempegowda Road)
- Route 4: Electronic City → College (via Hosur Road)
- Route 5: Whitefield → College (via Old Madras Road)

Timings (Monday to Saturday):
- Morning: First bus 7:00 AM, last bus 8:30 AM (every 15 min)
- Evening: First bus 4:30 PM, last bus 6:30 PM (every 20 min)
- Sunday: Limited service (7:30 AM and 5:00 PM only)

Bus Pass:
- Semester pass: ₹3,500 (unlimited rides)
- Monthly pass: ₹1,200
- Daily ticket: ₹30 (buy from conductor)

Track buses in real-time via "College Bus Tracker" app.

Contact: Transport Office, Phone: 080-2222-3341, Email: transport@college.edu.in`,
    tags: ['transport', 'bus', 'routes', 'timings', 'bus pass', 'tracking'],
    language: 'en',
  },
  {
    id: 'kb-012',
    title: 'Student Portal Issues - Troubleshooting',
    category: 'Technical Support',
    content: `Common Student Portal Issues:

Cannot Login:
- Verify username (roll number) and password
- Check caps lock
- Try "Forgot Password" if needed
- Clear browser cache/cookies
- Try different browser or incognito mode

Pages Not Loading:
- Check internet connection
- Disable ad blockers temporarily
- Try refreshing (Ctrl+F5)
- Check if maintenance announced on college website

Missing Information (marks, attendance, timetable):
- Data updated weekly by departments
- Contact respective department office if missing for >2 weeks
- Examination results: Published within 3 weeks of exam

Mobile App:
- Download "College Connect" from Play Store/App Store
- Login with same credentials
- Push notifications for announcements

Contact: IT Support, Room 301 Tech Block, Phone: 080-2222-3338, Email: itsupport@college.edu.in`,
    tags: ['portal', 'login', 'mobile app', 'troubleshooting', 'maintenance', 'marks', 'attendance'],
    language: 'en',
  },
  {
    id: 'kb-013',
    title: 'Document Verification and Transcripts',
    category: 'Academic Services',
    content: `Document Verification Services:

For Employers/Universities:
1. Submit verification request on company letterhead
2. Include student details (name, roll number, course, year)
3. Pay verification fee: ₹500 per document
4. Processing time: 5 working days
5. Response sent via email/post

For Students (Transcripts):
1. Apply via student portal (Documents section)
2. Pay transcript fee: ₹200 per copy
3. Specify number of copies needed
4. Collect from Academic Section or request postal delivery (₹100 extra)

Documents Available:
- Degree/Provisional certificates
- Mark sheets (semester-wise)
- Transcripts (consolidated)
- Bonafide certificates
- Course completion certificates
- Migration certificates

Apostille/Attestation:
- For foreign universities: Apply through Academic Section
- Additional fees and processing time apply
- Coordinate with MEA for apostille

Contact: Academic Section, Room 101 Admin Block, Phone: 080-2222-3333, Email: academic@college.edu.in`,
    tags: ['verification', 'transcript', 'documents', 'certificates', 'apostille', 'employers'],
    language: 'en',
  },
  {
    id: 'kb-014',
    title: 'General College Office Contacts',
    category: 'General Enquiry',
    content: `Key College Contacts:

Principal Office: 080-2222-3300 | principal@college.edu.in
Vice Principal: 080-2222-3301 | vp@college.edu.in

Academic Section: 080-2222-3333 | academic@college.edu.in
Examination Section: 080-2222-3334 | exams@college.edu.in
Accounts Section: 080-2222-3335 | accounts@college.edu.in
Library: 080-2222-3336 | library@college.edu.in
Student Services: 080-2222-3337 | studentservices@college.edu.in
IT Support: 080-2222-3338 | itsupport@college.edu.in
Scholarship Section: 080-2222-3339 | scholarships@college.edu.in
Hostel Office: 080-2222-3340 | hostel@college.edu.in
Transport Office: 080-2222-3341 | transport@college.edu.in
Placement Cell: 080-2222-3342 | placement@college.edu.in
Grievance Cell: 080-2222-3343 | grievance@college.edu.in

Office Hours: Monday to Friday, 9:30 AM - 5:00 PM
Saturday: 9:30 AM - 1:00 PM
Sunday: Closed

College Address: 123 College Road, Bengaluru - 560001, Karnataka
Website: www.college.edu.in
Student Portal: portal.college.edu.in`,
    tags: ['contacts', 'phone', 'email', 'office hours', 'address', 'departments'],
    language: 'en',
  },
  {
    id: 'kb-015',
    title: 'Grievance Redressal Process',
    category: 'Complaints',
    content: `How to File a Grievance:

Online (Preferred):
1. Log in to student portal
2. Go to "Grievance" > "File New Grievance"
3. Select category (Academic, Administrative, Facilities, Harassment, Other)
4. Describe issue clearly with details
5. Attach supporting documents if any
6. Submit - receive acknowledgment with reference number

Offline:
1. Visit Grievance Cell (Room 110, Admin Block)
2. Fill physical form
3. Submit with documents
4. Get acknowledgment receipt

Process:
1. Acknowledgment within 24 hours
2. Preliminary review within 3 working days
3. Investigation (if needed) within 10 working days
4. Resolution communicated within 15 working days
5. Appeal to Principal within 7 days if unsatisfied

Emergency/Serious Issues:
- Sexual harassment: Contact ICC directly (080-2222-3344)
- Ragging: Call anti-ragging helpline 1800-180-5522 (24x7)
- Safety concerns: Contact security (080-2222-3399)

Contact: Grievance Cell, Phone: 080-2222-3343, Email: grievance@college.edu.in`,
    tags: ['grievance', 'complaint', 'redressal', 'harassment', 'ragging', 'appeal', 'ICC'],
    language: 'en',
  },
];

// Kannada translations for key entries
export const KNOWLEDGE_BASE_KANNADA: KnowledgeEntry[] = [
  {
    id: 'kb-kn-001',
    title: 'ಬ sijo ಪ್ರమಾಣ ಪತ್ರ ವಿನಂತಿ ಪ್ರಕ್ರಿಯೆ',
    category: 'Academic Services',
    content: `ಬորդ�ಾ प्रमान पत्र के लिए आवेदन:
1. कॉलेज कार्यालय (कक्ष 101, प्रशासन ब्लॉक) में कार्य घंटों (सुबह 9:30 - शाम 4:00, सोमवार से शुक्रवार) के दौरान जाएं
2. बॉन्फाइड प्रमाण पत्र आवेदन पत्र भरें
3. छात्र ID कार्ड की प्रति के साथ फॉर्म जमा करें
4. अकाउंट्स काउंटर पर ₹50 प्रसंस्करण शुल्क का भुगतान करें
5. 2 कार्य दिवसों के बाद प्रमाण पत्र प्राप्त करें

आवश्यक दस्तावेज:
- छात्र ID कार्ड (मूल और फोटोकॉपी)
- आवेदन पत्र (कार्यालय में उपलब्ध या छात्र पोर्टल से डाउनलोड करने योग्य)
- शुल्क रसीद

संपर्क: शैक्षणिक अनुभाग, फोन: 080-2222-3333, ईमेल: academic@college.edu.in`,
    tags: ['बॉन्फाइड', 'प्रमाण पत्र', 'आवेदन', 'छात्र', 'शैक्षणिक'],
    language: 'kn',
  },
  {
    id: 'kb-kn-006',
    title: 'ಪಾಸ್ವರ್ಡ್ ರีಸೆಟ್ - ವಿದ್ಯಾರ್ಥಿ ಪೋರ್ಟಲ್',
    category: 'Technical Support',
    content: `ವಿದ್ಯಾರ್ಥಿ ಪೋರ್ಟಲ್ ಪಾಸ್ವರ್ಡ್ ರೀಸೆಟ್ ಮಾಡಲು:

ಸ್ವ-ಸೇವಾ ರೀಸೆಟ್ (ಪರிந்தಿತ):
1. portal.college.edu.in ವ باعتباره
2. "ಪಾಸ್ವರ್ಡ್ ಮರಳಿದಿರಬೇಕೆಂದು" ("Forgot Password") ಕ್ಲಿಕ್ ಮಾಡಿ
3. ನೋಂದಣಿ ಮಾಡಿದ ಇಮೇಲ್ ಅಥವಾ ಫೋನ್ ನಂಬರು ನಮೂದಿಸಿ
4. OTP ಸ್ವೀಕರಿಸಿ ಮತ್ತು ಹೊಸ ಪಾಸ್ವರ್ಡ್ ಸೆಟ್ ಮಾಡಿ
5. ಪಾಸ್ವರ್ಡ್ 8+ ಅಕ್ಷರಗಳಾಗಿರಬೇಕು, büyük, ಚಿಕ್ಕ ಅಕ್ಷರು, ಸಂಖ್ಯೆ ಮತ್ತು ವಿಶೇಷ ಅಕ್ಷರರು ಹೊಂದಿರಬೇಕು

ಸ್ವ-ಸೇವಾ ವಿಫಲ হಾದರೇ:
1. IT ಸಪোর্ট ಕೇಂದ್ರ (ಕೋಣೆ 301, ಟೆಕ್ ಬ್ಲಾಕ್) ವ باعتباره
2. ವಿದ್ಯಾರ್ಥಿ ID ಕಾರ್ಡ್ ತানು
3. ಪಾಸ್ವರ್ಡ್ ರೀಸೆಟ್ ವಿನಂತಿ ಮಾಡಿ
4. নতুন ತಾತ್ಕಾಲಿಕ ಪಾಸ್ವರ್ಡ್ ಒದಗಿಸಲಾಗಿದೆ, ಮೊದಲ ಲಾಗಿನ್‌ನಲ್ಲಿ ಬದಲಾಯಿಸಬೇಕು

ಮಹತ್ವವಿರುವುದು:
- ಪಾಸ್ವರ್ಡ್ ಯಾರಿಗೂ ಹಂಚಬೇಡಿ
- IT স্টಾಫ್ ನಿಮ್ಮ ಪಾಸ್ವರ್ಡ್ ಕೇಳುವರು ಇಲ್ಲ
- ಸುರಕ್ಷತೆಗಾಗಿ 90 ದಿನಗಳಲ್ಲಿ এক بار ಪಾಸ್ವರ್ಡ್ ಬದಲಾಯಿಸಿ

ಸಂಪರ್ಕ: IT ಸಪೋರ್ಟ್, फोन: 080-2222-3338, ईमेल: itsupport@college.edu.in`,
    tags: ['ಪಾಸ್ವರ್ಡ್', 'ਰੀಸೆಟ್', 'ಪೋರ್ಟಲ್', 'ಲಾಗಿನ್', 'OTP', 'ಮರಳಿದ ಪಾಸ್ವರ್ಡ್'],
    language: 'kn',
  },
  {
    id: 'kb-kn-007',
    title: 'ತಾಂತ್ರಿಕ ಸಹಾಯ - ಸಾಮಾನ್ಯ ಸಮಸ್ಯೆಗಳು',
    category: 'Technical Support',
    content: `ಸಾಮಾನ್ಯ ತಾಂತ್ರಿಕ ಸಮಸ್ಯೆಗಳು ಮತ್ತು ಪರಿಹಾರಗಳು:

ಪೋರ್ಟಲ್ ಲೋಡ್ ಆಗುವುದಿಲ್ಲ:
- ব্রೌಝರ್ ಕ್ಯಾಶ್ ಮತ್ತು ಕುಕೀಸ್ ತಗೆದುಹಾಕಿ
- ಇನ್‌ಕಾಗ್ನಿಟೊ/ಪ್ರೈವೆಟ್ ಮೋಡ್ ಪ್ರಯತ್ನಿಸಿ
- இன್ಯ 브라উಜರ್ (Chrome, Firefox, Edge) ಪ್ರಯತ್ನಿಸಿ
- ইন্টার್ನೆಟ್ ಸಂಪರ್ಕ તಪಾಸಿ
- ಸಮಸ್ಯೆ തുടರೆಂದರೆ, IT ಸಪೋರ್ಟ್ನ أصدر ಲೇಖಿಸಿ

ಇಮೇಲ್ ಕೆಲಸ ಮಾಡುವುದಿಲ್ಲ:
- ಸ್ಪ್ಯಾಮ/ಜંક ಫೋಲ್ಡರ್ ತಪಾಸಿ
- ಇಮೇಲ್ ಫಾರ್ವರ್ಡಿಂಗ್ ಸೆಟ್ಟಿಂಗ್‌ಗಳು તಪಾಸಿ
- ಮೈಲ್ಬಾಕ್ಸ್ ಪೂರ್ಣವಲ್ಲ (ಕೋಟಾ: 5GB)
- ಪರಿಹರಿಸದಿದ್ದರೆ IT ಸಪೋರ್ಟ್ನ ಮ primers

ವಿಫೈ ಸಂಪರ್ಕ:
- "College-Student" ನೆಟ್‌ವರ್ಕ್ಗೆ ಸಂಪರ್ಕಿಸಿ
- ವಿದ್ಯಾರ್ಥಿ ಪ್ರಮಾಣಪತ್ರಗಳು ಬಳಸಿ (రોલ್ ನಂಬರ್ यूज़ರ್‌नेಮ್ ಆಗಿ)
- "College-Guest" esetén, ರಿಸेಪ್ಷನ್‌ನಲ್ಲಿ ನೋಂದಾಯಿಸಿ
- ಡೆಡ್ ಜೋನ್‌ಗಳನ್ನು IT ಸಪೋರ್ಟ್ಗೆ ವರದಿ ಮಾಡಿ

ಸಂಪರ್ಕ: IT ಸಪೋರ್ಟ್ ಕೇಂದ್ರ, ಕೋಣೆ 301 ಟೆಕ್ ಬ್ಲಾಕ್, ಫೋನ್: 080-2222-3338, ಈಮೇಲ್: itsupport@college.edu.in`,
    tags: ['ತಾಂತ್ರಿಕ', 'ಪೋರ್ಟಲ್', 'ಇಮೇಲ್', 'ವಿಫೈ', 'ಸಾಫ್ಟ್‌ವೇರ್', 'IT ಸಪೋರ್ಟ್', 'ಟ್ರಬಲ್‌ಶೂಟಿಂಗ್'],
    language: 'kn',
  },
];

export const ALL_KNOWLEDGE_ENTRIES = [...KNOWLEDGE_BASE, ...KNOWLEDGE_BASE_KANNADA];

export function searchKnowledgeBase(query: string, language: Language = 'en', category?: Category): KnowledgeEntry[] {
  const entries = ALL_KNOWLEDGE_ENTRIES.filter(entry =>
    entry.language === language && (!category || entry.category === category)
  );

  const lowerQuery = query.toLowerCase();

  return entries.filter(entry =>
    entry.title.toLowerCase().includes(lowerQuery) ||
    entry.content.toLowerCase().includes(lowerQuery) ||
    entry.tags.some(tag => tag.toLowerCase().includes(lowerQuery))
  ).slice(0, 5);
}

export function getKnowledgeEntryById(id: string): KnowledgeEntry | undefined {
  return ALL_KNOWLEDGE_ENTRIES.find(entry => entry.id === id);
}