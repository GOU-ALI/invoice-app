import os
from docx import Document
from docx.shared import Pt, Inches
from docx.enum.text import WD_ALIGN_PARAGRAPH
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
from reportlab.lib import colors
from reportlab.lib.units import cm
from .. import models

TEMPLATE_PATH = "templates/pv_template.docx"
EXPORT_DIR = "data/exports"

def ensure_template_exists():
    if not os.path.exists(TEMPLATE_PATH):
        os.makedirs(os.path.dirname(TEMPLATE_PATH), exist_ok=True)
        doc = Document()
        doc.add_heading('PV DE PRESTATIONS', 0)
        doc.add_paragraph("Client: {{client_name}}")
        doc.add_paragraph("Mois: {{month_year}}")
        doc.add_paragraph("Jours travaillés: {{days_count}}")
        doc.add_paragraph("Détail: {{days_detail}}")
        doc.save(TEMPLATE_PATH)

def generate_pv_docx(report: models.ServiceReport, client: models.Client):
    ensure_template_exists()
    
    # Ideally, we load a rich template. For now, we'll create a new one to ensure
    # we match the requested "Visual" style if the template is basic.
    # But sticking to the plan: Load template, replace placeholders.
    
    # Since python-docx replace is tricky with runs, we might just build it from scratch 
    # for better control if we want to mimic a specific layout without a physical file.
    
    doc = Document()
    
    # Header
    header = doc.add_heading('PROCES VERBAL DE PRESTATION DE SERVICE', level=1)
    header.alignment = WD_ALIGN_PARAGRAPH.CENTER
    
    doc.add_paragraph(f"Période: {report.month}/{report.year}")
    
    # Client Info
    p = doc.add_paragraph()
    p.add_run("Client: ").bold = True
    p.add_run(f"{client.name}\n")
    p.add_run(f"Adresse: {client.address}\n")
    if client.ice: p.add_run(f"ICE: {client.ice}")

    # Body Table
    table = doc.add_table(rows=1, cols=2)
    table.style = 'Table Grid'
    hdr_cells = table.rows[0].cells
    hdr_cells[0].text = 'Designation'
    hdr_cells[1].text = 'Jours Travaillés'
    
    row_cells = table.add_row().cells
    row_cells[0].text = f"Prestations de service informatique\nMois de {report.month}/{report.year}"
    
    # Format days
    days_sorted = sorted([int(d) for d in report.days_worked])
    days_str = ", ".join(map(str, days_sorted))
    row_cells[1].text = f"Total: {len(days_sorted)} jours\n({days_str})"
    
    doc.add_paragraph("\n")
    doc.add_paragraph(f"Remarques: {report.remarks or 'Aucune'}")
    
    # Signatures
    sig_table = doc.add_table(rows=1, cols=2)
    sig_table.autofit = True
    c = sig_table.rows[0].cells
    c[0].text = "Signature du Prestataire"
    c[1].text = "Signature du Client"
    
    filename = f"PV_{client.name}_{report.month}_{report.year}.docx".replace(" ", "_")
    filepath = os.path.join(EXPORT_DIR, filename)
    doc.save(filepath)
    return filepath, filename

def generate_invoice_pdf(report: models.ServiceReport, client: models.Client):
    filename = f"Facture_{report.invoice_number}.pdf".replace(" ", "_")
    filepath = os.path.join(EXPORT_DIR, filename)
    
    c = canvas.Canvas(filepath, pagesize=A4)
    width, height = A4
    
    # Company Header (Top Left)
    c.setFont("Helvetica-Bold", 16)
    c.drawString(2*cm, height - 2*cm, "GOU-ALI Abdellatif")
    c.setFont("Helvetica", 10)
    c.drawString(2*cm, height - 2.5*cm, "Consultant IT / Big Data / Cloud")
    c.drawString(2*cm, height - 3*cm, "Adresse Pro...") # Placeholders
    c.drawString(2*cm, height - 3.5*cm, "ICE: 003... | Patente: ...")
    
    # Invoice Title (Top Right)
    c.setFont("Helvetica-Bold", 20)
    c.drawRightString(width - 2*cm, height - 2.5*cm, "FACTURE")
    c.setFont("Helvetica", 12)
    c.drawRightString(width - 2*cm, height - 3.2*cm, f"N° {report.invoice_number}")
    c.drawRightString(width - 2*cm, height - 3.7*cm, f"Date: {report.created_at.strftime('%d/%m/%Y')}")

    # Client Info Box
    c.rect(2*cm, height - 7*cm, width - 4*cm, 2.5*cm)
    c.setFont("Helvetica-Bold", 12)
    c.drawString(2.5*cm, height - 5*cm, f"Client: {client.name}")
    c.setFont("Helvetica", 10)
    c.drawString(2.5*cm, height - 5.5*cm, f"Adresse: {client.address}")
    c.drawString(2.5*cm, height - 6*cm, f"ICE: {client.ice}")
    
    # Items Table
    y = height - 8.5*cm
    c.line(2*cm, y, width - 2*cm, y)
    c.setFont("Helvetica-Bold", 10)
    c.drawString(2.5*cm, y + 0.2*cm, "Description")
    c.drawString(12*cm, y + 0.2*cm, "Qté")
    c.drawString(14*cm, y + 0.2*cm, "Prix Unit.")
    c.drawString(17*cm, y + 0.2*cm, "Total HT")
    
    # Item Row
    y -= 1*cm
    c.setFont("Helvetica", 10)
    days_count = len(report.days_worked)
    total_ht = days_count * report.day_rate
    tva = total_ht * 0.20
    total_ttc = total_ht + tva
    
    c.drawString(2.5*cm, y, f"Prestation Service {report.month}/{report.year}")
    c.drawString(12*cm, y, str(days_count))
    c.drawString(14*cm, y, f"{report.day_rate:,.2f}")
    c.drawString(17*cm, y, f"{total_ht:,.2f}")
    
    # Totals
    y -= 2*cm
    c.drawString(14*cm, y, "Total HT:")
    c.drawRightString(width - 2*cm, y, f"{total_ht:,.2f} DH")
    
    y -= 0.5*cm
    c.drawString(14*cm, y, "TVA (20%):")
    c.drawRightString(width - 2*cm, y, f"{tva:,.2f} DH")
    
    y -= 0.7*cm
    c.setFont("Helvetica-Bold", 12)
    c.drawString(14*cm, y, "Total TTC:")
    c.drawRightString(width - 2*cm, y, f"{total_ttc:,.2f} DH")
    
    # Footer
    c.setFont("Helvetica-Oblique", 8)
    c.drawCentredString(width/2, 2*cm, "Arrêté la présente facture à la somme de ...")
    
    c.save()
    return filepath, filename
