-- RDA Client Tracker - Sample Data
-- This data showcases all features: different statuses, expiry states, follow-up scenarios

-- Clear existing data (optional - comment out if you want to keep existing)
-- DELETE FROM clients;

INSERT INTO clients (
  company_name,
  industry,
  contact_person_name,
  contact_number,
  email,
  referred_by,
  trade_license_expiry,
  client_status,
  follow_up_method,
  last_contact_date,
  last_contact_result,
  next_follow_up_date,
  notes
) VALUES

-- ========== CRITICAL: Expired licenses (shows in red) ==========
(
  'Gulf Trading LLC',
  'Import/Export',
  'Ahmed Al Maktoum',
  '+971 50 123 4567',
  'ahmed@gulftrading.ae',
  'Youssef',
  '2025-12-01',  -- EXPIRED
  'existing',
  'call',
  '2025-12-10',
  'Left voicemail, will try again',
  '2025-12-15',  -- Due today
  'Urgent: License expired, needs immediate renewal. Client traveling until Dec 20.'
),
(
  'Desert Logistics FZE',
  'Logistics',
  'Fatima Hassan',
  '+971 55 987 6543',
  'fatima@desertlogistics.ae',
  'Mohammad',
  '2025-12-10',  -- EXPIRED 5 days ago
  'existing',
  'email',
  '2025-12-08',
  'Sent renewal reminder',
  '2025-12-14',  -- Overdue
  'Second reminder sent. Client acknowledged but delayed due to budget review.'
),

-- ========== WARNING: Expiring within 10 days (shows in red) ==========
(
  'Skyline Properties',
  'Real Estate',
  'Omar Khalid',
  '+971 50 555 1234',
  'omar@skylineproperties.ae',
  'Referral - Bank',
  '2025-12-20',  -- 5 days away
  'existing',
  'meeting',
  '2025-12-12',
  'Met at office, discussed Q1 planning',
  '2025-12-18',
  'Premium client. Annual revenue ~50K AED. Renewing full package.'
),
(
  'Emirates Fresh Foods',
  'Food & Beverage',
  'Sara Al Zaabi',
  '+971 56 789 0123',
  'sara@emiratesfresh.ae',
  'Youssef',
  '2025-12-22',  -- 7 days away
  'existing',
  'whatsapp',
  '2025-12-14',
  'Confirmed renewal, sending invoice',
  '2025-12-16',
  'Fast response. Prefers WhatsApp for all communication.'
),

-- ========== CAUTION: Expiring within 30 days (shows in yellow) ==========
(
  'Tech Solutions DMCC',
  'Technology',
  'Ravi Sharma',
  '+971 52 111 2222',
  'ravi@techsolutions.ae',
  'LinkedIn',
  '2026-01-05',  -- 21 days away
  'existing',
  'email',
  '2025-12-01',
  'Sent annual review package',
  '2025-12-20',
  'IT consulting firm. Interested in adding VAT services.'
),
(
  'Marina Yachts LLC',
  'Marine Services',
  'James Wilson',
  '+971 50 333 4444',
  'james@marinayachts.ae',
  'Mohammad',
  '2026-01-10',  -- 26 days away
  'existing',
  'call',
  '2025-12-05',
  'Discussed expansion plans',
  '2025-12-22',
  'British owner. Expanding to Abu Dhabi. Potential for additional entity setup.'
),

-- ========== OK: Expiring 30-90 days (shows in green) ==========
(
  'Golden Gate Investments',
  'Financial Services',
  'Mohammed Al Rashid',
  '+971 50 666 7777',
  'mohammed@goldengate.ae',
  'Conference',
  '2026-02-15',  -- 62 days away
  'existing',
  'meeting',
  '2025-11-20',
  'Quarterly review completed',
  '2026-01-15',
  'High-value client. Manages 3 entities with us. VIP treatment.'
),
(
  'Sunrise Healthcare',
  'Healthcare',
  'Dr. Aisha Patel',
  '+971 54 888 9999',
  'aisha@sunrisehealthcare.ae',
  'Youssef',
  '2026-03-01',  -- 76 days away
  'existing',
  'email',
  '2025-12-01',
  'Annual compliance checklist sent',
  '2026-01-10',
  'Medical clinic chain. 4 locations. Complex compliance requirements.'
),

-- ========== POTENTIAL CLIENTS (follow-up focus) ==========
(
  'Falcon Media Group',
  'Media & Advertising',
  'Layla Ahmed',
  '+971 50 222 3333',
  'layla@falconmedia.ae',
  'Website Inquiry',
  NULL,  -- No license tracked yet
  'potential',
  'call',
  '2025-12-13',
  'Initial call - interested in full package',
  '2025-12-16',  -- Follow up soon
  'Hot lead. Referred by existing client. Budget approved. Close this week.'
),
(
  'Al Baraka Construction',
  'Construction',
  'Hassan Mahmoud',
  '+971 55 444 5555',
  'hassan@albaraka.ae',
  'Cold Call',
  NULL,
  'potential',
  'meeting',
  '2025-12-10',
  'Site visit scheduled for next week',
  '2025-12-17',
  'Large construction company. 50+ employees. Needs full HR/payroll setup.'
),
(
  'Pearl Jewelry Trading',
  'Retail',
  'Nadia Al Suwaidi',
  '+971 50 777 8888',
  'nadia@pearljewelry.ae',
  'Instagram',
  NULL,
  'potential',
  'whatsapp',
  '2025-12-14',
  'Sent brochure via WhatsApp',
  '2025-12-15',  -- Due today
  'Family business. Looking to formalize accounting. Price sensitive.'
),
(
  'Oasis Travel & Tourism',
  'Tourism',
  'Tariq Nasser',
  '+971 56 999 0000',
  'tariq@oasistravel.ae',
  'Referral - Client',
  NULL,
  'potential',
  'email',
  '2025-12-08',
  'Proposal sent, awaiting response',
  '2025-12-18',
  'Tour operator. Seasonal business. Needs help with VAT on commissions.'
),

-- ========== SERVED 2025 (completed work this year) ==========
(
  'Metro Electronics',
  'Electronics Retail',
  'Ali Hassan',
  '+971 52 123 4567',
  'ali@metroelectronics.ae',
  'Youssef',
  '2026-06-15',
  'served_2025',
  'email',
  '2025-11-30',
  'Year-end filing completed',
  NULL,  -- No active follow-up
  'Tax filing completed for 2024. Will reach out in Q1 2026 for next cycle.'
),
(
  'Crescent Manufacturing',
  'Manufacturing',
  'Khalid Ibrahim',
  '+971 50 234 5678',
  'khalid@crescentmfg.ae',
  'Mohammad',
  '2026-08-20',
  'served_2025',
  NULL,
  '2025-12-05',
  'Delivered annual audit report',
  NULL,
  'Audit completed. Client satisfied. Referred 2 other businesses.'
),

-- ========== NOT POTENTIAL (disqualified leads) ==========
(
  'Quick Print Services',
  'Printing',
  'Yusuf Khan',
  '+971 55 345 6789',
  'yusuf@quickprint.ae',
  'Walk-in',
  NULL,
  'not_potential',
  NULL,
  '2025-11-15',
  'Too small for our services',
  NULL,
  'Solo operation. Revenue under 100K. Referred to freelance accountant.'
),
(
  'Desert Dreams Events',
  'Events',
  'Mariam Al Ali',
  '+971 50 456 7890',
  'mariam@desertdreams.ae',
  'Website',
  NULL,
  'not_potential',
  NULL,
  '2025-12-01',
  'Already has in-house accountant',
  NULL,
  'Has internal team. Not a fit. May revisit if they expand.'
),

-- ========== FROM ORIGINAL RDA EXCEL ==========
(
  'ENCHANT COSMETICS TRADING EST',
  'Para Pharmaceutical Products Trading',
  'MOHAMMAD SALA HASSANI',
  '+971 52 225 7579',
  'm.hassani@titanoilmetals.ae',
  'Youssef',
  '2025-12-05',  -- Expired
  'existing',
  'email',
  '2025-12-01',
  'Renewal notice sent',
  '2025-12-15',
  'Original RDA client. Trade license needs urgent renewal.'
),
(
  'STARTER CAPITAL BUSINESS SOLUTIONS',
  'Business Consultancy',
  'RAJITHA RAJAN',
  '+971 50 846 2174',
  'rajitha@startercapital.ae',
  'Youssef',
  '2026-01-25',
  'existing',
  'call',
  '2025-12-10',
  'Discussed 2026 planning',
  '2025-12-20',
  'Consulting firm. Medium complexity. Good relationship.'
),
(
  'FLAVOR NATION GENERAL TRADING',
  'Restaurant',
  'MOHAMMAD SHAKIR',
  '+971 54 792 6969',
  'shakir@flavornation.ae',
  'Youssef',
  '2026-02-28',
  'potential',
  'whatsapp',
  '2025-12-12',
  'Interested in bookkeeping services',
  '2025-12-16',
  'Restaurant chain. 3 locations. Needs monthly bookkeeping.'
),
(
  'FLAVOURS HOUSE FOODSTUFF TRADING',
  'Foodstuff Trading',
  'MARYAM LASHKARI',
  '+971 54 302 5045',
  'maryam@flavourshouse.ae',
  'Youssef',
  '2026-04-30',
  'potential',
  'meeting',
  '2025-12-14',
  'Initial meeting completed',
  '2025-12-18',
  'Food trading company. Importing from Iran. Complex VAT situation.'
);
