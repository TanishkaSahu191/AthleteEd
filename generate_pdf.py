import zlib
import os

class PDFBuilder:
    def __init__(self, width=960, height=540):
        self.width = width
        self.height = height
        self.objects = []
        self.pages = []
        
    def add_object(self, content):
        self.objects.append(content)
        return len(self.objects)
        
    def escape_text(self, text):
        clean = (text.replace('\\', '\\\\')
                     .replace('(', '\\(')
                     .replace(')', '\\)')
                     .replace('•', '-')
                     .replace('✔', '[OK]')
                     .replace('·', '-')
                     .replace('§', 'Sec.')
                     .replace('–', '-')
                     .replace('—', '-')
                     .replace('’', "'")
                     .replace('”', '"')
                     .replace('“', '"'))
        return clean
        
    def create_page(self, stream_ops):
        stream_bytes = stream_ops.encode('latin1', errors='replace')
        compressed = zlib.compress(stream_bytes)
        stream_obj = (
            f"<< /Length {len(compressed)} /Filter /FlateDecode >>\n"
            f"stream\n"
        ).encode('latin1') + compressed + b"\nendstream"
        
        stream_id = self.add_object(stream_obj)
        page_dict = (
            f"<< /Type /Page /Parent 2 0 R /MediaBox [0 0 {self.width} {self.height}] "
            f"/Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> "
            f"/Contents {stream_id} 0 R >>"
        )
        page_id = self.add_object(page_dict)
        self.pages.append(page_id)
        
    def build(self, output_path):
        self.objects.insert(0, "<< /Type /Catalog /Pages 2 0 R >>")
        
        kids = " ".join([f"{p} 0 R" for p in self.pages])
        pages_dict = f"<< /Type /Pages /Kids [{kids}] /Count {len(self.pages)} >>"
        self.objects.insert(1, pages_dict)
        
        font_regular = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>"
        font_bold = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>"
        self.objects.insert(2, font_regular)
        self.objects.insert(3, font_bold)
        
        offsets = []
        pdf = b"%PDF-1.4\n%\xe2\xe3\xcf\xd3\n"
        
        for i, obj in enumerate(self.objects):
            offsets.append(len(pdf))
            obj_num = i + 1
            if isinstance(obj, bytes):
                pdf += f"{obj_num} 0 obj\n".encode('latin1') + obj + b"\nendobj\n"
            else:
                pdf += f"{obj_num} 0 obj\n{obj}\nendobj\n".encode('latin1')
                
        xref_start = len(pdf)
        pdf += f"xref\n0 {len(self.objects) + 1}\n".encode('latin1')
        pdf += b"0000000000 65535 f \n"
        for off in offsets:
            pdf += f"{off:010d} 00000 n \n".encode('latin1')
            
        pdf += (
            f"trailer\n<< /Size {len(self.objects) + 1} /Root 1 0 R >>\n"
            f"startxref\n{xref_start}\n%%EOF\n"
        ).encode('latin1')
        
        with open(output_path, 'wb') as f:
            f.write(pdf)
        print(f"Successfully generated {output_path} ({len(pdf)} bytes, {len(self.pages)} pages)")

class SlideHelper:
    def __init__(self, builder):
        self.builder = builder
        self.ops = []
        
    def reset(self):
        self.ops = []
        
    def rect(self, x, y, w, h, fill_rgb=None, stroke_rgb=None, stroke_w=1):
        s = "q\n"
        if stroke_rgb:
            r, g, b = stroke_rgb
            s += f"{r:.3f} {g:.3f} {b:.3f} RG {stroke_w:.1f} w\n"
        if fill_rgb:
            r, g, b = fill_rgb
            s += f"{r:.3f} {g:.3f} {b:.3f} rg\n"
        s += f"{x:.1f} {y:.1f} {w:.1f} {h:.1f} re\n"
        if fill_rgb and stroke_rgb:
            s += "B\n"
        elif fill_rgb:
            s += "f\n"
        elif stroke_rgb:
            s += "s\n"
        s += "Q\n"
        self.ops.append(s)
        
    def text(self, x, y, content, size=12, bold=False, rgb=(0.1, 0.1, 0.2)):
        font = "/F2" if bold else "/F1"
        escaped = self.builder.escape_text(content)
        r, g, b = rgb
        s = (
            f"BT\n"
            f"{font} {size} Tf\n"
            f"{r:.3f} {g:.3f} {b:.3f} rg\n"
            f"{x:.1f} {y:.1f} Td\n"
            f"({escaped}) Tj\n"
            f"ET\n"
        )
        self.ops.append(s)
        
    def header(self, category, title, subtitle="", slide_num=1):
        self.rect(0, 0, 960, 540, fill_rgb=(1.0, 1.0, 1.0))
        # Top brand pill
        self.rect(48, 482, 160, 22, fill_rgb=(0.95, 0.97, 1.0), stroke_rgb=(0.8, 0.88, 0.98))
        self.text(58, 488, "ATHLETEED PLATFORM", size=9, bold=True, rgb=(0.1, 0.35, 0.8))
        
        # Category & Title
        self.text(48, 452, category.upper(), size=11, bold=True, rgb=(0.15, 0.4, 0.9))
        self.text(48, 424, title, size=22, bold=True, rgb=(0.03, 0.07, 0.18))
        if subtitle:
            self.text(48, 404, subtitle, size=11, bold=False, rgb=(0.35, 0.4, 0.5))
            
        # Top dividing line
        self.rect(48, 392, 864, 1, fill_rgb=(0.88, 0.9, 0.94))
        
        # Bottom footer
        self.rect(48, 38, 864, 1, fill_rgb=(0.9, 0.92, 0.95))
        self.text(48, 22, "AthleteEd Inc. · Confidential Executive Business Deck", size=9, bold=False, rgb=(0.5, 0.55, 0.65))
        self.rect(860, 16, 52, 20, fill_rgb=(0.95, 0.96, 0.98), stroke_rgb=(0.85, 0.88, 0.92))
        self.text(872, 22, f"{slide_num:02d} / 12", size=9, bold=True, rgb=(0.1, 0.2, 0.4))
        
    def finish_page(self):
        self.builder.create_page("".join(self.ops))
        self.reset()

def generate_all_slides():
    builder = PDFBuilder(960, 540)
    h = SlideHelper(builder)
    
    # =========================================================================
    # SLIDE 1: COVER & EXECUTIVE VISION
    # =========================================================================
    h.rect(0, 0, 960, 540, fill_rgb=(0.04, 0.08, 0.2)) # Dark Navy
    h.rect(48, 482, 180, 22, fill_rgb=(0.08, 0.15, 0.35), stroke_rgb=(0.2, 0.35, 0.65))
    h.text(58, 488, "ATHLETEED INC. · SERIES A PREP", size=9, bold=True, rgb=(0.4, 0.7, 1.0))
    h.text(780, 488, "STRICTLY CONFIDENTIAL", size=9, bold=True, rgb=(0.6, 0.65, 0.75))
    
    h.text(48, 420, "THE UNIFIED OPERATING SYSTEM FOR SPORTS ACADEMIES", size=13, bold=True, rgb=(0.4, 0.7, 1.0))
    h.text(48, 375, "Where Future Champions Excel", size=38, bold=True, rgb=(1.0, 1.0, 1.0))
    h.text(48, 335, "in Sport & Academics", size=38, bold=True, rgb=(0.45, 0.7, 1.0))
    
    h.text(48, 290, "The enterprise digital backbone orchestrating accredited academics, elite athletic coaching,", size=14, bold=False, rgb=(0.8, 0.85, 0.92))
    h.text(48, 270, "residential boarding safety, and transparent parent engagement for world-class institutions.", size=14, bold=False, rgb=(0.8, 0.85, 0.92))
    
    # 4 Metric Cards
    metrics = [
        ("98%", "Collegiate Placement", (0.38, 0.65, 1.0)),
        ("1 : 8", "Coach-to-Athlete Ratio", (1.0, 1.0, 1.0)),
        ("3.85", "Average Student GPA", (0.7, 0.75, 1.0)),
        ("0", "Schedule Conflicts (PRD §4.3)", (0.2, 0.85, 0.6))
    ]
    card_w = 205
    for i, (val, label, col) in enumerate(metrics):
        cx = 48 + i * 220
        h.rect(cx, 120, card_w, 110, fill_rgb=(0.07, 0.13, 0.28), stroke_rgb=(0.18, 0.28, 0.5))
        h.text(cx + 20, 175, val, size=36, bold=True, rgb=col)
        h.text(cx + 20, 142, label, size=11, bold=True, rgb=(0.75, 0.8, 0.9))
        
    h.rect(48, 50, 864, 1, fill_rgb=(0.15, 0.22, 0.4))
    h.text(48, 30, "AthleteEd Platform · Next.js 14 / Express / MongoDB Atlas", size=10, bold=False, rgb=(0.55, 0.6, 0.7))
    h.text(860, 30, "SLIDE 01 / 12", size=10, bold=True, rgb=(0.7, 0.8, 1.0))
    h.finish_page()

    # =========================================================================
    # SLIDE 2: THE PROBLEM
    # =========================================================================
    h.header("Market Dilemma", "The Binary Choice: Academics vs. Athletic Potential", 
             "Over 60 million youth athletes globally are forced into an artificial compromise that damages careers.", 2)
             
    # Left Card: Traditional Academies
    h.rect(48, 175, 415, 195, fill_rgb=(0.99, 0.96, 0.96), stroke_rgb=(0.95, 0.7, 0.7), stroke_w=1.5)
    h.rect(48, 175, 6, 195, fill_rgb=(0.9, 0.2, 0.2)) # Left red bar
    h.text(68, 340, "TRADITIONAL SPORTS ACADEMIES", size=14, bold=True, rgb=(0.7, 0.1, 0.1))
    h.text(68, 310, "• Academics treated as secondary: High dropout rates and GED shortcuts.", size=11, bold=False)
    h.text(68, 280, "• Parent anxiety in boarding: Black-box on meals, curfew, and emotional health.", size=11, bold=False)
    h.text(68, 250, "• High injury burnout: Coaches push load without medical physio visibility.", size=11, bold=False)
    h.text(68, 220, "• Disjointed tools: WhatsApp, paper passes, and fragmented spreadsheets.", size=11, bold=False)
    h.text(68, 190, "RESULT: High administrative churn and parental mistrust.", size=10, bold=True, rgb=(0.7, 0.1, 0.1))

    # Right Card: Mainstream Schools
    h.rect(497, 175, 415, 195, fill_rgb=(1.0, 0.98, 0.93), stroke_rgb=(0.95, 0.8, 0.5), stroke_w=1.5)
    h.rect(497, 175, 6, 195, fill_rgb=(0.9, 0.6, 0.1)) # Left amber bar
    h.text(517, 340, "MAINSTREAM PRIVATE & PUBLIC SCHOOLS", size=14, bold=True, rgb=(0.7, 0.4, 0.05))
    h.text(517, 310, "• Rigid 8 AM - 3 PM mandates: Zero leeway for national championship travel.", size=11, bold=False)
    h.text(517, 280, "• No athletic infrastructure: Lacks sports science, hydrotherapy, and pro coaches.", size=11, bold=False)
    h.text(517, 250, "• Forced sport retirement: 70% of elite prospects quit sport by age 15.", size=11, bold=False)
    h.text(517, 220, "• Conflict friction: Constant homework deadlines colliding with tournament play.", size=11, bold=False)
    h.text(517, 190, "RESULT: Aspiring student-athletes drop out of competitive sports.", size=10, bold=True, rgb=(0.7, 0.4, 0.05))

    # Bottom Stat Callout
    h.rect(48, 65, 864, 85, fill_rgb=(0.04, 0.08, 0.2))
    h.text(70, 118, "THE CORE ADMINISTRATIVE BREAKDOWN", size=13, bold=True, rgb=(0.4, 0.7, 1.0))
    h.text(70, 95, "Institutions currently stitch together 6-8 disconnected software tools without single sign-on or auditability.", size=11, bold=False, rgb=(0.85, 0.9, 0.95))
    h.text(70, 78, "AthleteEd replaces this fragmentation with a single, synchronized institutional operating system.", size=11, bold=True, rgb=(1.0, 1.0, 1.0))
    h.finish_page()

    # =========================================================================
    # SLIDE 3: THE SOLUTION
    # =========================================================================
    h.header("The Breakthrough Solution", "AthleteEd: The Harmonized Academy Operating System",
             "A multi-tenant enterprise software connecting coaches, teachers, students, hostel wardens, and parents.", 3)
             
    # 3 Pillar Cards
    pillars = [
        ("PRD §4.3 COEXISTENCE", "Algorithmic Timetable", "Proprietary minute-level clash detection. Academic core hours (AP Physics, Calculus) are mathematically protected from training creep.", (0.95, 0.98, 1.0), (0.1, 0.35, 0.8)),
        ("360° PARENT PORTAL", "Parent Transparency App", "Real-time visibility into academic GPA, attendance roll-call, meal macro intake, fee payment installments, and instant hostel gate pass approvals.", (0.94, 0.99, 0.96), (0.05, 0.5, 0.3)),
        ("SPORTS SCIENCE & GPS", "Biomechanical Telemetry", "Catapult S7 GPS acute load monitoring and PlaySight 4K optical shot-placement visualizers embedded directly into coaching and student dashboards.", (0.98, 0.95, 1.0), (0.35, 0.2, 0.7))
    ]
    for i, (tag, title, desc, bg, col) in enumerate(pillars):
        px = 48 + i * 296
        h.rect(px, 205, 272, 165, fill_rgb=bg, stroke_rgb=(0.85, 0.88, 0.95))
        h.rect(px + 16, 335, 140, 18, fill_rgb=(1.0, 1.0, 1.0), stroke_rgb=col)
        h.text(px + 22, 340, tag, size=8, bold=True, rgb=col)
        h.text(px + 16, 305, title, size=15, bold=True, rgb=(0.05, 0.1, 0.25))
        
        words = desc.split(" ")
        line1 = " ".join(words[:7])
        line2 = " ".join(words[7:14])
        line3 = " ".join(words[14:21])
        line4 = " ".join(words[21:])
        h.text(px + 16, 275, line1, size=10, bold=False, rgb=(0.25, 0.3, 0.4))
        h.text(px + 16, 258, line2, size=10, bold=False, rgb=(0.25, 0.3, 0.4))
        h.text(px + 16, 241, line3, size=10, bold=False, rgb=(0.25, 0.3, 0.4))
        if line4:
            h.text(px + 16, 224, line4, size=10, bold=False, rgb=(0.25, 0.3, 0.4))

    # 2 Bottom Cards
    h.rect(48, 65, 420, 115, fill_rgb=(0.98, 0.99, 1.0), stroke_rgb=(0.85, 0.9, 0.98))
    h.rect(48, 65, 5, 115, fill_rgb=(0.15, 0.4, 0.9))
    h.text(68, 150, "Dormitory Safety & QR Gate Passes (US-07)", size=13, bold=True, rgb=(0.05, 0.1, 0.25))
    h.text(68, 130, "Two-factor verifiable cryptographic SVG QR passes for tournament travel,", size=10, bold=False)
    h.text(68, 113, "requiring verified parent authorization and residential head warden sign-off.", size=10, bold=False)
    h.text(68, 90, "Ensures complete compliance and safety for minor resident boarders.", size=9, bold=True, rgb=(0.1, 0.4, 0.8))

    h.rect(492, 65, 420, 115, fill_rgb=(1.0, 0.99, 0.95), stroke_rgb=(0.95, 0.9, 0.8))
    h.rect(492, 65, 5, 115, fill_rgb=(0.9, 0.6, 0.1))
    h.text(512, 150, "Medical Alert Directive Chain (US-08)", size=13, bold=True, rgb=(0.05, 0.1, 0.25))
    h.text(512, 130, "Directives from physios cascade instantly: Dr. Maya Lin -> Coach Miller -> Parent.", size=10, bold=False)
    h.text(512, 113, "Drills exceeding strain caps (e.g. shin splints) are automatically locked out.", size=10, bold=False)
    h.text(512, 90, "Replaces oral relay with enforceable digital medical governance.", size=9, bold=True, rgb=(0.8, 0.4, 0.05))
    h.finish_page()

    # =========================================================================
    # SLIDE 4: MARKET OPPORTUNITY & TAM
    # =========================================================================
    h.header("Market Size & Tailwinds", "Capitalizing on the $44B+ Youth Sports & Boarding Boom",
             "A rapidly expanding market driven by NIL legislation, collegiate scholarships, and private boarding investments.", 4)
             
    # 3 TAM Cards
    tam_cards = [
        ("TOTAL ADDRESSABLE MARKET", "$44.2B", "Global Youth Sports Economy & Residential Boarding Education", (0.04, 0.08, 0.2), (0.4, 0.7, 1.0), (0.85, 0.9, 0.95)),
        ("SERVICEABLE ADDRESSABLE MARKET", "$6.8B", "Residential Sports Academies, Prep Schools, High-Performance Centers", (0.95, 0.97, 1.0), (0.05, 0.1, 0.25), (0.3, 0.35, 0.45)),
        ("OBTAINABLE MARKET (SOM 5-YR)", "$210M", "1,800 Top-Tier Institutions across North America, Europe, Middle East & APAC", (0.94, 0.99, 0.96), (0.05, 0.5, 0.3), (0.2, 0.35, 0.3))
    ]
    for i, (label, val, sub, bg, vcol, scol) in enumerate(tam_cards):
        tx = 48 + i * 296
        h.rect(tx, 220, 272, 150, fill_rgb=bg, stroke_rgb=(0.85, 0.88, 0.95))
        h.text(tx + 20, 335, label, size=9, bold=True, rgb=vcol)
        h.text(tx + 20, 280, val, size=38, bold=True, rgb=vcol)
        h.text(tx + 20, 250, sub[:34], size=9, bold=False, rgb=scol)
        h.text(tx + 20, 235, sub[34:], size=9, bold=False, rgb=scol)

    # Tailwinds Box
    h.rect(48, 65, 864, 130, fill_rgb=(0.97, 0.98, 1.0), stroke_rgb=(0.85, 0.88, 0.95))
    h.text(68, 168, "KEY STRUCTURAL INDUSTRY CATALYSTS", size=12, bold=True, rgb=(0.1, 0.35, 0.8))
    
    catalysts = [
        ("NIL Commercialization", "Youth athletes now require verified performance dossiers and NCAA-compliant academic records as early as Grade 9."),
        ("High Willingness to Pay", "Families invest $25,000 to $85,000 annually per student on elite boarding coaching, demanding modern digital transparency."),
        ("Global Prep Expansion", "Surging capital investment in UAE, Qatar, Spain, UK, and India building world-class multi-sport educational campuses.")
    ]
    for i, (title, text) in enumerate(catalysts):
        cx = 68 + i * 280
        h.text(cx, 138, title, size=11, bold=True, rgb=(0.05, 0.1, 0.25))
        h.text(cx, 118, text[:36], size=9, bold=False, rgb=(0.3, 0.35, 0.45))
        h.text(cx, 102, text[36:72], size=9, bold=False, rgb=(0.3, 0.35, 0.45))
        h.text(cx, 86, text[72:], size=9, bold=False, rgb=(0.3, 0.35, 0.45))
    h.finish_page()

    # =========================================================================
    # SLIDE 5: PRODUCT ARCHITECTURE & CORE MODULES
    # =========================================================================
    h.header("Product Architecture", "Five Core Modules: Built for Institutional Rigor",
             "A fully reactive stack (Next.js 14, Node/Express, MongoDB Atlas) powering every facet of academy operations.", 5)
             
    modules = [
        ("Module 01", "Admissions CRM", ["• Lead-to-enroll Kanban", "• Athletic trial booking", "• UTR / ITF vetting", "• Offer letter generation"], (0.1, 0.4, 0.85)),
        ("Module 02", "Coexistence Engine", ["• PRD §4.3 Clash logic", "• Daily & 5-Day Matrix", "• AI Reschedule engine", "• Academic priority lock"], (0.35, 0.2, 0.7)),
        ("Module 03", "Court & Telemetry", ["• 4K PlaySight optical", "• 118 MPH Ace heatmap", "• Catapult S7 GPS load", "• Sub-60s squad roll-call"], (0.1, 0.5, 0.8)),
        ("Module 04", "Boarding & Meals", ["• Chef Julian Ross menu", "• Macro & calorie targets", "• US-07 QR Gate passes", "• Hostel roll-call logs"], (0.85, 0.5, 0.05)),
        ("Module 05", "Medical Dispatch", ["• Dr. Maya Lin physio", "• Auto-drill lockout", "• Cryo check-in tracking", "• Parent care plan sign"], (0.8, 0.15, 0.25))
    ]
    for i, (mod, title, items, col) in enumerate(modules):
        mx = 48 + i * 175
        h.rect(mx, 180, 164, 190, fill_rgb=(0.99, 0.99, 1.0), stroke_rgb=(0.85, 0.88, 0.95))
        h.rect(mx, 366, 164, 4, fill_rgb=col)
        h.text(mx + 12, 345, mod.upper(), size=9, bold=True, rgb=col)
        h.text(mx + 12, 325, title, size=13, bold=True, rgb=(0.05, 0.1, 0.25))
        for j, itm in enumerate(items):
            h.text(mx + 12, 290 - j * 24, itm, size=9, bold=False, rgb=(0.25, 0.3, 0.4))

    # RBAC Bar
    h.rect(48, 65, 864, 90, fill_rgb=(0.04, 0.08, 0.2))
    h.text(70, 126, "ROLE-BASED ACCESS CONTROL (RBAC) ARCHITECTURE", size=12, bold=True, rgb=(0.4, 0.7, 1.0))
    h.text(70, 104, "Granular permission boundaries separating 6 discrete institutional user personas:", size=10, bold=False, rgb=(0.85, 0.9, 0.95))
    h.text(70, 84, "Academy Admin  ·  Head Coach  ·  Subject Teacher  ·  Physiotherapist  ·  Hostel Warden  ·  Parent & Athlete", size=11, bold=True, rgb=(1.0, 1.0, 1.0))
    h.finish_page()

    # =========================================================================
    # SLIDE 6: PROPRIETARY IP & DEFENSIVE MOAT
    # =========================================================================
    h.header("Defensibility & Technology Moat", "Why Legacy Education Software Cannot Compete",
             "Proprietary IP in academic-athletic schedule collision detection, biometric feeds, and minor protection.", 6)
             
    # 3 Moat Cards
    moats = [
        ("1. The Coexistence Engine (PRD §4.3)", 
         "Mathematical minute-interval arithmetic converts string times to total minutes from midnight, detecting overlaps and synthesizing alternative slots without displacing academic core classes.",
         (0.1, 0.35, 0.8)),
        ("2. Enforced Medical Alert Chain (US-08)", 
         "Physio clinical clearance programmatically enforces workout caps on field coaches. When shin splints are diagnosed, groundstroke drills over 45 minutes are locked out until clearance is logged.",
         (0.8, 0.15, 0.25)),
        ("3. Cryptographic Gate Passes (US-07)", 
         "Digital gate pass engine with parent-approved two-factor cryptographic SVG QR verification for tournament travel departures, guaranteeing zero unrecorded off-campus outings.",
         (0.05, 0.5, 0.3))
    ]
    for i, (title, desc, col) in enumerate(moats):
        mx = 48 + i * 296
        h.rect(mx, 190, 272, 180, fill_rgb=(0.99, 0.99, 1.0), stroke_rgb=(0.85, 0.88, 0.95))
        h.rect(mx, 366, 272, 4, fill_rgb=col)
        h.text(mx + 16, 342, title, size=12, bold=True, rgb=(0.05, 0.1, 0.25))
        
        words = desc.split(" ")
        for w_idx in range(0, len(words), 5):
            line = " ".join(words[w_idx:w_idx+5])
            h.text(mx + 16, 305 - (w_idx//5) * 18, line, size=10, bold=False, rgb=(0.25, 0.3, 0.4))

    # Regulatory Moat
    h.rect(48, 65, 864, 100, fill_rgb=(0.97, 0.98, 1.0), stroke_rgb=(0.85, 0.88, 0.95))
    h.text(70, 138, "COMPLIANCE & REGULATORY GOVERNANCE", size=12, bold=True, rgb=(0.1, 0.35, 0.8))
    h.text(70, 116, "Built from the ground up for strict minor protection regulations: FERPA and COPPA in the United States,", size=10, bold=False, rgb=(0.25, 0.3, 0.4))
    h.text(70, 98, "GDPR in the European Union, and the Digital Personal Data Protection (DPDP) Act 2023 in India.", size=10, bold=False, rgb=(0.25, 0.3, 0.4))
    h.finish_page()

    # =========================================================================
    # SLIDE 7: BUSINESS & REVENUE MODEL
    # =========================================================================
    h.header("Monetization Architecture", "High-Margin B2B SaaS + Embedded FinTech Payments",
             "Dual-engine revenue model capturing recurring software subscription fees and tuition transaction volume.", 7)
             
    plans = [
        ("PILLAR 1", "Base Enterprise License", "$8K – $25K", "per campus / year", "Core SIS, timetable clash resolver, admissions Kanban, and admin reporting suite."),
        ("PILLAR 2", "Per-Athlete SaaS Seat", "$15 – $35", "per athlete / month", "Billed annually. Tiered by GPS telemetry depth, PlaySight video tracking, and nutritionist plans."),
        ("PILLAR 3", "FinTech Processing Take", "0.8% – 1.2%", "of total tuition GMV", "Payment gateway take-rate on residential tuition, sports kit packages, and tournament outing travel.")
    ]
    for i, (tag, name, price, freq, desc) in enumerate(plans):
        px = 48 + i * 296
        h.rect(px, 190, 272, 180, fill_rgb=(0.99, 0.99, 1.0), stroke_rgb=(0.85, 0.88, 0.95))
        h.text(px + 18, 345, tag, size=10, bold=True, rgb=(0.15, 0.4, 0.9))
        h.text(px + 18, 322, name, size=15, bold=True, rgb=(0.05, 0.1, 0.25))
        h.text(px + 18, 278, price, size=30, bold=True, rgb=(0.05, 0.1, 0.25))
        h.text(px + 18, 256, freq, size=10, bold=False, rgb=(0.4, 0.45, 0.55))
        h.text(px + 18, 226, desc[:36], size=9, bold=False, rgb=(0.25, 0.3, 0.4))
        h.text(px + 18, 210, desc[36:], size=9, bold=False, rgb=(0.25, 0.3, 0.4))

    # Unit Economics Callout
    h.rect(48, 65, 864, 100, fill_rgb=(0.04, 0.08, 0.2))
    h.text(70, 138, "REPRESENTATIVE UNIT ECONOMICS (SINGLE 250-ATHLETE ACADEMY)", size=12, bold=True, rgb=(0.4, 0.7, 1.0))
    h.text(70, 114, "Software Subscription: $45,000/yr  +  FinTech Processing (1% of $3.2M Tuition): $32,000/yr", size=11, bold=False, rgb=(0.85, 0.9, 0.95))
    h.text(70, 92, "TOTAL ANNUAL CONTRACT VALUE (ACV): $77,000  ·  GROSS MARGIN: 84%", size=12, bold=True, rgb=(0.2, 0.85, 0.6))
    h.finish_page()

    # =========================================================================
    # SLIDE 8: GO-TO-MARKET (GTM)
    # =========================================================================
    h.header("Go-To-Market Execution", "Land-and-Expand: From Elite Academies to Governing Bodies",
             "A high-velocity 3-phase customer acquisition model backed by coaching network referrals.", 8)
             
    gtm_phases = [
        ("PHASE 1 · MONTHS 1–12", "Prestige Anchor Academies", [
            "• Target 25 premier sports boarding schools (USA, Spain, UK).",
            "• Leverage former ATP/WTA & UEFA coaches as advisors.",
            "• Establish lighthouse case studies proving zero schedule clashes.",
            "• Milestone: $1.4M Run-Rate with proven institutional reference."
        ], (0.1, 0.35, 0.8)),
        ("PHASE 2 · MONTHS 12–24", "Mid-Market Prep Schools", [
            "• Expand to 350+ independent schools with varsity boarding.",
            "• Self-serve onboarding for admissions and conflict resolver.",
            "• Direct sales cycle (<60 days) via athletic director conferences.",
            "• Milestone: $4.9M ARR across 65 campus deployments."
        ], (0.35, 0.2, 0.7)),
        ("PHASE 3 · MONTHS 24–36", "Federations & Governing Bodies", [
            "• Contracts with state athletic boards and national Olympic bodies.",
            "• Centralized talent discovery pipelines for national scouts.",
            "• Multi-campus enterprise contracts across global academies.",
            "• Milestone: $15.3M ARR and standard industry benchmark."
        ], (0.05, 0.5, 0.3))
    ]
    for i, (phase, title, points, col) in enumerate(gtm_phases):
        gx = 48 + i * 296
        h.rect(gx, 180, 272, 190, fill_rgb=(0.99, 0.99, 1.0), stroke_rgb=(0.85, 0.88, 0.95))
        h.rect(gx, 366, 272, 4, fill_rgb=col)
        h.text(gx + 16, 345, phase, size=9, bold=True, rgb=col)
        h.text(gx + 16, 322, title, size=14, bold=True, rgb=(0.05, 0.1, 0.25))
        for j, pt in enumerate(points):
            h.text(gx + 16, 290 - j * 24, pt[:38], size=9, bold=False, rgb=(0.25, 0.3, 0.4))
            if len(pt) > 38:
                h.text(gx + 26, 276 - j * 24, pt[38:], size=9, bold=False, rgb=(0.25, 0.3, 0.4))

    h.rect(48, 65, 864, 90, fill_rgb=(0.97, 0.98, 1.0), stroke_rgb=(0.85, 0.88, 0.95))
    h.text(70, 126, "CAPITAL EFFICIENCY & RETENTION PROFILE", size=12, bold=True, rgb=(0.1, 0.35, 0.8))
    h.text(70, 102, "CAC Payback Period: 2.4 Months  ·  Net Revenue Retention (NRR): 128%", size=11, bold=True, rgb=(0.05, 0.1, 0.25))
    h.text(70, 84, "Negative churn dynamic driven by cohort expansion and onboarding additional sports pathways.", size=10, bold=False, rgb=(0.3, 0.35, 0.45))
    h.finish_page()

    # =========================================================================
    # SLIDE 9: COMPETITIVE LANDSCAPE
    # =========================================================================
    h.header("Competitive Matrix", "Uniquely Positioned at the Intersection of Education & Sport",
             "Generic school SIS tools ignore athletics; sports performance tools ignore accredited schooling.", 9)
             
    # Table Header
    h.rect(48, 335, 864, 30, fill_rgb=(0.93, 0.95, 0.98))
    h.text(60, 346, "CAPABILITY MATRIX", size=10, bold=True, rgb=(0.1, 0.2, 0.4))
    h.text(280, 346, "LEGACY SIS (Blackbaud)", size=9, bold=True, rgb=(0.3, 0.35, 0.45))
    h.text(460, 346, "TEAM APPS (TeamSnap)", size=9, bold=True, rgb=(0.3, 0.35, 0.45))
    h.text(630, 346, "ELITE TRACKERS (Catapult)", size=9, bold=True, rgb=(0.3, 0.35, 0.45))
    h.rect(785, 335, 127, 30, fill_rgb=(0.1, 0.25, 0.6))
    h.text(795, 346, "ATHLETEED PLATFORM", size=9, bold=True, rgb=(1.0, 1.0, 1.0))
    
    comp_rows = [
        ("Accredited AP / STEM Gradebook", "Full (Legacy)", "None", "None", "Full Integrated Gradebook"),
        ("PRD §4.3 Coexistence Clash Logic", "Manual Only", "No Support", "No Support", "Automated AI Clash Engine"),
        ("Dormitory & QR Gate Pass (US-07)", "Basic Add-on", "None", "None", "Native 2-Factor QR Pass"),
        ("Sports Medicine Restrictive Alert", "None", "Basic Notes", "Analytics Only", "Auto-Lockout Enforcement"),
        ("Biomechanical Court Heatmap", "None", "None", "Expensive Hardware", "PlaySight 4K Visualizer"),
        ("360° Real-time Parent App", "Clunky Web", "Chat Only", "None (Pro Only)", "All-in-One Live Mobile Portal")
    ]
    for i, (feat, c1, c2, c3, us) in enumerate(comp_rows):
        ry = 300 - i * 36
        bg = (0.98, 0.99, 1.0) if i % 2 == 0 else (1.0, 1.0, 1.0)
        h.rect(48, ry, 864, 34, fill_rgb=bg)
        h.text(60, ry + 12, feat, size=10, bold=True, rgb=(0.1, 0.15, 0.25))
        h.text(280, ry + 12, c1, size=9, bold=False, rgb=(0.4, 0.45, 0.55))
        h.text(460, ry + 12, c2, size=9, bold=False, rgb=(0.4, 0.45, 0.55))
        h.text(630, ry + 12, c3, size=9, bold=False, rgb=(0.4, 0.45, 0.55))
        h.text(795, ry + 12, us, size=9, bold=True, rgb=(0.05, 0.45, 0.25))
        h.rect(48, ry, 864, 1, fill_rgb=(0.9, 0.92, 0.95))
    h.finish_page()

    # =========================================================================
    # SLIDE 10: FINANCIAL PROJECTIONS
    # =========================================================================
    h.header("Financial Trajectory", "5-Year Growth Forecast: Scaling to $82M+ Total Revenue",
             "Exceptional unit economics driven by high-retention annual contracts and FinTech payment take-rate.", 10)
             
    # Financial Table
    h.rect(48, 335, 864, 30, fill_rgb=(0.93, 0.95, 0.98))
    h.text(60, 346, "FINANCIAL METRIC ($ USD)", size=10, bold=True, rgb=(0.1, 0.2, 0.4))
    h.text(320, 346, "YEAR 1", size=10, bold=True, rgb=(0.1, 0.2, 0.4))
    h.text(450, 346, "YEAR 2", size=10, bold=True, rgb=(0.1, 0.2, 0.4))
    h.text(580, 346, "YEAR 3", size=10, bold=True, rgb=(0.1, 0.2, 0.4))
    h.text(710, 346, "YEAR 4", size=10, bold=True, rgb=(0.1, 0.2, 0.4))
    h.text(830, 346, "YEAR 5", size=10, bold=True, rgb=(0.1, 0.2, 0.4))
    
    fin_rows = [
        ("Partner Academies", "20", "65", "190", "450", "950"),
        ("Enrolled Athletes", "4,000", "14,500", "48,000", "125,000", "285,000"),
        ("Software Subscription ARR", "$1.1M", "$3.8M", "$11.5M", "$28.2M", "$62.5M"),
        ("FinTech Tuition Take-Rate", "$0.3M", "$1.1M", "$3.8M", "$9.5M", "$19.8M"),
        ("TOTAL NET REVENUE", "$1.4M", "$4.9M", "$15.3M", "$37.7M", "$82.3M"),
        ("Gross Margin (%)", "81%", "83%", "85%", "86%", "87%"),
        ("EBITDA Margin (%)", "-35%", "-8%", "+18%", "+28%", "+34%")
    ]
    for i, (m, y1, y2, y3, y4, y5) in enumerate(fin_rows):
        ry = 300 - i * 28
        is_total = m == "TOTAL NET REVENUE"
        bg = (0.92, 0.96, 1.0) if is_total else ((0.98, 0.99, 1.0) if i % 2 == 0 else (1.0, 1.0, 1.0))
        h.rect(48, ry, 864, 28, fill_rgb=bg)
        col = (0.1, 0.35, 0.8) if is_total else (0.1, 0.15, 0.25)
        h.text(60, ry + 9, m, size=10, bold=is_total, rgb=col)
        h.text(320, ry + 9, y1, size=9, bold=is_total, rgb=col)
        h.text(450, ry + 9, y2, size=9, bold=is_total, rgb=col)
        h.text(580, ry + 9, y3, size=9, bold=is_total, rgb=col)
        h.text(710, ry + 9, y4, size=9, bold=is_total, rgb=col)
        h.text(830, ry + 9, y5, size=9, bold=is_total, rgb=col)
        h.rect(48, ry, 864, 1, fill_rgb=(0.9, 0.92, 0.95))

    # Bottom Benchmarks
    benchmarks = [
        ("CUSTOMER CAC", "$8,500"),
        ("LIFETIME VALUE (LTV)", "$195,000"),
        ("LTV / CAC RATIO", "22.9x"),
        ("PAYBACK PERIOD", "2.4 Months")
    ]
    for i, (b_name, b_val) in enumerate(benchmarks):
        bx = 48 + i * 220
        h.rect(bx, 48, 205, 42, fill_rgb=(0.97, 0.98, 1.0), stroke_rgb=(0.85, 0.88, 0.95))
        h.text(bx + 12, 74, b_name, size=8, bold=True, rgb=(0.4, 0.45, 0.55))
        h.text(bx + 12, 56, b_val, size=14, bold=True, rgb=(0.1, 0.35, 0.8))
    h.finish_page()

    # =========================================================================
    # SLIDE 11: PRODUCT ROADMAP & EXECUTION
    # =========================================================================
    h.header("Execution Timeline", "Product Roadmap & Strategic Milestones",
             "Clear execution trajectory from MVP validation to global institutional platform standard.", 11)
             
    road_cards = [
        ("PHASE 1 · DONE", "MVP Delivered", [
            "✔ Next.js 14 App Architecture",
            "✔ 6-Role Full RBAC Suite",
            "✔ PRD §4.3 Coexistence Engine",
            "✔ PlaySight Biomechanical Map",
            "✔ 2-Factor QR Gate Passes"
        ], (0.05, 0.5, 0.3), (0.94, 0.99, 0.96)),
        ("PHASE 2 · 2027 Q1-Q2", "Commercial Launch", [
            "• Stripe/Razorpay live payments",
            "• Native iOS & Android PWA",
            "• Automated trial assessments",
            "• First 25 pilot boarding schools",
            "• ISO 27001 / DPDP audit"
        ], (0.1, 0.35, 0.8), (0.96, 0.98, 1.0)),
        ("PHASE 3 · 2027 Q3-Q4", "Scale & Analytics", [
            "• Catapult & Whoop direct APIs",
            "• AI Video automated scouting",
            "• 100+ partner academies",
            "• Multi-currency tuition engine",
            "• Meal calorie optical scanner"
        ], (0.35, 0.2, 0.7), (0.98, 0.96, 1.0)),
        ("PHASE 4 · 2028+", "Global Platform", [
            "• NCAA / College scout portal",
            "• National Federation licenses",
            "• Multilingual: ES, FR, AR, ZH",
            "• AI Injury predictive models",
            "• Global youth transfer ledger"
        ], (0.85, 0.5, 0.05), (1.0, 0.98, 0.94))
    ]
    for i, (phase, title, items, col, bg) in enumerate(road_cards):
        rx = 48 + i * 220
        h.rect(rx, 80, 205, 280, fill_rgb=bg, stroke_rgb=(0.85, 0.88, 0.95))
        h.rect(rx, 356, 205, 4, fill_rgb=col)
        h.text(rx + 14, 335, phase, size=9, bold=True, rgb=col)
        h.text(rx + 14, 312, title, size=14, bold=True, rgb=(0.05, 0.1, 0.25))
        for j, itm in enumerate(items):
            h.text(rx + 14, 275 - j * 32, itm[:26], size=9, bold=False, rgb=(0.25, 0.3, 0.4))
            if len(itm) > 26:
                h.text(rx + 22, 260 - j * 32, itm[26:], size=9, bold=False, rgb=(0.25, 0.3, 0.4))
    h.finish_page()

    # =========================================================================
    # SLIDE 12: THE ASK & CONTACT
    # =========================================================================
    h.header("The Investment Opportunity", "The Ask: $3.5M Seed / Series A Capital Round",
             "Accelerating engineering, federation alliances, and scaling premier sports academy adoption globally.", 12)
             
    # Left Card: Allocation
    h.rect(48, 160, 420, 205, fill_rgb=(0.98, 0.99, 1.0), stroke_rgb=(0.85, 0.88, 0.95))
    h.text(68, 340, "USE OF FUNDS ALLOCATION ($3.5M)", size=13, bold=True, rgb=(0.1, 0.35, 0.8))
    
    allocs = [
        ("45% Engineering & Coexistence AI", "$1,575,000", "Proprietary timetable engine, video vision, and mobile PWA."),
        ("30% Institutional GTM & Sales", "$1,050,000", "High-touch sales team targeting prep schools and academies."),
        ("15% Federation Alliances & Ecosystem", "$525,000", "Olympic committees, national tennis & soccer governing bodies."),
        ("10% Compliance & Reserves", "$350,000", "FERPA, COPPA, GDPR, and DPDP data compliance audits.")
    ]
    for i, (title, amt, sub) in enumerate(allocs):
        ay = 295 - i * 42
        h.text(68, ay, title, size=11, bold=True, rgb=(0.05, 0.1, 0.25))
        h.text(370, ay, amt, size=11, bold=True, rgb=(0.1, 0.35, 0.8))
        h.text(68, ay - 14, sub, size=9, bold=False, rgb=(0.4, 0.45, 0.55))

    # Right Card: 18-Month Milestones
    h.rect(492, 160, 420, 205, fill_rgb=(0.04, 0.08, 0.2))
    h.text(512, 340, "18-MONTH TARGET OPERATIONAL MILESTONES", size=13, bold=True, rgb=(0.4, 0.7, 1.0))
    
    m_pts = [
        "1. Onboard 65 residential sports academies across USA & Europe.",
        "2. Reach $4.9M Net Annual Run-Rate with 83% gross margins.",
        "3. Attain cash-flow breakeven and market-leading retention.",
        "4. Establish deep API integration with Catapult and PlaySight."
    ]
    for i, pt in enumerate(m_pts):
        h.text(512, 295 - i * 35, pt, size=11, bold=False, rgb=(0.9, 0.93, 0.98))

    # Bottom Contact Bar
    h.rect(48, 65, 864, 75, fill_rgb=(0.95, 0.97, 1.0), stroke_rgb=(0.85, 0.88, 0.95))
    h.text(70, 110, "READY TO TRANSFORM THE FUTURE OF ATHLETIC EDUCATION?", size=12, bold=True, rgb=(0.05, 0.1, 0.25))
    h.text(70, 90, "Repository: https://github.com/TanishkaSahu191/AthleteEd  ·  Demo: localhost:3001/portal", size=10, bold=False, rgb=(0.3, 0.35, 0.45))
    h.finish_page()

    # Build the final PDF
    out_dir = r"c:\Users\Lenovo\OneDrive\Desktop\ALL MY PROJECTS\AthleteEd"
    pdf_path = os.path.join(out_dir, "AthleteEd_Business_Deck.pdf")
    builder.build(pdf_path)

if __name__ == '__main__':
    generate_all_slides()
