#!/usr/bin/env python3
"""
Create a simple PDF from text content without complex dependencies
"""

try:
    from fpdf import FPDF
    
    class PDF(FPDF):
        def header(self):
            self.set_font('Arial', 'B', 16)
            self.cell(0, 10, 'DOCERA AI - DEMO DOCUMENT', 0, 1, 'C')
            self.ln(10)
        
        def footer(self):
            self.set_y(-15)
            self.set_font('Arial', 'I', 8)
            self.cell(0, 10, f'Page {self.page_no()}', 0, 0, 'C')
    
    def create_pdf_from_text():
        pdf = PDF()
        pdf.add_page()
        pdf.set_font('Arial', '', 11)
        
        # Read the text content
        with open('Docera_AI_Demo_Document.txt', 'r', encoding='utf-8') as f:
            content = f.read()
        
        # Split into lines and add to PDF
        lines = content.split('\n')
        for line in lines:
            if len(line.strip()) == 0:
                pdf.ln(5)
            elif line.startswith('====='):
                pdf.ln(5)
                continue
            elif line.isupper() and len(line) > 10:
                # Headers
                pdf.set_font('Arial', 'B', 14)
                pdf.cell(0, 8, line, 0, 1)
                pdf.set_font('Arial', '', 11)
                pdf.ln(3)
            elif line.startswith('🚀') or line.startswith('•'):
                # Bullet points
                pdf.cell(0, 6, line.encode('latin-1', 'ignore').decode('latin-1'), 0, 1)
            else:
                # Regular text - handle long lines
                if len(line) > 80:
                    words = line.split(' ')
                    current_line = ''
                    for word in words:
                        if len(current_line + word) < 80:
                            current_line += word + ' '
                        else:
                            if current_line:
                                pdf.cell(0, 6, current_line.strip(), 0, 1)
                            current_line = word + ' '
                    if current_line:
                        pdf.cell(0, 6, current_line.strip(), 0, 1)
                else:
                    pdf.cell(0, 6, line, 0, 1)
        
        pdf.output('Docera_AI_Demo_Document.pdf')
        print("✅ Created PDF: Docera_AI_Demo_Document.pdf")
        return True
    
    if __name__ == "__main__":
        create_pdf_from_text()
        
except ImportError:
    print("📝 fpdf not available, using text file instead")
    print("✅ Demo document available as: Docera_AI_Demo_Document.txt")
    print("💡 You can upload the .txt file to test Docera AI features")
    
except Exception as e:
    print(f"❌ Error creating PDF: {e}")
    print("✅ Demo document available as: Docera_AI_Demo_Document.txt")